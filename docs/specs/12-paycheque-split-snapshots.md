---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F12, L19]
---

# Spec: Immutable Paycheque Split Snapshots — V1

## Assumptions
1. **Explicit backfill default:** Legacy paycheques (rows logged before `paycheque_splits` existed) are frozen only when the user clicks **"Freeze past splits"** (`POST /api/paycheques/splits/backfill`), never automatically inside the Alembic migration or `ensure_schema_migrations`.
2. **Backfill completion default:** Backfilled rows start with `completed_at = NULL`, and the F13 checklist scopes its default window to the last 60 days so older backfilled history does not flood the user's active checklist.
3. **Dual-dialect burn-in:** Alembic revision `0006` updates PostgreSQL, while `ensure_schema_migrations` in `backend/src/database.py` and `backend/scripts/migrate_sqlite_to_postgres.py` mirror the identical table, constraints, and indexes on SQLite.

## Objective
Record an immutable snapshot of each paycheque's contractor tax reserve and bucket allocations at the time the paycheque is created or imported, so future changes to allocation rules or source tax reserves never rewrite historical `/allocations`, `/taxes`, `/sources`, or CSV export numbers (fixing `L19`).

## Current Behavior
- `frontend/src/lib/allocation-engine.ts` (`computeAggregateAllocations`) and `frontend/src/lib/tax-intelligence.ts` (`computePaychequeBreakdown`, `computeAggregateTaxSummary`) recompute every historical paycheque using today's `allocation_rules` and `sources.tax_reserve_bps`.
- `backend/src/paycheques/service.py` (`build_export_csv`) recomputes `tax_reserve` using the source's current `tax_reserve_bps`.
- `backend/src/allocations.py` has no Largest Remainder allocation helper; LRM lives only in `frontend/src/lib/allocation-engine.ts`.

## New Behavior / UX
- **Create & Import:** Creating or importing a paycheque persists its `paycheque_splits` rows in the same DB transaction (`kind = 'tax_reserve'` when contractor reserve applies, plus one `kind = 'bucket'` row per active allocation rule).
- **Edit Policy:** Editing `note`, `hours`, or `paid_on` leaves snapshots untouched. Editing `amount_cents`, `source_id`, or `tax_cents` regenerates snapshots automatically **if no split is marked completed**; if any split has `completed_at IS NOT NULL`, existing snapshots stay intact and `PUT /api/paycheques/{id}` returns `{ ok: true, splits_stale: true }`. `PaychequeDialog` then offers a **"Recalculate split"** confirmation button (`POST /api/paycheques/{id}/splits/recalculate`) that replaces the splits and resets completion.
- **Read & Legacy Fallback:** `GET /api/state` and `GET /api/paycheques` attach `splits` to each paycheque. Frontend aggregators (`computeAggregateAllocations`, `computePaychequeBreakdown`) read snapshots when present and fall back to live calculation for legacy rows, which are labeled **"Estimated with current rules"** in the ledger.
- **Backfill:** When `legacyPaychequeCount > 0`, `/allocations` offers a **"Freeze past splits"** action calling `POST /api/paycheques/splits/backfill`.
- **CSV Export:** `GET /api/export.csv` writes the snapshotted `tax_reserve` when a paycheque has snapshots, falling back to the live formula only for legacy unsnapshotted rows.

## Data Model & API
- **Table `paycheque_splits`** (Alembic `0006`, SQLite `ensure_schema_migrations`):
  - `id` INTEGER/SERIAL PK
  - `user_id` INTEGER NOT NULL FK `users(id)` ON DELETE CASCADE
  - `paycheque_id` INTEGER NOT NULL FK `paycheques(id)` ON DELETE CASCADE
  - `kind` TEXT NOT NULL CHECK `kind IN ('tax_reserve', 'bucket')`
  - `rule_id` INTEGER NULLABLE FK `allocation_rules(id)` ON DELETE SET NULL
  - `label` TEXT NOT NULL CHECK `length(trim(label)) BETWEEN 1 AND 50`
  - `category` TEXT NULLABLE CHECK `category IS NULL OR category IN ('essentials', 'investments', 'savings', 'lifestyle')`
  - `color` TEXT NOT NULL (hex `#RRGGBB` dual-dialect CHECK)
  - `weight_bps` INTEGER NULLABLE CHECK `weight_bps IS NULL OR (weight_bps > 0 AND weight_bps <= 10000)`
  - `amount_cents` BIGINT NOT NULL CHECK `amount_cents >= 0`
  - `sort_order` INTEGER NOT NULL DEFAULT 0
  - `completed_at` TEXT NULLABLE (ISO-8601 UTC timestamp)
  - Indexes: `idx_paycheque_splits_paycheque_id (paycheque_id)`, `idx_paycheque_splits_user_completed (user_id, completed_at)`
- **Endpoints:**
  - `GET /api/paycheques` & `GET /api/state`: `PaychequeResponse.splits: list[PaychequeSplitResponse]`
  - `PUT /api/paycheques/{id}`: returns `{ ok: true, splits_stale: bool }`
  - `POST /api/paycheques/{id}/splits/recalculate`: regenerates splits for that paycheque, returns `list[PaychequeSplitResponse]`
  - `POST /api/paycheques/splits/backfill`: freezes all unsnapshotted paycheques for `current_user`, returns `{ backfilled_count: int }`

