import re
from collections.abc import Sequence
from decimal import ROUND_HALF_UP, Decimal, InvalidOperation
from typing import Annotated, Any

from fastapi import APIRouter, Depends, Path, status
from pydantic import Field, field_validator, model_validator
from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Index,
    Integer,
    Text,
    delete,
    func,
    select,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column

from src.auth.dependencies import CurrentUserDep
from src.auth.models import User
from src.database import DBDep
from src.exceptions import BadRequestError, ConflictError, NotFoundError, is_unique_violation
from src.models import Base, CreatedResponse, CustomModel, OkResponse
from src.sources.constants import HEX_COLOR_PATTERN

VALID_ALLOCATION_CATEGORIES = {"essentials", "investments", "savings", "lifestyle"}

ALLOCATION_PRESETS: dict[str, list[dict[str, Any]]] = {
    "50-30-20": [
        {
            "name": "Essentials & Bills",
            "category": "essentials",
            "weight_bps": 5000,
            "color": "#2563eb",
            "sort_order": 1,
        },
        {
            "name": "Long-Term Investments",
            "category": "investments",
            "weight_bps": 2000,
            "color": "#E85D3F",
            "sort_order": 2,
        },
        {
            "name": "Guilt-Free Lifestyle",
            "category": "lifestyle",
            "weight_bps": 3000,
            "color": "#c2410c",
            "sort_order": 3,
        },
    ],
    "student-coop": [
        {
            "name": "Tuition & Rent Reserve",
            "category": "essentials",
            "weight_bps": 5000,
            "color": "#2563eb",
            "sort_order": 1,
        },
        {
            "name": "TFSA / FHSA Index Funds",
            "category": "investments",
            "weight_bps": 2500,
            "color": "#E85D3F",
            "sort_order": 2,
        },
        {
            "name": "Emergency Buffer",
            "category": "savings",
            "weight_bps": 1000,
            "color": "#b45309",
            "sort_order": 3,
        },
        {
            "name": "Campus & Personal Spending",
            "category": "lifestyle",
            "weight_bps": 1500,
            "color": "#c2410c",
            "sort_order": 4,
        },
    ],
    "aggressive-saver": [
        {
            "name": "Index & Retirement Portfolio",
            "category": "investments",
            "weight_bps": 4500,
            "color": "#E85D3F",
            "sort_order": 1,
        },
        {
            "name": "Fixed Living Costs",
            "category": "essentials",
            "weight_bps": 3500,
            "color": "#2563eb",
            "sort_order": 2,
        },
        {
            "name": "High-Yield Cash Reserve",
            "category": "savings",
            "weight_bps": 1000,
            "color": "#0e7490",
            "sort_order": 3,
        },
        {
            "name": "Discretionary Fun",
            "category": "lifestyle",
            "weight_bps": 1000,
            "color": "#c2410c",
            "sort_order": 4,
        },
    ],
}


