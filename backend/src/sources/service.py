from sqlalchemy import delete, func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import record_audit_log
from src.allocations import AllocationRule
from src.auth.models import User
from src.exceptions import BadRequestError, NotFoundError, is_fk_violation, is_unique_violation
from src.paycheques.models import Paycheque
from src.paycheques.service import reassign_paycheques_to_source
from src.sources.exceptions import DuplicateSourceName, SourceHasPaycheques, SourceNotFound
from src.sources.models import Source, SourceAlias
from src.sources.schemas import (
    SourceCreate,
    SourceMergePayload,
    SourceMergeResponse,
    SourceUpdate,
)


async def list_sources(db: AsyncSession, user_id: int) -> list[Source]:
    stmt = (
        select(Source)
        .where(Source.user_id == user_id)
        .order_by(Source.archived.asc(), func.lower(Source.name).asc())
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_by_id(db: AsyncSession, source_id: int, user_id: int) -> Source | None:
    stmt = select(Source).where(Source.id == source_id, Source.user_id == user_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def _commit_source(db: AsyncSession, source: Source) -> Source:
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if is_unique_violation(exc):
            raise DuplicateSourceName() from exc
        raise BadRequestError("Invalid source data.") from exc
    await db.refresh(source)
    return source


async def create_source(db: AsyncSession, payload: SourceCreate, user_id: int) -> Source:
    source = Source(
        user_id=user_id,
        name=payload.name,
        kind=payload.kind.value,
        color=payload.color,
        archived=payload.archived,
        is_tax_withheld=payload.is_tax_withheld,
        tax_reserve_bps=payload.tax_reserve_bps,
        pay_schedule=payload.pay_schedule.value,
    )
    db.add(source)
    return await _commit_source(db, source)


async def update_source(db: AsyncSession, source: Source, payload: SourceUpdate) -> Source:
    source.name = payload.name
    source.kind = payload.kind.value
    source.color = payload.color
    source.archived = payload.archived
    source.is_tax_withheld = payload.is_tax_withheld
    source.tax_reserve_bps = payload.tax_reserve_bps
    source.pay_schedule = payload.pay_schedule.value
    return await _commit_source(db, source)


async def delete_source(db: AsyncSession, source: Source) -> None:
    await db.delete(source)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if is_fk_violation(exc):
            raise SourceHasPaycheques() from exc
        raise BadRequestError("Invalid source data.") from exc


async def merge_source(
    db: AsyncSession,
    current_user: User,
    source: Source,
    payload: SourceMergePayload,
    *,
    actor: User | None = None,
) -> SourceMergeResponse:
    user_id = current_user.id
    if payload.target_source_id == source.id:
        raise BadRequestError("Pick a different source to merge into.")
    bind = db.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        await db.execute(select(User.id).where(User.id == user_id).with_for_update())
    target = await get_by_id(db, payload.target_source_id, user_id)
    if target is None:
        raise SourceNotFound()

    # Move source's rules onto target when names don't collide and active % fits under 10000 bps.
    target_rules = (
        await db.execute(
            select(AllocationRule).where(
                AllocationRule.user_id == user_id, AllocationRule.source_id == target.id
            )
        )
    ).scalars().all()
    source_rules = (
        await db.execute(
            select(AllocationRule)
            .where(AllocationRule.user_id == user_id, AllocationRule.source_id == source.id)
            .order_by(AllocationRule.sort_order.asc(), AllocationRule.id.asc())
        )
    ).scalars().all()
    target_names = {r.name.strip().lower() for r in target_rules}
    target_active_bps = sum(r.weight_bps or 0 for r in target_rules if r.active == 1)
    dropped_rules_count = 0
    for rule in source_rules:
        norm = rule.name.strip().lower()
        if norm in target_names:
            dropped_rules_count += 1
            continue
        if rule.fixed_cents is not None:
            rule.source_id = target.id
            target_names.add(norm)
            continue
        assert rule.weight_bps is not None
        if rule.active == 0 or target_active_bps + rule.weight_bps <= 10_000:
            rule.source_id = target.id
            target_names.add(norm)
            if rule.active == 1:
                target_active_bps += rule.weight_bps
        else:
            dropped_rules_count += 1

    rows = (
        await db.execute(
            select(Paycheque).where(
                Paycheque.user_id == user_id, Paycheque.source_id == source.id
            )
        )
    ).scalars().all()
    stale_count = await reassign_paycheques_to_source(db, user_id, rows, target)

    # Delete any alias matching target.name before counting moved aliases so alias_count is exact.
    await db.execute(
        delete(SourceAlias).where(
            SourceAlias.user_id == user_id,
            func.lower(SourceAlias.raw_name) == target.name.strip().lower(),
        )
    )
    # Alias names are unique per user, so moving them can't collide; only the name alias can.
    moved_aliases = await db.execute(
        update(SourceAlias)
        .where(SourceAlias.user_id == user_id, SourceAlias.source_id == source.id)
        .values(source_id=target.id)
    )
    alias_count = moved_aliases.rowcount or 0
    if payload.keep_name_as_alias and source.name.strip().lower() != target.name.strip().lower():
        existing = (
            await db.execute(
                select(SourceAlias).where(
                    SourceAlias.user_id == user_id,
                    func.lower(SourceAlias.raw_name) == source.name.strip().lower(),
                )
            )
        ).scalar_one_or_none()
        if existing is not None:
            existing.source_id = target.id
        else:
            db.add(SourceAlias(user_id=user_id, raw_name=source.name, source_id=target.id))
            alias_count += 1

    await db.flush()
    merged_name = source.name
    merged_id = source.id
    await db.delete(source)
    audit_actor = actor or current_user
    details: dict[str, object] = {
        "target_source_id": target.id,
        "moved_count": len(rows),
        "alias_count": alias_count,
        "splits_stale_count": stale_count,
        "dropped_rules_count": dropped_rules_count,
    }
    if audit_actor.id != current_user.id:
        details["impersonated_user_id"] = current_user.id
        details["impersonated_email"] = current_user.email
    await record_audit_log(
        db,
        actor=audit_actor,
        action="sources.merge",
        target_type="source",
        target_id=merged_id,
        summary=f"Merged source '{merged_name}' into '{target.name}' ({len(rows)} paycheques)",
        details=details,
    )
    await db.commit()
    return SourceMergeResponse(
        moved_count=len(rows),
        alias_count=alias_count,
        splits_stale_count=stale_count,
        dropped_rules_count=dropped_rules_count,
    )


async def list_aliases(db: AsyncSession, source: Source) -> list[SourceAlias]:
    stmt = (
        select(SourceAlias)
        .where(SourceAlias.user_id == source.user_id, SourceAlias.source_id == source.id)
        .order_by(func.lower(SourceAlias.raw_name).asc())
    )
    return list((await db.execute(stmt)).scalars().all())


async def delete_alias(db: AsyncSession, alias_id: int, user_id: int) -> None:
    result = await db.execute(
        delete(SourceAlias).where(SourceAlias.id == alias_id, SourceAlias.user_id == user_id)
    )
    if not result.rowcount:
        raise NotFoundError("Import name not found.")
    await db.commit()
