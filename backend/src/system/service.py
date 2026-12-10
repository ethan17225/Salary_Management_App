import asyncio
from datetime import UTC, datetime

from sqlalchemy import delete, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import record_audit_log
from src.allocations import AllocationRule
from src.auth.constants import ErrorCode, UserRole
from src.auth.dependencies import AuthContext, can_impersonate
from src.auth.exceptions import DuplicateEmailError
from src.auth.models import PasswordResetToken, User, UserIdentity
from src.auth.service import revoke_unused_reset_tokens
from src.auth.utils import hash_password
from src.benchmarks.models import BenchmarkRun
from src.exceptions import BadRequestError, ForbiddenError, NotFoundError, is_unique_violation
from src.paycheques.models import ImportPipelineLog, Paycheque, PaychequeSplit
from src.settings.models import Setting
from src.sources.models import Source, SourceAlias
from src.system.schemas import SystemUserCreate, SystemUserSummary, SystemUserUpdate


async def _count_active_admins(db: AsyncSession) -> int:
    stmt = select(User.id).where(User.role == UserRole.ADMIN.value, User.is_active == 1)
    bind = db.get_bind()
    if bind is not None and bind.dialect.name != "sqlite":
        stmt = stmt.with_for_update()
    rows = (await db.execute(stmt)).scalars().all()
    return len(rows)


async def _load_user_aggregates(
    db: AsyncSession, user_ids: list[int]
) -> dict[int, dict[str, object]]:
    agg: dict[int, dict[str, object]] = {
        uid: {
            "providers": [],
            "sources_count": 0,
            "paycheques_count": 0,
            "total_net_cents": 0,
            "import_logs_count": 0,
            "batch_logs_count": 0,
        }
        for uid in user_ids
    }
    if not user_ids:
        return agg

    prov_res = await db.execute(
        select(UserIdentity.user_id, UserIdentity.provider)
        .where(UserIdentity.user_id.in_(user_ids))
        .distinct()
        .order_by(UserIdentity.provider)
    )
    for uid, provider in prov_res.all():
        providers = agg[uid]["providers"]
        assert isinstance(providers, list)
        providers.append(provider)

    src_res = await db.execute(
        select(Source.user_id, func.count(Source.id))
        .where(Source.user_id.in_(user_ids))
        .group_by(Source.user_id)
    )
    for uid, cnt in src_res.all():
        agg[uid]["sources_count"] = int(cnt or 0)

    pay_res = await db.execute(
        select(
            Paycheque.user_id,
            func.count(Paycheque.id),
            func.coalesce(func.sum(Paycheque.amount_cents), 0),
        )
        .where(Paycheque.user_id.in_(user_ids))
        .group_by(Paycheque.user_id)
    )
    for uid, cnt, total_cents in pay_res.all():
        agg[uid]["paycheques_count"] = int(cnt or 0)
        agg[uid]["total_net_cents"] = int(total_cents or 0)

    log_res = await db.execute(
        select(ImportPipelineLog.user_id, func.count(ImportPipelineLog.id))
        .where(ImportPipelineLog.user_id.in_(user_ids))
        .group_by(ImportPipelineLog.user_id)
    )
    for uid, cnt in log_res.all():
        agg[uid]["import_logs_count"] = int(cnt or 0)

    batch_res = await db.execute(
        select(BenchmarkRun.user_id, func.count(BenchmarkRun.id))
        .where(BenchmarkRun.user_id.in_(user_ids))
        .group_by(BenchmarkRun.user_id)
    )
    for uid, cnt in batch_res.all():
        agg[uid]["batch_logs_count"] = int(cnt or 0)

    return agg


def _serialize_user(user: User, stats: dict[str, object]) -> SystemUserSummary:
    return SystemUserSummary(
        id=user.id,
        email=user.email,
        name=user.name,
        role=UserRole(user.role),
        is_active=bool(user.is_active),
        token_version=user.token_version,
        last_login_at=user.last_login_at,
        created_at=user.created_at,
        has_password=user.has_password,
        auth_providers=list(stats["providers"]),  # type: ignore[arg-type]
        sources_count=int(stats["sources_count"]),  # type: ignore[arg-type]
        paycheques_count=int(stats["paycheques_count"]),  # type: ignore[arg-type]
        import_logs_count=int(stats["import_logs_count"]),  # type: ignore[arg-type]
        batch_logs_count=int(stats["batch_logs_count"]),  # type: ignore[arg-type]
        total_net_cents=int(stats["total_net_cents"]),  # type: ignore[arg-type]
    )


