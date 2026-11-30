from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.auth.constants import DEMO_USER_EMAIL, DEMO_USER_NAME, DEMO_USER_PASSWORD, ErrorCode
from src.auth.exceptions import DuplicateEmailError, InvalidCredentialsError
from src.auth.models import User
from src.auth.schemas import UserLogin, UserRegister, UserUpdate
from src.auth.utils import hash_password, verify_password
from src.exceptions import BadRequestError


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    return await db.get(User, user_id)


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    stmt = select(User).where(User.email == email.strip().lower())
    res = await db.execute(stmt)
    return res.scalar_one_or_none()


async def register_user(db: AsyncSession, payload: UserRegister) -> User:
    user = User(
        email=payload.email,
        name=payload.name,
        password_hash=hash_password(payload.password),
        created_at=datetime.now(UTC).isoformat(timespec="seconds"),
    )
    db.add(user)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if "UNIQUE" in str(exc.orig).upper():
            raise DuplicateEmailError() from exc
        raise BadRequestError("Invalid registration details.") from exc
    await db.refresh(user)
    return user


async def authenticate_user(db: AsyncSession, payload: UserLogin) -> User:
    user = await get_user_by_email(db, payload.email)
    if user is None or not verify_password(payload.password, user.password_hash):
        raise InvalidCredentialsError()
    return user


async def login_demo_user(db: AsyncSession) -> User:
    user = await get_user_by_email(db, DEMO_USER_EMAIL)
    if user is not None:
        return user

    user = User(
        email=DEMO_USER_EMAIL,
        name=DEMO_USER_NAME,
        password_hash=hash_password(DEMO_USER_PASSWORD),
        created_at=datetime.now(UTC).isoformat(timespec="seconds"),
    )
    db.add(user)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        existing = await get_user_by_email(db, DEMO_USER_EMAIL)
        if existing is not None:
            return existing
        raise
    await db.refresh(user)
    return user


async def update_user_profile(db: AsyncSession, user: User, payload: UserUpdate) -> User:
    if payload.new_password is not None:
        if not payload.current_password or not verify_password(
            payload.current_password, user.password_hash
        ):
            raise BadRequestError(ErrorCode.CURRENT_PASSWORD_INCORRECT)
        user.password_hash = hash_password(payload.new_password)

    user.name = payload.name
    await db.commit()
    await db.refresh(user)
    return user
