---
status: active
date: 2026-12-01
target: PostgreSQL 16/17 + asyncpg + Alembic
---

# PostgreSQL Migration Implementation Plan

- **Date:** 2026-12-01
- **Status:** `active` *(Phases 0–5 completed on `2026-12-01`; PostgreSQL live in Docker Compose on host port `5433` -> `5432`. Phase 6 SQLite contraction pending post-burn-in sign-off.)*
- **Target Stack:** PostgreSQL 16/17, `asyncpg`, SQLAlchemy 2.0 Async, Alembic
- **Scope:** Replace SQLite (`aiosqlite`) with PostgreSQL for public multi-replica deployment while preserving all API contracts, business invariants, and existing `/data/salary.db` user data.

---

## Executive Summary

Payday currently persists all tenant-scoped financial records in a single SQLite file (`data/salary.db` / `/data/salary.db`) via `aiosqlite` and an imperative startup schema script (`ensure_schema_migrations` in `backend/src/database.py`). While SQLite WAL works well for single-node local usage, it enforces a single writer lock and pins the backend to one container volume, blocking horizontal scaling across replicas and causing write contention under concurrent imports and telemetry logging.

Because the backend already uses SQLAlchemy 2.0 async ORM (`Base.metadata` in `backend/src/models.py` already carries `POSTGRES_INDEXES_NAMING_CONVENTION`), migrating to **PostgreSQL + `asyncpg` + Alembic** requires zero frontend changes and zero REST API contract changes.

### Goals & Non-Goals

- **Goals:**
  1. Enable horizontal multi-replica FastAPI deployment backed by a shared PostgreSQL instance or managed cluster.
  2. Eliminate single-writer lock contention, `PRAGMA` coupling, and SQLite table-rebuild migrations.
  3. Preserve 100% of existing SQLite data (`users`, `sources`, `source_aliases`, `paycheques`, `settings`, `allocation_rules`, `import_pipeline_logs`) with deterministic verification checksums and a reversible cutover.
  4. Prevent new PostgreSQL concurrency and type pitfalls (MVCC race on allocation BPS caps, 32-bit integer overflow on cents, case-insensitive uniqueness without `COLLATE NOCASE`, partial unique indexes, and sequence drift).

- **Non-Goals (Deferred Beyond Initial Cutover):**
  - Frontend (`frontend/`) or REST API payload/route changes.
  - Breaking column type refactors during initial cutover (`paid_on` remains `TEXT`, `0/1` integer flags remain `INTEGER`, `steps_json`/`response_json` remain `TEXT`). These can be evolved later via normal Alembic migrations once PostgreSQL is stable in production.
  - Extracting `parse_upload` OCR/LLM workloads into a separate worker queue (tracked separately for public scaling).

> [!NOTE]
> **Repo Governance Note:** `AGENTS.md` §4 currently states *"Schema changes go through the idempotent startup migrations. Don't add a migration framework."* Adopting Alembic for PostgreSQL intentionally supersedes that SQLite-era rule once approved and should be recorded in an ADR (`docs/decisions/`) alongside an update to `AGENTS.md` in Phase 6.

---

## 1. Codebase Audit — Exact SQLite Coupling Inventory

Every SQLite-specific construct discovered across `backend/`, `docker-compose.yml`, and tests is catalogued below.

