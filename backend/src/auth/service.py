import asyncio
from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.auth.constants import (
    DEMO_USER_EMAIL,
    MAX_EMAIL_LENGTH,
    MAX_USER_NAME_LENGTH,
    ErrorCode,
)
from src.auth.exceptions import DuplicateEmailError, InvalidCredentialsError
from src.auth.models import User, UserIdentity
from src.auth.oauth import OAuthIdentity
from src.auth.schemas import _EMAIL_PATTERN, UserLogin, UserRegister, UserResponse, UserUpdate
from src.auth.utils import hash_password, verify_password
from src.exceptions import BadRequestError, NotFoundError, is_unique_violation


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


async def build_user_response(db: AsyncSession, user: User) -> UserResponse:
    providers = await get_user_auth_providers(db, user.id)
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        created_at=user.created_at,
        has_password=user.has_password,
        auth_providers=providers,
    )


async def register_user(db: AsyncSession, payload: UserRegister) -> User:
    password_hash = await asyncio.to_thread(hash_password, payload.password)
    user = User(
        email=payload.email,
        name=payload.name,
        password_hash=password_hash,
        created_at=datetime.now(UTC).isoformat(timespec="seconds"),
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


async def authenticate_user(db: AsyncSession, payload: UserLogin) -> User:
    user = await get_user_by_email(db, payload.email)
    if user is None or not await asyncio.to_thread(
        verify_password, payload.password, user.password_hash
    ):
        raise InvalidCredentialsError()
    return user


async def authenticate_oauth_user(db: AsyncSession, identity: OAuthIdentity) -> User:
    stmt = select(UserIdentity).where(
        UserIdentity.provider == identity.provider,
        UserIdentity.provider_subject == identity.subject,
    )
    existing_identity = (await db.execute(stmt)).scalar_one_or_none()
    if existing_identity is not None:
        user = await get_user_by_id(db, existing_identity.user_id)
        if user is not None:
            return user

    email = (identity.email or "").strip().lower()
    if len(email) > MAX_EMAIL_LENGTH or not _EMAIL_PATTERN.fullmatch(email):
        raise BadRequestError(ErrorCode.INVALID_EMAIL)

    now = datetime.now(UTC).isoformat(timespec="seconds")
    user = await get_user_by_email(db, email)
    if user is not None:
        if not identity.email_verified:
            raise BadRequestError("Email must be verified by provider.")
        db.add(
            UserIdentity(
                user_id=user.id,
                provider=identity.provider,
                provider_subject=identity.subject,
                email=email,
                created_at=now,
            )
        )
        try:
            await db.commit()
        except IntegrityError as exc:
            await db.rollback()
            raise BadRequestError("Could not link provider account.") from exc
        return user

    raw_name = (identity.name or "").strip()
    fallback_name = email.split("@", 1)[0].strip()
    display_name = (raw_name or fallback_name or "ChequeMate User")[:MAX_USER_NAME_LENGTH]
    user = User(
        email=email,
        name=display_name,
        password_hash="",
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
        raise NotFoundError("Demo account is not available.")
    return user


async def update_user_profile(db: AsyncSession, user: User, payload: UserUpdate) -> User:
    if payload.new_password is not None:
        if user.password_hash:
            if not payload.current_password:
                raise BadRequestError(ErrorCode.CURRENT_PASSWORD_REQUIRED)
            if not await asyncio.to_thread(
                verify_password, payload.current_password, user.password_hash
            ):
                raise BadRequestError(ErrorCode.CURRENT_PASSWORD_INCORRECT)
        user.password_hash = await asyncio.to_thread(hash_password, payload.new_password)

    user.name = payload.name
    await db.commit()
    await db.refresh(user)
    return user
