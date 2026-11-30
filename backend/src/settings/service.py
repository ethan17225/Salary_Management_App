from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.allocations import AllocationRuleResponse, list_allocations
from src.auth.models import User
from src.auth.schemas import UserResponse
from src.paycheques import service as paycheques_service
from src.paycheques.schemas import PaychequeResponse
from src.settings.models import Setting
from src.settings.schemas import GoalUpdate, StateResponse
from src.sources import service as sources_service
from src.sources.schemas import SourceResponse

GOAL_KEY = "goal_cents"


async def get_settings_dict(db: AsyncSession, user_id: int) -> dict[str, str]:
    stmt = select(Setting).where(Setting.user_id == user_id)
    result = await db.execute(stmt)
    return {row.key: row.value for row in result.scalars().all()}


async def update_goal(db: AsyncSession, payload: GoalUpdate, user_id: int) -> None:
    if payload.goal is None:
        await db.execute(
            delete(Setting).where(Setting.user_id == user_id, Setting.key == GOAL_KEY)
        )
    else:
        await db.merge(Setting(user_id=user_id, key=GOAL_KEY, value=str(payload.goal)))
    await db.commit()


async def get_full_state(db: AsyncSession, user: User) -> StateResponse:
    # ponytail: full-state payload; paginate /api/paycheques if >10k rows
    sources = await sources_service.list_sources(db, user.id)
    paycheques = await paycheques_service.list_paycheques(db, user.id)
    settings_map = await get_settings_dict(db, user.id)
    allocations = await list_allocations(db, user.id)
    return StateResponse(
        user=UserResponse.model_validate(user),
        sources=[SourceResponse.model_validate(s) for s in sources],
        paycheques=[PaychequeResponse.model_validate(p) for p in paycheques],
        settings=settings_map,
        allocations=[AllocationRuleResponse.model_validate(a) for a in allocations],
    )

