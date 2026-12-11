import asyncio
import hmac
import logging
from typing import Literal

import httpx
from fastapi import APIRouter, BackgroundTasks, Request, Response, status
from fastapi.responses import RedirectResponse

from src.admin.config_service import get_effective_app_config, record_audit_log
from src.auth import oauth, password_reset, service
from src.auth.constants import ErrorCode, UserRole
from src.auth.dependencies import AuthContextDep, get_auth_context
from src.auth.models import User
from src.auth.schemas import (
    AccountDeletePayload,
    AuthProvidersResponse,
    AuthResponse,
    ForgotPasswordPayload,
    PublicAppStatus,
    ResetPasswordPayload,
    UserLogin,
    UserRegister,
    UserResponse,
    UserUpdate,
)
from src.auth.utils import create_access_token, verify_password
from src.config import settings
from src.database import DBDep
from src.exceptions import (
    BadRequestError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
    ServiceUnavailableError,
    UnauthorizedError,
)
from src.models import ErrorResponse, OkResponse
from src.system.service import count_active_admins, delete_user_data

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/auth",
    tags=["auth"],
)

app_status_router = APIRouter(
    prefix="/api",
    tags=["auth"],
)


def set_session_cookie(
    response: Response,
    token: str,
    *,
    max_age: int | None = None,
    remember_me: bool = False,
) -> None:
    effective_max_age = (
        max_age
        if max_age is not None
        else (settings.AUTH_REMEMBER_TTL_SECONDS if remember_me else None)
    )
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=token,
        max_age=effective_max_age,
        httponly=True,
        samesite="lax",
        secure=settings.AUTH_COOKIE_SECURE,
        path="/",
    )


async def _issue_session_response(
    response: Response,
    db: DBDep,
    user: User,
    *,
    remember_me: bool = False,
) -> AuthResponse:
    token = create_access_token(
        user.id,
        user.email,
        user.password_hash,
        token_version=user.token_version,
        role=user.role,
        remember_me=remember_me,
    )
    set_session_cookie(response, token, remember_me=remember_me)
    return AuthResponse(
        user=await service.build_user_response(db, user),
        token=token,
        remember_me=remember_me,
    )


def _oauth_error_redirect(
    reason: str, *, clear_cookie: bool = False, page: str = "/login"
) -> RedirectResponse:
    resp = RedirectResponse(
        f"{settings.public_app_origin}{page}?oauth_error={reason}",
        status_code=status.HTTP_303_SEE_OTHER,
    )
    if clear_cookie:
        resp.delete_cookie(key=oauth.OAUTH_STATE_COOKIE_NAME, path="/api/auth/oauth")
    return resp