| Area | File & Location | Current SQLite Behavior | PostgreSQL Issue | Required Fix |
| :--- | :--- | :--- | :--- | :--- |
| Config | `backend/src/config.py:15,63-70` | `DB_PATH = "data/salary.db"`; `database_url` returns `sqlite+aiosqlite:///...` | No `DATABASE_URL` or connection pool settings | Support `DATABASE_URL` (`postgresql+asyncpg://...`), pool tunables, optional SSL, and `ENABLE_DEMO_SEED` |
| Connect Hook | `backend/src/database.py:97-104` | `@event.listens_for(Engine, "connect")` runs `PRAGMA journal_mode/synchronous/busy_timeout/foreign_keys` | Crashes immediately on PostgreSQL (`syntax error at or near "PRAGMA"`) | Guard listener with `if dbapi_connection.__class__.__module__.startswith("sqlite")` or inspect dialect on `engine.sync_engine` |
| Engine Pool | `backend/src/database.py:107` | `create_async_engine(settings.database_url, pool_pre_ping=True)` | Default pool settings omit recycle/timeouts/PgBouncer compatibility | Pass `pool_size`, `max_overflow`, `pool_timeout`, `pool_recycle`, and optional `connect_args` for PostgreSQL |
| Startup DDL | `backend/src/database.py:188-585` | `ensure_schema_migrations` uses `sqlite_master`, `PRAGMA table_info`, `PRAGMA foreign_keys = OFF`, `AUTOINCREMENT`, `COLLATE NOCASE`, `GLOB`, `instr()`, and 4 table rebuilds | Entirely SQLite-only; fails on PostgreSQL and unsafe across concurrent replicas | Skip `ensure_schema_migrations` when `dialect.name != "sqlite"`; manage PostgreSQL schema strictly via Alembic |
| Seeding | `backend/src/database.py:121-156` | `seed_database` inserts `User(id=1, ...)` explicitly | Explicit PK insert does not advance `users_id_seq` -> next `POST /api/auth/register` crashes with `23505`; multi-replica startup races | Omit hardcoded `id=1` (or sync sequence), gate behind `ENABLE_DEMO_SEED` + `pg_advisory_lock`, or run via explicit seed CLI |
| Lifespan `init_db` | `backend/src/database.py:587-599` | Calls `Path(settings.DB_PATH).parent.mkdir(...)`, `Base.metadata.create_all`, `ensure_schema_migrations`, and `seed_database` | Creates spurious local directories when using `DATABASE_URL`; running DDL on every replica startup races | Only `mkdir` for file-based SQLite; run `alembic upgrade head` once in a pre-deploy step (optional `AUTO_MIGRATE` gated for local dev only) |
| Naming Convention | `backend/src/models.py:5-13` | Defines `POSTGRES_INDEXES_NAMING_CONVENTION` on `Base.metadata` | Already aligned, but some explicit `Constraint`/`Index` names must match Alembic DDL | Keep `POSTGRES_INDEXES_NAMING_CONVENTION`; verify Alembic autogenerate produces clean diffs |
| `users` Table | `backend/src/auth/models.py:10-18` | `instr(email, '@') > 1`; `email` uses `Text(collation="NOCASE")` + `unique=True` | `instr()` and `NOCASE` do not exist in PostgreSQL | Use `strpos(email, '@') > 1` in PostgreSQL DDL; replace `NOCASE` unique constraint with `UNIQUE INDEX uq_users_email_lower ON users (lower(email))`; query with `func.lower(User.email)` in `backend/src/auth/service.py:21` |
| `sources` & `source_aliases` | `backend/src/sources/models.py:20,28,41,49` | `name` and `raw_name` use `Text(collation="NOCASE")` + `UniqueConstraint("user_id", ...)` | `NOCASE` collation does not exist in PostgreSQL | Replace with plain `Text` + functional unique indexes on `(user_id, lower(name))` and `(user_id, lower(raw_name))`; update `list_sources` (`backend/src/sources/service.py:15`) to `order_by(Source.archived.asc(), func.lower(Source.name).asc())` |
| `paycheques` Table | `backend/src/paycheques/models.py:10,21-26,37-40` | `date(paid_on) = paid_on` check; `Integer` cents; `sqlite_where=text("import_hash IS NOT NULL")` | `date(text)` does not exist; `INT4` overflows above `$21,474,836.47`; `sqlite_where` is ignored on PostgreSQL (making `import_hash` non-partial or non-unique!) | Use `paid_on ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'` in Postgres; upgrade cents columns to `BigInteger`; add `postgresql_where=text("import_hash IS NOT NULL")` |
| `import_pipeline_logs` Table | `backend/src/paycheques/models.py:65-69,83` | `Integer` `file_size_bytes`; `sqlite_where=text("parse_log_id IS NOT NULL")` | `sqlite_where` ignored on Postgres; `file_size_bytes` should be `BigInteger` | Add `postgresql_where=text("parse_log_id IS NOT NULL")`; use `BigInteger` for `file_size_bytes` |
| `allocation_rules` Table | `backend/src/allocations.py:195-208` | `color GLOB '#[0-9a-fA-F]...'`; `name` uses `Text(collation="NOCASE")` + `UniqueConstraint("user_id", "name")` | `GLOB` and `NOCASE` do not exist in PostgreSQL | Use `color ~ '^#[0-9a-fA-F]{6}$'` in Postgres; use functional unique index on `(user_id, lower(name))` |
| Allocation MVCC Race | `backend/src/allocations.py:368-416` | Reads `get_active_bps_sum()` then inserts/updates row in app code | SQLite serialized writes; PostgreSQL MVCC allows two concurrent writes for the same user to both pass `<= 10000` | Acquire per-user row lock (`SELECT id FROM users WHERE id = :uid FOR UPDATE`) inside the write transaction before checking `get_active_bps_sum` |
| `IntegrityError` Parsing | `auth/service.py:39`, `sources/service.py:32`, `paycheques/service.py:87`, `allocations.py:385,413` | Checks `"UNIQUE" in str(exc.orig).upper()` / `"FOREIGN KEY" in str(exc.orig).upper()` | `asyncpg.exceptions.UniqueViolationError` (`23505`) and `ForeignKeyViolationError` (`23503`) messages do not always match SQLite strings | Extract `is_unique_violation(exc)` and `is_fk_violation(exc)` checking `sqlstate` (`23505` / `23503`) with SQLite string fallback |
| Dependencies & Docker | `backend/pyproject.toml`, `backend/Dockerfile`, `docker-compose.yml` | Only `aiosqlite`; single volume `payday-data:/data` | Needs `asyncpg` + `alembic` and a `postgres` service | Add `asyncpg` & `alembic`; add `postgres:16-alpine` service with `pg_isready` healthcheck and `payday-pgdata` volume |
| Test Suite | `backend/test_app.py:34-60,238-337,1060,1170` | Uses `sqlite+aiosqlite:///:memory:` + `StaticPool` and direct `sqlite3` schema rebuild tests | Does not exercise PostgreSQL constraints, partial indexes, sequences, or MVCC locking | Parameterize/support `TEST_DATABASE_URL` so CI and local tests run against real PostgreSQL |

---

## 2. Key Architectural Decisions & Trade-offs