def parse_weight_bps(payload: dict[str, Any]) -> int:
    """Extracts integer basis points (1..10000) from `weight_bps` or `percentage`."""
    if payload.get("weight_bps") is not None:
        raw = payload["weight_bps"]
        if isinstance(raw, bool):
            raise ValueError("weight_bps must be an integer")
        try:
            bps = int(raw)
        except (ValueError, TypeError) as exc:
            raise ValueError("weight_bps must be an integer") from exc
    elif payload.get("percentage") is not None:
        raw = payload["percentage"]
        if isinstance(raw, bool):
            raise ValueError("Invalid percentage value")
        try:
            pct = Decimal(str(raw)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            bps = int(pct * 100)
        except (InvalidOperation, ValueError) as exc:
            raise ValueError("Invalid percentage value") from exc
    else:
        raise ValueError("Either weight_bps or percentage is required")

    if not (1 <= bps <= 10000):
        raise ValueError(
            "Allocation weight must be between 0.01% (1 bps) and 100.00% (10000 bps)"
        )
    return bps


class AllocationRule(Base):
    __tablename__ = "allocation_rules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, default=1
    )
    name: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(Text, nullable=False)
    weight_bps: Mapped[int] = mapped_column(Integer, nullable=False)
    color: Mapped[str] = mapped_column(Text, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    active: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    __table_args__ = (
        CheckConstraint("length(trim(name)) BETWEEN 1 AND 50", name="name_len"),
        CheckConstraint(
            "category IN ('essentials', 'investments', 'savings', 'lifestyle')",
            name="category",
        ),
        CheckConstraint("weight_bps > 0 AND weight_bps <= 10000", name="weight_bps"),
        CheckConstraint(
            "color GLOB '#[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]'",
            name="color",
        ).ddl_if(dialect="sqlite"),
        CheckConstraint(
            "color ~ '^#[0-9a-fA-F]{6}$'",
            name="color_pg",
        ).ddl_if(dialect="postgresql"),
        CheckConstraint("active IN (0, 1)", name="active"),
        Index("uq_allocation_rules_user_id_lower_name", user_id, func.lower(name), unique=True),
        Index("idx_allocation_rules_user_id", "user_id"),
    )


class AllocationRulePayload(CustomModel):
    name: str
    category: str
    weight_bps: int | None = None
    percentage: float | str | int | None = None
    color: str
    sort_order: int = 0
    active: int = 1

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value: Any) -> str:
        s = str(value or "").strip()
        if not (1 <= len(s) <= 50):
            raise ValueError("Bucket name must be between 1 and 50 characters.")
        return s

    @field_validator("category", mode="before")
    @classmethod
    def validate_category(cls, value: Any) -> str:
        c = str(value or "").strip()
        if c not in VALID_ALLOCATION_CATEGORIES:
            raise ValueError("Category must be essentials, investments, savings, or lifestyle.")
        return c

    @field_validator("color", mode="before")
    @classmethod
    def validate_color(cls, value: Any) -> str:
        c = str(value or "").strip()
        if not re.fullmatch(HEX_COLOR_PATTERN, c):
            raise ValueError("Colour must be a 6-digit hex code like #E85D3F.")
        return c

    @field_validator("sort_order", mode="before")
    @classmethod
    def validate_sort_order(cls, value: Any) -> int:
        if value is None or value == "":
            return 0
        try:
            return int(value)
        except (ValueError, TypeError) as exc:
            raise ValueError("sort_order must be an integer") from exc

    @field_validator("active", mode="before")
    @classmethod
    def validate_active(cls, value: Any) -> int:
        if value is None:
            return 1
        return int(bool(value))

    @model_validator(mode="after")
    def resolve_weight(self) -> "AllocationRulePayload":
        self.weight_bps = parse_weight_bps(
            {"weight_bps": self.weight_bps, "percentage": self.percentage}
        )
        return self


class AllocationRuleResponse(CustomModel):
    id: int
    name: str
    category: str
    weight_bps: int
    color: str
    sort_order: int
    active: int


class AllocationsListResponse(CustomModel):
    allocations: list[AllocationRuleResponse]
    total_active_bps: int
    unallocated_bps: int


class AllocationPresetPayload(CustomModel):
    preset: str

    @field_validator("preset", mode="before")
    @classmethod
    def validate_preset(cls, value: Any) -> str:
        p = str(value or "").strip()
        if p not in ALLOCATION_PRESETS:
            raise ValueError("Invalid preset name.")
        return p


class BatchAllocationItem(CustomModel):
    id: int = Field(ge=1)
    weight_bps: int = Field(ge=1, le=10000)
    active: int = Field(ge=0, le=1)
    sort_order: int = 0

    @field_validator("active", mode="before")
    @classmethod
    def validate_active(cls, value: Any) -> int:
        return int(bool(value))


class BatchAllocationPayload(CustomModel):
    rules: list[BatchAllocationItem] = Field(min_length=1, max_length=100)


class RestoreAllocationsPayload(CustomModel):
    rules: list[AllocationRulePayload] = Field(max_length=100)


class PresetAppliedResponse(CustomModel):
    ok: bool = True
    count: int


async def list_allocations(db: AsyncSession, user_id: int) -> list[AllocationRule]:
    stmt = (
        select(AllocationRule)
        .where(AllocationRule.user_id == user_id)
        .order_by(AllocationRule.sort_order.asc(), AllocationRule.id.asc())
    )
    res = await db.execute(stmt)
    return list(res.scalars().all())


