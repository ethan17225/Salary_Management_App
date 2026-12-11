---
date: 2026-12-10
category: logic-errors
severity: high
related_plan: docs/archive/2026-12-roadmap-post-review-fixes/plan.md
---

# Reimbursement Exclusion in Tax Retention, Reserve Basis, and Legacy Allocations

## Problem / Symptom
When a paycheque included `reimbursement_cents > 0`, three calculations drifted from paystub reality:
1. Year-level Tax Intelligence (`computeAggregateTaxSummary` and `TaxesDashboard`) divided full `amount_cents` (which includes expense reimbursements) by `gross_cents`, inflating the "Kept" rate and under-reporting effective deductions. The retention bar also displayed untaxed deposits (`gross - withheld`) using reimbursement-inflated net in "Tax to set aside / From ... untaxed deposits".
2. Untaxed contractor tax reserve calculation in `PaychequeDialog`'s "Same as last time" preset, CSV tax summary, and allocation helpers used full deposit instead of earned net (`amount_cents - reimbursement_cents`).
3. Zod validation in `importRowSchema` checked `gross === null` before verifying `earnedNetCents > 0`, and `computeAggregateAllocations` left `reimbursement_cents` out of legacy snapshot estimation.

## Root Cause
`reimbursement_cents` represents non-taxable expense repayments included in the bank deposit (`amount_cents`), not earned pay (`earnedNetCents = amount_cents - reimbursement_cents`). Several aggregate metrics and dialog helpers summed raw `amount_cents` instead of separating spendable bank deposit from earned taxable pay.

## Solution
- Added `earnedNetCents` on `PaychequeBreakdown` and exposed `earnedSpendableCents`, `coveredEarnedSpendableCents`, `totalEarnedSpendableCents`, and `totalUntaxedNetCents` in `frontend/src/lib/tax-intelligence.ts`.
- Switched `netRetentionRateBps`, `effectiveDeductionRateBps`, `TaxesDashboard`'s green retention segment, and the "From ... untaxed deposits" denominator to earned pay while keeping the hero **"Yours to spend"** figure as total cash minus reserve (`coveredSpendableCents`).
- Passed `reimbursement_cents` consistently in `computeAggregateAllocations`, `PaychequeDialog` ("Same as last time", breakdown drawer, live auto-net sync, `$/h`), `AllocationsDashboard` (`sourceDefaultWithholdingPct`), and `importRowSchema` (checking `earnedNetCents > 0` before `gross === null`), plus included `reimbursement_cents` in both backend and frontend ledger/CSV search helpers (`_matches_paycheque_search`, `matchesPaychequeSearch`).

## Prevention / Guardrail
- Enforced `CHECK (reimbursement_cents IS NULL OR (reimbursement_cents >= 0 AND reimbursement_cents < amount_cents))` in Alembic revision `0011` and `ensure_schema_migrations`.
- Regression-tested in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` and `backend/test_app.py`.