1. **Driver: `asyncpg` (`postgresql+asyncpg://`) over `psycopg` v3**
   - Pure wire-protocol driver with zero `libpq` system dependency in `python:3.13-slim` (`backend/Dockerfile`), fastest async throughput with SQLAlchemy 2.0, and clean SQLSTATE exposure (`exc.orig.sqlstate` or `exc.orig.__cause__.sqlstate`).
   - *Trade-off:* When placed behind PgBouncer in `transaction` pooling mode, `asyncpg` prepared statement caching must be disabled (`statement_cache_size=0`). Expose this via `DB_STATEMENT_CACHE_SIZE` in `AppConfig`.

2. **Schema Management: Alembic (Async) replacing `ensure_schema_migrations` for PostgreSQL**
   - `ensure_schema_migrations` (`backend/src/database.py:188`) was built around SQLite `PRAGMA table_info` and table rebuilds. Running DDL inside FastAPI lifespan across multiple replicas causes lock races and startup failures.
   - Alembic gives deterministic, transactional DDL (`alembic upgrade head`) executed once per release before starting web replicas.

3. **Case-Insensitive Uniqueness: Functional `lower(...)` Indexes over `CITEXT`**
   - `CITEXT` requires `CREATE EXTENSION citext`, which is frequently restricted or requires elevated privileges on managed PostgreSQL providers.
   - Functional unique indexes (`CREATE UNIQUE INDEX ... ON table (user_id, lower(col))` / `(lower(email))`) work out of the box on every PostgreSQL distribution with zero extensions and enforce uniqueness identically to `COLLATE NOCASE`.
   - Service queries (`get_user_by_email`, `list_sources`) must consistently use `func.lower(...)` so PostgreSQL uses the functional index and preserves case-insensitive sort order.

4. **Cutover Column Compatibility (`TEXT` dates & `0/1` flags now, `BIGINT` money now)**
   - Keeping `paid_on` as `TEXT` (`YYYY-MM-DD`) and boolean-like columns (`archived`, `is_tax_withheld`, `active`, `used_llm_fallback`) as `INTEGER` (`0/1`) avoids rewriting `Paycheque.paid_on.like(f"{clean_year}-%")` (`backend/src/paycheques/service.py:161`), Pydantic response shapes, or SQLite-compatible tests during the engine swap.
   - **Exception — `BigInteger` for money/size columns:** `amount_cents`, `gross_cents`, `tax_cents`, `deductions_cents`, and `file_size_bytes` must move to `BigInteger` (`BIGINT`) immediately because SQLite `INTEGER` is 64-bit while PostgreSQL `INTEGER` (`INT4`) overflows at `$21,474,836.47`.

5. **Dual-Dialect Transition Window (Expand -> Migrate -> Verify -> Contract)**
   - Phase 1 keeps `sqlite+aiosqlite:///:memory:` unit tests functional while making models, services, and `database.py` PostgreSQL-ready. SQLite fallback code is only removed in Phase 6 after production burn-in.

---

## 3. Phased Implementation Plan

### Phase 0 — Pre-Migration Audit & Backup

Before writing migration code or touching production volumes, verify existing SQLite data meets every PostgreSQL constraint.

1. **Snapshot the SQLite database:**
   - Stop writers or use SQLite's online backup API (`sqlite3 /data/salary.db ".backup /tmp/salary-pre-pg-backup.db"`).
   - Verify integrity:
     ```sql
     PRAGMA integrity_check;
     PRAGMA foreign_key_check;
     ```
2. **Run pre-flight constraint & collision checks against the snapshot:**
   ```sql
   -- 1. Case-insensitive duplicate emails
   SELECT lower(email), COUNT(*) FROM users GROUP BY lower(email) HAVING COUNT(*) > 1;
   -- 2. Case-insensitive duplicate source names per user
   SELECT user_id, lower(name), COUNT(*) FROM sources GROUP BY user_id, lower(name) HAVING COUNT(*) > 1;
   -- 3. Case-insensitive duplicate aliases per user
   SELECT user_id, lower(raw_name), COUNT(*) FROM source_aliases GROUP BY user_id, lower(raw_name) HAVING COUNT(*) > 1;
   -- 4. Case-insensitive duplicate allocation rules per user
   SELECT user_id, lower(name), COUNT(*) FROM allocation_rules GROUP BY user_id, lower(name) HAVING COUNT(*) > 1;
   -- 5. Validate paid_on format & allocation hex colors
   SELECT id, paid_on FROM paycheques WHERE paid_on NOT GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]';
   SELECT id, color FROM allocation_rules WHERE color NOT GLOB '#[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]';
   -- 6. Check duplicate non-null import_hash values
   SELECT import_hash, COUNT(*) FROM paycheques WHERE import_hash IS NOT NULL GROUP BY import_hash HAVING COUNT(*) > 1;
   ```
3. **Exit Criteria:** Zero integrity errors, zero FK violations, and zero collision rows in the snapshot. Any pre-existing dirty row must be cleaned up and documented before Phase 3.

---

### Phase 1 — Expand: Dual-Dialect Safe Backend Code

Make the Python backend cleanly support `postgresql+asyncpg://` while preserving SQLite test compatibility during the transition.

