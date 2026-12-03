from fastapi import APIRouter, status

from src.auth.dependencies import CurrentUserDep
from src.database import DBDep
from src.models import ErrorResponse, OkResponse
from src.settings import service
from src.settings.schemas import GoalUpdate, StateResponse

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
async def get_state(db: DBDep, current_user: CurrentUserDep) -> StateResponse:
    return await service.get_full_state(db, current_user)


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

