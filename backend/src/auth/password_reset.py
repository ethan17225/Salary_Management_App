import asyncio
import hashlib
import logging
import secrets
import smtplib
import ssl
import time
from collections import defaultdict, deque
from datetime import UTC, datetime, timedelta
from email.message import EmailMessage

from sqlalchemy import update
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import record_audit_log
from src.auth.models import PasswordResetToken, User
from src.auth.service import (
    _DUMMY_PASSWORD_HASH,
    get_user_by_email,
    is_demo_account,
    revoke_unused_reset_tokens,
)
from src.auth.utils import hash_password, verify_password
from src.config import settings
from src.exceptions import BadRequestError

logger = logging.getLogger(__name__)

RESET_TTL = timedelta(minutes=30)
EMAIL_LIMIT_PER_HOUR = 3
_MAX_ATTEMPT_KEYS = 1000
EXPIRED_MESSAGE = "This reset link has expired or was already used. Request a new one."

# shortcut: in-process per-email rate limit; enforce per-IP limits at the reverse proxy/edge
# while Next.js server actions forward requests from one backend client IP.
_attempts: dict[str, deque[float]] = defaultdict(deque)


def password_reset_enabled() -> bool:
    return bool((settings.SMTP_HOST or "").strip())


def _prune_attempts(now: float) -> None:
    stale = [
        k
        for k, q in _attempts.items()
        if not q or now - q[-1] > 3600
    ]
    for k in stale:
        _attempts.pop(k, None)


def _over_limit(key: str, limit: int, now: float) -> bool:
    if len(_attempts) > _MAX_ATTEMPT_KEYS:
        _prune_attempts(now)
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
                smtp.starttls(context=ssl.create_default_context())
            if settings.SMTP_USERNAME:
                smtp.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD or "")
            smtp.send_message(msg)
    except (OSError, smtplib.SMTPException):
        logger.exception("Password reset email failed to send")


async def request_password_reset(db: AsyncSession, email: str) -> tuple[str, str] | None:
    """Returns (to_email, link) to send, or None. Callers must respond identically either way."""
    now = time.monotonic()
    # Constant work on every path so response time doesn't reveal whether the email exists.
    await asyncio.to_thread(verify_password, "timing-pad", _DUMMY_PASSWORD_HASH)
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
    return user.email, f"{settings.public_app_origin}/reset-password?token={raw}"


async def reset_password(db: AsyncSession, raw_token: str, new_password: str) -> None:
    now = datetime.now(UTC)
    now_iso = now.isoformat()
    claimed = (
        await db.execute(
            update(PasswordResetToken)
            .where(
                PasswordResetToken.token_hash == hash_reset_token(raw_token),
                PasswordResetToken.used_at.is_(None),
            )
            .values(used_at=now_iso)
            .returning(PasswordResetToken.user_id, PasswordResetToken.expires_at)
        )
    ).first()
    if claimed is None:
        raise BadRequestError(EXPIRED_MESSAGE)
    user_id, expires_at = claimed
    if datetime.fromisoformat(expires_at) < now:
        await db.rollback()
        raise BadRequestError(EXPIRED_MESSAGE)
    user = await db.get(User, user_id)
    if user is None or not user.is_active:
        await db.rollback()
        raise BadRequestError(EXPIRED_MESSAGE)

    user.password_hash = await asyncio.to_thread(hash_password, new_password)
    user.token_version += 1
    await revoke_unused_reset_tokens(db, user.id, now_iso)
    await record_audit_log(
        db,
        actor=user,
        action="auth.password_reset",
        target_type="user",
        target_id=user.id,
        summary=f"Reset password for {user.email} by email link",
    )
    await db.commit()