#### 1.1 Configuration (`backend/src/config.py`)
- Add PostgreSQL & pooling fields to `AppConfig`:
  - `DATABASE_URL: str | None = None` (e.g., `postgresql+asyncpg://payday:...@postgres:5432/payday`).
  - `DB_POOL_SIZE: int = 10`
  - `DB_MAX_OVERFLOW: int = 20`
  - `DB_POOL_TIMEOUT: float = 30.0`
  - `DB_POOL_RECYCLE: int = 1800`
  - `DB_SSL_MODE: Literal["disable", "require", "verify-full"] | None = None` (or pass via query string / `ssl` `connect_args` for `asyncpg`).
  - `DB_STATEMENT_CACHE_SIZE: int | None = None` (set `0` when using PgBouncer transaction pooling).
  - `ENABLE_DEMO_SEED: bool = False` (default `True` only when `ENVIRONMENT == "local"` or explicitly enabled, so public production instances never silently seed `demo@payday.local` unless intended).
- Update `database_url` property:
  - If `DATABASE_URL` is set, normalize `postgres://` -> `postgresql+asyncpg://` and `postgresql://` -> `postgresql+asyncpg://` (if no `+driver` specified) and return it.
  - Otherwise fall back to existing `DB_PATH` SQLite URL.
- Update `validate_security_config()`:
  - Outside `local`, require `DATABASE_URL` to use PostgreSQL (fail fast if accidentally booting production on ephemeral SQLite) and keep existing `AUTH_SECRET_KEY` check.

#### 1.2 Engine, Pragmas, Seeding & Lifecycle (`backend/src/database.py`)
1. **Dialect-gate `_set_sqlite_pragma`:**
   - Attach the `connect` listener to `engine.sync_engine` only when `engine.dialect.name == "sqlite"` (or check `settings.is_sqlite` before registering `@event.listens_for`), so PostgreSQL connections never execute `PRAGMA`.
2. **Engine pooling (`create_async_engine`):**
   - For PostgreSQL (`not settings.is_sqlite`): configure `pool_size`, `max_overflow`, `pool_timeout`, `pool_recycle`, `pool_pre_ping=True`, and `connect_args` (`command_timeout`, optional `statement_cache_size`, optional `ssl`).
   - For SQLite: keep existing engine creation (`pool_pre_ping=True`).
3. **Dialect-aware `init_db()`:**
   - Guard `Path(settings.DB_PATH).parent.mkdir(...)` behind `if is_sqlite and settings.DB_PATH != ":memory:"`.
   - When `dialect.name == "sqlite"`: preserve `Base.metadata.create_all` + `ensure_schema_migrations` + `seed_database`.
   - When `dialect.name == "postgresql"`:
     - **Do not** run `ensure_schema_migrations` or `Base.metadata.create_all` in production web workers (Alembic owns PostgreSQL DDL via `alembic upgrade head`).
     - In `lifespan` (`backend/src/main.py`), verify DB connectivity (`SELECT 1`) and run `seed_database` **only** if `ENABLE_DEMO_SEED` is enabled, wrapped in a PostgreSQL advisory lock (`SELECT pg_advisory_lock(88421001)` / `pg_advisory_unlock(...)`) so concurrent replica boots cannot race.
4. **Fix `seed_database()` sequence drift:**
   - Remove hardcoded `id=1` from `User(id=1, ...)` (let the sequence assign `id`, or if `id=1` is ever inserted explicitly, immediately run `SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1), true)` on PostgreSQL).
   - Ensure `seed_database()` remains idempotent across multiple calls and replicas.

#### 1.3 Dialect-Safe SQLAlchemy Models
1. **`backend/src/auth/models.py` (`User`):**
   - Remove `collation="NOCASE"` and `unique=True` from `email`. Add `Index("uq_users_email_lower", func.lower(email), unique=True)` in `__table_args__`.
   - Use dialect-compatible `CheckConstraint` via `.ddl_if(dialect=...)` (SQLAlchemy 2.0) or keep SQLite check for `sqlite` and `strpos(email, '@') > 1` for `postgresql`:
     - `CheckConstraint("length(trim(email)) BETWEEN 3 AND 254 AND instr(email, '@') > 1", name="user_email").ddl_if(dialect="sqlite")`
     - `CheckConstraint("char_length(btrim(email)) BETWEEN 3 AND 254 AND strpos(email, '@') > 1", name="user_email_pg").ddl_if(dialect="postgresql")`
2. **`backend/src/sources/models.py` (`Source`, `SourceAlias`):**
   - Remove `collation="NOCASE"` from `Source.name` and `SourceAlias.raw_name`.
   - Replace `UniqueConstraint("user_id", "name", ...)` and `UniqueConstraint("user_id", "raw_name", ...)` with functional unique indexes:
     - `Index("uq_sources_user_id_lower_name", user_id, func.lower(name), unique=True)`
     - `Index("uq_source_aliases_user_id_lower_raw_name", user_id, func.lower(raw_name), unique=True)`
   - Add `char_length(btrim(raw_name)) BETWEEN 1 AND 60` (or `length(trim(...))` — `length(trim(text))` works in both SQLite and PostgreSQL!).
