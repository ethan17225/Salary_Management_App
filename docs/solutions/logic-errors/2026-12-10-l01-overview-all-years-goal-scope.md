---
date: 2026-12-10
category: logic-errors
severity: high
issue_id: L01
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L01 — Overview "All years" goal compared all-year earnings against goal-years only

## Problem / Symptom
In Overview `'all'` mode, when a user had earnings in a year without a saved goal (e.g., 2024 = \$50k, no goal; 2025 = \$30k, goal \$60k), the combined goal card compared \$80k against \$60k and reported the goal as reached.

## Root Cause
`computeOverviewYearSlice` in `frontend/src/features/overview/lib/compute-overview.ts` assigned `const goalSum = sumY`, summing every paycheque across all years even though `goal` summed only `goalYears`.

## Solution
Updated `computeOverviewYearSlice` in `frontend/src/features/overview/lib/compute-overview.ts` so that when `isAll` is true, `goalSum` sums only `inY` paycheques whose 4-digit year is in `goalYears`.

## Prevention / Guardrail
Covered by `computeOverviewYearSlice scopes all-years goal progress to goal years and leaves goalPct uncapped` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
