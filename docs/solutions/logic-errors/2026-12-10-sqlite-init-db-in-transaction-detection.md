---
date: 2026-12-10
category: logic-errors
severity: high
related_plan: docs/archive/2026-12-roadmap-post-review-fixes/plan.md
---

# SQLite Legacy Upgrade Crash from Missing Unwrapped Driver Transaction Check

## Problem / Symptom
Booting `init_db()` against a legacy pre-0006 SQLite file database could crash when `ensure_schema_migrations()` checked `await session.run_sync(...)` or `conn.in_transaction()` directly inside SQLAlchemy's async connection wrapper because `_is_in_transaction` failed to detect or handle the active transaction on `aiosqlite` / adapted connections.

## Root Cause
`conn.in_transaction` / `driver_connection.in_transaction` inspection differed between raw DBAPI connections and SQLAlchemy's `AdaptedConnection` wrapper on `aiosqlite`, causing `ensure_schema_migrations` to issue manual `BEGIN`/`COMMIT` statements around DDL when an implicit transaction was already active.

## Solution
Updated `_is_in_transaction` in `backend/src/database.py` to inspect `getattr(conn, "connection", None)` and `driver_connection.in_transaction` safely across SQLAlchemy `AsyncConnection` and `aiosqlite` wrappers before committing/managing schema migration statements, and mirrored all `0006`–`0011` schema upgrades idempotently in `ensure_schema_migrations`.

## Prevention / Guardrail
Added `test_init_db_upgrades_legacy_sqlite_without_tx_crash` in `backend/test_app.py`, constructing a pre-0006 legacy SQLite schema on disk and running `init_db()` against it end to end.