3. **`backend/src/paycheques/models.py` (`Paycheque`, `ImportPipelineLog`):**
   - Upgrade `amount_cents`, `gross_cents`, `tax_cents`, `deductions_cents`, and `file_size_bytes` from `Integer` to `BigInteger`.
   - Replace `CheckConstraint("date(paid_on) = paid_on", name="paid_on")` with:
     - `.ddl_if(dialect="sqlite")` for `"date(paid_on) = paid_on"`
     - `.ddl_if(dialect="postgresql")` for `"paid_on ~ '^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$'"`
   - Update both partial indexes to specify **both** `sqlite_where` and `postgresql_where`:
     - `Index("idx_paycheques_import_hash", "import_hash", unique=True, sqlite_where=text("import_hash IS NOT NULL"), postgresql_where=text("import_hash IS NOT NULL"))`
     - `Index("idx_import_pipeline_logs_parse_log_id", "parse_log_id", sqlite_where=text("parse_log_id IS NOT NULL"), postgresql_where=text("parse_log_id IS NOT NULL"))`
4. **`backend/src/allocations.py` (`AllocationRule`):**
   - Remove `collation="NOCASE"` from `AllocationRule.name`; replace `UniqueConstraint("user_id", "name", ...)` with `Index("uq_allocation_rules_user_id_lower_name", user_id, func.lower(name), unique=True)`.
   - Replace `GLOB` check with dialect-split checks:
     - `.ddl_if(dialect="sqlite")` for `"color GLOB '#[0-9a-fA-F]...'"`
     - `.ddl_if(dialect="postgresql")` for `"color ~ '^#[0-9a-fA-F]{6}$'"`

#### 1.4 Service & Error-Handling Updates
1. **Shared SQLSTATE helper (`backend/src/exceptions.py` or `backend/src/database.py`):**
   - Add small helpers:
     - `is_unique_violation(exc: IntegrityError) -> bool`: checks `sqlstate == "23505"` on `exc.orig` / `exc.orig.__cause__`, with `"UNIQUE" in str(exc.orig).upper()` fallback for SQLite.
     - `is_fk_violation(exc: IntegrityError) -> bool`: checks `sqlstate == "23503"` on `exc.orig` / `exc.orig.__cause__`, with `"FOREIGN KEY" in str(exc.orig).upper()` fallback for SQLite.
   - Replace inline string checks in `backend/src/auth/service.py:39`, `backend/src/sources/service.py:32`, `backend/src/paycheques/service.py:87`, and `backend/src/allocations.py:385,413`.
2. **Case-insensitive queries & ordering:**
   - `backend/src/auth/service.py:21` (`get_user_by_email`): change `User.email == email.strip().lower()` to `func.lower(User.email) == email.strip().lower()` so PostgreSQL matches `uq_users_email_lower` even if legacy rows had mixed casing.
   - `backend/src/sources/service.py:15` (`list_sources`): change `Source.name.asc()` to `func.lower(Source.name).asc()` so PostgreSQL (`C`/`en_US.UTF-8` collation) matches SQLite `NOCASE` sort order.
3. **Fix Allocation MVCC race condition (`backend/src/allocations.py:364-416`):**
   - In `create_allocation` and `update_allocation`, before calling `get_active_bps_sum(...)` when `payload.active == 1`, lock the user's parent row inside the transaction on PostgreSQL:
     ```python
     if db.bind and db.bind.dialect.name == "postgresql":
         await db.execute(select(User.id).where(User.id == current_user.id).with_for_update())
     ```
   - This serializes allocation mutations per-user without locking other users, guaranteeing `SUM(weight_bps) <= 10000` under concurrent PostgreSQL requests.

**Phase 1 Exit Criteria:** Backend unit/integration suite still passes 100% on SQLite (`pytest && ruff check .`) with zero behavior regressions.

---

### Phase 2 — Alembic Baseline & Docker Compose Postgres Stack

1. **Dependencies (`backend/pyproject.toml`):**
   - Add `"asyncpg>=0.30.0"` and `"alembic>=1.14.0"` to `[project].dependencies`.
   - Note: Modifying `pyproject.toml` invalidates the Docker Stage 1 wheel cache (`llama-cpp-python` build) once; no OS packages (`libpq-dev`) are needed because `asyncpg` uses its own wire protocol.
2. **Initialize Alembic (`backend/alembic.ini`, `backend/alembic/`):**
   - Run `alembic init -t async alembic` inside `backend/`.
   - Configure `backend/alembic/env.py`:
     - Import `settings` from `src.config` and `Base` from `src.models` plus all model modules (`src.auth.models`, `src.sources.models`, `src.paycheques.models`, `src.settings.models`, `src.allocations`).
     - Set `config.set_main_option("sqlalchemy.url", settings.database_url)` dynamically from environment config (never hardcode credentials in `alembic.ini`).
     - Enable `compare_type=True` and `compare_server_default=True`.
