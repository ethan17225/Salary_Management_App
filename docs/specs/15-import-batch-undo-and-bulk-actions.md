---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F15]
---

# Spec: Import Batch Undo & Ledger Bulk Actions — V1

## Assumptions
1. Reuses `import_pipeline_logs` (`stage = 'import'`) as the batch parent via nullable `paycheques.import_log_id` (`ON DELETE SET NULL`), rather than introducing a separate `import_batches` table.
2. Deleting an import batch or bulk-deleting paycheques cascades `paycheque_splits` via existing `ON DELETE CASCADE`, while refusing (409) batch undo when any split in the batch is already completed unless `?force=true` is explicitly confirmed by the user.
3. Both Alembic `0007`, SQLite `ensure_schema_migrations`, and `migrate_sqlite_to_postgres.py` (`COPY_ORDER`) stay dual-dialect synchronized during burn-in.

## Objective
Give users one-click recovery from bad imports (`Undo this import`) and multi-select bulk actions (**Delete** / **Reassign source**) directly on `/paycheques`.

## Current Behavior
- `Paycheque` stores no reference to its `import_pipeline_logs` batch (`backend/src/paycheques/models.py`).
- Importing creates paycheques and commits before writing the `import` pipeline log, returning only counts with no `import_log_id`.
- `PaychequeLedger` has no selection checkboxes or bulk bar.

## New Behavior / UX
- **Batch linkage:** Every paycheque inserted by `POST /api/paycheques/import` records `import_log_id` pointing to that import's `import_pipeline_logs` row, and `PaychequeImportResponse` returns `import_log_id`.
- **Batch Undo:** After import completes (`imported_count > 0`), the UI offers **Undo** in the notification toast and in an inline result summary (`Undo this import (N rows)`). Clicking sends `DELETE /api/paycheques/import-batches/{log_id}`. If any split in the batch has `completed_at` set, the API returns `409 Conflict` with `completed_split_count`, prompting an `AlertDialog` confirmation before retrying with `?force=true`. Undo actions are recorded in `audit_logs`.
- **Ledger multi-select & bulk bar:** `PaychequeLedger` adds per-row selection checkboxes, a header select-all-in-view checkbox, and a sticky bulk bar (`role="region" aria-label="Bulk actions"`) offering **Clear**, **Reassign source** (inline source picker + **Apply**), and **Delete selected** (gated by `AlertDialog`). Selection automatically prunes hidden rows when filters change.

## Data Model & API
- **Column `paycheques.import_log_id` (Alembic `0007`):** nullable `INTEGER` FK `import_pipeline_logs(id)` `ON DELETE SET NULL`, indexed (`idx_paycheques_import_log_id`).
- **`DELETE /api/paycheques/import-batches/{log_id}?force=false`:** user-scoped (`user_id == current_user.id`). Returns `{ ok: true, deleted_count: int }` or `404` if empty/missing, or `409 { error, completed_split_count }` when completed splits exist and `force` is false.
- **`POST /api/paycheques/bulk`:** `{ action: 'delete' | 'reassign', ids: int[], source_id?: int }`. All-or-nothing user-scoped (`404` if any ID missing/foreign). `reassign` sets `source_id`, clears `import_hash`, and regenerates non-completed splits per F12 (incrementing `splits_stale_count` when completed splits exist). Returns `{ ok: true, affected_count, splits_stale_count }`.

## Tech Stack
- Existing FastAPI + SQLAlchemy 2.0 async + Alembic + Next.js 15 + Astryx `@astryxdesign/core`.

## Commands
- `cd backend && pytest && ruff check .`
- `cd frontend && npm test && npm run typecheck && npm run build`
- `docker compose up -d --build && docker compose ps`

## Project Structure
- `backend/alembic/versions/0007_paycheque_import_log_id.py`
- `backend/src/paycheques/{models,schemas,service,router}.py`
- `backend/src/database.py`, `backend/scripts/migrate_sqlite_to_postgres.py`, `backend/test_app.py`
- `frontend/src/types/payday.ts`
- `frontend/src/features/paycheques/{actions/import-paycheques,components/paycheque-ledger,components/import-dialog}.tsx`

## Code Style
```python
@router.delete("/import-batches/{log_id}", status_code=status.HTTP_200_OK)
async def undo_import_batch(
    log_id: int,
    force: bool = Query(default=False),
    db: DBDep = ...,
    current_user: CurrentUserDep = ...,
) -> ImportBatchUndoResponse:
    ...
```

## Testing Strategy
- `backend/test_app.py`: `import_log_id` persistence & cascade split deletion on batch undo, `409` completed-split guard + `?force=true` + audit log entry, cross-user 404 isolation, atomic `POST /api/paycheques/bulk` delete/reassign (`import_hash = None`, stale split preservation).
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`: `bulkPaychequesSchema` validation.

## Boundaries
- **Always:** Enforce `user_id == current_user.id` on every batch/bulk query; clear `import_hash` on bulk source reassignment; update `COPY_ORDER` in `migrate_sqlite_to_postgres.py`.
- **Ask first:** Changing `import_pipeline_logs` retention or FK delete behavior.
- **Never:** Delete another user's paycheques or perform partial bulk mutations when one ID fails ownership checks.

## Success Criteria
1. Importing paycheques links `import_log_id`, returns it, and one-click Undo deletes all rows & splits in that batch.
2. Undoing a batch with completed splits returns 409 until confirmed (`?force=true`), and creates an `audit_logs` record.
3. Bulk reassign updates sources atomically, clears `import_hash`, preserves completed splits, and updates non-completed splits.
4. Ledger checkboxes + sticky bulk bar work via keyboard and mouse across filters without acting on hidden rows.

## Out of Scope (Deferred)
- Bulk CSV export of selected rows only (existing filtered export covers query-based export).

## Open Questions
None.

## Tasks
- [x] Task: Add `paycheques.import_log_id` (Alembic `0007`, SQLite migration, `migrate_sqlite_to_postgres.py` FK ordering) and implement `DELETE /import-batches/{log_id}` + `POST /bulk` endpoints and tests.
  - Acceptance: Dual-dialect schema, batch undo with completed-split guard, audit logging, and bulk delete/reassign pass all pytest & ruff checks.
  - Verify: `cd backend && pytest && ruff check .`
  - Files: `backend/alembic/versions/0007_paycheque_import_log_id.py`, `backend/src/paycheques/{models,schemas,service,router}.py`, `backend/src/database.py`, `backend/scripts/migrate_sqlite_to_postgres.py`, `backend/test_app.py`
- [x] Task: Add `undoImportBatchAction`, `bulkPaychequesAction`, ledger multi-select sticky bulk bar, and post-import Undo UI.
  - Acceptance: Schema unit tests pass, typecheck & build pass, and browser QA verifies batch undo, bulk reassign, and bulk delete.
  - Verify: `cd frontend && npm test && npm run typecheck`
  - Files: `frontend/src/types/payday.ts`, `frontend/src/features/paycheques/{actions/import-paycheques,components/paycheque-ledger,components/import-dialog}.tsx`
