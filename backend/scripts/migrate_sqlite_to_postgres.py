"""Idempotent SQLite -> PostgreSQL data migration CLI with checksum verification."""

import argparse
import asyncio
import sqlite3
import sys
from pathlib import Path
from typing import Any
from urllib.parse import quote

from sqlalchemy import func, insert, select, text, update
from sqlalchemy.pool import NullPool

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from src.admin.models import AppSetting, AuditLog  # noqa: E402
from src.allocations import AllocationRule  # noqa: E402
from src.auth.models import PasswordResetToken, User, UserIdentity  # noqa: E402
from src.benchmarks.models import BenchmarkRun  # noqa: E402
from src.config import normalize_database_url, settings  # noqa: E402
from src.database import build_async_engine  # noqa: E402
from src.paycheques.models import ImportPipelineLog, Paycheque, PaychequeSplit  # noqa: E402
from src.settings.models import Setting  # noqa: E402
from src.sources.models import Source, SourceAlias  # noqa: E402

CHUNK_SIZE = 1000

COPY_ORDER: tuple[tuple[str, type[Any], tuple[str, ...]], ...] = (
    (
        "users",
        User,
        (
            "id",
            "email",
            "name",
            "password_hash",
            "role",
            "is_active",
            "token_version",
            "last_login_at",
            "created_at",
        ),
    ),
    (
        "user_identities",
        UserIdentity,
        ("id", "user_id", "provider", "provider_subject", "email", "created_at"),
    ),
    (
        "sources",
        Source,
        (
            "id",
            "user_id",
            "name",
            "kind",
            "color",
            "archived",
            "is_tax_withheld",
            "tax_reserve_bps",
            "pay_schedule",
        ),
    ),
    ("source_aliases", SourceAlias, ("id", "user_id", "raw_name", "source_id")),
    ("settings", Setting, ("user_id", "key", "value")),
    (
        "allocation_rules",
        AllocationRule,
        (
            "id",
            "user_id",
            "name",
            "category",
            "weight_bps",
            "fixed_cents",
            "source_id",
            "color",
            "sort_order",
            "active",
        ),
    ),
    (
        "benchmark_runs",
        BenchmarkRun,
        (
            "id",
            "user_id",
            "created_at",
            "finished_at",
            "status",
            "label",
            "ocr_runtime",
            "vision_model",
            "prompt_sha256",
            "sample_count",
            "docs_clean",
            "field_total",
            "field_correct",
            "duration_ms",
            "error_message",
            "results_json",
        ),
    ),
    (
        "import_pipeline_logs",
        ImportPipelineLog,
        (
            "id",
            "user_id",
            "created_at",
            "stage",
            "status",
            "parse_log_id",
            "benchmark_run_id",
            "filename",
            "file_size_bytes",
            "file_sha256",
            "detected_mime",
            "ocr_runtime",
            "vision_model",
            "parser_used",
            "used_llm_fallback",
            "duration_ms",
            "row_count",
            "warning_count",
            "error_message",
            "steps_json",
            "response_json",
        ),
    ),
    (
        "paycheques",
        Paycheque,
        (
            "id",
            "user_id",
            "source_id",
            "paid_on",
            "amount_cents",
            "gross_cents",
            "tax_cents",
            "deductions_cents",
            "reimbursement_cents",
            "hours",
            "note",
            "import_hash",
            "import_log_id",
        ),
    ),
    ("app_settings", AppSetting, ("key", "value", "updated_at", "updated_by")),
    (
        "audit_logs",
        AuditLog,
        (
            "id",
            "created_at",
            "actor_user_id",
            "actor_email",
            "actor_role",
            "action",
            "target_type",
            "target_id",
            "summary",
            "details_json",
        ),
    ),
    (
        "password_reset_tokens",
        PasswordResetToken,
        ("id", "user_id", "token_hash", "expires_at", "used_at", "created_at"),
    ),
    (
        "paycheque_splits",
        PaychequeSplit,
        (
            "id",
            "user_id",
            "paycheque_id",
            "kind",
            "rule_id",
            "label",
            "category",
            "color",
            "weight_bps",
            "amount_cents",
            "sort_order",
            "completed_at",
        ),
    ),
)