3. **Generate & verify initial migration (`backend/alembic/versions/0001_initial_postgresql_schema.py`):**
   - Generate against a clean local PostgreSQL container (`alembic revision --autogenerate -m "initial postgresql schema"`), then **manually inspect and verify** every table:
     - `users`: `id BIGSERIAL/SERIAL`, `email TEXT`, `uq_users_email_lower`, `user_email_pg` (`strpos`), `user_name` check.
     - `sources`: `id`, `user_id` FK (`ON DELETE CASCADE`), `uq_sources_user_id_lower_name`, `idx_sources_user_id`, all 4 checks (`kind`, `is_tax_withheld`, `tax_reserve_bps`, `pay_schedule`).
     - `source_aliases`: `id`, `user_id` FK (`ON DELETE CASCADE`), `source_id` FK (`ON DELETE CASCADE`), `uq_source_aliases_user_id_lower_raw_name`, `idx_source_aliases_user_id`, `raw_name_len` check.
     - `paycheques`: `id`, `user_id` FK (`ON DELETE CASCADE`), `source_id` FK (`ON DELETE RESTRICT`), `BIGINT` cents columns, `paid_on` regex check, `amount_cents`/`gross_cents`/`tax_cents`/`deductions_cents`/`hours` checks, `paycheques_paid_on`, `paycheques_source_id_paid_on`, `idx_paycheques_user_id_paid_on`, and partial unique index `idx_paycheques_import_hash ... WHERE import_hash IS NOT NULL`.
     - `settings`: composite PK `(user_id, key)`, `user_id` FK (`ON DELETE CASCADE`).
     - `allocation_rules`: `id`, `user_id` FK (`ON DELETE CASCADE`), `uq_allocation_rules_user_id_lower_name`, `idx_allocation_rules_user_id`, `color ~ '^#[0-9a-fA-F]{6}$'` check, `name_len`/`category`/`weight_bps`/`active` checks.
     - `import_pipeline_logs`: `id`, `user_id` FK (`ON DELETE CASCADE`), self-FK `parse_log_id` (`ON DELETE SET NULL`), `BIGINT` `file_size_bytes`, all 8 checks, and all 4 indexes including partial `idx_import_pipeline_logs_parse_log_id ... WHERE parse_log_id IS NOT NULL`.
4. **Update Docker Compose & Env Templates (`docker-compose.yml`, `.env.example`, `backend/Dockerfile`):**
   - Add `postgres` service (`image: postgres:16-alpine`) with:
     - `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` from `.env`.
     - Persistent named volume `payday-pgdata:/var/lib/postgresql/data`.
     - Healthcheck: `["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-payday} -d ${POSTGRES_DB:-payday}"]`.
   - Update `backend` service:
     - `depends_on: postgres: condition: service_healthy`.
     - Pass `DATABASE_URL=postgresql+asyncpg://${POSTGRES_USER:-payday}:${POSTGRES_PASSWORD:-payday}@postgres:5432/${POSTGRES_DB:-payday}`.
     - Keep `payday-data:/data` mounted read-only or preserved during migration & burn-in.
     - Update `backend/Dockerfile` to `COPY alembic.ini ./` and `COPY alembic ./alembic` so migrations ship inside the image (run via pre-start release command `alembic upgrade head`, or a one-shot `migrate` init service in `docker-compose.yml`).
   - Update `/api/health` (or add `/api/ready`): keep `/api/health` fast for liveness, and ensure DB readiness (`SELECT 1`) is verified before traffic switches.

**Phase 2 Exit Criteria:** `docker compose up -d postgres` + `alembic upgrade head` creates the complete schema from scratch, and `alembic downgrade base && alembic upgrade head` succeeds cleanly.

---

### Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script

Create `backend/scripts/migrate_sqlite_to_postgres.py` (CLI using `sqlite3` read-only source connection + `asyncpg` / SQLAlchemy `AsyncEngine` target connection) to transfer existing `/data/salary.db` data with zero loss.

1. **Safety & Idempotency Guards:**
   - Open SQLite in read-only URI mode (`file:<path>?mode=ro`, `uri=true`) so the source file is never mutated.
   - Run all target inserts inside a **single PostgreSQL transaction** (`async with target_engine.begin() as conn:`). Any error rolls back cleanly.
   - Check that all 7 target tables are empty before inserting; abort with a clear message unless `--truncate-target` is explicitly passed (never silently overwrite live data).
   - Defer or order self-referential foreign keys cleanly.

2. **Exact FK-Safe Copy Order:**
   1. `users` (`id, email, name, password_hash, created_at`) — normalize `email.strip().lower()` if needed, preserving exact `id`.
   2. `sources` (`id, user_id, name, kind, color, archived, is_tax_withheld, tax_reserve_bps, pay_schedule`)
   3. `source_aliases` (`id, user_id, raw_name, source_id`)
   4. `paycheques` (`id, user_id, source_id, paid_on, amount_cents, gross_cents, tax_cents, deductions_cents, hours, note, import_hash`) — batch in chunks of 1,000 rows.
   5. `settings` (`user_id, key, value`)
   6. `allocation_rules` (`id, user_id, name, category, weight_bps, color, sort_order, active`)
   7. `import_pipeline_logs` — **Self-FK handling (`parse_log_id REFERENCES import_pipeline_logs(id)`):**
      - Either insert ordered by `id ASC` after validating no row references a higher `id`, **or (safer two-pass approach):** insert all rows with `parse_log_id = NULL` first, then `UPDATE import_pipeline_logs` from the `(id, parse_log_id)` mapping where `parse_log_id IS NOT NULL`. The two-pass approach cannot fail even if rows have out-of-order IDs.

