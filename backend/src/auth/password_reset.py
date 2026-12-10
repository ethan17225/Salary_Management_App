import hashlib
import logging
import secrets
import smtplib
import time
from collections import defaultdict, deque
from datetime import UTC, datetime, timedelta
from email.message import EmailMessage

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import record_audit_log
from src.auth.models import PasswordResetToken, User
from src.auth.service import _DUMMY_PASSWORD_HASH, get_user_by_email, is_demo_account
from src.auth.utils import hash_password, verify_password
from src.config import settings
from src.exceptions import AppError, BadRequestError

logger = logging.getLogger(__name__)

RESET_TTL = timedelta(minutes=30)
EMAIL_LIMIT_PER_HOUR = 3
IP_LIMIT_PER_HOUR = 10
EXPIRED_MESSAGE = "This reset link has expired or was already used. Request a new one."

# shortcut: in-process rate limit; move to a shared store if the backend runs >1 instance.
_attempts: dict[str, deque[float]] = defaultdict(deque)


class TooManyResetRequests(AppError):
    status_code = 429
    detail = "Too many reset requests. Try again in an hour."


def password_reset_enabled() -> bool:
    return bool(settings.SMTP_HOST)


def _over_limit(key: str, limit: int, now: float) -> bool:
    hits = _attempts[key]
    while hits and now - hits[0] > 3600:
        hits.popleft()
    if len(hits) >= limit:
        return True
    hits.append(now)
    return False


def hash_reset_token(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def send_reset_email(to_email: str, link: str) -> None:
    msg = EmailMessage()
    msg["Subject"] = "Reset your ChequeMate password"
    msg["From"] = settings.SMTP_FROM or settings.SMTP_USERNAME or "no-reply@chequemate.local"
    msg["To"] = to_email
    msg.set_content(
        "Someone asked to reset the password for your ChequeMate account.\n\n"
        f"Reset it here (the link expires in 30 minutes):\n{link}\n\n"
        "If this wasn't you, ignore this email. Your password won't change."
    )
    try:
        with smtplib.SMTP(settings.SMTP_HOST or "", settings.SMTP_PORT, timeout=15) as smtp:
            if settings.SMTP_STARTTLS:
                smtp.starttls()
            if settings.SMTP_USERNAME:
                smtp.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD or "")
            smtp.send_message(msg)
    except (OSError, smtplib.SMTPException):
        logger.exception("Password reset email failed to send")


async def request_password_reset(db: AsyncSession, email: str, ip: str) -> tuple[str, str] | None:
    """Returns (to_email, link) to send, or None. Callers must respond identically either way."""
    now = time.monotonic()
    if _over_limit(f"ip:{ip}", IP_LIMIT_PER_HOUR, now):
        raise TooManyResetRequests()
    # Constant work on every path so response time doesn't reveal whether the email exists.
    verify_password("timing-pad", _DUMMY_PASSWORD_HASH)
    key = email.strip().lower()
    if _over_limit(f"email:{key}", EMAIL_LIMIT_PER_HOUR, now):
        return None
    user = await get_user_by_email(db, key)
    if user is None or not user.is_active or is_demo_account(user) or not user.has_password:
        return None

    raw = secrets.token_urlsafe(32)
    created = datetime.now(UTC)
    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=hash_reset_token(raw),
            expires_at=(created + RESET_TTL).isoformat(),
            created_at=created.isoformat(),
        )
    )
    await db.commit()
    return user.email, f"{settings.PUBLIC_APP_URL.rstrip('/')}/reset-password?token={raw}"


async def reset_password(db: AsyncSession, raw_token: str, new_password: str) -> None:
    row = (
        await db.execute(
            select(PasswordResetToken).where(
                PasswordResetToken.token_hash == hash_reset_token(raw_token)
            )
        )
    ).scalar_one_or_none()
    now = datetime.now(UTC)
    if row is None or row.used_at is not None or datetime.fromisoformat(row.expires_at) < now:
        raise BadRequestError(EXPIRED_MESSAGE)
    user = await db.get(User, row.user_id)
    if user is None or not user.is_active:
        raise BadRequestError(EXPIRED_MESSAGE)

    user.password_hash = hash_password(new_password)
    user.token_version += 1
    await db.execute(
        update(PasswordResetToken)
        .where(PasswordResetToken.user_id == user.id, PasswordResetToken.used_at.is_(None))
        .values(used_at=now.isoformat())
    )
    await record_audit_log(
        db,
        actor=user,
        action="auth.password_reset",
        target_type="user",
        target_id=user.id,
        summary=f"Reset password for {user.email} by email link",
    )
    await db.commit()