def allocate_cents_largest_remainder(
    distributable_cents: int,
    rules: Sequence[Any],
    tax_reserve_cents: int = 0,
) -> dict[str, Any]:
    """Split distributable cents across active rules using the Largest Remainder Method.

    Mirrors `allocateCentsLargestRemainder` in `frontend/src/lib/allocation-engine.ts`.
    """
    safe_distributable = max(0, int(distributable_cents))
    active_rules = sorted(
        (
            r
            for r in rules
            if bool(getattr(r, "active", 0)) and int(getattr(r, "weight_bps", 0)) > 0
        ),
        key=lambda r: (int(getattr(r, "sort_order", 0)), int(getattr(r, "id", 0))),
    )

    if safe_distributable == 0 or not active_rules:
        return {
            "gross_or_net_cents": safe_distributable + tax_reserve_cents,
            "tax_reserve_cents": tax_reserve_cents,
            "distributable_cents": safe_distributable,
            "allocated_total_cents": 0,
            "unallocated_cents": safe_distributable,
            "buckets": [
                {
                    "rule_id": r.id,
                    "name": r.name,
                    "category": r.category,
                    "color": r.color,
                    "weight_bps": int(r.weight_bps),
                    "allocated_cents": 0,
                }
                for r in active_rules
            ],
        }

    total_bps = min(10000, sum(int(r.weight_bps) for r in active_rules))
    pool_cents = (safe_distributable * total_bps) // 10000
    unallocated_cents = safe_distributable - pool_cents

    quotients: list[int] = []
    remainders: list[tuple[int, int]] = []
    for idx, rule in enumerate(active_rules):
        prod = safe_distributable * int(rule.weight_bps)
        quotients.append(prod // 10000)
        remainders.append((prod % 10000, idx))

    shortfall = pool_cents - sum(quotients)
    remainders.sort(key=lambda item: (-item[0], item[1]))
    for i in range(shortfall):
        quotients[remainders[i][1]] += 1

    return {
        "gross_or_net_cents": safe_distributable + tax_reserve_cents,
        "tax_reserve_cents": tax_reserve_cents,
        "distributable_cents": safe_distributable,
        "allocated_total_cents": pool_cents,
        "unallocated_cents": unallocated_cents,
        "buckets": [
            {
                "rule_id": rule.id,
                "name": rule.name,
                "category": rule.category,
                "color": rule.color,
                "weight_bps": int(rule.weight_bps),
                "allocated_cents": quotients[idx],
            }
            for idx, rule in enumerate(active_rules)
        ],
    }


async def get_active_bps_sum(
    db: AsyncSession, user_id: int, exclude_id: int | None = None
) -> int:
    stmt = select(func.coalesce(func.sum(AllocationRule.weight_bps), 0)).where(
        AllocationRule.user_id == user_id,
        AllocationRule.active == 1,
    )
    if exclude_id is not None:
        stmt = stmt.where(AllocationRule.id != exclude_id)
    res = await db.execute(stmt)
    return int(res.scalar_one() or 0)


async def valid_allocation_rule(
    rule_id: Annotated[int, Path(ge=1)],
    db: DBDep,
    current_user: CurrentUserDep,
) -> AllocationRule:
    res = await db.execute(
        select(AllocationRule).where(
            AllocationRule.id == rule_id,
            AllocationRule.user_id == current_user.id,
        )
    )
    rule = res.scalar_one_or_none()
    if not rule:
        raise NotFoundError()
    return rule


ValidAllocationRuleDep = Annotated[AllocationRule, Depends(valid_allocation_rule)]

router = APIRouter(prefix="/api/allocations", tags=["allocations"])


def _build_allocations_response(rules: Sequence[AllocationRule]) -> AllocationsListResponse:
    total_active = sum(r.weight_bps for r in rules if r.active == 1)
    return AllocationsListResponse(
        allocations=[AllocationRuleResponse.model_validate(r) for r in rules],
        total_active_bps=total_active,
        unallocated_bps=max(0, 10000 - total_active),
    )


@router.get("", status_code=status.HTTP_200_OK)
async def get_allocations(db: DBDep, current_user: CurrentUserDep) -> AllocationsListResponse:
    rules = await list_allocations(db, current_user.id)
    return _build_allocations_response(rules)


async def _lock_user_allocations(db: AsyncSession, user_id: int) -> None:
    bind = db.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        await db.execute(select(User.id).where(User.id == user_id).with_for_update())


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_allocation(
    payload: AllocationRulePayload, db: DBDep, current_user: CurrentUserDep
) -> CreatedResponse:
    weight_bps = payload.weight_bps or 0
    if payload.active == 1:
        await _lock_user_allocations(db, current_user.id)
        current_active = await get_active_bps_sum(db, current_user.id)
        if current_active + weight_bps > 10000:
            raise BadRequestError("Total active allocations cannot exceed 100% (10000 bps).")

    rule = AllocationRule(
        user_id=current_user.id,
        name=payload.name,
        category=payload.category,
        weight_bps=weight_bps,
        color=payload.color,
        sort_order=payload.sort_order,
        active=payload.active,
    )
    db.add(rule)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if is_unique_violation(exc):
            raise ConflictError("An allocation bucket with that name already exists.") from exc
        raise BadRequestError("Invalid allocation rule.") from exc
    await db.refresh(rule)
    return CreatedResponse(id=rule.id)


@router.put("/batch", status_code=status.HTTP_200_OK)
async def batch_update_allocations(
    payload: BatchAllocationPayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> AllocationsListResponse:
    await _lock_user_allocations(db, current_user.id)
    payload_by_id: dict[int, BatchAllocationItem] = {}
    for item in payload.rules:
        if item.id in payload_by_id:
            raise BadRequestError("Duplicate allocation rule ID.")
        payload_by_id[item.id] = item

    existing = await list_allocations(db, current_user.id)
    existing_by_id = {r.id: r for r in existing}
    if any(rule_id not in existing_by_id for rule_id in payload_by_id):
        raise NotFoundError("Allocation rule not found.")

    projected_active = 0
    for rule in existing:
        upd = payload_by_id.get(rule.id)
        if upd is not None:
            if upd.active == 1:
                projected_active += upd.weight_bps
        elif rule.active == 1:
            projected_active += rule.weight_bps

    if projected_active > 10000:
        raise BadRequestError("Total active allocations cannot exceed 100% (10000 bps).")

    for rule_id, upd in payload_by_id.items():
        rule = existing_by_id[rule_id]
        rule.weight_bps = upd.weight_bps
        rule.active = upd.active
        rule.sort_order = upd.sort_order

    await db.commit()
    return _build_allocations_response(await list_allocations(db, current_user.id))


@router.post("/restore", status_code=status.HTTP_200_OK)
async def restore_allocations(
    payload: RestoreAllocationsPayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> AllocationsListResponse:
    await _lock_user_allocations(db, current_user.id)
    seen_names: set[str] = set()
    active_total = 0
    for item in payload.rules:
        key = item.name.strip().lower()
        if key in seen_names:
            raise BadRequestError("Duplicate allocation bucket name.")
        seen_names.add(key)
        if item.active == 1:
            active_total += item.weight_bps or 0

    if active_total > 10000:
        raise BadRequestError("Total active allocations cannot exceed 100% (10000 bps).")

    await db.execute(delete(AllocationRule).where(AllocationRule.user_id == current_user.id))
    for item in payload.rules:
        db.add(
            AllocationRule(
                user_id=current_user.id,
                name=item.name,
                category=item.category,
                weight_bps=item.weight_bps or 0,
                color=item.color,
                sort_order=item.sort_order,
                active=item.active,
            )
        )
    await db.commit()
    return _build_allocations_response(await list_allocations(db, current_user.id))


@router.put("/{rule_id}", status_code=status.HTTP_200_OK)
async def update_allocation(
    payload: AllocationRulePayload,
    db: DBDep,
    rule: ValidAllocationRuleDep,
    current_user: CurrentUserDep,
) -> OkResponse:
    weight_bps = payload.weight_bps or 0
    if payload.active == 1:
        await _lock_user_allocations(db, current_user.id)
        other_active = await get_active_bps_sum(db, current_user.id, exclude_id=rule.id)
        if other_active + weight_bps > 10000:
            raise BadRequestError("Total active allocations cannot exceed 100% (10000 bps).")

    rule.name = payload.name
    rule.category = payload.category
    rule.weight_bps = weight_bps
    rule.color = payload.color
    rule.sort_order = payload.sort_order
    rule.active = payload.active
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if is_unique_violation(exc):
            raise ConflictError("An allocation bucket with that name already exists.") from exc
        raise BadRequestError("Invalid allocation rule.") from exc
    return OkResponse()


@router.delete("/{rule_id}", status_code=status.HTTP_200_OK)
async def delete_allocation(
    db: DBDep,
    rule: ValidAllocationRuleDep,
) -> OkResponse:
    await db.delete(rule)
    await db.commit()
    return OkResponse()


@router.post("/presets", status_code=status.HTTP_200_OK)
async def apply_preset(
    payload: AllocationPresetPayload, db: DBDep, current_user: CurrentUserDep
) -> PresetAppliedResponse:
    await _lock_user_allocations(db, current_user.id)
    preset_rules = ALLOCATION_PRESETS[payload.preset]
    await db.execute(delete(AllocationRule).where(AllocationRule.user_id == current_user.id))
    for r in preset_rules:
        db.add(
            AllocationRule(
                user_id=current_user.id,
                name=r["name"],
                category=r["category"],
                weight_bps=r["weight_bps"],
                color=r["color"],
                sort_order=r["sort_order"],
                active=1,
            )
        )
    await db.commit()
    return PresetAppliedResponse(ok=True, count=len(preset_rules))
