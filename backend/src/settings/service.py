from datetime import UTC, datetime

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import record_audit_log
from src.allocations import AllocationRuleResponse, list_allocations
from src.auth import service as auth_service
from src.auth.models import User
from src.paycheques import service as paycheques_service
from src.settings.models import Setting
from src.settings.schemas import (
    CURRENCIES,
    DEFAULT_CURRENCY,
    CurrencyUpdate,
    GoalUpdate,
    StateResponse,
)
from src.sources import service as sources_service
from src.sources.models import SourceAlias
from src.sources.schemas import SourceResponse

GOAL_KEY = "goal_cents"
CURRENCY_KEY = "currency"


async def get_user_currency(db: AsyncSession, user_id: int) -> str:
    value = (
        await db.execute(
            select(Setting.value).where(Setting.user_id == user_id, Setting.key == CURRENCY_KEY)
        )
    ).scalar_one_or_none()
    return value if value in CURRENCIES else DEFAULT_CURRENCY


async def update_currency(db: AsyncSession, payload: CurrencyUpdate, user_id: int) -> None:
    await db.merge(Setting(user_id=user_id, key=CURRENCY_KEY, value=payload.currency))
    await db.commit()


def goal_key_for_year(year: int) -> str:
    return f"{GOAL_KEY}:{year}"


async def get_settings_dict(db: AsyncSession, user_id: int) -> dict[str, str]:
    stmt = select(Setting).where(Setting.user_id == user_id)
    result = await db.execute(stmt)
    return {row.key: row.value for row in result.scalars().all()}


async def _set_or_clear_setting(
    db: AsyncSession, user_id: int, key: str, cents: int | None
) -> None:
    if cents is None:
        await db.execute(delete(Setting).where(Setting.user_id == user_id, Setting.key == key))
    else:
        await db.merge(Setting(user_id=user_id, key=key, value=str(cents)))


async def update_goal(db: AsyncSession, payload: GoalUpdate, user_id: int) -> None:
    if payload.goals is not None:
        for year, cents in payload.goals.items():
            await _set_or_clear_setting(db, user_id, goal_key_for_year(year), cents)
        # Retire legacy un-yeared key once per-year goals are explicitly saved.
        await _set_or_clear_setting(db, user_id, GOAL_KEY, None)
    elif payload.year is not None:
        await _set_or_clear_setting(db, user_id, goal_key_for_year(payload.year), payload.goal)
        if payload.year == datetime.now(UTC).year:
            await _set_or_clear_setting(db, user_id, GOAL_KEY, None)
    else:
        await _set_or_clear_setting(db, user_id, GOAL_KEY, payload.goal)
    await db.commit()


async def build_account_backup(
    db: AsyncSession, user: User, *, actor: User | None = None
) -> dict:
    """Versioned JSON backup of everything the user owns. Never includes secrets."""
    sources = await sources_service.list_sources(db, user.id)
    paycheques = await paycheques_service.list_paycheques(db, user.id)
    aliases = (
        await db.execute(
            select(SourceAlias).where(SourceAlias.user_id == user.id).order_by(SourceAlias.id)
        )
    ).scalars().all()
    backup = {
        "format": "chequemate-backup",
        "version": 1,
        "exported_at": datetime.now(UTC).isoformat(),
        "profile": {"name": user.name, "email": user.email, "created_at": user.created_at},
        "settings": await get_settings_dict(db, user.id),
        "sources": [SourceResponse.model_validate(s).model_dump(mode="json") for s in sources],
        "aliases": [{"raw_name": a.raw_name, "source_id": a.source_id} for a in aliases],
        "allocation_rules": [
            AllocationRuleResponse.model_validate(r).model_dump(mode="json")
            for r in await list_allocations(db, user.id)
        ],
        "paycheques": [
            p.model_dump(mode="json")
            for p in await paycheques_service.serialize_paycheques(db, user.id, paycheques)
        ],
    }
    audit_actor = actor or user
    details: dict[str, object] = {}
    if audit_actor.id != user.id:
        details["impersonated_user_id"] = user.id
        details["impersonated_email"] = user.email
    await record_audit_log(
        db,
        actor=audit_actor,
        action="account.export",
        target_type="user",
        target_id=user.id,
        summary=f"Downloaded full backup ({len(paycheques)} paycheques)",
        details=details or None,
        commit=True,
    )
    return backup


async def get_full_state(
    db: AsyncSession, user: User, *, impersonator: User | None = None
) -> StateResponse:
    # ponytail: full-state payload; paginate /api/paycheques if >10k rows
    sources = await sources_service.list_sources(db, user.id)
    paycheques = await paycheques_service.list_paycheques(db, user.id)
    settings_map = await get_settings_dict(db, user.id)
    allocations = await list_allocations(db, user.id)
    user_profile = await auth_service.build_user_response(db, user, impersonator=impersonator)
    serialized_paycheques = await paycheques_service.serialize_paycheques(db, user.id, paycheques)
    return StateResponse(
        user=user_profile,
        sources=[SourceResponse.model_validate(s) for s in sources],
        paycheques=serialized_paycheques,
        settings=settings_map,
        allocations=[AllocationRuleResponse.model_validate(a) for a in allocations],
    )

