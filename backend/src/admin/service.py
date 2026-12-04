import csv
import io
import json
from datetime import UTC, datetime, timedelta

from sqlalchemy import case, delete, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import (
    APP_SETTING_KEYS,
    get_app_setting_rows,
    get_effective_app_config,
    record_audit_log,
    utc_now_iso,
)
from src.admin.models import AppSetting, AuditLog
from src.admin.schemas import (
    AdminAppConfigResponse,
    AdminAppConfigUpdate,
    AdminOverviewFinanceStats,
    AdminOverviewPipelineStats,
    AdminOverviewResponse,
    AdminOverviewUsersStats,
    AdminSystemHealth,
    AdminUserWorkspaceResponse,
    AuditLogEntry,
)
from src.allocations import AllocationRule, AllocationRuleResponse, list_allocations
from src.auth.constants import UserRole
from src.auth.models import User, UserIdentity
from src.benchmarks import service as benchmark_service
from src.benchmarks.models import BenchmarkRun
from src.config import settings
from src.exceptions import ConflictError, NotFoundError, is_fk_violation
from src.paycheques import import_logs as import_log_service
from src.paycheques.models import ImportPipelineLog, Paycheque
from src.paycheques.schemas import PaychequeResponse
from src.paycheques.service import _safe_csv_cell
from src.settings import service as settings_service
from src.sources import service as sources_service
from src.sources.models import Source
from src.sources.schemas import SourceResponse
from src.system import service as system_service


def _serialize_audit(entry: AuditLog) -> AuditLogEntry:
    try:
        details = json.loads(entry.details_json or "{}")
        if not isinstance(details, dict):
            details = {}
    except Exception:
        details = {}
    return AuditLogEntry(
        id=entry.id,
        created_at=entry.created_at,
        actor_user_id=entry.actor_user_id,
        actor_email=entry.actor_email,
        actor_role=entry.actor_role,
        action=entry.action,
        target_type=entry.target_type,
        target_id=entry.target_id,
        summary=entry.summary,
        details=details,
    )


