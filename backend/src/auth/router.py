import hmac
import logging

import httpx
from fastapi import APIRouter, Request, Response, status
from fastapi.responses import RedirectResponse

from src.auth import oauth, service
from src.auth.dependencies import CurrentUserDep
from src.auth.models import User
from src.auth.schemas import (
    AuthProvidersResponse,
    AuthResponse,
    UserLogin,
    UserRegister,
    UserResponse,
    UserUpdate,
)
from src.auth.utils import create_access_token
from src.config import settings
from src.database import DBDep
from src.exceptions import BadRequestError, NotFoundError
from src.models import ErrorResponse, OkResponse

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/auth",
    tags=["auth"],
)


def _set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=token,
        max_age=settings.AUTH_TOKEN_TTL_SECONDS,
        httponly=True,
        samesite="lax",
        secure=settings.AUTH_COOKIE_SECURE,
        path="/",
    )


async def _issue_session_response(
    response: Response,
    db: DBDep,
    user: User,
) -> AuthResponse:
    token = create_access_token(user.id, user.email, user.password_hash)
    _set_session_cookie(response, token)
    return AuthResponse(user=await service.build_user_response(db, user), token=token)


def _oauth_error_redirect(reason: str, *, clear_cookie: bool = False) -> RedirectResponse:
    resp = RedirectResponse(
        f"{settings.public_app_origin}/login?oauth_error={reason}",
        status_code=status.HTTP_303_SEE_OTHER,
    )
    if clear_cookie:
        resp.delete_cookie(key=oauth.OAUTH_STATE_COOKIE_NAME, path="/api/auth/oauth")
    return resp


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    summary="Create a user account",
    description="Registers a new user account and starts an authenticated session.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Validation error"},
        status.HTTP_409_CONFLICT: {"model": ErrorResponse, "description": "Email already exists"},
    },
)
async def register(
    payload: UserRegister,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    user = await service.register_user(db, payload)
    return await _issue_session_response(response, db, user)


@router.post(
    "/login",
    status_code=status.HTTP_200_OK,
    summary="Sign in",
    description="Authenticates an existing user and starts an authenticated session.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Validation error"},
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Invalid credentials",
        },
    },
)
async def login(
    payload: UserLogin,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    user = await service.authenticate_user(db, payload)
    return await _issue_session_response(response, db, user)


@router.post(
    "/demo",
    status_code=status.HTTP_200_OK,
    summary="Sign in to demo account",
    description="Starts an authenticated session for the seeded Demo User account.",
)
async def login_demo(
    db: DBDep,
    response: Response,
) -> AuthResponse:
    if settings.ENVIRONMENT != "local" or not settings.ENABLE_DEMO_LOGIN:
        raise NotFoundError()
    user = await service.login_demo_user(db)
    return await _issue_session_response(response, db, user)


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Sign out",
    description="Clears the authenticated session cookie.",
)
async def logout(response: Response) -> OkResponse:
    response.delete_cookie(key=settings.AUTH_COOKIE_NAME, path="/")
    return OkResponse()


@router.get(
    "/me",
    status_code=status.HTTP_200_OK,
    summary="Get current user",
    description="Returns the profile of the authenticated user.",
    responses={
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Authentication required",
        },
    },
)
async def get_me(current_user: CurrentUserDep, db: DBDep) -> UserResponse:
    return await service.build_user_response(db, current_user)


@router.put(
    "/profile",
    status_code=status.HTTP_200_OK,
    summary="Update current user profile",
    description="Updates the authenticated user's display name and optionally password.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Validation error"},
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Authentication required",
        },
    },
)
async def update_profile(
    payload: UserUpdate,
    current_user: CurrentUserDep,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    updated = await service.update_user_profile(db, current_user, payload)
    return await _issue_session_response(response, db, updated)


@router.get(
    "/providers",
    status_code=status.HTTP_200_OK,
    summary="List configured OAuth providers",
    description="Reports whether Google sign-in is configured.",
)
async def get_auth_providers() -> AuthProvidersResponse:
    return AuthProvidersResponse(google=settings.google_oauth_enabled)


@router.get(
    "/oauth/{provider}/start",
    summary="Start OAuth sign-in",
    description="Redirects the browser to Google to authorize sign-in.",
)
async def oauth_start(provider: oauth.OAuthProvider) -> RedirectResponse:
    origin = settings.public_app_origin
    if not settings.google_oauth_enabled:
        return RedirectResponse(
            f"{origin}/login?oauth_error=not_configured",
            status_code=status.HTTP_302_FOUND,
        )
    url, cookie_value = oauth.build_google_authorize_url(
        f"{origin}/api/auth/oauth/{provider}/callback"
    )
    resp = RedirectResponse(url, status_code=status.HTTP_302_FOUND)
    resp.set_cookie(
        key=oauth.OAUTH_STATE_COOKIE_NAME,
        value=cookie_value,
        max_age=oauth.OAUTH_STATE_TTL_SECONDS,
        httponly=True,
        samesite="lax",
        secure=settings.AUTH_COOKIE_SECURE,
        path="/api/auth/oauth",
    )
    return resp


@router.get(
    "/oauth/google/callback",
    summary="Google OAuth callback",
    description="Exchanges Google authorization code, verifies ID token, and sets session.",
)
async def google_oauth_callback(
    request: Request,
    db: DBDep,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
) -> RedirectResponse:
    if error:
        reason = "cancelled" if error == "access_denied" else "failed"
        return _oauth_error_redirect(reason, clear_cookie=True)
    if not code or not state:
        return _oauth_error_redirect("failed", clear_cookie=True)

    try:
        state_claims = oauth.verify_oauth_state_token(state, "google")
        raw_cookie = request.cookies.get(oauth.OAUTH_STATE_COOKIE_NAME)
        if not raw_cookie:
            raise oauth.OAuthError("Missing OAuth state cookie.")
        cookie_data = oauth.decode_oauth_cookie(raw_cookie)
        if not cookie_data["csrf"] or not hmac.compare_digest(
            str(state_claims.get("c") or ""), cookie_data["csrf"]
        ):
            raise oauth.OAuthError("OAuth CSRF mismatch.")
        if not hmac.compare_digest(str(state_claims.get("n") or ""), cookie_data["nonce"]):
            raise oauth.OAuthError("OAuth nonce mismatch.")

        identity = await oauth.exchange_google_code(
            code,
            cookie_data["code_verifier"],
            f"{settings.public_app_origin}/api/auth/oauth/google/callback",
            cookie_data["nonce"],
        )
        user = await service.authenticate_oauth_user(db, identity)
    except (oauth.OAuthError, BadRequestError, httpx.HTTPError) as exc:
        logger.warning("Google OAuth callback failed: %s", exc)
        return _oauth_error_redirect("failed", clear_cookie=True)

    token = create_access_token(user.id, user.email, user.password_hash)
    resp = RedirectResponse(
        f"{settings.public_app_origin}/",
        status_code=status.HTTP_303_SEE_OTHER,
    )
    _set_session_cookie(resp, token)
    resp.delete_cookie(key=oauth.OAUTH_STATE_COOKIE_NAME, path="/api/auth/oauth")
    return resp
