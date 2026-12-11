---
date: 2026-12-10
category: logic-errors
severity: low
issue_id: L17
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`

## Problem / Symptom
On `/sources/[id]`, a source with 1–2 paycheques and an explicit `pay_schedule` (e.g., `biweekly`) displayed `—` in the Pay cadence KPI instead of its configured schedule.

## Root Cause
`SourceDetailView` in `frontend/src/features/sources/components/source-detail-view.tsx` rendered only median-gap `srcCadence.gap` or `srcCadence.weekday` without checking `source.pay_schedule`.

## Solution
Mapped explicit `source.pay_schedule` values (`weekly`, `biweekly`, `semimonthly`, `monthly`) to `"<Cadence> (set)"` in `source-detail-view.tsx`, falling back to median-gap detection for `auto`/`irregular`/unset sources.

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
