from collections.abc import AsyncIterator, Sequence
from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated, Any

from fastapi import Depends
from sqlalchemy import event, select, text
from sqlalchemy.engine import URL, Engine, make_url
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import Pool

from src.admin.models import AppSetting, AuditLog  # noqa: F401
from src.auth.constants import DEMO_USER_EMAIL, DEMO_USER_NAME, DEMO_USER_PASSWORD, UserRole
from src.auth.models import User, UserIdentity  # noqa: F401
from src.auth.utils import hash_password
from src.config import normalize_database_url, settings
from src.models import Base
from src.paycheques.models import ImportPipelineLog, Paycheque, PaychequeSplit  # noqa: F401
from src.paycheques.utils import parse_cents
from src.settings.models import Setting  # noqa: F401
from src.sources.models import Source, SourceAlias  # noqa: F401

# ponytail: pre-extracted from Salary.pdf; add pypdf upload only if importing arbitrary PDFs.
SEED: dict[tuple[str, str, str], str] = {
    ("Kung Fu Tea", "job", "#0d7480"): """
        2025-04-11 545.25
        2025-04-25 450.19
        2025-05-09 425.39
        2025-05-23 636.15
        2025-06-06 570.04
        2025-06-20 712.06
        2025-06-30 112.00
        2025-07-04 508.05
        2025-07-18 698.74
        2025-08-01 691.63
        2025-08-15 586.57
        2025-08-29 495.66
        2025-09-12 724.34
        2025-09-26 388.20
        2025-10-10 458.47
        2025-10-24 498.54
        2025-11-07 504.17
        2025-11-21 591.57
        2025-12-05 578.88
        2025-12-19 633.85
        2026-01-02 464.75
        2026-01-16 608.55
        2026-01-30 329.43
        2026-02-13 481.67
        2026-02-15 230.00
        2026-02-27 456.30
        2026-03-13 692.76
        2026-03-27 460.53
        2026-04-10 443.62
        2026-04-24 337.88
        2026-05-13 667.75
        2026-05-24 456.30
        2026-06-07 621.23
        2026-06-19 456.30
        2026-07-02 604.32
        2026-07-17 724.78
        2026-08-04 700.04
        2026-08-17 710.94
        2026-09-02 604.32
        2026-09-14 405.55
        2026-10-15 554.36
        2026-10-28 619.82
        2026-11-09 413.46""",
    ("Softchoice", "job", "#c2410c"): """
        2025-09-15 1402.99 Co-op term
        2025-09-29 1533.69 Co-op term
        2025-10-15 1533.69 Co-op term
        2025-10-31 1533.69 Co-op term
        2025-11-14 1533.69 Co-op term
        2025-11-28 1533.69 Co-op term
        2025-12-15 1533.69 Co-op term
        2025-12-31 654.49 Co-op term
        2026-05-15 1427.43 Co-op term
        2026-05-29 1536.42 Co-op term
        2026-06-13 1536.42 Co-op term
        2026-06-30 1536.42 Co-op term
        2026-07-15 1536.42 Co-op term
        2026-07-30 1536.42 Co-op term
        2026-08-15 1536.42 Co-op term
        2026-08-31 1405.71 Co-op term""",
    ("CRA / Government", "government", "#2563eb"): """
        2025-04-08 1262.09 Income tax refund
        2025-05-08 920.71 Ontario Trillium Benefit
        2025-06-05 944.75 GST/HST credit
        2025-06-10 846.00 Ontario Trillium Benefit""",
}


@event.listens_for(Engine, "connect")
def _set_sqlite_pragma(dbapi_connection: Any, _connection_record: Any) -> None:
    if "sqlite" not in dbapi_connection.__class__.__module__:
        return
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA journal_mode = WAL")
    cursor.execute("PRAGMA synchronous = NORMAL")
    cursor.execute("PRAGMA busy_timeout = 5000")
    cursor.execute("PRAGMA foreign_keys = ON")
    cursor.close()


