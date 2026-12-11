---
date: 2026-12-10
category: logic-errors
severity: high
issue_id: L05
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L05 — Taxes retention bar hid contractor reserve on partial coverage

## Problem / Symptom
For users with mixed T4 paystubs (with gross breakdown) and net-only contractor deposits (with `tax_reserve_bps > 0`), `partialCoverage` forced `barResCents = 0` and hid the "Tax to set aside" legend in `/taxes` even though the Hero and KPI #4 displayed the contractor tax reserve.

## Root Cause
`TaxesDashboard` in `frontend/src/features/taxes/components/taxes-dashboard.tsx` checked `breakdownCoverageCount` only, set `barResCents = partialCoverage ? 0 : ...`, and gated the reserve legend with `{!partialCoverage ? ... : null}`.

## Solution
- Extended `AggregateTaxSummary` and `computeAggregateTaxSummary` in `frontend/src/lib/tax-intelligence.ts` with `coveredPaychequeCount`, `coveredGrossEquivCents`, `coveredSpendableCents`, `coveredReserveCents`, and `coveredWithheldCents` covering paycheques where `hasGrossBreakdown || contractorTaxReserveCents > 0`.
- Updated `TaxesDashboard` in `frontend/src/features/taxes/components/taxes-dashboard.tsx` to compute `partialCoverage` against `coveredPaychequeCount`, drive the bar segments from the covered subset, and always render the "Tax to set aside" legend matching the reserve in that subset.

## Prevention / Guardrail
Covered by `computeAggregateTaxSummary handles mixed T4 + untaxed contractor reserve, retention, and unclassified withholding` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
