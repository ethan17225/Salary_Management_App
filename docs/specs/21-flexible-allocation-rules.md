---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F21]
---

# Spec: Fixed-Dollar Priority Buckets + Per-Source Overrides — V1

## Assumptions
1. A rule is either a percentage (`weight_bps`) or a fixed amount (`fixed_cents`), never both. Per-source rules **replace** the global rules for that source when any exist.
2. The math lives in the backend `allocate_cents_largest_remainder` (`backend/src/allocations.py:303`) and `build_paycheque_splits` (`paycheques/service.py:339`). The frontend `allocation-engine.ts` mirrors it for previews and the simulator, with shared parity vectors (F12 pattern).
3. Existing F12 snapshots are never recomputed; new rules apply to new paycheques only.

## Objective
As a user, I can say "$1,500 rent comes off the top" and "100% of freelance goes to Investments", not just global percentages.

## Current Behavior
`AllocationRule` (`backend/src/allocations.py:146-178`): `weight_bps` NOT NULL with `CHECK (weight_bps > 0 AND weight_bps <= 10000)`. Rules are global, and the cap is one 10000 bps total across active rules.

## New Behavior / UX
- The bucket dialog gets an **Amount / Percent** toggle and an **Applies to** selector (All sources, or one source).
- **Algorithm per paycheque:** spendable = amount − tax reserve. Pick the scope's rules: that source's rules if it has any active ones, else the global rules. Fund fixed rules in `sort_order`, each up to what's left. Then split the remainder across percentage rules with LRM. Anything left is "Unallocated". Every cent is conserved.
- The 10000 bps cap applies per scope (global, and each source). Fixed rules don't count toward it.
- The `/allocations` lists group by scope, and the simulator (L11) uses the same engine.

## Data Model & API
- **Alembic `0009_flexible_allocation_rules`** (next free revision) + SQLite rebuild path (SQLite can't drop NOT NULL in place, so the `allocation_rules` table is rebuilt in `ensure_schema_migrations`) + migration script columns:
  - `allocation_rules.fixed_cents BIGINT NULL CHECK (fixed_cents IS NULL OR fixed_cents > 0)`.
  - `allocation_rules.source_id INTEGER NULL FK sources ON DELETE CASCADE`, indexed.
  - `weight_bps` becomes nullable. Replace the CHECK with `(weight_bps IS NULL) <> (fixed_cents IS NULL)` and `weight_bps IS NULL OR (weight_bps > 0 AND weight_bps <= 10000)`.
- The rule create/update/batch/restore payloads accept `fixed_cents` and `source_id`; caps are validated per scope under `_lock_user_allocations`.
- Merging sources (F17) also moves source-scoped rules to the target, with the target's rules winning on conflict.

## Testing Strategy
- Parity vectors (backend + frontend): fixed-first funding, a fixed amount larger than the paycheque (capped), LRM remainder, a per-source override, and a reserve plus fixed.
- `test_allocation_rules_fixed_and_source_scope_constraints`: CHECKs on both dialects, per-scope caps, and cascade on source delete.
- Snapshot immutability: changing a rule leaves existing splits unchanged.

## Boundaries
- **Always:** conserve every cent; mirror the math in both languages with shared vectors.
- **Ask first:** priority ordering across scopes; percentage-of-gross rules.
- **Never:** recompute completed or snapshotted splits.

## Success Criteria
1. "$1,500 rent + 50/30/20 of the rest" splits a $3,000 cheque into 1500 / 750 / 450 / 300 exactly.
2. A freelance-only rule set applies only to that source's cheques.
3. Unchanged: existing percentage-only users see identical splits.

## Out of Scope (Deferred)
Rules by date range; rollover of unfunded fixed amounts.

## Open Questions
Resolved:
1. Underfunded fixed buckets get a partial amount (approved 2026-12-10).
2. Per-source rules replace global rules for that source (approved).

## Tasks
- [x] Task: Alembic 0009 + SQLite rebuild + migration script; backend engine + per-scope caps; parity vectors + tests.
  - Acceptance: Parity vectors pass in both languages; constraint tests pass.
  - Verify: `cd backend && .venv/bin/python -m pytest && ruff check .`
  - Files: `backend/alembic/versions/0009_*.py`, `backend/src/{allocations.py,database.py,paycheques/service.py,sources/service.py}`, `backend/scripts/migrate_sqlite_to_postgres.py`, `backend/test_app.py`
- [x] Task: Frontend engine mirror, bucket dialog Amount/Percent + Applies to, simulator.
  - Acceptance: Tests/typecheck/build pass; browser QA of a $1,500 fixed bucket.
  - Verify: `cd frontend && npm test && npm run typecheck && npm run build`
  - Files: `frontend/src/lib/allocation-engine.ts`, `frontend/src/features/allocations/*`