async def get_admin_overview(db: AsyncSession) -> AdminOverviewResponse:
    now = datetime.now(UTC)
    cutoff_7d = (now - timedelta(days=7)).isoformat(timespec="seconds")
    cutoff_24h = (now - timedelta(hours=24)).isoformat(timespec="milliseconds")

    user_rows = (
        await db.execute(select(User.role, User.is_active, User.created_at))
    ).all()
    by_role = {r.value: 0 for r in UserRole}
    active_users = 0
    suspended_users = 0
    recent_signups_7d = 0
    for role, is_active, created_at in user_rows:
        if role in by_role:
            by_role[role] += 1
        if is_active == 1:
            active_users += 1
        else:
            suspended_users += 1
        if created_at >= cutoff_7d:
            recent_signups_7d += 1

    google_linked = int(
        (
            await db.execute(
                select(func.count(func.distinct(UserIdentity.user_id)))
            )
        ).scalar()
        or 0
    )

    src_total, src_active = (
        await db.execute(
            select(
                func.count(Source.id),
                func.coalesce(func.sum(1 - Source.archived), 0),
            )
        )
    ).one()

    pay_total, net_sum, gross_sum, tax_sum = (
        await db.execute(
            select(
                func.count(Paycheque.id),
                func.coalesce(func.sum(Paycheque.amount_cents), 0),
                func.coalesce(func.sum(func.coalesce(Paycheque.gross_cents, 0)), 0),
                func.coalesce(func.sum(func.coalesce(Paycheque.tax_cents, 0)), 0),
            )
        )
    ).one()

    alloc_total = int(
        (await db.execute(select(func.count(AllocationRule.id)))).scalar() or 0
    )

    log_rows = (
        await db.execute(
            select(
                ImportPipelineLog.status,
                ImportPipelineLog.parser_used,
                ImportPipelineLog.duration_ms,
                ImportPipelineLog.created_at,
            )
        )
    ).all()
    logs_ok = 0
    logs_err = 0
    logs_24h = 0
    duration_sum = 0
    by_parser: dict[str, int] = {}
    for st, parser, dur, created in log_rows:
        if st == "ok":
            logs_ok += 1
        else:
            logs_err += 1
        if created >= cutoff_24h:
            logs_24h += 1
        duration_sum += int(dur or 0)
        if parser:
            by_parser[parser] = by_parser.get(parser, 0) + 1

    batch_total, batch_ok, batch_fc, batch_ft = (
        await db.execute(
            select(
                func.count(BenchmarkRun.id),
                func.coalesce(
                    func.sum(case((BenchmarkRun.status == "ok", 1), else_=0)), 0
                ),
                func.coalesce(func.sum(BenchmarkRun.field_correct), 0),
                func.coalesce(func.sum(BenchmarkRun.field_total), 0),
            )
        )
    ).one()

    cfg = await get_effective_app_config(db)
    recent_audit = await list_audit_logs(db, limit=8)
    recent_err_rows = await import_log_service.list_import_logs(
        db, limit=5, status_filter="error"
    )
    recent_errors = [
        import_log_service.serialize_log_summary(entry, user_email=email, user_name=name)
        for entry, email, name in recent_err_rows
    ]

    bind = db.get_bind()
    dialect = bind.dialect.name if bind is not None else "unknown"

    return AdminOverviewResponse(
        users=AdminOverviewUsersStats(
            total=len(user_rows),
            active=active_users,
            suspended=suspended_users,
            by_role=by_role,
            google_linked_count=google_linked,
            recent_signups_7d=recent_signups_7d,
        ),
        finance=AdminOverviewFinanceStats(
            sources_total=int(src_total or 0),
            sources_active=max(0, int(src_active or 0)),
            paycheques_total=int(pay_total or 0),
            total_net_cents=int(net_sum or 0),
            total_gross_cents=int(gross_sum or 0),
            total_tax_cents=int(tax_sum or 0),
            allocation_rules_total=alloc_total,
        ),
        pipeline=AdminOverviewPipelineStats(
            import_logs_total=len(log_rows),
            import_logs_ok=logs_ok,
            import_logs_error=logs_err,
            import_logs_24h=logs_24h,
            avg_duration_ms=int(duration_sum / len(log_rows)) if log_rows else 0,
            by_parser=by_parser,
            batch_runs_total=int(batch_total or 0),
            batch_runs_ok=int(batch_ok or 0),
            batch_field_correct=int(batch_fc or 0),
            batch_field_total=int(batch_ft or 0),
        ),
        system=AdminSystemHealth(
            environment=settings.ENVIRONMENT,
            database_dialect=dialect,
            google_oauth_enabled=settings.google_oauth_enabled,
            effective_vision_enabled=cfg.effective_vision_base_url is not None,
            ocr_runtime=cfg.ocr_runtime,
            vision_model=cfg.vision_model_name,
        ),
        config=cfg,
        recent_audit_logs=recent_audit,
        recent_errors=recent_errors,
    )


async def get_admin_config(db: AsyncSession) -> AdminAppConfigResponse:
    cfg = await get_effective_app_config(db)
    rows = await get_app_setting_rows(db)
    latest_row = max(rows.values(), key=lambda r: r.updated_at, default=None)
    updated_by_email: str | None = None
    if latest_row is not None and latest_row.updated_by is not None:
        updater = await db.get(User, latest_row.updated_by)
        if updater is not None:
            updated_by_email = updater.email
    return AdminAppConfigResponse(
        config=cfg,
        overrides=sorted(rows.keys()),
        updated_at=latest_row.updated_at if latest_row else None,
        updated_by_email=updated_by_email,
    )


def _serialize_setting_value(key: str, val: object) -> str:
    if isinstance(val, bool):
        return "true" if val else "false"
    if isinstance(val, str):
        return val.strip()
    return str(val)


async def update_admin_config(
    db: AsyncSession,
    actor: User,
    payload: AdminAppConfigUpdate,
) -> AdminAppConfigResponse:
    updates = payload.model_dump(exclude_unset=True)
    now = utc_now_iso()
    changed_keys: dict[str, object] = {}

    for key, val in updates.items():
        if key not in APP_SETTING_KEYS or val is None:
            continue
        serialized = _serialize_setting_value(key, val)
        await db.merge(
            AppSetting(
                key=key,
                value=serialized,
                updated_at=now,
                updated_by=actor.id,
            )
        )
        changed_keys[key] = val

    await record_audit_log(
        db,
        actor=actor,
        action="config.update",
        target_type="app_config",
        target_id="global",
        summary=f"Updated app controls ({', '.join(sorted(changed_keys)) or 'none'})",
        details=changed_keys,
    )
    await db.commit()
    return await get_admin_config(db)


