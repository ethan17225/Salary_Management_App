---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F22]
---

# Spec: Mobile Ledger Cards, Sorting, Drill-Downs & YoY Deltas — V1

## Assumptions
1. Zero schema or backend API changes; all sorting, mobile layout, chart drill-downs, and year-over-year rate deltas are computed client-side from existing `GET /api/state` payloads.
2. Sorting on `/paycheques` preserves monthly grouping so monthly subtotals remain meaningful; the chosen sort (`date_desc`, `date_asc`, `amount_desc`, `amount_asc`, `source_asc`, `source_desc`) orders rows within each month (and reverses month order when sorting by `date_asc`).
3. YoY rate deltas on `/taxes` and `/allocations` use the same same-date YTD cutoff for the current year (and full-year comparison for completed years) as Overview.

## Objective
Make `/paycheques` usable on phones with explicit 44px Edit/Split actions, add URL-synced column sorting and source links, turn Overview charts and "By year" rows into keyboard-accessible drill-downs, and surface YoY rate deltas on `/taxes` and `/allocations`.

## Current Behavior
- `PaychequeLedger` (`frontend/src/features/paycheques/components/paycheque-ledger.tsx`) renders only a horizontal-scrolling `<table>` with no mobile card view, no column sort, and plain-text source names; editing requires tapping the un-underlined date button.
- `MonthlyIncomeChart`, `SourceSplitChart` (`overview-charts.tsx`), and the "By year" breakdown (`overview-dashboard.tsx`) are static read-only visuals with no navigation.
- `/taxes` (`taxes-dashboard.tsx`) and `/allocations` (`allocations-dashboard.tsx`) show current-year rates without year-over-year comparison.

## New Behavior / UX
- **Mobile ledger cards (`md:hidden`):** Paycheques render as stacked month-grouped cards on screens below `md` (`768px`), with a select-all + sort bar, source link, date, amount/breakdown/reserve badge, optional note/hours, and explicit **Edit** and **Split** buttons meeting 44px touch targets (`min-h-[44px]`). Expanding Split renders `PaychequeSplitBreakdown` inline.
- **Sortable headers & `?sort=` sync:** Desktop table headers for **Date**, **Source**, and **Amount** toggle ascending/descending with `aria-sort` and directional indicators, synced to `?sort=` via `history.replaceState` and hydrated from `searchParams.sort`.
- **Source links:** Source names in both desktop rows and mobile cards link to `/sources/[id]?year=<active>`.
- **Overview drill-downs:** Clicking a monthly bar navigates to `/paycheques?year=YYYY&month=MM`; clicking a source doughnut slice navigates to `/sources/[id]?year=...`; clicking a "By year" row navigates to `/?year=YYYY`. Canvas charts include screen-reader-only focusable `<Link>` equivalents so keyboard users have full parity.
- **YoY rate deltas:** Shared `previousYearSlice` and `ratePointsDelta` helpers (`frontend/src/lib/utils.ts`) display `▲/▼ X.X pts vs YYYY` badges on `/taxes` (Kept after deductions) and `/allocations` (Share allocated) when prior-year data exists and a single year is selected.

## Data Model & API
None (frontend-only).

## Tech Stack
Existing Next.js 15, React 19, Tailwind v4, Chart.js 4, Astryx UI components. No new dependencies.

## Commands
```bash
cd frontend && npm test && npm run typecheck && npm run build
```

## Project Structure
- `frontend/src/lib/utils.ts` (`previousYearSlice`, `ratePointsDelta`)
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`
- `frontend/src/app/(dashboard)/paycheques/page.tsx`
- `frontend/src/features/paycheques/types/paycheque-types.ts`
- `frontend/src/features/paycheques/components/paycheque-ledger.tsx`
- `frontend/src/features/overview/components/overview-charts.tsx`
- `frontend/src/features/overview/components/overview-dashboard.tsx`
- `frontend/src/features/taxes/components/taxes-dashboard.tsx`
- `frontend/src/features/allocations/components/allocations-dashboard.tsx`

## Testing Strategy
- Unit tests in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` covering `previousYearSlice` (current-year YTD cutoff vs completed prior year) and `ratePointsDelta` (positive, negative, zero, null).
- Browser QA at desktop and 390px mobile widths verifying mobile cards, 44px button targets, sorting + `?sort=` reload persistence, source links, chart drill-downs, and YoY badges.

## Boundaries
- **Always:** preserve `?year=` on source and year drill-downs; keep keyboard-accessible `<Link>` equivalents alongside canvas `onClick` handlers; preserve existing bulk selection and split breakdown behavior.
- **Never:** break monthly grouping totals or drop existing table accessibility (`caption`, `scope`, `aria-sort`).

## Success Criteria
1. At 390px width, `/paycheques` renders card view with explicit Edit and Split buttons (≥44px height) and no horizontal table overflow.
2. Clicking Date, Source, or Amount headers updates sort order and `?sort=`, and reloading preserves that sort.
3. Source cells link to `/sources/[id]` preserving `?year=`.
4. Overview monthly bar, source doughnut, and "By year" rows navigate to the matching filtered views, with keyboard-focusable links for both charts.
5. `/taxes` and `/allocations` display YoY percentage-point delta badges when prior-year data exists.
6. Unchanged: bulk select/reassign/delete, CSV export filtering, split snapshot rendering.

## Out of Scope (Deferred)
Server-side pagination or sorting; drag-to-reorder on the ledger.

## Open Questions
None.

## Tasks
1. **YoY helpers & badges (`utils.ts`, `taxes-dashboard.tsx`, `allocations-dashboard.tsx`)**
   - Acceptance: `previousYearSlice` and `ratePointsDelta` exported and rendered as YoY badges on `/taxes` and `/allocations`.
   - Verify: `cd frontend && npm test`.
2. **Overview chart & "By year" drill-downs (`overview-charts.tsx`, `overview-dashboard.tsx`)**
   - Acceptance: Canvas click + hover cursor + focusable `sr-only` links for monthly bars and source slices; "By year" labels link to `/?year=YYYY`.
   - Verify: `cd frontend && npm run typecheck`.
3. **Ledger sorting, source links & mobile cards (`paycheques/page.tsx`, `paycheque-types.ts`, `paycheque-ledger.tsx`)**
   - Acceptance: Sortable headers synced to `?sort=`, source links keeping `?year=`, `md:hidden` mobile card list with 44px Edit/Split buttons.
   - Verify: `cd frontend && npm test && npm run typecheck && npm run build`.
