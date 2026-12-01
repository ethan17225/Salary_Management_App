# ADR: PostgreSQL + asyncpg + Alembic Migration

- **Date:** 2026-12-01
- **Status:** Accepted (Phases 0–5 live; Phase 6 SQLite contraction deferred until burn-in completes)

## Context

Payday originally stored all tenant-scoped financial records in a single SQLite file (`data/salary.db` / `/data/salary.db`) via `aiosqlite` and an imperative startup migration function (`ensure_schema_migrations` in `backend/src/database.py`). While SQLite WAL works well for single-node local use, it enforces a single-writer lock, binds the backend to one container volume, and cannot safely coordinate startup DDL across multiple replicas.

## Decision

1. **Driver (`asyncpg`):** Adopt `postgresql+asyncpg://` via `AppConfig.database_url` (normalizing `postgres://` and `postgresql://` URLs) with configurable pool sizing (`DB_POOL_SIZE`, `DB_MAX_OVERFLOW`, `DB_POOL_TIMEOUT`, `DB_POOL_RECYCLE`, `DB_COMMAND_TIMEOUT`), optional SSL (`DB_SSL_MODE`), and `DB_STATEMENT_CACHE_SIZE` for PgBouncer transaction pooling compatibility.
2. **Schema Management (Alembic Async):** Replace imperative startup DDL (`ensure_schema_migrations`) on PostgreSQL with transactional Alembic migrations (`backend/alembic/`) executed once via a one-shot `migrate` init service (`alembic upgrade head`) before `backend` replicas start. Outside `ENVIRONMENT=local`, `validate_security_config()` requires a PostgreSQL `DATABASE_URL`.
3. **Case-Insensitive Uniqueness without Extensions:** Replace SQLite `COLLATE NOCASE` columns with functional `lower(...)` unique indexes (`uq_users_email_lower`, `uq_sources_user_id_lower_name`, `uq_source_aliases_user_id_lower_raw_name`, `uq_allocation_rules_user_id_lower_name`) and `func.lower(...)` queries/ordering instead of requiring the `citext` extension.
4. **PostgreSQL Type, Constraint & Concurrency Hardening:**
   - Upgrade monetary cent columns (`amount_cents`, `gross_cents`, `tax_cents`, `deductions_cents`) and `file_size_bytes` from `Integer` (`INT4`) to `BigInteger` (`INT8`) to prevent overflow above `$21,474,836.47`.
   - Split SQLite-only `CHECK` constraints (`instr()`, `date(paid_on) = paid_on`, `GLOB`) from PostgreSQL equivalents (`strpos()`, POSIX `~` regexes) using `.ddl_if(dialect=...)`, and attach `postgresql_where` alongside `sqlite_where` on partial indexes.
   - Lock the parent `users` row (`SELECT id FROM users WHERE id = :uid FOR UPDATE`) on PostgreSQL inside allocation mutations (`POST /api/allocations`, `PUT /api/allocations/{id}`, `POST /api/allocations/presets`) to prevent MVCC concurrent writes from exceeding the `10000` bps active cap.
   - Standardize `IntegrityError` classification via `is_unique_violation` / `is_fk_violation` checking PostgreSQL SQLSTATE (`23505` / `23503`) with SQLite string fallback, and serialize optional demo seeding (`ENABLE_DEMO_SEED`) with `pg_advisory_xact_lock`.
5. **Dual-Dialect Transition & Rollback Window:** Retain `aiosqlite` and `ensure_schema_migrations` for offline unit tests and mount the original `payday-data` SQLite volume read-only (`/data:ro`) during burn-in. Data transfer uses `backend/scripts/migrate_sqlite_to_postgres.py` with two-pass `import_pipeline_logs` self-FK linking, sequence `setval` resets, and automated row-count + financial checksum verification.

## Alternatives Considered

- **`psycopg` v3 instead of `asyncpg`:** Rejected to avoid `libpq` system dependencies in `python:3.13-slim` and to keep the highest async SQLAlchemy throughput.
- **`CITEXT` extension for case-insensitive uniqueness:** Rejected because managed PostgreSQL providers often restrict `CREATE EXTENSION` privileges; functional `lower(...)` indexes work universally.
- **Immediate removal of SQLite (`aiosqlite`):** Deferred to Phase 6 (post-burn-in) to preserve instant rollback capability and fast offline unit tests during cutover.

## Consequences / Trade-offs

- **Docker Compose host port:** Docker's `postgres` service maps host port `127.0.0.1:${POSTGRES_PORT:-5433}:5432` to avoid colliding with a local macOS Postgres instance on `5432` while keeping internal container networking on `postgres:5432`.
- **Two-stage schema lifecycle until Phase 6:** Model changes during the burn-in window must remain dual-dialect safe and update both Alembic revisions (PostgreSQL) and `ensure_schema_migrations` (if SQLite runtime compatibility is exercised).
