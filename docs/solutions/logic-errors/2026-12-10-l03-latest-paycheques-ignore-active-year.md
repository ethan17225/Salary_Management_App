---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L03
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L03 — Overview "Latest paycheques" ignored the selected year

## Problem / Symptom
Switching the Overview year filter to a prior year updated KPIs and charts to that year, but the "Latest paycheques" card continued showing the 5 most recent paycheques across all years.

## Root Cause
`OverviewDashboard` in `frontend/src/features/overview/components/overview-dashboard.tsx` passed `paycheques.slice(0, 5)` instead of the year-filtered `inY.slice(0, 5)` to `<LatestPaychequesList>`.

## Solution
Updated `OverviewDashboard` in `frontend/src/features/overview/components/overview-dashboard.tsx` to pass `inY.slice(0, 5)` to `<LatestPaychequesList>`, while keeping the "See all paycheques" link's `?year=` query unchanged.

## Prevention / Guardrail
Verified via `npm run typecheck`, `npm run build`, and `agent-browser` check across current and prior years.
