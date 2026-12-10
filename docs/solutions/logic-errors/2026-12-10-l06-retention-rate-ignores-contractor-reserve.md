---
date: 2026-12-10
category: logic-errors
severity: high
issue_id: L06
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L06 — Retention rate showed "100.0% retained" for untaxed contractors

## Problem / Symptom
An untaxed contractor source (`is_tax_withheld: 0`, e.g., 30% `tax_reserve_bps`) with net-only deposits displayed `100.0% retained` and `'100% retained on net-only stubs'` on `/taxes`, ignoring the tax set-aside reserve.

## Root Cause
`computePaychequeBreakdown` and `computeAggregateTaxSummary` in `frontend/src/lib/tax-intelligence.ts` computed `netRetentionBps` and `netRetentionRateBps` without subtracting `contractorTaxReserveCents`, and `TaxesDashboard` hardcoded `'100% retained on net-only stubs'` whenever `breakdownCoverageCount === 0`.

## Solution
- Updated `computePaychequeBreakdown` and `computeAggregateTaxSummary` in `frontend/src/lib/tax-intelligence.ts` to compute retention as `(net - contractorTaxReserveCents) / effectiveGrossCents` across the covered subset (`hasGrossBreakdown || contractorTaxReserveCents > 0`).
- Updated `TaxesDashboard` in `frontend/src/features/taxes/components/taxes-dashboard.tsx` to display `% kept` and `"X.X% set aside for taxes"` when `breakdownCoverageCount === 0 && totalContractorTaxReserveCents > 0`.

## Prevention / Guardrail
Covered by `computeAggregateTaxSummary handles mixed T4 + untaxed contractor reserve, retention, and unclassified withholding` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