def _resolve_pg_engine_args(target_url: str) -> tuple[URL, dict[str, Any]]:
    url = make_url(normalize_database_url(target_url))
    query = dict(url.query)
    raw_query_ssl = query.pop("sslmode", None)
    if isinstance(raw_query_ssl, (list, tuple)):
        raw_query_ssl = raw_query_ssl[0] if raw_query_ssl else None
    clean_url = url.set(query=query)

    connect_args: dict[str, Any] = {"command_timeout": settings.DB_COMMAND_TIMEOUT}
    if settings.DB_STATEMENT_CACHE_SIZE is not None:
        connect_args["statement_cache_size"] = settings.DB_STATEMENT_CACHE_SIZE

    effective_ssl = settings.DB_SSL_MODE or (str(raw_query_ssl).strip() if raw_query_ssl else None)
    if effective_ssl == "disable":
        connect_args["ssl"] = False
    elif effective_ssl == "verify-full":
        # True creates Python's default SSLContext (OS CA bundle + hostname verification).
        connect_args["ssl"] = True
    elif effective_ssl is not None:
        connect_args["ssl"] = effective_ssl

    return clean_url, connect_args


def build_async_engine(
    url: str | None = None,
    *,
    poolclass: type[Pool] | None = None,
) -> AsyncEngine:
    target_url = normalize_database_url(url or settings.database_url)
    if target_url.startswith("sqlite"):
        kwargs: dict[str, Any] = {"pool_pre_ping": True}
        if poolclass is not None:
            kwargs["poolclass"] = poolclass
        return create_async_engine(target_url, **kwargs)

    clean_url, connect_args = _resolve_pg_engine_args(target_url)
    if poolclass is not None:
        return create_async_engine(
            clean_url,
            pool_pre_ping=True,
            poolclass=poolclass,
            connect_args=connect_args,
        )

    return create_async_engine(
        clean_url,
        pool_pre_ping=True,
        pool_size=settings.DB_POOL_SIZE,
        max_overflow=settings.DB_MAX_OVERFLOW,
        pool_timeout=settings.DB_POOL_TIMEOUT,
        pool_recycle=settings.DB_POOL_RECYCLE,
        connect_args=connect_args,
    )


engine: AsyncEngine = build_async_engine()
SessionFactory: async_sessionmaker[AsyncSession] = async_sessionmaker(
    engine, expire_on_commit=False
)


async def get_db() -> AsyncIterator[AsyncSession]:
    async with SessionFactory() as session:
        yield session


DBDep = Annotated[AsyncSession, Depends(get_db)]


async def seed_database(session: AsyncSession) -> None:
    bind = session.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        await session.execute(text("SELECT pg_advisory_xact_lock(88421001)"))

    user_res = await session.execute(select(User).order_by(User.id.asc()).limit(1))
    user = user_res.scalar_one_or_none()
    if user is not None:
        await session.commit()
        return

    user = User(
        email=DEMO_USER_EMAIL,
        name=DEMO_USER_NAME,
        password_hash=hash_password(DEMO_USER_PASSWORD),
        role=UserRole.USER.value,
        is_active=1,
        token_version=1,
        created_at=datetime.now(UTC).isoformat(timespec="seconds"),
    )
    session.add(user)
    await session.flush()

    existing = await session.execute(select(Source.id).limit(1))
    if existing.scalar_one_or_none() is not None:
        await session.commit()
        return

    for (name, kind, color), rows in SEED.items():
        source = Source(user_id=user.id, name=name, kind=kind, color=color, archived=0)
        session.add(source)
        await session.flush()
        for line in rows.strip().splitlines():
            day, amount, *note = line.split(maxsplit=2)
            session.add(
                Paycheque(
                    user_id=user.id,
                    source_id=source.id,
                    paid_on=day,
                    amount_cents=parse_cents(amount, "Amount", required=True),
                    note=note[0] if note else "",
                )
            )
    await session.commit()


def _exec_sql(conn: Any, sql: str, params: tuple[Any, ...] | None = None) -> Any:
    if hasattr(conn, "exec_driver_sql"):
        if params is not None:
            return conn.exec_driver_sql(sql, params)
        return conn.exec_driver_sql(sql)
    return conn.execute(sql, params) if params is not None else conn.execute(sql)