3. **Reset All PostgreSQL Sequences:**
   - For every serial/identity table (`users`, `sources`, `source_aliases`, `paycheques`, `allocation_rules`, `import_pipeline_logs`), execute:
     ```sql
     SELECT setval(
         pg_get_serial_sequence(:table_name, 'id'),
         COALESCE((SELECT MAX(id) FROM <table_name>), 1),
         (SELECT MAX(id) IS NOT NULL FROM <table_name>)
     );
     ```
   - Notice the 3rd `is_called` boolean argument: when a table is empty, `setval(..., 1, false)` ensures the first inserted row gets `id = 1`; when non-empty, `setval(..., MAX(id), true)` ensures the next row gets `MAX(id) + 1`.

4. **Automated Post-Copy Verification (Built Into Script):**
   - Compare exact row counts for all 7 tables between SQLite and PostgreSQL.
   - Compare exact financial and domain aggregates:
     - `SUM(amount_cents)`, `SUM(COALESCE(gross_cents, 0))`, `SUM(COALESCE(tax_cents, 0))`, `SUM(COALESCE(deductions_cents, 0))`, `COUNT(import_hash)` on `paycheques`.
     - `SUM(weight_bps)` on `allocation_rules`.
     - `COUNT(parse_log_id)` on `import_pipeline_logs`.
   - Verify every sequence's `last_value` / next value is strictly `> MAX(id)`.
   - Exit non-zero (and roll back if inside transaction, or fail verification) on any mismatch.

**Phase 3 Exit Criteria:** Dry-run migration against a copy of real `salary.db` completes with 100% row-count and financial-checksum parity across all 7 tables.

---

### Phase 4 — Test Suite & End-to-End Verification

Update `backend/test_app.py` and run full verification against real PostgreSQL before touching production.

1. **Database-backed Test Fixture (`backend/test_app.py`):**
   - Read `TEST_DATABASE_URL` from env (defaulting to local `sqlite+aiosqlite:///:memory:` for fast offline unit runs, and `postgresql+asyncpg://...` in Docker/CI).
   - For PostgreSQL test runs:
     - Run `alembic upgrade head` (or recreate schema per test session) and isolate each test via schema truncation (`TRUNCATE ... RESTART IDENTITY CASCADE`) or per-test database/transaction rollback.
     - Keep legacy `sqlite3` `ensure_schema_migrations` tests marked/gated for SQLite-only runs until Phase 6 removal.
2. **Add PostgreSQL-Specific Regression Tests:**
   - **Case-insensitive uniqueness:** Creating `user@Example.com` then `USER@example.com` returns `409`; same for `sources.name`, `source_aliases.raw_name`, and `allocation_rules.name` per user (while allowing different users to share the same source/rule name).
   - **Sequence sync after seed / explicit PK migration:** Register a brand-new user immediately after `seed_database()` (or migrated `id=1` user) and assert `201` with `id > 1`.
   - **Partial unique index:** Insert two paycheques with `import_hash = NULL` (succeeds) and two with identical non-null `import_hash` (fails with `IntegrityError` / deduplicated).
   - **CHECK constraints & `BIGINT`:** Reject invalid `paid_on` format, invalid hex `color`, and verify a paycheque > `$21,474,836.47` (`2_500_000_000` cents) persists without `INT4` overflow (if within schema bounds) or validate `BIGINT` storage.
   - **Source delete protection:** `DELETE /api/sources/{id}` with existing paycheques still returns `409` (`23503` `ForeignKeyViolationError`).
   - **Concurrent allocation cap (`asyncio.gather`):** Fire two simultaneous `POST /api/allocations` requests of `6000` bps (`60%`) for the same user against PostgreSQL and verify one succeeds (`201`) and the second is rejected (`400`), never exceeding `10000` bps.
3. **Full Verification Commands:**
   ```bash
   cd backend
   TEST_DATABASE_URL="postgresql+asyncpg://payday:payday@localhost:5432/payday_test" pytest
   ruff check .
   cd ../frontend
   npm run typecheck && npm run build
   docker compose up -d --build
   docker compose ps
   ```
   - Smoke-test full UI + API flows in the running Docker stack: register/login, demo login, `/api/state`, create/edit/delete source & paycheque, allocation preset & custom rule, Stage 1 `/api/paycheques/parse` + Stage 2 `/api/paycheques/import` + `/paycheques/logs/[id]`, and filtered `/api/export.csv`.

---

### Phase 5 — Production Cutover & Rollback Runbook

Execute cutover using a short maintenance window so SQLite and PostgreSQL never receive split writes.

#### Cutover Sequence
1. **Announce & enable maintenance mode** (stop public ingress / pause frontend proxy traffic so no writes hit SQLite).
2. **Backup SQLite:**
   - Copy `/data/salary.db` (plus `-wal` and `-shm` if present, or run `sqlite3 /data/salary.db ".backup /backups/salary-cutover-$(date +%Y%m%d%H%M).db"`).
   - Verify `PRAGMA integrity_check` on the backup.
3. **Provision & migrate PostgreSQL schema:**
   - Start PostgreSQL (or connect to managed RDS/Cloud SQL/Neon/Supabase instance).
   - Run `alembic upgrade head` against production `DATABASE_URL`.
4. **Migrate & verify data:**
   - Run `python -m scripts.migrate_sqlite_to_postgres --sqlite /backups/salary-cutover-....db`.
   - Confirm exit code `0` and matching row counts + financial checksums.
5. **Deploy new backend pointing to `DATABASE_URL`:**
   - Keep `ENABLE_DEMO_SEED=false` in production (migrated users/demo data are already present).
   - Confirm `/api/health` and multi-replica startup succeed cleanly.
