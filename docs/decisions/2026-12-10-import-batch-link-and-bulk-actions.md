# ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions

- **Date:** 2026-12-10
- **Status:** Accepted
- **Related Spec:** `docs/specs/15-import-batch-undo-and-bulk-actions.md`

## Context
Users importing CSVs, spreadsheets, or multi-page PDFs had no fast way to undo a bad import batch (requiring dozens of individual deletes) or bulk-reassign/delete misattributed paycheques in the ledger. Meanwhile, Wave 2 added `paycheque_splits` where users actively mark transfers and tax reserves as moved, creating risk if an import undo silently erased already-executed transfers.

## Decision
1. Add nullable `paycheques.import_log_id` (`INTEGER REFERENCES import_pipeline_logs(id) ON DELETE SET NULL`) indexed by `idx_paycheques_import_log_id` via Alembic `0007`, dual-dialect SQLite `ensure_schema_migrations`, and `migrate_sqlite_to_postgres.py` (reordering `COPY_ORDER` so `benchmark_runs` and `import_pipeline_logs` load before `paycheques`).
2. Create and flush the `stage='import'` `ImportPipelineLog` row inside `import_paycheques_batch` so every inserted `Paycheque` stores the real `import_log_id` in the same atomic commit.
3. Guard `DELETE /api/paycheques/import-batches/{log_id}` with `409 Conflict` (`completed_split_count`) whenever any split in the batch has `completed_at IS NOT NULL`, requiring explicit `?force=true` confirmation and writing an `AuditLog` record.
4. Implement `POST /api/paycheques/bulk` (`delete` | `reassign`) as all-or-nothing under user ownership checks; bulk reassignment clears `import_hash` and reuses F12's split regeneration / completed-split stale policy.

## Alternatives Considered
1. **Separate `import_batches` table:** Rejected because `import_pipeline_logs` already tracks every parse/import run with filenames, row counts, durations, and user ownership. Reusing `import_pipeline_logs(id)` keeps one batch audit trail without redundant metadata.
2. **Soft-deleting paycheques for undo:** Rejected because `DELETE` + `ON DELETE CASCADE` on `paycheque_splits` keeps financial aggregates, tax totals, and uniqueness constraints simple and exact without filtering `deleted_at IS NULL` in every query.

## Consequences / Trade-offs
- **PostgreSQL dump/restore & migration order:** `import_pipeline_logs` and `benchmark_runs` must precede `paycheques` in `migrate_sqlite_to_postgres.py` `COPY_ORDER` so the new FK constraint never fails on load.
- **Pruned log retention:** If old `import_pipeline_logs` are ever pruned, `ON DELETE SET NULL` cleanly preserves imported `Paycheque` records (`import_log_id` becomes `NULL`).
- **Completed transfer safety:** Users never accidentally wipe marked bank transfers on an impulsive Undo click, while still having an explicit force-confirm path.