def _is_in_transaction(conn: Any) -> bool:
    # SQLAlchemy's conn.in_transaction() is True inside engine.begin() even before SQLite
    # opens a real DBAPI transaction, so check the underlying driver connection when present.
    sa_inner = getattr(conn, "connection", None)
    driver_conn = getattr(sa_inner, "driver_connection", None)
    if driver_conn is not None and hasattr(driver_conn, "in_transaction"):
        return bool(driver_conn.in_transaction)
    if hasattr(conn, "exec_driver_sql"):
        return False
    if hasattr(conn, "in_transaction"):
        attr = conn.in_transaction
        return bool(attr() if callable(attr) else attr)
    return False


def _table_exists(conn: Any, table_name: str) -> bool:
    row = _exec_sql(
        conn,
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?",
        (table_name,),
    ).fetchone()
    return row is not None


def _table_columns(conn: Any, table_name: str) -> set[str]:
    if not _table_exists(conn, table_name):
        return set()
    return {row[1] for row in _exec_sql(conn, f"PRAGMA table_info({table_name})").fetchall()}


def _rebuild_table_from_orm(conn: Any, model: Any, copy_columns: Sequence[str]) -> None:
    """Rebuild a SQLite table from its ORM DDL, copying `copy_columns` across.

    SQLite can't relax NOT NULL or replace CHECKs in place. Foreign keys stay off so
    child rows (ON DELETE CASCADE / SET NULL) aren't touched by the DROP.
    """
    from sqlalchemy.dialects import sqlite
    from sqlalchemy.schema import CreateIndex, CreateTable

    table = model.__table__
    name = table.name
    dialect = sqlite.dialect()
    ddl = str(CreateTable(table).compile(dialect=dialect)).replace(
        f"CREATE TABLE {name} (", f"CREATE TABLE {name}_new (", 1
    )
    cols = ", ".join(copy_columns)
    was_in_tx = _is_in_transaction(conn)
    if was_in_tx:
        _exec_sql(conn, "COMMIT")
    _exec_sql(conn, "PRAGMA foreign_keys = OFF")
    _exec_sql(conn, "BEGIN")
    try:
        _exec_sql(conn, ddl)
        _exec_sql(conn, f"INSERT INTO {name}_new ({cols}) SELECT {cols} FROM {name}")
        _exec_sql(conn, f"DROP TABLE {name}")
        _exec_sql(conn, f"ALTER TABLE {name}_new RENAME TO {name}")
        for index in table.indexes:
            _exec_sql(conn, str(CreateIndex(index, if_not_exists=True).compile(dialect=dialect)))
        _exec_sql(conn, "COMMIT")
    except Exception:
        _exec_sql(conn, "ROLLBACK")
        _exec_sql(conn, "PRAGMA foreign_keys = ON")
        raise
    _exec_sql(conn, "PRAGMA foreign_keys = ON")
    if was_in_tx:
        _exec_sql(conn, "BEGIN")