@app_status_router.get(
    "/app-status",
    status_code=status.HTTP_200_OK,
    summary="Public application status",
    description="Returns maintenance mode, announcement banner, and signup availability.",
)
async def get_app_status(db: DBDep) -> PublicAppStatus:
    cfg = await get_effective_app_config(db)
    return PublicAppStatus(
        maintenance_mode=cfg.maintenance_mode,
        maintenance_message=cfg.maintenance_message,
        announcement_enabled=cfg.announcement_enabled,
        announcement_text=cfg.announcement_text,
        announcement_status=cfg.announcement_status,
        allow_registration=cfg.allow_registration,
        demo_login=settings.ENVIRONMENT == "local" and cfg.enable_demo_login,
    )


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    summary="Create a user account",
    description="Registers a new user account and starts an authenticated session.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Validation error"},
        status.HTTP_403_FORBIDDEN: {
            "model": ErrorResponse,
            "description": "Registration disabled",
        },
        status.HTTP_409_CONFLICT: {"model": ErrorResponse, "description": "Email already exists"},
    },
)
async def register(
    payload: UserRegister,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    cfg = await get_effective_app_config(db)
    if cfg.maintenance_mode:
        raise ServiceUnavailableError(cfg.maintenance_message or ErrorCode.MAINTENANCE_MODE)
    if not cfg.allow_registration:
        raise ForbiddenError(ErrorCode.REGISTRATION_DISABLED)
    user = await service.register_user(db, payload)
    return await _issue_session_response(response, db, user, remember_me=payload.remember_me)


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
        status.HTTP_403_FORBIDDEN: {"model": ErrorResponse, "description": "Account suspended"},
    },
)
async def login(
    payload: UserLogin,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    cfg = await get_effective_app_config(db)
    user = await service.authenticate_user(
        db,
        payload,
        maintenance_mode=cfg.maintenance_mode,
        maintenance_message=cfg.maintenance_message or ErrorCode.MAINTENANCE_MODE,
    )
    return await _issue_session_response(response, db, user, remember_me=payload.remember_me)


@router.post(
    "/demo",
    status_code=status.HTTP_200_OK,
    summary="Sign in to demo account",
    description="Starts an authenticated session for the seeded demo account.",
)
async def login_demo(
    db: DBDep,
    response: Response,
) -> AuthResponse:
    cfg = await get_effective_app_config(db)
    if settings.ENVIRONMENT != "local" or not cfg.enable_demo_login:
        raise NotFoundError()
    if cfg.maintenance_mode:
        raise ServiceUnavailableError(cfg.maintenance_message or ErrorCode.MAINTENANCE_MODE)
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


@router.post(
    "/logout-all",
    status_code=status.HTTP_200_OK,
    summary="Sign out all devices",
    description="Increments token_version to revoke all active sessions and clears the cookie.",
    responses={
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Authentication required",
        },
        status.HTTP_403_FORBIDDEN: {
            "model": ErrorResponse,
            "description": "Cannot revoke all sessions while impersonating",
        },
    },
)
async def logout_all(
    ctx: AuthContextDep,
    db: DBDep,
    response: Response,
) -> OkResponse:
    if ctx.is_impersonating:
        raise ForbiddenError("Cannot sign out other sessions while impersonating.")
    if service.is_demo_account(ctx.user):
        raise ForbiddenError("The demo account can't be changed.")
    await service.revoke_all_user_sessions(db, ctx.user)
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
async def get_me(ctx: AuthContextDep, db: DBDep) -> UserResponse:
    return await service.build_user_response(db, ctx.user, impersonator=ctx.impersonator)


@router.post(
    "/forgot-password",
    status_code=status.HTTP_200_OK,
    summary="Request a password reset email",
    description="Always returns the same response so it can't reveal whether an account exists.",
)
async def forgot_password(
    payload: ForgotPasswordPayload,
    background: BackgroundTasks,
    db: DBDep,
) -> OkResponse:
    if not password_reset.password_reset_enabled():
        raise NotFoundError()
    outgoing = await password_reset.request_password_reset(db, payload.email)
    if outgoing is not None:
        background.add_task(password_reset.send_reset_email, *outgoing)
    return OkResponse()


@router.post(
    "/reset-password",
    status_code=status.HTTP_200_OK,
    summary="Set a new password from a reset link",
    description="Single-use token; signs out every existing session.",
)
async def reset_password(payload: ResetPasswordPayload, db: DBDep) -> OkResponse:
    if not password_reset.password_reset_enabled():
        raise NotFoundError()
    await password_reset.reset_password(db, payload.token, payload.new_password)
    return OkResponse()


@router.delete(
    "/me",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete my account",
    description="Deletes the signed-in user and all their data. Requires password or typed DELETE.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Not confirmed"},
        status.HTTP_403_FORBIDDEN: {"model": ErrorResponse, "description": "Not allowed"},
    },
)
async def delete_me(payload: AccountDeletePayload, ctx: AuthContextDep, db: DBDep) -> Response:
    user = ctx.user
    if ctx.is_impersonating:
        raise ForbiddenError("You can't delete an account while impersonating.")
    if service.is_demo_account(user):
        raise ForbiddenError("The demo account can't be deleted.")
    if user.has_password:
        if not payload.password or not await asyncio.to_thread(
            verify_password, payload.password, user.password_hash
        ):
            raise BadRequestError("That password isn't right.")
    elif (payload.confirm or "").strip() != "DELETE":
        raise BadRequestError("Type DELETE to confirm.")
    if user.role == UserRole.ADMIN.value and user.is_active == 1:
        if await count_active_admins(db) <= 1:
            raise ForbiddenError("At least one active administrator account must remain.")

    user_id, email = user.id, user.email
    await record_audit_log(
        db,
        actor=user,
        action="account.delete",
        target_type="user",
        target_id=user_id,
        summary=f"Deleted own account {email}",
        details={"email": email},
    )
    await db.flush()
    await delete_user_data(db, user_id)
    await db.commit()
    resp = Response(status_code=status.HTTP_204_NO_CONTENT)
    resp.delete_cookie(key=settings.AUTH_COOKIE_NAME, path="/")
    return resp


