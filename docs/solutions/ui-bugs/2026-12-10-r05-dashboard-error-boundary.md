---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: R05
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`

## Problem / Symptom
Only `app/global-error.tsx` existed, stripping the dashboard shell on page errors, rendering hardcoded light-mode hex colors (`#FAF8F5`, `#1E252B`), and always claiming `"Could not reach the ChequeMate server"`.

## Root Cause
No `app/(dashboard)/error.tsx` boundary existed, and `app/global-error.tsx` used hardcoded light colors and static server-unreachable copy.

## Solution
- Added `frontend/src/app/(dashboard)/error.tsx` using CSS design tokens inside `DashboardShell` with server-unreachable vs unexpected error messaging, `"Try again"` (`reset()`), and `"Back to Overview"` preserving `?year=`.
- Updated `frontend/src/app/global-error.tsx` to use CSS custom property tokens and generic `"Something went wrong"` copy.

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