async def list_system_users(
    db: AsyncSession,
    *,
    role: UserRole | None = None,
    is_active: bool | None = None,
    q: str | None = None,
) -> list[SystemUserSummary]:
    stmt = select(User)
    if role is not None:
        stmt = stmt.where(User.role == role.value)
    if is_active is not None:
        stmt = stmt.where(User.is_active == (1 if is_active else 0))
    if q and q.strip():
        needle = f"%{q.strip().lower()}%"
        stmt = stmt.where(
            or_(func.lower(User.email).like(needle), func.lower(User.name).like(needle))
        )
    stmt = stmt.order_by(User.id.asc())
    users = list((await db.execute(stmt)).scalars().all())
    agg = await _load_user_aggregates(db, [u.id for u in users])
    return [_serialize_user(u, agg[u.id]) for u in users]


async def get_system_user_summary(db: AsyncSession, user: User) -> SystemUserSummary:
    agg = await _load_user_aggregates(db, [user.id])
    return _serialize_user(user, agg[user.id])


def _ensure_not_impersonating(ctx: AuthContext) -> None:
    if ctx.is_impersonating:
        raise ForbiddenError("Exit impersonation before managing users.")


def _ensure_actor_can_manage_target(
    actor: User,
    target_role: str,
    requested_role: str | None = None,
) -> None:
    if actor.role == UserRole.DEVELOPER.value:
        if target_role != UserRole.USER.value:
            raise ForbiddenError(ErrorCode.FORBIDDEN)
        if requested_role == UserRole.ADMIN.value:
            raise ForbiddenError("Developers cannot assign the ADMIN role.")


async def create_system_user(
    db: AsyncSession,
    ctx: AuthContext,
    payload: SystemUserCreate,
) -> SystemUserSummary:
    _ensure_not_impersonating(ctx)
    _ensure_actor_can_manage_target(ctx.user, UserRole.USER.value, payload.role.value)

    password_hash = await asyncio.to_thread(hash_password, payload.password)
    user = User(
        email=payload.email,
        name=payload.name,
        password_hash=password_hash,
        role=payload.role.value,
        is_active=1 if payload.is_active else 0,
        token_version=1,
        created_at=datetime.now(UTC).isoformat(timespec="seconds"),
    )
    db.add(user)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        if is_unique_violation(exc):
            raise DuplicateEmailError() from exc
        raise BadRequestError("Invalid user details.") from exc

    await record_audit_log(
        db,
        actor=ctx.user,
        action="user.create",
        target_type="user",
        target_id=user.id,
        summary=f"Created {user.role} account {user.email}",
        details={"email": user.email, "role": user.role, "is_active": bool(user.is_active)},
    )
    await db.commit()
    await db.refresh(user)
    return await get_system_user_summary(db, user)


async def update_system_user(
    db: AsyncSession,
    ctx: AuthContext,
    user_id: int,
    payload: SystemUserUpdate,
) -> SystemUserSummary:
    _ensure_not_impersonating(ctx)
    target = await db.get(User, user_id)
    if target is None:
        raise NotFoundError("User not found.")

    _ensure_actor_can_manage_target(
        ctx.user,
        target.role,
        payload.role.value if payload.role is not None else None,
    )

    if target.id == ctx.user.id and payload.is_active is False:
        raise BadRequestError("You cannot suspend your own account.")
    if (
        target.id == ctx.user.id
        and ctx.user.role == UserRole.ADMIN.value
        and payload.role is not None
        and payload.role != UserRole.ADMIN
    ):
        raise BadRequestError("You cannot remove your own ADMIN role.")

    will_be_active = (
        target.is_active if payload.is_active is None else (1 if payload.is_active else 0)
    )
    next_role = payload.role.value if payload.role is not None else target.role
    if (
        target.role == UserRole.ADMIN.value
        and target.is_active == 1
        and (next_role != UserRole.ADMIN.value or will_be_active == 0)
    ):
        if await _count_active_admins(db) <= 1:
            raise BadRequestError("At least one active administrator account must remain.")

    changed: dict[str, object] = {}
    bump_token_version = False

    if payload.name is not None and payload.name != target.name:
        changed["name"] = {"from": target.name, "to": payload.name}
        target.name = payload.name
    if payload.email is not None and payload.email != target.email:
        changed["email"] = {"from": target.email, "to": payload.email}
        target.email = payload.email
        await revoke_unused_reset_tokens(db, target.id)
    if payload.role is not None and payload.role.value != target.role:
        changed["role"] = {"from": target.role, "to": payload.role.value}
        target.role = payload.role.value
        bump_token_version = True
    if payload.is_active is not None and (1 if payload.is_active else 0) != target.is_active:
        changed["is_active"] = {"from": bool(target.is_active), "to": payload.is_active}
        target.is_active = 1 if payload.is_active else 0
        if target.is_active == 0:
            bump_token_version = True
    if payload.new_password is not None:
        changed["password_reset"] = True
        target.password_hash = await asyncio.to_thread(hash_password, payload.new_password)
        await revoke_unused_reset_tokens(db, target.id)
        bump_token_version = True

    if bump_token_version:
        target.token_version += 1

    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        if is_unique_violation(exc):
            raise DuplicateEmailError() from exc
        raise BadRequestError("Invalid user update.") from exc

    await record_audit_log(
        db,
        actor=ctx.user,
        action="user.update",
        target_type="user",
        target_id=target.id,
        summary=f"Updated account {target.email}",
        details=changed,
    )
    await db.commit()
    await db.refresh(target)
    return await get_system_user_summary(db, target)


