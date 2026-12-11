# ADR: Reimbursements as a Separate Column; Clawbacks Deferred

- **Date:** 2026-12-10
- **Status:** accepted
- **Spec:** [`docs/specs/26-reimbursement-and-adjustment-stubs.md`](../specs/26-reimbursement-and-adjustment-stubs.md)

## Context
Paystubs with expense reimbursements show take-home above gross. Every layer rejected them (`gross_cents >= amount_cents` CHECK, Pydantic, Zod, parser). Payroll clawbacks would need amounts of zero or less, which breaks the `amount_cents > 0` invariant used by splits, charts, dedup, and pay-schedule detection.

## Decision
- Add `paycheques.reimbursement_cents` (nullable, > 0). The gross CHECK becomes `gross_cents IS NULL OR gross_cents + COALESCE(reimbursement_cents, 0) >= amount_cents` (Alembic `0010`; SQLite rebuilds `paycheques` from the ORM DDL through the shared `_rebuild_table_from_orm` helper).
- Validators everywhere compare gross with **earned take-home** (`amount − reimbursement`).
- Tax math (retention, effective rate, contractor reserve, tax summary) uses earned take-home. Allocations split the full deposit, as approved. Goal, pace, and ledger totals still count the full deposit in V1.
- The tabular parser, sheet mapper, import review, and CSV export carry a `reimbursement` column.
- **Part B (clawbacks/adjustments) is deferred** to [spec 27](../specs/27-payroll-adjustments-and-clawbacks.md), with the user's approval.

## Alternatives considered
- **Lowering `amount_cents` to the earned amount.** Rejected: the bank deposit wouldn't match the ledger, and allocations would under-split.
- **Folding reimbursement into a negative deduction.** Rejected: it breaks `deductions_cents >= 0` and hides the money from the user.

## Consequences / Trade-offs
- Overview goal and pace numbers include reimbursements until that follow-up lands.
- PDF and photo paystubs don't extract reimbursement lines yet; users enter them in the review table or dialog.
