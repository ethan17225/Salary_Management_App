---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L02
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L02 — Goal % capped at 100% and December "Needed / mo" spike

## Problem / Symptom
Over-achieving an annual income goal displayed `100%` in text instead of the true percentage (e.g. `130%`), and late in December when `monthsLeft < 1`, dividing `goalLeft / monthsLeft` inflated the monthly target (e.g., showing `\$5,073 / mo` on Dec 25 for a `\$1,000` shortfall).

## Root Cause
`computeOverviewYearSlice` in `frontend/src/features/overview/lib/compute-overview.ts` clamped `goalPct` with `Math.min(100, ...)`, and `OverviewDashboard` in `frontend/src/features/overview/components/overview-dashboard.tsx` used `monthsLeft > 0` to render `Needed / mo` with `goalLeft / monthsLeft`.

## Solution
- Removed `Math.min(100, ...)` from `goalPct` in `computeOverviewYearSlice` while keeping `ProgressBar` clamped to `0..100` in `overview-dashboard.tsx`.
- Changed the runway threshold in `overview-dashboard.tsx` to `monthsLeft >= 1`, showing `Needed by Dec 31` with the flat `goalLeft` amount when fewer than 1 month remains.

## Prevention / Guardrail
Covered by `computeOverviewYearSlice scopes all-years goal progress to goal years and leaves goalPct uncapped` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