async def revoke_user_sessions(
    db: AsyncSession,
    ctx: AuthContext,
    user_id: int,
) -> SystemUserSummary:
    _ensure_not_impersonating(ctx)
    target = await db.get(User, user_id)
    if target is None:
        raise NotFoundError("User not found.")
    _ensure_actor_can_manage_target(ctx.user, target.role)

    target.token_version += 1
    await record_audit_log(
        db,
        actor=ctx.user,
        action="user.revoke_sessions",
        target_type="user",
        target_id=target.id,
        summary=f"Revoked active sessions for {target.email}",
        details={"token_version": target.token_version},
    )
    await db.commit()
    await db.refresh(target)
    return await get_system_user_summary(db, target)


async def count_active_admins(db: AsyncSession) -> int:
    return await _count_active_admins(db)


async def delete_user_data(db: AsyncSession, user_id: int) -> None:
    """Delete a user and everything they own without committing."""
    # FK-safe order: paycheques.source_id uses ON DELETE RESTRICT
    for model in (
        PaychequeSplit,
        Paycheque,
        SourceAlias,
        ImportPipelineLog,
        BenchmarkRun,
        AllocationRule,
        Setting,
        Source,
        UserIdentity,
        PasswordResetToken,
    ):
        await db.execute(delete(model).where(model.user_id == user_id))
    await db.execute(delete(User).where(User.id == user_id))


async def delete_system_user(
    db: AsyncSession,
    ctx: AuthContext,
    user_id: int,
) -> None:
    _ensure_not_impersonating(ctx)
    target = await db.get(User, user_id)
    if target is None:
        raise NotFoundError("User not found.")
    _ensure_actor_can_manage_target(ctx.user, target.role)

    if target.id == ctx.user.id:
        raise BadRequestError("You cannot delete your own account.")
    if target.role == UserRole.ADMIN.value and target.is_active == 1:
        if await _count_active_admins(db) <= 1:
            raise BadRequestError("At least one active administrator account must remain.")

    target_email = target.email
    target_role = target.role
    await delete_user_data(db, target.id)

    await record_audit_log(
        db,
        actor=ctx.user,
        action="user.delete",
        target_type="user",
        target_id=user_id,
        summary=f"Deleted {target_role} account {target_email}",
        details={"email": target_email, "role": target_role},
    )
    await db.commit()


async def validate_impersonation_target(
    db: AsyncSession,
    ctx: AuthContext,
    target_user_id: int,
) -> User:
    if ctx.is_impersonating:
        raise BadRequestError("Finish current impersonation before switching users.")
    if target_user_id == ctx.user.id:
        raise BadRequestError("You are already signed in as this account.")

    target = await db.get(User, target_user_id)
    if target is None:
        raise NotFoundError("User not found.")
    if not can_impersonate(ctx.user.role, target.role):
        raise ForbiddenError(ErrorCode.FORBIDDEN)
    if target.is_active != 1:
        raise BadRequestError("Cannot impersonate a suspended account.")

    await record_audit_log(
        db,
        actor=ctx.user,
        action="impersonation.start",
        target_type="user",
        target_id=target.id,
        summary=f"Started impersonating {target.email} ({target.role})",
        details={"target_email": target.email, "target_role": target.role},
    )
    await db.commit()
    return target
