---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L09
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L09 — Server-UTC vs browser-local "today" date drift

## Problem / Symptom
Server components computed `iso(new Date())` in the container's UTC clock, causing late-evening users in negative UTC offsets (e.g., North America after 7 PM EST) to see tomorrow's date on Overview/Taxes/Allocations while client dialogs defaulted to browser local time.

## Root Cause
`getOverviewData`, `getSourcesData`, `getSourceById`, `getPaychequesData`, `taxes/page.tsx`, and `allocations/page.tsx` called `iso(new Date())` without browser timezone context.

## Solution
- Added `todayIso(tz?, now)` in `frontend/src/lib/utils.ts` using `Intl.DateTimeFormat('en-CA', { timeZone })` with a safe `try/catch` fallback to `'UTC'`.
- Added `getUserTodayIso()` in `frontend/src/lib/today.ts` reading the `tz` cookie via `cookies()`.
- Synced the `tz` cookie in `DashboardShell` (`frontend/src/components/layout/dashboard-shell.tsx`) from `Intl.DateTimeFormat().resolvedOptions().timeZone` and wired `getUserTodayIso()` into all 6 server entrypoints.

## Prevention / Guardrail
Covered by `todayIso resolves browser IANA timezone and falls back safely to UTC` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
