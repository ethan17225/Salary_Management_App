import asyncio
from datetime import UTC, datetime

from sqlalchemy import delete, func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import record_audit_log
from src.auth.constants import (
    DEMO_USER_EMAIL,
    MAX_EMAIL_LENGTH,
    MAX_USER_NAME_LENGTH,
    SHOWCASE_DEMO_EMAIL,
    ErrorCode,
    UserRole,
)
from src.auth.exceptions import DuplicateEmailError, InvalidCredentialsError
from src.auth.models import PasswordResetToken, User, UserIdentity
from src.auth.oauth import OAuthIdentity
from src.auth.schemas import (
    _EMAIL_PATTERN,
    ImpersonatorInfo,
    UserLogin,
    UserRegister,
    UserResponse,
    UserUpdate,
)
from src.auth.utils import hash_password, verify_password
from src.exceptions import (
    BadRequestError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
    ServiceUnavailableError,
    is_unique_violation,
)

# Precomputed scrypt hash so unknown-email/no-password logins still spend full scrypt work.
_DUMMY_PASSWORD_HASH = hash_password("chequemate-timing-pad-not-a-real-secret")


def _now_iso() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def is_demo_account(user: User) -> bool:
    return user.email.strip().lower() in {DEMO_USER_EMAIL, SHOWCASE_DEMO_EMAIL}


async def revoke_unused_reset_tokens(
    db: AsyncSession, user_id: int, now_iso: str | None = None
) -> None:
    """Marks every pending reset token for `user_id` used."""
    stamp = now_iso or datetime.now(UTC).isoformat()
    await db.execute(
        update(PasswordResetToken)
        .where(PasswordResetToken.user_id == user_id, PasswordResetToken.used_at.is_(None))
        .values(used_at=stamp)
    )


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    return await db.get(User, user_id)


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    stmt = select(User).where(func.lower(User.email) == email.strip().lower())
    res = await db.execute(stmt)
    return res.scalar_one_or_none()


async def get_user_auth_providers(db: AsyncSession, user_id: int) -> list[str]:
    stmt = (
        select(UserIdentity.provider)
        .where(UserIdentity.user_id == user_id)
        .distinct()
        .order_by(UserIdentity.provider)
    )
    res = await db.execute(stmt)
    return list(res.scalars().all())


async def build_user_response(
    db: AsyncSession,
    user: User,
    *,
    impersonator: User | None = None,
) -> UserResponse:
    providers = await get_user_auth_providers(db, user.id)
    imp_info = (
        ImpersonatorInfo(
            id=impersonator.id,
            email=impersonator.email,
            name=impersonator.name,
            role=UserRole(impersonator.role),
        )
        if impersonator is not None
        else None
    )
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        role=UserRole(user.role),
        is_active=bool(user.is_active),
        last_login_at=user.last_login_at,
        created_at=user.created_at,
        has_password=user.has_password,
        is_demo=is_demo_account(user),
        auth_providers=providers,
        impersonated_by=imp_info,
    )


async def register_user(db: AsyncSession, payload: UserRegister) -> User:
    password_hash = await asyncio.to_thread(hash_password, payload.password)
    now = _now_iso()
    user = User(
        email=payload.email,
        name=payload.name,
        password_hash=password_hash,
        role=UserRole.USER.value,
        is_active=1,
        token_version=1,
        last_login_at=now,
        created_at=now,
    )
    db.add(user)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if is_unique_violation(exc):
            raise DuplicateEmailError() from exc
        raise BadRequestError("Invalid registration details.") from exc
    await db.refresh(user)
    return user


async def authenticate_user(
    db: AsyncSession,
    payload: UserLogin,
    *,
    maintenance_mode: bool = False,
    maintenance_message: str = "",
) -> User:
    user = await get_user_by_email(db, payload.email)
    hash_to_check = (
        user.password_hash if (user is not None and user.password_hash) else _DUMMY_PASSWORD_HASH
    )
    password_ok = await asyncio.to_thread(verify_password, payload.password, hash_to_check)
    if user is None or not user.password_hash or not password_ok:
        raise InvalidCredentialsError()
    if user.is_active != 1:
        raise ForbiddenError(ErrorCode.ACCOUNT_SUSPENDED)
    if maintenance_mode and user.role != UserRole.ADMIN.value:
        raise ServiceUnavailableError(maintenance_message or ErrorCode.MAINTENANCE_MODE)
    user.last_login_at = _now_iso()
    await db.commit()
    await db.refresh(user)
    return user


class OAuthLinkError(Exception):
    """Link refused; `reason` becomes the `oauth_error` query value."""

    def __init__(self, reason: str) -> None:
        self.reason = reason
        super().__init__(reason)


async def link_oauth_identity(db: AsyncSession, user: User, identity: OAuthIdentity) -> None:
    """Attach a provider identity to a signed-in user. Never merges two accounts."""
    if is_demo_account(user):
        raise ForbiddenError("The demo account can't be changed.")
    existing = (
        await db.execute(
            select(UserIdentity).where(
                UserIdentity.provider == identity.provider,
                UserIdentity.provider_subject == identity.subject,
            )
        )
    ).scalar_one_or_none()
    if existing is not None:
        if existing.user_id != user.id:
            raise OAuthLinkError("linked_elsewhere")
        return
    email = (identity.email or "").strip().lower()
    if not identity.email_verified or email != user.email.strip().lower():
        raise OAuthLinkError("email_mismatch")
    db.add(
        UserIdentity(
            user_id=user.id,
            provider=identity.provider,
            provider_subject=identity.subject,
            email=email,
            created_at=_now_iso(),
        )
    )
    await record_audit_log(
        db,
        actor=user,
        action="auth.oauth_link",
        target_type="user",
        target_id=user.id,
        summary=f"Connected {identity.provider} sign-in",
    )
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise OAuthLinkError("linked_elsewhere") from exc


