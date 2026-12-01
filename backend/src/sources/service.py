from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.exceptions import BadRequestError, is_fk_violation, is_unique_violation
from src.sources.exceptions import DuplicateSourceName, SourceHasPaycheques
from src.sources.models import Source
from src.sources.schemas import SourceCreate, SourceUpdate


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