SERIAL_TABLES: tuple[str, ...] = (
    "users",
    "user_identities",
    "sources",
    "source_aliases",
    "paycheques",
    "paycheque_splits",
    "allocation_rules",
    "benchmark_runs",
    "import_pipeline_logs",
    "audit_logs",
    "password_reset_tokens",
)


def _open_sqlite_readonly(sqlite_path: Path) -> sqlite3.Connection:
    resolved = sqlite_path.resolve()
    if not resolved.is_file():
        raise FileNotFoundError(f"SQLite file not found: {resolved}")
    encoded = quote(str(resolved))
    try:
        conn = sqlite3.connect(f"file:{encoded}?mode=ro", uri=True)
        conn.execute("SELECT 1 FROM sqlite_master LIMIT 1").fetchone()
    except sqlite3.OperationalError:
        conn = sqlite3.connect(f"file:{encoded}?mode=ro&immutable=1", uri=True)
    conn.row_factory = sqlite3.Row
    return conn


def _read_sqlite_snapshot(sqlite_path: Path) -> dict[str, Any]:
    conn = _open_sqlite_readonly(sqlite_path)
    try:
        integrity = [r[0] for r in conn.execute("PRAGMA integrity_check").fetchall()]
        if integrity != ["ok"]:
            raise RuntimeError(f"SQLite integrity_check failed: {integrity}")
        fk_errors = conn.execute("PRAGMA foreign_key_check").fetchall()
        if fk_errors:
            raise RuntimeError(f"SQLite foreign_key_check failed with {len(fk_errors)} violations")

        existing_tables = {
            r[0]
            for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
        }
        rows_by_table: dict[str, list[dict[str, Any]]] = {}
        counts: dict[str, int] = {}
        for table_name, _, columns in COPY_ORDER:
            if table_name not in existing_tables:
                rows_by_table[table_name] = []
                counts[table_name] = 0
                continue
            table_cols = {
                r[1] for r in conn.execute(f"PRAGMA table_info({table_name})").fetchall()
            }
            active_cols = [c for c in columns if c in table_cols]
            col_sql = ", ".join(active_cols)
            fetched = conn.execute(f"SELECT {col_sql} FROM {table_name}").fetchall()
            table_rows = []
            for row in fetched:
                record = {col: row[col] for col in active_cols}
                if table_name == "users" and record.get("email") is not None:
                    record["email"] = str(record["email"]).strip().lower()
                table_rows.append(record)
            rows_by_table[table_name] = table_rows
            counts[table_name] = len(table_rows)

        pay_agg = conn.execute(
            "SELECT "
            "COALESCE(SUM(amount_cents), 0), "
            "COALESCE(SUM(COALESCE(gross_cents, 0)), 0), "
            "COALESCE(SUM(COALESCE(tax_cents, 0)), 0), "
            "COALESCE(SUM(COALESCE(deductions_cents, 0)), 0), "
            "COUNT(import_hash) "
            "FROM paycheques"
        ).fetchone()
        reimbursement_sum = sum(
            int(r.get("reimbursement_cents") or 0) for r in rows_by_table["paycheques"]
        )
        alloc_sum = conn.execute(
            "SELECT COALESCE(SUM(weight_bps), 0) FROM allocation_rules"
        ).fetchone()[0]
        fixed_cents_sum = sum(
            int(r.get("fixed_cents") or 0) for r in rows_by_table["allocation_rules"]
        )
        splits_amount_sum = sum(
            int(r.get("amount_cents") or 0) for r in rows_by_table["paycheque_splits"]
        )
        parse_log_id_count = conn.execute(
            "SELECT COUNT(parse_log_id) FROM import_pipeline_logs"
        ).fetchone()[0]

        return {
            "rows": rows_by_table,
            "counts": counts,
            "paycheques_agg": tuple(int(v) for v in pay_agg),
            "reimbursement_sum": reimbursement_sum,
            "allocation_weight_sum": int(alloc_sum),
            "allocation_fixed_sum": fixed_cents_sum,
            "splits_amount_sum": splits_amount_sum,
            "parse_log_id_count": int(parse_log_id_count),
        }
    finally:
        conn.close()


