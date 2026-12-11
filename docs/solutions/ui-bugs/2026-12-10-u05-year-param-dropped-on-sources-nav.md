---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U05
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U05 — `?year=` dropped on `/sources`, brand logo, and source cards

## Problem / Symptom
Navigating to `/sources`, clicking the ChequeMate brand logo, or opening a source card/sparkline dropped the active `?year=` query parameter, resetting the user's selected year when returning to Overview or Paycheques.

## Root Cause
`DashboardShell` (`frontend/src/components/layout/dashboard-shell.tsx`) set `keepYear: false` for `/sources` and hardcoded `headingHref="/"` on `SideNavHeading`, while `SourceCardShell` (`source-card.tsx`), `SourceSparkline` (`source-sparkline.tsx`), and `SourceDetailView` (`source-detail-view.tsx`) omitted `yearParam` from links.

## Solution
- Set `keepYear: true` for `/sources` and preserved `?year=` on hash route redirects and a `<Suspense>`-wrapped `BrandHeading` in `dashboard-shell.tsx`.
- Preserved `?year=` via `withYearQuery` + `<Suspense>`-wrapped `useSearchParams()` in `source-card.tsx` and `source-sparkline.tsx`, and in `backLink` in `source-detail-view.tsx`.

## Prevention / Guardrail
Verified via `npm run build` and `agent-browser` navigation across Overview → Sources → Source Detail → Brand Logo.