## Tech Stack
- Existing FastAPI + SQLAlchemy 2.0 async + Alembic + Next.js 15 + Zod. Zero new dependencies.

## Commands
- `cd backend && pytest && ruff check .`
- `cd frontend && npm test && npm run typecheck && npm run build`
- `docker compose up -d --build && docker compose ps`

## Project Structure
- `shared/lrm-parity-vectors.json`
- `backend/alembic/versions/0006_paycheque_splits.py`
- `backend/src/allocations.py`
- `backend/src/paycheques/{models,schemas,service,router}.py`
- `backend/src/database.py`, `backend/scripts/migrate_sqlite_to_postgres.py`, `backend/src/system/service.py`, `backend/scripts/seed_demo_user.py`
- `frontend/src/types/payday.ts`, `frontend/src/lib/{allocation-engine,tax-intelligence}.ts`
- `frontend/src/features/paycheques/{actions/split-actions,actions/save-paycheque,components/paycheque-dialog,components/paycheque-ledger}.tsx`
- `frontend/src/features/allocations/components/allocations-dashboard.tsx`

## Code Style
```python
def allocate_cents_largest_remainder(
    distributable_cents: int,
    rules: Sequence[AllocationRule],
    tax_reserve_cents: int = 0,
) -> tuple[list[dict[str, Any]], int]:
    active = sorted(
        (r for r in rules if r.active and r.weight_bps > 0),
        key=lambda r: (r.sort_order or r.id, r.id),
    )
    ...
```

## Testing Strategy
- `shared/lrm-parity-vectors.json` asserted in both `backend/test_app.py` and `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
- `backend/test_app.py`: snapshot immutability after rule/reserve edits (`L19`), `ON DELETE SET NULL` keeping historical label when rule deleted, `splits_stale=True` + `/splits/recalculate`, `/splits/backfill` idempotency, CSV export snapshot reserve, and `migrate_sqlite_to_postgres` sequence sync.

## Boundaries
- **Always:** Keep integer cents and basis points, conserve every cent in LRM, preserve dual-dialect SQLite/PostgreSQL parity, and scope every query by `current_user.id`.
- **Ask first:** Changing `paycheque_splits` columns after release.
- **Never:** Mutate historical snapshots on allocation rule edits or source reserve changes.

## Success Criteria
1. Changing a rule weight or source reserve leaves every snapshotted paycheque's splits and CSV `tax_reserve` unchanged.
2. Snapshot bucket amounts + unallocated buffer + reserve equal `amount_cents` for every parity vector in both Python and TypeScript.
3. Deleting an allocation rule preserves historical `paycheque_splits` (`rule_id = NULL`, `label` preserved).
4. Updating a paycheque with completed splits returns `splits_stale: true`, and recalculating replaces splits with `completed_at = NULL`.
5. Backend SQLite tests, frontend unit tests, `ruff`, `typecheck`, `next build`, and Postgres Alembic `0006` migration all pass.

## Out of Scope (Deferred)
- Per-source or fixed-dollar rules (Wave 6 `F21`).
- Automatic backfill during DB migration.

## Open Questions
None (defaults accepted via roadmap plan for autonomous execution).

## Tasks
- [x] Task: Add `shared/lrm-parity-vectors.json`, `PaychequeSplit` model, Alembic `0006`, SQLite migration, and `migrate_sqlite_to_postgres.py` updates.
  - Acceptance: Dual-dialect schema creates `paycheque_splits` with all checks/indexes and migrates cleanly.
  - Verify: `cd backend && pytest -k migrate_sqlite_to_postgres`
  - Files: `backend/src/paycheques/models.py`, `backend/alembic/versions/0006_paycheque_splits.py`, `backend/src/database.py`, `backend/scripts/migrate_sqlite_to_postgres.py`, `shared/lrm-parity-vectors.json`
- [x] Task: Implement backend LRM engine, snapshot write/update/recalculate/backfill/read paths, and CSV export snapshot lookup.
  - Acceptance: Create/import/edit/recalculate/backfill/CSV all enforce F12 semantics and parity vectors pass.
  - Verify: `cd backend && pytest && ruff check .`
  - Files: `backend/src/allocations.py`, `backend/src/paycheques/{schemas,service,router}.py`, `backend/src/system/service.py`, `backend/scripts/seed_demo_user.py`
- [x] Task: Wire frontend types, snapshot-aware `allocation-engine` / `tax-intelligence`, ledger label, `Recalculate split` prompt, and `Freeze past splits` button.
  - Acceptance: Frontend parity vectors and snapshot/legacy aggregation tests pass; UI compiles cleanly.
  - Verify: `cd frontend && npm test && npm run typecheck`
  - Files: `frontend/src/types/payday.ts`, `frontend/src/lib/{allocation-engine,tax-intelligence}.ts`, `frontend/src/features/paycheques/...`, `frontend/src/features/allocations/components/allocations-dashboard.tsx`