async def migrate_sqlite_to_postgres(
    sqlite_path: Path | str,
    database_url: str,
    *,
    truncate_target: bool = False,
) -> dict[str, Any]:
    target_url = normalize_database_url(database_url)
    if not target_url.startswith("postgresql"):
        raise ValueError("Target database_url must be a PostgreSQL URL.")

    snapshot = _read_sqlite_snapshot(Path(sqlite_path))
    rows_by_table: dict[str, list[dict[str, Any]]] = snapshot["rows"]

    engine = build_async_engine(target_url, poolclass=NullPool)
    try:
        async with engine.begin() as conn:
            non_empty: list[str] = []
            for table_name, model_cls, _ in COPY_ORDER:
                existing = (
                    await conn.execute(select(func.count()).select_from(model_cls))
                ).scalar()
                if existing and int(existing) > 0:
                    non_empty.append(f"{table_name} ({existing})")

            if non_empty:
                if not truncate_target:
                    raise RuntimeError(
                        "Target PostgreSQL tables are not empty: "
                        + ", ".join(non_empty)
                        + ". Pass --truncate-target to replace existing data."
                    )
                await conn.execute(
                    text(
                        "TRUNCATE TABLE password_reset_tokens, paycheque_splits, audit_logs, "
                        "app_settings, "
                        "import_pipeline_logs, benchmark_runs, paycheques, source_aliases, "
                        "sources, allocation_rules, settings, user_identities, users "
                        "RESTART IDENTITY CASCADE"
                    )
                )

            parse_log_links: list[tuple[int, int]] = []
            for table_name, model_cls, _ in COPY_ORDER:
                records = rows_by_table[table_name]
                if not records:
                    continue
                if table_name == "import_pipeline_logs":
                    first_pass: list[dict[str, Any]] = []
                    for rec in records:
                        copy_rec = dict(rec)
                        if copy_rec["parse_log_id"] is not None:
                            parse_log_links.append(
                                (int(copy_rec["id"]), int(copy_rec["parse_log_id"]))
                            )
                            copy_rec["parse_log_id"] = None
                        first_pass.append(copy_rec)
                    to_insert = first_pass
                else:
                    to_insert = records

                for i in range(0, len(to_insert), CHUNK_SIZE):
                    await conn.execute(insert(model_cls), to_insert[i : i + CHUNK_SIZE])

            for log_id, parent_parse_log_id in parse_log_links:
                await conn.execute(
                    update(ImportPipelineLog)
                    .where(ImportPipelineLog.id == log_id)
                    .values(parse_log_id=parent_parse_log_id)
                )

            for table_name in SERIAL_TABLES:
                seq_name = (
                    await conn.execute(
                        text("SELECT pg_get_serial_sequence(:tbl, 'id')"),
                        {"tbl": table_name},
                    )
                ).scalar_one()
                if not seq_name:
                    raise RuntimeError(f"No sequence found for {table_name}.id")
                max_id = (
                    await conn.execute(text(f"SELECT MAX(id) FROM {table_name}"))
                ).scalar_one()
                if max_id is None:
                    await conn.execute(
                        text("SELECT setval(CAST(:seq AS regclass), 1, false)"),
                        {"seq": seq_name},
                    )
                else:
                    await conn.execute(
                        text("SELECT setval(CAST(:seq AS regclass), :val, true)"),
                        {"seq": seq_name, "val": int(max_id)},
                    )
                    seq_state = (
                        await conn.execute(text(f"SELECT last_value, is_called FROM {seq_name}"))
                    ).one()
                    if int(seq_state[0]) < int(max_id) or not bool(seq_state[1]):
                        raise RuntimeError(
                            f"Sequence verification failed for {table_name}: "
                            f"last_value={seq_state[0]}, is_called={seq_state[1]}, max_id={max_id}"
                        )

            pg_counts: dict[str, int] = {}
            for table_name, model_cls, _ in COPY_ORDER:
                pg_count = int(
                    (await conn.execute(select(func.count()).select_from(model_cls))).scalar_one()
                )
                pg_counts[table_name] = pg_count
                if pg_count != snapshot["counts"][table_name]:
                    raise RuntimeError(
                        f"Row count mismatch for {table_name}: "
                        f"sqlite={snapshot['counts'][table_name]} postgres={pg_count}"
                    )

            pg_pay_agg = tuple(
                int(v)
                for v in (
                    await conn.execute(
                        select(
                            func.coalesce(func.sum(Paycheque.amount_cents), 0),
                            func.coalesce(
                                func.sum(func.coalesce(Paycheque.gross_cents, 0)), 0
                            ),
                            func.coalesce(func.sum(func.coalesce(Paycheque.tax_cents, 0)), 0),
                            func.coalesce(
                                func.sum(func.coalesce(Paycheque.deductions_cents, 0)), 0
                            ),
                            func.count(Paycheque.import_hash),
                        )
                    )
                ).one()
            )
            if pg_pay_agg != snapshot["paycheques_agg"]:
                raise RuntimeError(
                    f"Paycheques aggregate mismatch: sqlite={snapshot['paycheques_agg']} "
                    f"postgres={pg_pay_agg}"
                )

            pg_reimb_sum = int(
                (
                    await conn.execute(
                        select(func.coalesce(func.sum(Paycheque.reimbursement_cents), 0))
                    )
                ).scalar_one()
            )
            if pg_reimb_sum != snapshot["reimbursement_sum"]:
                raise RuntimeError(
                    f"reimbursement_cents sum mismatch: "
                    f"sqlite={snapshot['reimbursement_sum']} postgres={pg_reimb_sum}"
                )

            pg_alloc_sum = int(
                (
                    await conn.execute(
                        select(func.coalesce(func.sum(AllocationRule.weight_bps), 0))
                    )
                ).scalar_one()
            )
            if pg_alloc_sum != snapshot["allocation_weight_sum"]:
                raise RuntimeError(
                    f"Allocation weight_bps sum mismatch: "
                    f"sqlite={snapshot['allocation_weight_sum']} postgres={pg_alloc_sum}"
                )

            pg_fixed_sum = int(
                (
                    await conn.execute(
                        select(func.coalesce(func.sum(AllocationRule.fixed_cents), 0))
                    )
                ).scalar_one()
            )
            if pg_fixed_sum != snapshot["allocation_fixed_sum"]:
                raise RuntimeError(
                    f"Allocation fixed_cents sum mismatch: "
                    f"sqlite={snapshot['allocation_fixed_sum']} postgres={pg_fixed_sum}"
                )

            pg_splits_sum = int(
                (
                    await conn.execute(
                        select(func.coalesce(func.sum(PaychequeSplit.amount_cents), 0))
                    )
                ).scalar_one()
            )
            if pg_splits_sum != snapshot["splits_amount_sum"]:
                raise RuntimeError(
                    f"PaychequeSplit amount_cents sum mismatch: "
                    f"sqlite={snapshot['splits_amount_sum']} postgres={pg_splits_sum}"
                )

            pg_parse_log_count = int(
                (
                    await conn.execute(select(func.count(ImportPipelineLog.parse_log_id)))
                ).scalar_one()
            )
            if pg_parse_log_count != snapshot["parse_log_id_count"]:
                raise RuntimeError(
                    f"parse_log_id count mismatch: "
                    f"sqlite={snapshot['parse_log_id_count']} postgres={pg_parse_log_count}"
                )

        return {
            "counts": pg_counts,
            "paycheques_agg": pg_pay_agg,
            "reimbursement_sum": pg_reimb_sum,
            "allocation_weight_sum": pg_alloc_sum,
            "allocation_fixed_sum": pg_fixed_sum,
            "splits_amount_sum": pg_splits_sum,
            "parse_log_id_count": pg_parse_log_count,
        }
    finally:
        await engine.dispose()


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Idempotently migrate Payday SQLite data into PostgreSQL with verification."
    )
    parser.add_argument("--sqlite", required=True, help="Path to source SQLite database file.")
    parser.add_argument(
        "--database-url",
        default=settings.database_url,
        help="Target PostgreSQL URL (defaults to DATABASE_URL from app config).",
    )
    parser.add_argument(
        "--truncate-target",
        action="store_true",
        help="Truncate non-empty target PostgreSQL tables before copying.",
    )
    args = parser.parse_args()

    summary = asyncio.run(
        migrate_sqlite_to_postgres(
            args.sqlite,
            args.database_url,
            truncate_target=args.truncate_target,
        )
    )
    print("Migration succeeded with 100% parity:")
    for table_name, count in summary["counts"].items():
        print(f"  {table_name}: {count}")
    print(f"  paycheques_agg: {summary['paycheques_agg']}")
    print(f"  allocation_weight_sum: {summary['allocation_weight_sum']}")
    print(f"  parse_log_id_count: {summary['parse_log_id_count']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