def ensure_schema_migrations(conn: Any) -> None:
    """Idempotently upgrades single-user or older schemas to multi-user Payday schema."""
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS users (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            email         TEXT NOT NULL COLLATE NOCASE UNIQUE
                          CHECK (length(trim(email)) BETWEEN 3 AND 254 AND instr(email, '@') > 1),
            name          TEXT NOT NULL
                          CHECK (length(trim(name)) BETWEEN 1 AND 80),
            password_hash TEXT NOT NULL,
            role          TEXT NOT NULL DEFAULT 'USER'
                          CHECK (role IN ('USER', 'DEVELOPER', 'ADMIN')),
            is_active     INTEGER NOT NULL DEFAULT 1
                          CHECK (is_active IN (0, 1)),
            token_version INTEGER NOT NULL DEFAULT 1
                          CHECK (token_version >= 1),
            last_login_at TEXT NULL,
            created_at    TEXT NOT NULL
        )
        """,
    )
    user_cols = _table_columns(conn, "users")
    if user_cols:
        if "role" not in user_cols:
            _exec_sql(
                conn,
                "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'USER' "
                "CHECK (role IN ('USER', 'DEVELOPER', 'ADMIN'))",
            )
        if "is_active" not in user_cols:
            _exec_sql(
                conn,
                "ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1 "
                "CHECK (is_active IN (0, 1))",
            )
        if "token_version" not in user_cols:
            _exec_sql(
                conn,
                "ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 1 "
                "CHECK (token_version >= 1)",
            )
        if "last_login_at" not in user_cols:
            _exec_sql(conn, "ALTER TABLE users ADD COLUMN last_login_at TEXT NULL")
    _exec_sql(conn, "CREATE INDEX IF NOT EXISTS idx_users_role ON users (role)")

    source_cols = _table_columns(conn, "sources")
    if source_cols:
        if "is_tax_withheld" not in source_cols:
            _exec_sql(
                conn,
                "ALTER TABLE sources ADD COLUMN is_tax_withheld INTEGER NOT NULL DEFAULT 1 "
                "CHECK (is_tax_withheld IN (0, 1))",
            )
        if "tax_reserve_bps" not in source_cols:
            _exec_sql(
                conn,
                "ALTER TABLE sources ADD COLUMN tax_reserve_bps INTEGER NOT NULL DEFAULT 0 "
                "CHECK (tax_reserve_bps >= 0 AND tax_reserve_bps <= 6000)",
            )
        if "pay_schedule" not in source_cols:
            _exec_sql(
                conn,
                "ALTER TABLE sources ADD COLUMN pay_schedule TEXT NOT NULL DEFAULT 'auto' "
                "CHECK (pay_schedule IN "
                "('auto', 'weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular'))",
            )

    paycheque_cols = _table_columns(conn, "paycheques")
    if paycheque_cols:
        if "gross_cents" not in paycheque_cols:
            _exec_sql(
                conn,
                "ALTER TABLE paycheques ADD COLUMN gross_cents INTEGER NULL "
                "CHECK (gross_cents IS NULL OR gross_cents >= amount_cents)",
            )
        if "tax_cents" not in paycheque_cols:
            _exec_sql(
                conn,
                "ALTER TABLE paycheques ADD COLUMN tax_cents INTEGER NULL "
                "CHECK (tax_cents IS NULL OR tax_cents >= 0)",
            )
        if "deductions_cents" not in paycheque_cols:
            _exec_sql(
                conn,
                "ALTER TABLE paycheques ADD COLUMN deductions_cents INTEGER NULL "
                "CHECK (deductions_cents IS NULL OR deductions_cents >= 0)",
            )
        if "import_hash" not in paycheque_cols:
            _exec_sql(conn, "ALTER TABLE paycheques ADD COLUMN import_hash TEXT NULL")

    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS settings (
            user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
            key     TEXT NOT NULL,
            value   TEXT NOT NULL,
            PRIMARY KEY (user_id, key)
        )
        """,
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS allocation_rules (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id     INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
            name        TEXT NOT NULL COLLATE NOCASE
                        CHECK (length(trim(name)) BETWEEN 1 AND 50),
            category    TEXT NOT NULL
                        CHECK (category IN ('essentials', 'investments', 'savings', 'lifestyle')),
            weight_bps  INTEGER NOT NULL
                        CHECK (weight_bps > 0 AND weight_bps <= 10000),
            color       TEXT NOT NULL
                        CHECK (
                            color GLOB
                            '#[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]'
                        ),
            sort_order  INTEGER NOT NULL DEFAULT 0,
            active      INTEGER NOT NULL DEFAULT 1
                        CHECK (active IN (0, 1)),
            UNIQUE (user_id, name)
        )
        """,
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS import_pipeline_logs (
            id                INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id           INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
            created_at        TEXT NOT NULL,
            stage             TEXT NOT NULL CHECK (stage IN ('parse', 'import')),
            status            TEXT NOT NULL CHECK (status IN ('ok', 'error')),
            parse_log_id      INTEGER NULL REFERENCES import_pipeline_logs(id) ON DELETE SET NULL,
            filename          TEXT NULL,
            file_size_bytes   INTEGER NULL CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
            file_sha256       TEXT NULL,
            detected_mime     TEXT NULL,
            ocr_runtime       TEXT NULL,
            vision_model      TEXT NULL,
            parser_used       TEXT NULL CHECK (
                parser_used IS NULL OR parser_used IN ('tabular', 'pdf_text', 'vision', 'ocr')
            ),
            used_llm_fallback INTEGER NOT NULL DEFAULT 0 CHECK (used_llm_fallback IN (0, 1)),
            duration_ms       INTEGER NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
            row_count         INTEGER NOT NULL DEFAULT 0 CHECK (row_count >= 0),
            warning_count     INTEGER NOT NULL DEFAULT 0 CHECK (warning_count >= 0),
            error_message     TEXT NULL,
            steps_json        TEXT NOT NULL DEFAULT '[]',
            response_json     TEXT NULL
        )
        """,
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS source_aliases (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id   INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
            raw_name  TEXT NOT NULL COLLATE NOCASE
                      CHECK (length(trim(raw_name)) BETWEEN 1 AND 60),
            source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
            UNIQUE (user_id, raw_name)
        )
        """,
    )

    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS benchmark_runs (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            created_at    TEXT NOT NULL,
            finished_at   TEXT NULL,
            status        TEXT NOT NULL CHECK (status IN ('running', 'ok', 'error')),
            label         TEXT NULL,
            ocr_runtime   TEXT NULL,
            vision_model  TEXT NULL,
            prompt_sha256 TEXT NULL,
            sample_count  INTEGER NOT NULL DEFAULT 0,
            docs_clean    INTEGER NOT NULL DEFAULT 0
                          CHECK (docs_clean >= 0 AND docs_clean <= sample_count),
            field_total   INTEGER NOT NULL DEFAULT 0,
            field_correct INTEGER NOT NULL DEFAULT 0
                          CHECK (field_correct >= 0 AND field_correct <= field_total),
            duration_ms   INTEGER NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
            error_message TEXT NULL,
            results_json  TEXT NOT NULL DEFAULT '[]'
        )
        """,
    )

    source_cols = _table_columns(conn, "sources")
    paycheque_cols = _table_columns(conn, "paycheques")
    settings_cols = _table_columns(conn, "settings")
    alloc_cols = _table_columns(conn, "allocation_rules")
    log_cols = _table_columns(conn, "import_pipeline_logs")
    alias_cols = _table_columns(conn, "source_aliases")

    needs_table_rebuild = (
        (bool(source_cols) and "user_id" not in source_cols)
        or (bool(settings_cols) and "user_id" not in settings_cols)
        or (bool(alloc_cols) and "user_id" not in alloc_cols)
        or (bool(alias_cols) and "user_id" not in alias_cols)
    )
    needs_user_col_alter = (
        (bool(paycheque_cols) and "user_id" not in paycheque_cols)
        or (bool(log_cols) and "user_id" not in log_cols)
    )

    owner_id = 1
    if needs_table_rebuild or needs_user_col_alter:
        existing_user = _exec_sql(conn, "SELECT id FROM users ORDER BY id ASC LIMIT 1").fetchone()
        if existing_user is not None:
            owner_id = int(existing_user[0])
        else:
            _exec_sql(
                conn,
                "INSERT INTO users (id, email, name, password_hash, role, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (
                    1,
                    DEMO_USER_EMAIL,
                    DEMO_USER_NAME,
                    hash_password(DEMO_USER_PASSWORD),
                    UserRole.USER.value,
                    datetime.now(UTC).isoformat(timespec="seconds"),
                ),
            )

    if needs_table_rebuild:
        was_in_tx = _is_in_transaction(conn)
        if was_in_tx:
            _exec_sql(conn, "COMMIT")
        _exec_sql(conn, "PRAGMA foreign_keys = OFF")
        _exec_sql(conn, "BEGIN")
        try:
            if source_cols and "user_id" not in source_cols:
                _exec_sql(
                    conn,
                    """
                    CREATE TABLE sources_new (
                        id              INTEGER PRIMARY KEY,
                        user_id         INTEGER NOT NULL DEFAULT 1
                                        REFERENCES users(id) ON DELETE CASCADE,
                        name            TEXT NOT NULL COLLATE NOCASE,
                        kind            TEXT NOT NULL DEFAULT 'job'
                                        CHECK (kind IN ('job', 'government', 'other')),
                        color           TEXT NOT NULL DEFAULT '#0d7480',
                        archived        INTEGER NOT NULL DEFAULT 0,
                        is_tax_withheld INTEGER NOT NULL DEFAULT 1
                                        CHECK (is_tax_withheld IN (0, 1)),
                        tax_reserve_bps INTEGER NOT NULL DEFAULT 0
                                        CHECK (tax_reserve_bps >= 0 AND tax_reserve_bps <= 6000),
                        pay_schedule    TEXT NOT NULL DEFAULT 'auto'
                                        CHECK (pay_schedule IN (
                                            'auto', 'weekly', 'biweekly', 'semimonthly',
                                            'monthly', 'irregular'
                                        )),
                        UNIQUE (user_id, name)
                    )
                    """,
                )
                _exec_sql(
                    conn,
                    """
                    INSERT INTO sources_new (
                        id, user_id, name, kind, color, archived,
                        is_tax_withheld, tax_reserve_bps, pay_schedule
                    )
                    SELECT
                        id,
                        ?,
                        name,
                        COALESCE(kind, 'job'),
                        COALESCE(color, '#0d7480'),
                        COALESCE(archived, 0),
                        COALESCE(is_tax_withheld, 1),
                        COALESCE(tax_reserve_bps, 0),
                        COALESCE(pay_schedule, 'auto')
                    FROM sources
                    """,
                    (owner_id,),
                )
                _exec_sql(conn, "DROP TABLE sources")
                _exec_sql(conn, "ALTER TABLE sources_new RENAME TO sources")

            if settings_cols and "user_id" not in settings_cols:
                _exec_sql(
                    conn,
                    """
                    CREATE TABLE settings_new (
                        user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
                        key     TEXT NOT NULL,
                        value   TEXT NOT NULL,
                        PRIMARY KEY (user_id, key)
                    )
                    """,
                )
                _exec_sql(
                    conn,
                    "INSERT INTO settings_new (user_id, key, value) "
                    "SELECT ?, key, value FROM settings",
                    (owner_id,),
                )
                _exec_sql(conn, "DROP TABLE settings")
                _exec_sql(conn, "ALTER TABLE settings_new RENAME TO settings")

            if alloc_cols and "user_id" not in alloc_cols:
                _exec_sql(
                    conn,
                    """
                    CREATE TABLE allocation_rules_new (
                        id          INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id     INTEGER NOT NULL DEFAULT 1
                                    REFERENCES users(id) ON DELETE CASCADE,
                        name        TEXT NOT NULL COLLATE NOCASE
                                    CHECK (length(trim(name)) BETWEEN 1 AND 50),
                        category    TEXT NOT NULL
                                    CHECK (category IN (
                                        'essentials', 'investments', 'savings', 'lifestyle'
                                    )),
                        weight_bps  INTEGER NOT NULL
                                    CHECK (weight_bps > 0 AND weight_bps <= 10000),
                        color       TEXT NOT NULL
                                    CHECK (
                                        color GLOB
                                        '#[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]'
                                    ),
                        sort_order  INTEGER NOT NULL DEFAULT 0,
                        active      INTEGER NOT NULL DEFAULT 1
                                    CHECK (active IN (0, 1)),
                        UNIQUE (user_id, name)
                    )
                    """,
                )
                _exec_sql(
                    conn,
                    """
                    INSERT INTO allocation_rules_new (
                        id, user_id, name, category, weight_bps, color, sort_order, active
                    )
                    SELECT id, ?, name, category, weight_bps, color, sort_order, active
                    FROM allocation_rules
                    """,
                    (owner_id,),
                )
                _exec_sql(conn, "DROP TABLE allocation_rules")
                _exec_sql(conn, "ALTER TABLE allocation_rules_new RENAME TO allocation_rules")

            if alias_cols and "user_id" not in alias_cols:
                _exec_sql(
                    conn,
                    """
                    CREATE TABLE source_aliases_new (
                        id        INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id   INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE,
                        raw_name  TEXT NOT NULL COLLATE NOCASE
                                  CHECK (length(trim(raw_name)) BETWEEN 1 AND 60),
                        source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
                        UNIQUE (user_id, raw_name)
                    )
                    """,
                )
                _exec_sql(
                    conn,
                    """
                    INSERT INTO source_aliases_new (id, user_id, raw_name, source_id)
                    SELECT id, ?, raw_name, source_id FROM source_aliases
                    """,
                    (owner_id,),
                )
                _exec_sql(conn, "DROP TABLE source_aliases")
                _exec_sql(conn, "ALTER TABLE source_aliases_new RENAME TO source_aliases")

            _exec_sql(conn, "COMMIT")
        except Exception:
            _exec_sql(conn, "ROLLBACK")
            _exec_sql(conn, "PRAGMA foreign_keys = ON")
            raise
        _exec_sql(conn, "PRAGMA foreign_keys = ON")
        if was_in_tx:
            _exec_sql(conn, "BEGIN")

    alloc_cols = _table_columns(conn, "allocation_rules")
    if alloc_cols and "fixed_cents" not in alloc_cols:
        from src.allocations import AllocationRule

        _rebuild_table_from_orm(
            conn,
            AllocationRule,
            ("id", "user_id", "name", "category", "weight_bps", "color", "sort_order", "active"),
        )
    elif alloc_cols:
        old_idx = _exec_sql(
            conn,
            "SELECT 1 FROM sqlite_master WHERE type = 'index' "
            "AND name = 'uq_allocation_rules_user_id_lower_name'",
        ).fetchone()
        if old_idx is not None:
            _exec_sql(conn, "DROP INDEX uq_allocation_rules_user_id_lower_name")
        _exec_sql(
            conn,
            "CREATE UNIQUE INDEX IF NOT EXISTS uq_allocation_rules_user_scope_lower_name "
            "ON allocation_rules (user_id, coalesce(source_id, 0), lower(name))",
        )

    if paycheque_cols and "user_id" not in paycheque_cols:
        _exec_sql(
            conn,
            f"ALTER TABLE paycheques ADD COLUMN user_id INTEGER NOT NULL DEFAULT {owner_id}",
        )
    if paycheque_cols and "import_log_id" not in paycheque_cols:
        _exec_sql(
            conn,
            "ALTER TABLE paycheques ADD COLUMN import_log_id INTEGER NULL "
            "REFERENCES import_pipeline_logs(id) ON DELETE SET NULL",
        )
    if log_cols and "user_id" not in log_cols:
        _exec_sql(
            conn,
            "ALTER TABLE import_pipeline_logs "
            f"ADD COLUMN user_id INTEGER NOT NULL DEFAULT {owner_id}",
        )
    if log_cols and "benchmark_run_id" not in log_cols:
        _exec_sql(
            conn,
            "ALTER TABLE import_pipeline_logs ADD COLUMN benchmark_run_id INTEGER NULL "
            "REFERENCES benchmark_runs(id) ON DELETE CASCADE",
        )

    if _table_exists(conn, "sources"):
        _exec_sql(
            conn,
            "CREATE INDEX IF NOT EXISTS idx_sources_user_id ON sources (user_id)",
        )
    if _table_exists(conn, "source_aliases"):
        _exec_sql(
            conn,
            "CREATE INDEX IF NOT EXISTS idx_source_aliases_user_id ON source_aliases (user_id)",
        )
    if _table_exists(conn, "allocation_rules"):
        _exec_sql(
            conn,
            "CREATE INDEX IF NOT EXISTS idx_allocation_rules_user_id ON allocation_rules (user_id)",
        )
    if _table_exists(conn, "paycheques"):
        _exec_sql(
            conn,
            "CREATE INDEX IF NOT EXISTS paycheques_source_id_paid_on "
            "ON paycheques (source_id, paid_on)",
        )
        _exec_sql(
            conn,
            "CREATE INDEX IF NOT EXISTS idx_paycheques_user_id_paid_on "
            "ON paycheques (user_id, paid_on)",
        )
        _exec_sql(
            conn,
            "CREATE UNIQUE INDEX IF NOT EXISTS idx_paycheques_import_hash "
            "ON paycheques (import_hash) WHERE import_hash IS NOT NULL",
        )
        _exec_sql(
            conn,
            "CREATE INDEX IF NOT EXISTS idx_paycheques_import_log_id ON paycheques (import_log_id)",
        )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_import_pipeline_logs_created_at "
        "ON import_pipeline_logs (created_at)",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_import_pipeline_logs_stage_status "
        "ON import_pipeline_logs (stage, status)",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_import_pipeline_logs_user_id_id "
        "ON import_pipeline_logs (user_id, id)",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_import_pipeline_logs_parse_log_id "
        "ON import_pipeline_logs (parse_log_id) WHERE parse_log_id IS NOT NULL",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_import_pipeline_logs_benchmark_run_id "
        "ON import_pipeline_logs (benchmark_run_id) WHERE benchmark_run_id IS NOT NULL",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_benchmark_runs_user_id_id ON benchmark_runs (user_id, id)",
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS user_identities (
            id               INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            provider         TEXT NOT NULL CHECK (provider = 'google'),
            provider_subject TEXT NOT NULL CHECK (length(trim(provider_subject)) >= 1),
            email            TEXT,
            created_at       TEXT NOT NULL,
            UNIQUE (provider, provider_subject)
        )
        """,
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_user_identities_user_id ON user_identities (user_id)",
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS app_settings (
            key        TEXT PRIMARY KEY,
            value      TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            updated_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL
        )
        """,
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS audit_logs (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at    TEXT NOT NULL,
            actor_user_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
            actor_email   TEXT NOT NULL,
            actor_role    TEXT NOT NULL,
            action        TEXT NOT NULL,
            target_type   TEXT NOT NULL,
            target_id     TEXT NULL,
            summary       TEXT NOT NULL,
            details_json  TEXT NOT NULL DEFAULT '{}'
        )
        """,
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at)",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_user_id ON audit_logs (actor_user_id)",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs (action)",
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS paycheque_splits (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            paycheque_id INTEGER NOT NULL REFERENCES paycheques(id) ON DELETE CASCADE,
            kind         TEXT NOT NULL CHECK (kind IN ('tax_reserve', 'bucket')),
            rule_id      INTEGER NULL REFERENCES allocation_rules(id) ON DELETE SET NULL,
            label        TEXT NOT NULL CHECK (length(trim(label)) BETWEEN 1 AND 50),
            category     TEXT NULL CHECK (
                category IS NULL
                OR category IN ('essentials', 'investments', 'savings', 'lifestyle')
            ),
            color        TEXT NOT NULL CHECK (
                color GLOB '#[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]'
            ),
            weight_bps   INTEGER NULL CHECK (
                weight_bps IS NULL OR (weight_bps > 0 AND weight_bps <= 10000)
            ),
            amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0),
            sort_order   INTEGER NOT NULL DEFAULT 0,
            completed_at TEXT NULL
        )
        """,
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_paycheque_splits_paycheque_id "
        "ON paycheque_splits (paycheque_id)",
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_paycheque_splits_user_completed "
        "ON paycheque_splits (user_id, completed_at)",
    )
    _exec_sql(
        conn,
        """
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            token_hash TEXT NOT NULL UNIQUE,
            expires_at TEXT NOT NULL,
            used_at    TEXT NULL,
            created_at TEXT NOT NULL
        )
        """,
    )
    _exec_sql(
        conn,
        "CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id "
        "ON password_reset_tokens (user_id)",
    )

    pay_cols_now = _table_columns(conn, "paycheques")
    if pay_cols_now:
        pay_ddl_row = _exec_sql(
            conn,
            "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'paycheques'",
        ).fetchone()
        pay_ddl = str(pay_ddl_row[0] or "") if pay_ddl_row else ""
        if (
            "reimbursement_cents" not in pay_cols_now
            or "reimbursement_cents < amount_cents" not in pay_ddl
        ):
            from src.paycheques.models import Paycheque

            _rebuild_table_from_orm(
                conn,
                Paycheque,
                [c.name for c in Paycheque.__table__.columns if c.name in pay_cols_now],
            )

    if not hasattr(conn, "exec_driver_sql") and hasattr(conn, "commit"):
        conn.commit()


async def init_db(
    target_engine: AsyncEngine = engine,
    session_factory: async_sessionmaker[AsyncSession] = SessionFactory,
) -> None:
    import src.allocations  # noqa: F401

    if target_engine.dialect.name == "sqlite":
        if settings.is_sqlite and settings.DB_PATH != ":memory:":
            Path(settings.DB_PATH).parent.mkdir(parents=True, exist_ok=True)
        async with target_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            await conn.run_sync(ensure_schema_migrations)
    else:
        async with target_engine.connect() as conn:
            await conn.execute(text("SELECT 1"))

    if settings.should_seed_demo:
        async with session_factory() as session:
            await seed_database(session)
