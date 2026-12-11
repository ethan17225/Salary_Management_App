---
date: 2026-12-10
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
defect_id: L19
spec: docs/specs/12-paycheque-split-snapshots.md
---

# L19 — Rule and Tax Reserve Edits Rewriting Historical Paycheque Splits

## Problem / Symptom
Changing an allocation bucket's percentage, pausing/deleting a bucket rule, or updating a contractor source's `tax_reserve_bps` retroactively changed historical totals on `/allocations`, `/taxes`, `/sources`, and in `/api/export.csv` `tax_reserve`.

## Root Cause
No split snapshot existed in the database. Every read path (`computeAggregateAllocations`, `computePaychequeBreakdown`, `build_export_csv`) recomputed every historical paycheque dynamically from the user's current `allocation_rules` and `sources.tax_reserve_bps`.

## Solution
- Added the `paycheque_splits` table via Alembic `0006` and SQLite `ensure_schema_migrations`, persisting immutable `tax_reserve` and `bucket` rows on paycheque create/import and explicit backfill (`POST /api/paycheques/splits/backfill`).
- Ported the Largest Remainder Method (`allocate_cents_largest_remainder`) to `backend/src/allocations.py` with `ON DELETE SET NULL` on `rule_id` so deleted rules keep historical labels, colors, and cent amounts.
- Updated `build_export_csv`, `computePaychequeBreakdown`, `computeAggregateAllocations`, and `PaychequeLedger` / `SourcePaychequeLedger` to read stored snapshots first and label legacy unsnapshotted cheques `"Estimated with current rules"`.

## Prevention / Guardrail
- Shared `shared/lrm-parity-vectors.json` asserted in both `backend/test_app.py` (`test_lrm_parity_vectors`) and `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
- Integration and unit tests (`test_paycheque_split_snapshots_immutability_and_stale_recalc` and `computeAggregateAllocations` snapshot test) verify rule/reserve edits and rule deletions never alter stored snapshots or exported `tax_reserve`.
