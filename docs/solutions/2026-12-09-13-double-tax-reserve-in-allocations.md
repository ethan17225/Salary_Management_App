---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 13 — Double Tax-Reserve Deduction in Allocations and Save Toast

## Problem / Symptom
For contractor/untaxed sources (`is_tax_withheld: false`, `tax_reserve_bps > 0`), paycheques that already had `gross_cents` and `tax_cents > 0` logged had their tax reserve deducted a second time in `/allocations` (`computeAggregateAllocations`) and in `PaychequeDialog.buildSavedToast`.

## Root Cause
`computePaychequeBreakdown` (`frontend/src/lib/tax-intelligence.ts`) ignores `tax_cents` unless `gross_cents` is present and `>= netCents`. Both `computeAggregateAllocations` (`frontend/src/lib/allocation-engine.ts`) and `buildSavedToast` (`frontend/src/features/paycheques/components/paycheque-dialog.tsx`) omitted `gross_cents` when calling `computePaychequeBreakdown`.

## Solution
- Added `gross_cents?: number | null` to `computeAggregateAllocations` in `frontend/src/lib/allocation-engine.ts` and forwarded `p.gross_cents` into `computePaychequeBreakdown`.
- Passed `gross_cents` from `payForm.gross` inside `PaychequeDialog.buildSavedToast`.

## Prevention / Guardrail
Added a unit test in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` asserting `computeAggregateAllocations` and `computeAggregateTaxSummary` produce identical `totalContractorTaxReserveCents` and `totalTrueSpendableNetCents`.