async def unlink_oauth_identity(db: AsyncSession, user: User, provider: str) -> None:
    res = await db.execute(
        delete(UserIdentity).where(
            UserIdentity.user_id == user.id, UserIdentity.provider == provider
        )
    )
    if (res.rowcount or 0) > 0:
        await record_audit_log(
            db,
            actor=user,
            action="auth.oauth_unlink",
            target_type="user",
            target_id=user.id,
            summary=f"Disconnected {provider} sign-in",
        )
    await db.commit()


async def authenticate_oauth_user(
    db: AsyncSession,
    identity: OAuthIdentity,
    *,
    allow_registration: bool = True,
    maintenance_mode: bool = False,
    maintenance_message: str = "",
) -> User:
    now = _now_iso()
    stmt = select(UserIdentity).where(
        UserIdentity.provider == identity.provider,
        UserIdentity.provider_subject == identity.subject,
    )
    existing_identity = (await db.execute(stmt)).scalar_one_or_none()
    if existing_identity is not None:
        user = await get_user_by_id(db, existing_identity.user_id)
        if user is not None:
            if user.is_active != 1:
                raise ForbiddenError(ErrorCode.ACCOUNT_SUSPENDED)
            if maintenance_mode and user.role != UserRole.ADMIN.value:
                raise ServiceUnavailableError(maintenance_message or ErrorCode.MAINTENANCE_MODE)
            user.last_login_at = now
            await db.commit()
            await db.refresh(user)
            return user

    email = (identity.email or "").strip().lower()
    if len(email) > MAX_EMAIL_LENGTH or not _EMAIL_PATTERN.fullmatch(email):
        raise BadRequestError(ErrorCode.INVALID_EMAIL)
    if not identity.email_verified:
        raise BadRequestError("Email must be verified by provider.")

    user = await get_user_by_email(db, email)
    if user is not None:
        if user.is_active != 1:
            raise ForbiddenError(ErrorCode.ACCOUNT_SUSPENDED)
        if maintenance_mode and user.role != UserRole.ADMIN.value:
            raise ServiceUnavailableError(maintenance_message or ErrorCode.MAINTENANCE_MODE)
        if user.has_password:
            raise ConflictError(
                "An account with this email already exists. Sign in with your password."
            )
        db.add(
            UserIdentity(
                user_id=user.id,
                provider=identity.provider,
                provider_subject=identity.subject,
                email=email,
                created_at=now,
            )
        )
        user.last_login_at = now
        try:
            await db.commit()
        except IntegrityError as exc:
            await db.rollback()
            raise BadRequestError("Could not link provider account.") from exc
        await db.refresh(user)
        return user

    if maintenance_mode:
        raise ServiceUnavailableError(maintenance_message or ErrorCode.MAINTENANCE_MODE)
    if not allow_registration:
        raise ForbiddenError(ErrorCode.REGISTRATION_DISABLED)

    raw_name = (identity.name or "").strip()
    fallback_name = email.split("@", 1)[0].strip()
    display_name = (raw_name or fallback_name or "ChequeMate User")[:MAX_USER_NAME_LENGTH]
    user = User(
        email=email,
        name=display_name,
        password_hash="",
        role=UserRole.USER.value,
        is_active=1,
        token_version=1,
        last_login_at=now,
        created_at=now,
    )
    db.add(user)
    try:
        await db.flush()
        db.add(
            UserIdentity(
                user_id=user.id,
                provider=identity.provider,
                provider_subject=identity.subject,
                email=email,
                created_at=now,
            )
        )
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise BadRequestError("Could not create provider account.") from exc
    await db.refresh(user)
    return user


async def login_demo_user(db: AsyncSession) -> User:
    user = await get_user_by_email(db, DEMO_USER_EMAIL)
    if user is None:
        user = await get_user_by_email(db, SHOWCASE_DEMO_EMAIL)
    if user is None or user.is_active != 1 or user.role == UserRole.ADMIN.value:
        raise NotFoundError("Demo account is not available.")
    user.last_login_at = _now_iso()
    await db.commit()
    await db.refresh(user)
    return user


async def update_user_profile(db: AsyncSession, user: User, payload: UserUpdate) -> User:
    if is_demo_account(user):
        raise ForbiddenError("The demo account can't be changed.")
    if payload.new_password is not None:
        if user.password_hash:
            if not payload.current_password:
                raise BadRequestError(ErrorCode.CURRENT_PASSWORD_REQUIRED)
            if not await asyncio.to_thread(
                verify_password, payload.current_password, user.password_hash
            ):
                raise BadRequestError(ErrorCode.CURRENT_PASSWORD_INCORRECT)
        user.password_hash = await asyncio.to_thread(hash_password, payload.new_password)
        user.token_version += 1
        await revoke_unused_reset_tokens(db, user.id)

    user.name = payload.name
    await db.commit()
    await db.refresh(user)
    return user


async def revoke_all_user_sessions(db: AsyncSession, user: User) -> User:
    user.token_version += 1
    await revoke_unused_reset_tokens(db, user.id)
    await db.commit()
    await db.refresh(user)
    return user
