---
date: 2026-12-10
category: logic-errors
severity: low
issue_id: L04
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L04 — Overview "across N income sources" counted archived sources as fallback

## Problem / Symptom
When all sources were archived, the Overview subtitle ("Net earnings across N income sources") fell back to `sources.length`, counting archived sources that had no deposits in the selected period.

## Root Cause
`OverviewDashboard` in `frontend/src/features/overview/components/overview-dashboard.tsx` computed `sources.filter((s) => !s.archived).length || sources.length`.

## Solution
Updated `OverviewDashboard` in `frontend/src/features/overview/components/overview-dashboard.tsx` to fall back to `bySrcEntries.length` (the distinct sources present in `inY`).

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