async def reset_admin_config(db: AsyncSession, actor: User) -> AdminAppConfigResponse:
    await db.execute(delete(AppSetting))
    await record_audit_log(
        db,
        actor=actor,
        action="config.reset",
        target_type="app_config",
        target_id="global",
        summary="Reset all app controls to environment defaults",
        details={},
    )
    await db.commit()
    return await get_admin_config(db)


async def get_user_workspace(db: AsyncSession, user_id: int) -> AdminUserWorkspaceResponse:
    target = await db.get(User, user_id)
    if target is None:
        raise NotFoundError("User not found.")

    user_summary = await system_service.get_system_user_summary(db, target)
    sources = await sources_service.list_sources(db, user_id)
    paycheque_rows = (
        await db.execute(
            select(Paycheque)
            .where(Paycheque.user_id == user_id)
            .order_by(Paycheque.paid_on.desc(), Paycheque.id.desc())
            .limit(200)
        )
    ).scalars().all()
    paycheques_total = int(
        (
            await db.execute(
                select(func.count(Paycheque.id)).where(Paycheque.user_id == user_id)
            )
        ).scalar()
        or 0
    )
    allocations = await list_allocations(db, user_id)
    settings_map = await settings_service.get_settings_dict(db, user_id)
    log_rows = await import_log_service.list_import_logs(db, user_id=user_id, limit=20)
    batch_rows = await benchmark_service.list_runs(db, user_id=user_id, limit=10)

    return AdminUserWorkspaceResponse(
        user=user_summary,
        sources=[SourceResponse.model_validate(s) for s in sources],
        paycheques=[PaychequeResponse.model_validate(p) for p in paycheque_rows],
        paycheques_total=paycheques_total,
        allocations=[AllocationRuleResponse.model_validate(a) for a in allocations],
        settings=settings_map,
        recent_import_logs=[
            import_log_service.serialize_log_summary(entry, user_email=email, user_name=name)
            for entry, email, name in log_rows
        ],
        recent_batch_logs=[
            benchmark_service.serialize_run_summary(run, user_email=email, user_name=name)
            for run, email, name in batch_rows
        ],
    )


async def delete_user_paycheque(
    db: AsyncSession, actor: User, user_id: int, paycheque_id: int
) -> None:
    row = (
        await db.execute(
            select(Paycheque).where(Paycheque.id == paycheque_id, Paycheque.user_id == user_id)
        )
    ).scalar_one_or_none()
    if row is None:
        raise NotFoundError("Paycheque not found.")
    paid_on = row.paid_on
    amount_cents = row.amount_cents
    await db.delete(row)
    await record_audit_log(
        db,
        actor=actor,
        action="inspector.paycheque_delete",
        target_type="paycheque",
        target_id=paycheque_id,
        summary=f"Deleted paycheque #{paycheque_id} for user #{user_id}",
        details={"user_id": user_id, "paid_on": paid_on, "amount_cents": amount_cents},
    )
    await db.commit()


async def delete_user_source(
    db: AsyncSession, actor: User, user_id: int, source_id: int
) -> None:
    row = (
        await db.execute(
            select(Source).where(Source.id == source_id, Source.user_id == user_id)
        )
    ).scalar_one_or_none()
    if row is None:
        raise NotFoundError("Source not found.")
    name = row.name
    await db.delete(row)
    try:
        await db.flush()
    except Exception as exc:
        await db.rollback()
        from sqlalchemy.exc import IntegrityError

        if isinstance(exc, IntegrityError) and is_fk_violation(exc):
            raise ConflictError(
                "Source has paycheques and cannot be deleted until those paycheques are removed."
            ) from exc
        raise
    await record_audit_log(
        db,
        actor=actor,
        action="inspector.source_delete",
        target_type="source",
        target_id=source_id,
        summary=f"Deleted source '{name}' (#{source_id}) for user #{user_id}",
        details={"user_id": user_id, "name": name},
    )
    await db.commit()


