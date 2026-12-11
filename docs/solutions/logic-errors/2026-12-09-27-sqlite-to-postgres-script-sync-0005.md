---
date: 2026-12-09
category: logic-errors
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`

## Problem / Symptom
`backend/scripts/migrate_sqlite_to_postgres.py` omitted `users.{role,is_active,token_version,last_login_at}`, `import_pipeline_logs.benchmark_run_id`, and tables `user_identities`, `benchmark_runs`, `app_settings`, and `audit_logs`, and omitted `app_settings`/`audit_logs` from `--truncate-target`.

## Root Cause
The migration script was not updated after Alembic revisions `0002` through `0005`.

## Solution
Updated `COPY_ORDER`, `SERIAL_TABLES`, and `TRUNCATE TABLE` in `backend/scripts/migrate_sqlite_to_postgres.py` to match Alembic `0005`, while inspecting `sqlite_master` and `PRAGMA table_info` so older SQLite snapshots remain compatible.

## Prevention / Guardrail
Verified against `test_migrate_sqlite_to_postgres_and_sequence_sync` in `backend/test_app.py`.
