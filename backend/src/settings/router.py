from datetime import date

from fastapi import APIRouter, status
from fastapi.responses import JSONResponse

from src.auth.dependencies import AuthContextDep, CurrentUserDep
from src.database import DBDep
from src.models import ErrorResponse, OkResponse
from src.settings import service
from src.settings.schemas import CurrencyUpdate, GoalUpdate, StateResponse

router = APIRouter(
    prefix="/api",
    tags=["settings"],
)


@router.get(
    "/state",
    status_code=status.HTTP_200_OK,
    summary="Get full application state",
    description="Returns all sources, paycheques, and settings in a single snapshot.",
)
async def get_state(db: DBDep, ctx: AuthContextDep) -> StateResponse:
    return await service.get_full_state(db, ctx.user, impersonator=ctx.impersonator)


@router.put(
    "/settings",
    status_code=status.HTTP_200_OK,
    summary="Update annual income goal(s)",
    description=(
        "Sets or clears annual income goals in cents: per-year (`year` + `goal`), "
        "batch (`goals` map of year -> amount), or legacy un-yeared (`goal`)."
    ),
    responses={
        status.HTTP_400_BAD_REQUEST: {
            "model": ErrorResponse,
            "description": "Validation error",
        },
    },
)
async def update_settings(
    payload: GoalUpdate, db: DBDep, current_user: CurrentUserDep
) -> OkResponse:
    await service.update_goal(db, payload, current_user.id)
    return OkResponse()


@router.get(
    "/export/account.json",
    status_code=status.HTTP_200_OK,
    summary="Download a full account backup",
    description="Versioned JSON with profile, settings, sources, aliases, rules, and paycheques.",
)
async def export_account_backup(db: DBDep, ctx: AuthContextDep) -> JSONResponse:
    backup = await service.build_account_backup(db, ctx.user, actor=ctx.effective_actor)
    filename = f"chequemate-backup-{date.today().isoformat()}.json"
    return JSONResponse(
        content=backup, headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@router.put(
    "/settings/currency",
    status_code=status.HTTP_200_OK,
    summary="Set display currency",
    description="Display-only currency for formatting amounts. Stored cents are never converted.",
)
async def update_currency(
    payload: CurrencyUpdate, db: DBDep, current_user: CurrentUserDep
) -> OkResponse:
    await service.update_currency(db, payload, current_user.id)
    return OkResponse()

