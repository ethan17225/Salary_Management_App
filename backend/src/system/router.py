from typing import Annotated

from fastapi import APIRouter, Query, Response, status

from src.auth import service as auth_service
from src.auth.constants import IMPERSONATION_TOKEN_TTL_SECONDS, UserRole
from src.auth.dependencies import DeveloperContextDep
from src.auth.router import set_session_cookie
from src.auth.schemas import AuthResponse
from src.auth.utils import create_access_token
from src.database import DBDep
from src.models import ErrorResponse, OkResponse
from src.system import service
from src.system.schemas import SystemUserCreate, SystemUserSummary, SystemUserUpdate

router = APIRouter(prefix="/api/system", tags=["system"])


@router.get(
    "/users",
    status_code=status.HTTP_200_OK,
    summary="List system users",
    description="Returns all accounts with role, activity, and workspace counts (developer/admin).",
)
async def list_users(
    db: DBDep,
    _ctx: DeveloperContextDep,
    role: Annotated[UserRole | None, Query()] = None,
    is_active: Annotated[bool | None, Query()] = None,
    q: Annotated[str | None, Query()] = None,
) -> list[SystemUserSummary]:
    return await service.list_system_users(db, role=role, is_active=is_active, q=q)


@router.post(
    "/users",
    status_code=status.HTTP_201_CREATED,
    summary="Create a user account",
    description="Creates a new account with the requested role (developers cannot create ADMIN).",
    responses={
        status.HTTP_403_FORBIDDEN: {"model": ErrorResponse},
        status.HTTP_409_CONFLICT: {"model": ErrorResponse},
    },
)
async def create_user(
    payload: SystemUserCreate,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> SystemUserSummary:
    return await service.create_system_user(db, ctx, payload)


@router.put(
    "/users/{user_id}",
    status_code=status.HTTP_200_OK,
    summary="Update a user account",
    description="Updates user profile, role, active state, or resets password.",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse},
        status.HTTP_403_FORBIDDEN: {"model": ErrorResponse},
        status.HTTP_404_NOT_FOUND: {"model": ErrorResponse},
        status.HTTP_409_CONFLICT: {"model": ErrorResponse},
    },
)
async def update_user(
    user_id: int,
    payload: SystemUserUpdate,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> SystemUserSummary:
    return await service.update_system_user(db, ctx, user_id, payload)


@router.post(
    "/users/{user_id}/revoke-sessions",
    status_code=status.HTTP_200_OK,
    summary="Revoke user sessions",
    description="Increments token_version to invalidate all active JWT cookies/tokens for a user.",
)
async def revoke_user_sessions(
    user_id: int,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> SystemUserSummary:
    return await service.revoke_user_sessions(db, ctx, user_id)


@router.delete(
    "/users/{user_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a user account",
    description="Deletes a user and all owned data in FK-safe order.",
)
async def delete_user(
    user_id: int,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> OkResponse:
    await service.delete_system_user(db, ctx, user_id)
    return OkResponse()


@router.post(
    "/users/{user_id}/impersonate",
    status_code=status.HTTP_200_OK,
    summary="Impersonate a user",
    description="Issues a short-lived impersonation session cookie (ADMIN->USER/DEV, DEV->USER).",
)
async def impersonate_user(
    user_id: int,
    db: DBDep,
    ctx: DeveloperContextDep,
    response: Response,
) -> AuthResponse:
    target = await service.validate_impersonation_target(db, ctx, user_id)
    token = create_access_token(
        target.id,
        target.email,
        target.password_hash,
        token_version=target.token_version,
        role=target.role,
        impersonated_by=ctx.user.id,
        actor_token_version=ctx.user.token_version,
        actor_password_hash=ctx.user.password_hash,
        ttl_seconds=IMPERSONATION_TOKEN_TTL_SECONDS,
    )
    set_session_cookie(response, token, max_age=IMPERSONATION_TOKEN_TTL_SECONDS)
    return AuthResponse(
        user=await auth_service.build_user_response(db, target, impersonator=ctx.user),
        token=token,
    )
