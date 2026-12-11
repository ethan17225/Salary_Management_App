---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F26]
---

# Spec: Reimbursement (Net > Gross) and Clawback Stubs — V1

## Assumptions
1. **Reimbursements (Part A)** are non-taxable money on a paystub (mileage, expenses) that pushes take-home above gross. They are stored separately and excluded from retention and tax math.
2. **Clawbacks and adjustments (Part B)** would need `amount_cents <= 0`, which breaks the core `amount_cents > 0` invariant. The proposal is to **defer Part B to V2** and ship Part A only.

## Objective
As a user whose paystub includes an expense reimbursement, I can import or enter it exactly as printed (net > gross) instead of being blocked.

## Current Behavior
Net > gross is rejected everywhere: `backend/src/paycheques/models.py:16-17` (`amount_cents > 0`, `gross_cents IS NULL OR gross_cents >= amount_cents`), `utils.py` breakdown validation, Zod `paycheque-schema.ts` / `import-schema.ts` ("Gross must be at least take-home"), `parsers.py` `check_row`, and `sheet-mapper.ts`.

## Consumer inventory (`amount_cents` > 0 / gross ≥ net)
- DB CHECKs: `paycheques.amount_cents`, `paycheques.gross_cents` (`models.py`), SQLite `ensure_schema_migrations`, Alembic.
- Backend: `paycheques/utils.py:validate_paystub_breakdown`, `parsers.py:check_row` + text and vision reconciliation, `service.py` import/create/update, `build_paycheque_splits` (LRM input), export CSV, tax summary (F25).
- Frontend: `paycheque-schema.ts`, `import-schema.ts`, `import-row-reconcile.ts` (mismatch warning), `sheet-mapper.ts`, `tax-intelligence.ts` (`hasGrossBreakdown`, retention), `allocation-engine.ts`, charts and pace (sum of `amount_cents`).

## New Behavior / UX (Part A)
- The paycheque dialog's breakdown drawer gets an optional **Reimbursements** field ("Expense repayments that aren't income"). The import review gets a Reimbursements column, and the parser reads "reimbursement / expense / mileage" lines.
- Check: `gross + reimbursement >= net`, and `tax + deductions <= gross + reimbursement − net`.
- Taxes: retention, effective rate, and the contractor reserve use `net − reimbursement` (reimbursements aren't income). Allocations split the full deposit (approved). Goal, pace, and ledger totals keep counting the full deposit in V1.
- Import: the tabular parser and sheet mapper read a `reimbursement` column, the review table shows it, and the CSV export writes it (round trip safe). PDF and photo text extraction of reimbursement lines is deferred.

## Data Model & API
- **Alembic `0010_paycheque_reimbursement_cents`** (next free revision) + SQLite table rebuild (CHECK change) + migration script: `paycheques.reimbursement_cents BIGINT NULL CHECK (reimbursement_cents IS NULL OR reimbursement_cents >= 0)`. Replace the gross CHECK with `gross_cents IS NULL OR gross_cents + COALESCE(reimbursement_cents, 0) >= amount_cents`.
- Paycheque create/update/import payloads, `/api/state`, CSV export (`reimbursement` column, ignored-safe on import), tax summary (F25 `Reimbursements` column).

## Testing Strategy
- Backend: CHECK on both dialects, parse of a reimbursement stub, retention excludes reimbursement, and the export → import round trip.
- Frontend: Zod vectors for net > gross with a reimbursement, and `computePaychequeBreakdown` retention.

## Boundaries
- **Always:** keep the `amount_cents > 0` invariant in V1.
- **Ask first:** Part B (negative or zero amounts, `kind = 'adjustment'`).
- **Never:** count reimbursements as income in goals or taxes.

## Success Criteria
1. A stub with gross $2,000, tax $400, deductions $100, reimbursement $150, and net $1,650 saves and imports.
2. `/taxes` retention for that stub is computed on $1,500, not $1,650.
3. Unchanged: every existing paycheque, split, and total.

## Out of Scope (Deferred)
Part B clawbacks and adjustments (V2, needs its own approval).
- Excluding reimbursements from goal, pace, and overview totals.
- Reading reimbursement lines from PDF or photo paystubs.

## Open Questions
Resolved:
1. Part B (clawbacks/adjustments) deferred to its own V2 spec (approved 2026-12-10).
2. Allocations split the full deposit including reimbursement (approved).

## Tasks
- [x] Task: Alembic 0010 + SQLite rebuild + migration script; reimbursement in validators, parser, export, tax summary; tests.
  - Acceptance: New backend tests pass; L16 round trip passes.
  - Verify: `cd backend && .venv/bin/python -m pytest && ruff check .`
  - Files: `backend/alembic/versions/0010_*.py`, `backend/src/{database.py,paycheques/*.py}`, `backend/scripts/migrate_sqlite_to_postgres.py`, `backend/test_app.py`
- [x] Task: Reimbursements field (dialog + import review), Zod, tax math.
  - Acceptance: Tests/typecheck/build pass.
  - Verify: `cd frontend && npm test && npm run typecheck && npm run build`
  - Files: `frontend/src/features/paycheques/*`, `frontend/src/lib/tax-intelligence.ts`, `frontend/src/types/payday.ts`
