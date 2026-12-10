import hmac
from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Request

from src.admin.config_service import get_effective_app_config
from src.auth import service
from src.auth.constants import ErrorCode, UserRole
from src.auth.models import User
from src.auth.utils import decode_access_token, password_fingerprint
from src.config import settings
from src.database import DBDep
from src.exceptions import ForbiddenError, ServiceUnavailableError, UnauthorizedError

_MAINTENANCE_SAFE_PATHS = {
    "/api/auth/me",
    "/api/auth/logout",
    "/api/auth/logout-all",
    "/api/auth/impersonation/stop",
}


@dataclass(frozen=True, slots=True)
class AuthContext:
    user: User
    impersonator: User | None = None
    remember_me: bool = False

    @property
    def is_impersonating(self) -> bool:
        return self.impersonator is not None

    @property
    def effective_actor(self) -> User:
        return self.impersonator or self.user


def _extract_token(request: Request) -> str | None:
    auth_header = request.headers.get("authorization")
    if auth_header:
        scheme, _, credentials = auth_header.partition(" ")
        if scheme.lower() == "bearer" and credentials.strip():
            return credentials.strip()
    cookie_token = request.cookies.get(settings.AUTH_COOKIE_NAME)
    if cookie_token and cookie_token.strip():
        return cookie_token.strip()
    return None


def can_impersonate(actor_role: str, target_role: str) -> bool:
    if actor_role == UserRole.ADMIN.value:
        return target_role != UserRole.ADMIN.value
    if actor_role == UserRole.DEVELOPER.value:
        return target_role == UserRole.USER.value
    return False


async def get_auth_context(request: Request, db: DBDep) -> AuthContext:
    token = _extract_token(request)
    if not token:
        raise UnauthorizedError()
    try:
        claims = decode_access_token(token)
    except ValueError as exc:
        raise UnauthorizedError() from exc

    user = await service.get_user_by_id(db, claims["user_id"])
    if user is None or user.is_active != 1:
        raise UnauthorizedError()
    token_pwd = claims.get("pwd") or ""
    if not token_pwd or not hmac.compare_digest(
        token_pwd, password_fingerprint(user.password_hash)
    ):
        raise UnauthorizedError()
    if claims.get("tv", 1) != user.token_version:
        raise UnauthorizedError()

    impersonator: User | None = None
    imp_by = claims.get("imp_by")
    if imp_by is not None:
        if imp_by == user.id:
            raise UnauthorizedError()
        actor = await service.get_user_by_id(db, imp_by)
        if actor is None or actor.is_active != 1:
            raise UnauthorizedError()
        actor_pwd = claims.get("imp_pwd") or ""
        if not actor_pwd or not hmac.compare_digest(
            actor_pwd, password_fingerprint(actor.password_hash)
        ):
            raise UnauthorizedError()
        if claims.get("imp_tv", 1) != actor.token_version:
            raise UnauthorizedError()
        if not can_impersonate(actor.role, user.role):
            raise UnauthorizedError()
        impersonator = actor

    cfg = await get_effective_app_config(db)
    if cfg.maintenance_mode:
        is_admin_session = user.role == UserRole.ADMIN.value or (
            impersonator is not None and impersonator.role == UserRole.ADMIN.value
        )
        if not is_admin_session and request.url.path not in _MAINTENANCE_SAFE_PATHS:
            raise ServiceUnavailableError(cfg.maintenance_message or ErrorCode.MAINTENANCE_MODE)

    return AuthContext(
        user=user,
        impersonator=impersonator,
        remember_me=bool(claims.get("rem", False)) and impersonator is None,
    )


AuthContextDep = Annotated[AuthContext, Depends(get_auth_context)]


async def get_current_user(ctx: AuthContextDep) -> User:
    return ctx.user


CurrentUserDep = Annotated[User, Depends(get_current_user)]


async def require_developer(ctx: AuthContextDep) -> AuthContext:
    if ctx.user.role not in (UserRole.DEVELOPER.value, UserRole.ADMIN.value):
        raise ForbiddenError(ErrorCode.FORBIDDEN)
    return ctx


async def require_admin(ctx: AuthContextDep) -> AuthContext:
    if ctx.is_impersonating or ctx.user.role != UserRole.ADMIN.value:
        raise ForbiddenError(ErrorCode.FORBIDDEN)
    return ctx


DeveloperContextDep = Annotated[AuthContext, Depends(require_developer)]
AdminContextDep = Annotated[AuthContext, Depends(require_admin)]