6. **Smoke test & reopen traffic:**
   - Verify login with an existing migrated account, `GET /api/state`, `GET /api/paycheques/import-logs`, creating + deleting a test paycheque (confirms sequences work), and `GET /api/export.csv`.
   - Reopen public ingress and monitor logs/latency for 24–72 hours.

#### Rollback Plan
- **Keep `payday-data` (`/data/salary.db`) untouched and unmounted/read-only for at least 7 days post-cutover.**
- **Before new writes occur on PostgreSQL (or during failed smoke test):**
  - Revert backend env/image to the previous release pointing to `/data/salary.db` and restart. Recovery time < 2 minutes, zero data loss.
- **If production traffic already wrote new rows to PostgreSQL and rollback becomes unavoidable:**
  - Do **not** blindly switch back to stale `/data/salary.db` (that would silently lose post-cutover user data). Instead, either fix forward on PostgreSQL or export post-cutover rows / CSVs before reverting.

---

### Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)

Only execute after PostgreSQL has run cleanly in production through the burn-in window (e.g., 7–14 days) and rollback to SQLite is retired:

1. **Remove SQLite runtime fallback:**
   - Remove `aiosqlite` from `backend/pyproject.toml`.
   - Remove `ensure_schema_migrations`, SQLite `PRAGMA` listener, and `.ddl_if(dialect="sqlite")` branches from `backend/src/database.py` and ORM models.
   - Replace `DB_PATH` with required `DATABASE_URL` in `backend/src/config.py`.
   - Remove legacy `sqlite3` table-rebuild tests from `backend/test_app.py`.
   - Remove `payday-data` volume mount from `docker-compose.yml` (after archiving final SQLite backup off-host).
2. **Optional Phase 2 Schema Modernizations (separate Alembic revisions):**
   - Convert `paycheques.paid_on` from `TEXT` to native `DATE` and switch year filter (`backend/src/paycheques/service.py:161`) from `.like(f"{year}-%")` to indexed range scan (`paid_on >= date(year, 1, 1)` and `< date(year + 1, 1, 1)`).
   - Convert `0/1` integer flags (`archived`, `is_tax_withheld`, `active`, `used_llm_fallback`) to native `BOOLEAN` if desired.
   - Convert `import_pipeline_logs.steps_json` / `response_json` to `JSONB` for server-side telemetry queries.
3. **Update Repo Docs & Archive Plan:**
   - Record an ADR at `docs/decisions/YYYY-MM-DD-postgresql-and-alembic.md`.
   - Update `AGENTS.md` §3–4 and `PROJECT_OVERVIEW.md` to reflect PostgreSQL + Alembic.
   - Move this plan to archive: `git mv docs/plans/2026-12-postgresql-migration docs/archive/2026-12-postgresql-migration` and update `docs/README.md`.
   - Refresh knowledge graph: `graphify update .`.

---

## 4. Public-Release Operational Hardening Checklist

Once on PostgreSQL and serving public traffic:

- [ ] **TLS in transit:** Enforce `ssl=require` (or `verify-full`) between backend and managed PostgreSQL.
- [ ] **Connection sizing vs replicas:** Keep `(replicas × workers × (pool_size + max_overflow)) < PostgreSQL max_connections` (leave headroom for Alembic, backups, and admin connections), or place **PgBouncer** in front with `statement_cache_size=0`.
- [ ] **Statement & lock timeouts:** Set PostgreSQL `statement_timeout` (e.g., `15s` for API, higher for migration job) and `lock_timeout` (`5s`) so runaway queries never pile up pool connections.
- [ ] **Backups & PITR:** Enable automated daily snapshots + Point-in-Time Recovery (WAL archiving) and test a restore to a staging instance.
- [ ] **Telemetry retention:** `import_pipeline_logs` stores compacted step/response JSON and grows unbounded (`backend/src/paycheques/import_logs.py:21`); add a scheduled retention job (e.g., prune logs older than 90 days) before table bloat impacts `GET /api/paycheques/import-logs`.
- [ ] **Observability:** Enable `pg_stat_statements` and alert on connection pool exhaustion, replication lag, and slow queries on `GET /api/state` and `POST /api/paycheques/import`.
- [ ] **Auth & Rate Limiting:** Pair PostgreSQL with `AUTH_COOKIE_SECURE=true`, rotated `AUTH_SECRET_KEY`, and rate limiting on `/api/auth/*` and `/api/paycheques/parse` (also consider decoupling local OCR/LLM parsing into a worker queue before scaling replicas).

---

## 5. Recommended Git Commit Breakdown

Following `AGENTS.md` §8, execute the implementation across small, self-contained commits:

1. `feat(db): add PostgreSQL config, dialect-safe engine/seeding, and SQLSTATE error helpers`
2. `feat(db): update ORM models for PostgreSQL compatibility and allocation row locking`
3. `feat(db): initialize Alembic async migrations and PostgreSQL Docker Compose stack`
4. `feat(db): add idempotent SQLite-to-PostgreSQL data migration and checksum verifier`
5. `test(db): run integration suite against PostgreSQL and add concurrency/constraint tests`
6. `docs: add PostgreSQL migration ADR and update project documentation` (plus Phase 6 contraction commit after burn-in)