@router.delete(
    "/oauth/google",
    status_code=status.HTTP_200_OK,
    summary="Disconnect Google sign-in",
    description="Removes the linked Google identity. Requires a password on the account.",
)
async def unlink_google(ctx: AuthContextDep, db: DBDep) -> OkResponse:
    if ctx.is_impersonating:
        raise ForbiddenError("You can't change sign-in methods while impersonating.")
    if service.is_demo_account(ctx.user):
        raise ForbiddenError("The demo account can't be changed.")
    if not ctx.user.has_password:
        raise BadRequestError("Add a password before disconnecting Google.")
    await service.unlink_oauth_identity(db, ctx.user, "google")
    return OkResponse()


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
        status.HTTP_403_FORBIDDEN: {
            "model": ErrorResponse,
            "description": "Cannot edit credentials while impersonating",
        },
    },
)
async def update_profile(
    payload: UserUpdate,
    ctx: AuthContextDep,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    if ctx.is_impersonating:
        raise ForbiddenError("Cannot modify account credentials while impersonating.")
    updated = await service.update_user_profile(db, ctx.user, payload)
    return await _issue_session_response(response, db, updated, remember_me=ctx.remember_me)


@router.post(
    "/impersonation/stop",
    status_code=status.HTTP_200_OK,
    summary="Stop impersonating user",
    description="Restores the original administrator or developer session.",
)
async def stop_impersonation(
    ctx: AuthContextDep,
    db: DBDep,
    response: Response,
) -> AuthResponse:
    if ctx.impersonator is None:
        raise BadRequestError("No active impersonation session.")
    actor = ctx.impersonator
    await record_audit_log(
        db,
        actor=actor,
        action="impersonation.stop",
        target_type="user",
        target_id=ctx.user.id,
        summary=f"Stopped impersonating {ctx.user.email}",
        details={"target_email": ctx.user.email, "target_role": ctx.user.role},
        commit=True,
    )
    return await _issue_session_response(response, db, actor)


@router.get(
    "/providers",
    status_code=status.HTTP_200_OK,
    summary="List configured auth providers and flags",
    description="Reports Google OAuth, demo login, registration, and maintenance flags.",
)
async def get_auth_providers(db: DBDep) -> AuthProvidersResponse:
    cfg = await get_effective_app_config(db)
    return AuthProvidersResponse(
        google=settings.google_oauth_enabled,
        password_reset=password_reset.password_reset_enabled(),
        demo_login=settings.ENVIRONMENT == "local" and cfg.enable_demo_login,
        allow_registration=cfg.allow_registration,
        maintenance_mode=cfg.maintenance_mode,
        maintenance_message=cfg.maintenance_message,
    )


@router.get(
    "/oauth/{provider}/start",
    summary="Start OAuth sign-in",
    description="Redirects the browser to Google to authorize sign-in.",
)
async def oauth_start(
    provider: oauth.OAuthProvider,
    request: Request,
    db: DBDep,
    remember_me: bool = False,
    intent: Literal["signin", "signup", "link"] = "signin",
) -> RedirectResponse:
    origin = settings.public_app_origin
    page = {"signup": "/register", "link": "/"}.get(intent, "/login")
    if not settings.google_oauth_enabled:
        return RedirectResponse(
            f"{origin}{page}?oauth_error=not_configured", status_code=status.HTTP_302_FOUND
        )
    link_user_id: int | None = None
    if intent == "link":
        try:
            ctx = await get_auth_context(request, db)
        except ServiceUnavailableError:
            return _oauth_error_redirect("maintenance", page=page)
        except UnauthorizedError:
            return _oauth_error_redirect("failed")
        if ctx.user.role == UserRole.ADMIN.value:
            page = "/admin"
        if ctx.is_impersonating:
            return _oauth_error_redirect("link_impersonating", page=page)
        if service.is_demo_account(ctx.user):
            return _oauth_error_redirect("demo_locked", page=page)
        link_user_id = ctx.user.id
    elif intent == "signup":
        cfg = await get_effective_app_config(db)
        if cfg.maintenance_mode:
            return _oauth_error_redirect("maintenance", page=page)
        if not cfg.allow_registration:
            return _oauth_error_redirect("registration_closed", page=page)
    url, cookie_value = oauth.build_google_authorize_url(
        f"{origin}/api/auth/oauth/{provider}/callback",
        remember_me=remember_me,
        link_user_id=link_user_id,
        return_to=page,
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
    page = "/login"
    raw_state_cookie = request.cookies.get(oauth.OAUTH_STATE_COOKIE_NAME)
    if raw_state_cookie:
        try:
            page = oauth.decode_oauth_cookie(raw_state_cookie)["return_to"]
        except oauth.OAuthError:
            page = "/login"
    if error:
        reason = "cancelled" if error == "access_denied" else "failed"
        return _oauth_error_redirect(reason, clear_cookie=True, page=page)
    if not code or not state:
        return _oauth_error_redirect("failed", clear_cookie=True, page=page)

    try:
        cfg = await get_effective_app_config(db)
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
        if cookie_data["link_user_id"] is not None:
            ctx = await get_auth_context(request, db)
            if ctx.is_impersonating or ctx.user.id != cookie_data["link_user_id"]:
                raise oauth.OAuthError("Link session changed.")
            if service.is_demo_account(ctx.user):
                return _oauth_error_redirect("demo_locked", clear_cookie=True, page=page)
            await service.link_oauth_identity(db, ctx.user, identity)
            dest = "/admin" if ctx.user.role == UserRole.ADMIN.value else "/"
            resp = RedirectResponse(
                f"{settings.public_app_origin}{dest}?oauth_linked=google",
                status_code=status.HTTP_303_SEE_OTHER,
            )
            resp.delete_cookie(key=oauth.OAUTH_STATE_COOKIE_NAME, path="/api/auth/oauth")
            return resp
        user = await service.authenticate_oauth_user(
            db,
            identity,
            allow_registration=cfg.allow_registration,
            maintenance_mode=cfg.maintenance_mode,
            maintenance_message=cfg.maintenance_message or ErrorCode.MAINTENANCE_MODE,
        )
    except ForbiddenError as exc:
        reason = (
            "suspended"
            if exc.detail == ErrorCode.ACCOUNT_SUSPENDED
            else "registration_closed"
        )
        return _oauth_error_redirect(reason, clear_cookie=True, page=page)
    except service.OAuthLinkError as exc:
        return _oauth_error_redirect(exc.reason, clear_cookie=True, page=page)
    except ConflictError:
        return _oauth_error_redirect("account_exists", clear_cookie=True, page=page)
    except ServiceUnavailableError:
        return _oauth_error_redirect("maintenance", clear_cookie=True, page=page)
    except (oauth.OAuthError, BadRequestError, UnauthorizedError, httpx.HTTPError) as exc:
        logger.warning("Google OAuth callback failed: %s", exc)
        return _oauth_error_redirect("failed", clear_cookie=True, page=page)

    remember_me = bool(cookie_data.get("remember_me", False))
    token = create_access_token(
        user.id,
        user.email,
        user.password_hash,
        token_version=user.token_version,
        role=user.role,
        remember_me=remember_me,
    )
    dest = "/admin" if user.role == UserRole.ADMIN.value else "/"
    resp = RedirectResponse(
        f"{settings.public_app_origin}{dest}",
        status_code=status.HTTP_303_SEE_OTHER,
    )
    set_session_cookie(resp, token, remember_me=remember_me)
    resp.delete_cookie(key=oauth.OAUTH_STATE_COOKIE_NAME, path="/api/auth/oauth")
    return resp
