---
date: 2026-12-10
category: logic-errors
severity: low
issue_id: L10
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L10 — New allocation bucket `sort_order = rules.length + 1` collisions

## Problem / Symptom
After deleting an earlier bucket (leaving e.g. `sort_order` 1 and 3), adding a new bucket set `sort_order = rules.length + 1` (3), colliding with an existing rule's `sort_order` and affecting LRM tie-break ordering.

## Root Cause
`openRuleModal` in `frontend/src/features/allocations/components/allocations-dashboard.tsx` used `rules.length + 1` instead of `max(sort_order) + 1`.

## Solution
Updated `openRuleModal` in `frontend/src/features/allocations/components/allocations-dashboard.tsx` to compute `rules.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1`.

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
