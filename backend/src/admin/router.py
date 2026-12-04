from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query, Response, status

from src.admin import service
from src.admin.schemas import (
    AdminAppConfigResponse,
    AdminAppConfigUpdate,
    AdminOverviewResponse,
    AdminUserWorkspaceResponse,
    AuditLogEntry,
    ClearUserLogsResponse,
    RevokeAllSessionsResponse,
)
from src.auth.dependencies import AdminContextDep
from src.database import DBDep
from src.models import ErrorResponse, OkResponse

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get(
    "/overview",
    status_code=status.HTTP_200_OK,
    summary="Admin platform overview",
    description="Returns platform-wide user, finance, pipeline, health, and audit statistics.",
)
async def get_overview(db: DBDep, _ctx: AdminContextDep) -> AdminOverviewResponse:
    return await service.get_admin_overview(db)


@router.get(
    "/config",
    status_code=status.HTTP_200_OK,
    summary="Get runtime app controls",
    description="Returns effective runtime configuration and overridden keys.",
)
async def get_config(db: DBDep, _ctx: AdminContextDep) -> AdminAppConfigResponse:
    return await service.get_admin_config(db)


@router.put(
    "/config",
    status_code=status.HTTP_200_OK,
    summary="Update runtime app controls",
    description="Persists live app, feature flag, announcement, and pipeline overrides.",
)
async def update_config(
    payload: AdminAppConfigUpdate,
    db: DBDep,
    ctx: AdminContextDep,
) -> AdminAppConfigResponse:
    return await service.update_admin_config(db, ctx.user, payload)


@router.post(
    "/config/reset",
    status_code=status.HTTP_200_OK,
    summary="Reset runtime app controls",
    description="Clears all app_settings overrides back to environment defaults.",
)
async def reset_config(db: DBDep, ctx: AdminContextDep) -> AdminAppConfigResponse:
    return await service.reset_admin_config(db, ctx.user)


@router.get(
    "/users/{user_id}/workspace",
    status_code=status.HTTP_200_OK,
    summary="Inspect user workspace",
    description="Returns a user's sources, paycheques, allocations, settings, and telemetry.",
    responses={status.HTTP_404_NOT_FOUND: {"model": ErrorResponse}},
)
async def inspect_user_workspace(
    user_id: int, db: DBDep, _ctx: AdminContextDep
) -> AdminUserWorkspaceResponse:
    return await service.get_user_workspace(db, user_id)


@router.delete(
    "/users/{user_id}/paycheques/{paycheque_id}",
    status_code=status.HTTP_200_OK,
    summary="Support-delete a user paycheque",
)
async def admin_delete_paycheque(
    user_id: int, paycheque_id: int, db: DBDep, ctx: AdminContextDep
) -> OkResponse:
    await service.delete_user_paycheque(db, ctx.user, user_id, paycheque_id)
    return OkResponse()


@router.delete(
    "/users/{user_id}/sources/{source_id}",
    status_code=status.HTTP_200_OK,
    summary="Support-delete a user source",
)
async def admin_delete_source(
    user_id: int, source_id: int, db: DBDep, ctx: AdminContextDep
) -> OkResponse:
    await service.delete_user_source(db, ctx.user, user_id, source_id)
    return OkResponse()


@router.delete(
    "/users/{user_id}/allocation-rules/{rule_id}",
    status_code=status.HTTP_200_OK,
    summary="Support-delete a user allocation rule",
)
async def admin_delete_allocation_rule(
    user_id: int, rule_id: int, db: DBDep, ctx: AdminContextDep
) -> OkResponse:
    await service.delete_user_allocation_rule(db, ctx.user, user_id, rule_id)
    return OkResponse()


@router.post(
    "/users/{user_id}/clear-logs",
    status_code=status.HTTP_200_OK,
    summary="Clear all logs for a user",
)
async def admin_clear_user_logs(
    user_id: int, db: DBDep, ctx: AdminContextDep
) -> ClearUserLogsResponse:
    imp_cnt, batch_cnt = await service.clear_user_logs(db, ctx.user, user_id)
    return ClearUserLogsResponse(deleted_import_logs=imp_cnt, deleted_batch_logs=batch_cnt)


@router.get(
    "/audit-logs",
    status_code=status.HTTP_200_OK,
    summary="List admin audit logs",
)
async def get_audit_logs(
    db: DBDep,
    _ctx: AdminContextDep,
    limit: Annotated[int, Query(ge=1, le=500)] = 100,
    action: Annotated[str | None, Query()] = None,
    target_type: Annotated[str | None, Query()] = None,
    actor_user_id: Annotated[int | None, Query(ge=1)] = None,
    q: Annotated[str | None, Query()] = None,
) -> list[AuditLogEntry]:
    return await service.list_audit_logs(
        db,
        limit=limit,
        action=action,
        target_type=target_type,
        actor_user_id=actor_user_id,
        q=q,
    )


@router.get(
    "/audit-logs/export.csv",
    status_code=status.HTTP_200_OK,
    summary="Export admin audit logs as CSV",
)
async def export_audit_logs_csv(
    db: DBDep,
    _ctx: AdminContextDep,
    action: Annotated[str | None, Query()] = None,
    target_type: Annotated[str | None, Query()] = None,
    actor_user_id: Annotated[int | None, Query(ge=1)] = None,
    q: Annotated[str | None, Query()] = None,
) -> Response:
    csv_body = await service.build_audit_csv(
        db,
        action=action,
        target_type=target_type,
        actor_user_id=actor_user_id,
        q=q,
    )
    filename = f"chequemate-audit-logs-{date.today().isoformat()}.csv"
    return Response(
        content=csv_body,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post(
    "/sessions/revoke-all",
    status_code=status.HTTP_200_OK,
    summary="Revoke all non-admin sessions",
)
async def revoke_all_sessions(
    db: DBDep, ctx: AdminContextDep
) -> RevokeAllSessionsResponse:
    count = await service.revoke_all_non_admin_sessions(db, ctx.user)
    return RevokeAllSessionsResponse(revoked_users_count=count)