async def delete_user_allocation_rule(
    db: AsyncSession, actor: User, user_id: int, rule_id: int
) -> None:
    row = (
        await db.execute(
            select(AllocationRule).where(
                AllocationRule.id == rule_id, AllocationRule.user_id == user_id
            )
        )
    ).scalar_one_or_none()
    if row is None:
        raise NotFoundError("Allocation rule not found.")
    name = row.name
    await db.delete(row)
    await record_audit_log(
        db,
        actor=actor,
        action="inspector.allocation_delete",
        target_type="allocation_rule",
        target_id=rule_id,
        summary=f"Deleted allocation rule '{name}' (#{rule_id}) for user #{user_id}",
        details={"user_id": user_id, "name": name},
    )
    await db.commit()


async def clear_user_logs(
    db: AsyncSession, actor: User, user_id: int
) -> tuple[int, int]:
    target = await db.get(User, user_id)
    if target is None:
        raise NotFoundError("User not found.")

    imp_res = await db.execute(
        delete(ImportPipelineLog).where(ImportPipelineLog.user_id == user_id)
    )
    batch_res = await db.execute(delete(BenchmarkRun).where(BenchmarkRun.user_id == user_id))
    imp_cnt = int(imp_res.rowcount or 0)
    batch_cnt = int(batch_res.rowcount or 0)

    await record_audit_log(
        db,
        actor=actor,
        action="inspector.logs_clear",
        target_type="user",
        target_id=user_id,
        summary=f"Cleared {imp_cnt} import logs and {batch_cnt} batch logs for {target.email}",
        details={"deleted_import_logs": imp_cnt, "deleted_batch_logs": batch_cnt},
    )
    await db.commit()
    return imp_cnt, batch_cnt


async def list_audit_logs(
    db: AsyncSession,
    *,
    limit: int = 100,
    action: str | None = None,
    target_type: str | None = None,
    actor_user_id: int | None = None,
    q: str | None = None,
) -> list[AuditLogEntry]:
    stmt = select(AuditLog)
    if action and action.strip():
        stmt = stmt.where(AuditLog.action == action.strip())
    if target_type and target_type.strip():
        stmt = stmt.where(AuditLog.target_type == target_type.strip())
    if actor_user_id is not None:
        stmt = stmt.where(AuditLog.actor_user_id == actor_user_id)
    if q and q.strip():
        needle = f"%{q.strip().lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(AuditLog.actor_email).like(needle),
                func.lower(AuditLog.action).like(needle),
                func.lower(AuditLog.summary).like(needle),
                func.lower(AuditLog.target_type).like(needle),
            )
        )
    stmt = stmt.order_by(AuditLog.id.desc()).limit(limit)
    rows = (await db.execute(stmt)).scalars().all()
    return [_serialize_audit(r) for r in rows]


async def build_audit_csv(
    db: AsyncSession,
    *,
    action: str | None = None,
    target_type: str | None = None,
    actor_user_id: int | None = None,
    q: str | None = None,
) -> str:
    entries = await list_audit_logs(
        db,
        limit=1000,
        action=action,
        target_type=target_type,
        actor_user_id=actor_user_id,
        q=q,
    )
    buf = io.StringIO()
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow(
        [
            "id",
            "created_at",
            "actor_user_id",
            "actor_email",
            "actor_role",
            "action",
            "target_type",
            "target_id",
            "summary",
            "details",
        ]
    )
    for e in entries:
        writer.writerow(
            [
                e.id,
                _safe_csv_cell(e.created_at),
                e.actor_user_id if e.actor_user_id is not None else "",
                _safe_csv_cell(e.actor_email),
                _safe_csv_cell(e.actor_role),
                _safe_csv_cell(e.action),
                _safe_csv_cell(e.target_type),
                _safe_csv_cell(e.target_id or ""),
                _safe_csv_cell(e.summary),
                _safe_csv_cell(json.dumps(e.details, ensure_ascii=False)),
            ]
        )
    return buf.getvalue()


async def revoke_all_non_admin_sessions(db: AsyncSession, actor: User) -> int:
    res = await db.execute(
        update(User)
        .where(User.role != UserRole.ADMIN.value)
        .values(token_version=User.token_version + 1)
    )
    count = int(res.rowcount or 0)
    await record_audit_log(
        db,
        actor=actor,
        action="sessions.revoke_all_non_admin",
        target_type="sessions",
        target_id="non_admin",
        summary=f"Revoked active sessions for {count} non-admin user(s)",
        details={"revoked_users_count": count},
    )
    await db.commit()
    return count
