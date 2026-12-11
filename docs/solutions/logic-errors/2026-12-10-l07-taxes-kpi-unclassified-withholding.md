---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L07
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions

## Problem / Symptom
When `gross - net > tax + deductions`, the "Withheld at source" KPI total included `unclassifiedWithheldCents`, but its subtitle (`Tax $X · Deductions $Y`) omitted it, while the paystub details table silently added `unclassifiedWithheldCents` into the Deductions column.

## Root Cause
`AggregateTaxSummary` in `frontend/src/lib/tax-intelligence.ts` did not aggregate `unclassifiedWithheldCents`, and `TaxesDashboard` in `frontend/src/features/taxes/components/taxes-dashboard.tsx` added `b.unclassifiedWithheldCents` into Deductions in the table.

## Solution
- Added `totalUnclassifiedWithheldCents` to `AggregateTaxSummary` and `computeAggregateTaxSummary` in `frontend/src/lib/tax-intelligence.ts`.
- Updated KPI #2's subtitle in `taxes-dashboard.tsx` to append `· Other $Z` when `totalUnclassifiedWithheldCents > 0`, and added a dedicated "Other withheld" column to the paystub details table (`colSpan={8}` for empty state).

## Prevention / Guardrail
Covered by `computeAggregateTaxSummary handles mixed T4 + untaxed contractor reserve, retention, and unclassified withholding` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
