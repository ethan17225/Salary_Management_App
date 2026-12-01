import hmac
from typing import Annotated

from fastapi import Depends, Request

from src.auth import service
from src.auth.models import User
from src.auth.utils import decode_access_token, password_fingerprint
from src.config import settings
from src.database import DBDep
from src.exceptions import UnauthorizedError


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


async def get_current_user(request: Request, db: DBDep) -> User:
    token = _extract_token(request)
    if not token:
        raise UnauthorizedError()
    try:
        claims = decode_access_token(token)
    except ValueError as exc:
        raise UnauthorizedError() from exc

    user = await service.get_user_by_id(db, claims["user_id"])
    if user is None:
        raise UnauthorizedError()
    token_pwd = claims.get("pwd") or ""
    if not token_pwd or not hmac.compare_digest(
        token_pwd, password_fingerprint(user.password_hash)
    ):
        raise UnauthorizedError()
    return user


CurrentUserDep = Annotated[User, Depends(get_current_user)]
