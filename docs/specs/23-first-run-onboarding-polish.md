---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F23]
---

# Spec: First-Run Onboarding Polish — V1

## Assumptions
1. "Smart landing" lives in `resolveYearFilter` (`frontend/src/lib/utils.ts`), so Overview, Taxes, and Allocations land the same way. An explicit `?year=` always wins.
2. Dismissal is per browser (`localStorage` key `chequemate-onboarding-dismissed`). No schema change.

## Objective
A new user who imports last year's pay lands on numbers, not a $0 dashboard. The setup checklist sticks around until setup is really done.

## Current Behavior
- `compute-overview.ts` + `resolveYearFilter` default to the current year even when all data is older.
- The checklist (`overview-dashboard.tsx`) vanished after the first cheque, never marked step 2 or 3 done, and "Import paycheques" only navigated to `/paycheques`.
- An empty workspace showed "Nothing recorded in <year−1>" and an Export button for an empty CSV.

## New Behavior / UX
- No `?year=`, no pay this year, but older pay exists: land on the latest year with pay. A pill reads "Showing 2025, your latest year with pay. Switch to 2026" (the link keeps `?year=`).
- The checklist shows for new workspaces, then stays until all 3 steps are done or **Hide checklist** is clicked. Each step gets a ✓ badge. Step 3 counts a goal or any allocation bucket.
- Step 2 "Import paycheques", a new Overview header **Import** button, and `/paycheques?import=1` all open the global import dialog (`openImportDialog`, F16).
- An empty workspace hides the comparison line and the Export button.

## Testing Strategy
`resolveYearFilter lands on the latest year with pay when the current year is empty` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`. Browser QA of the Overview import button and `?import=1`.

## Boundaries
- **Never:** override an explicit `?year=`; persist dismissal server-side in V1.

## Success Criteria
1. With only 2025 data on 2026-01-05, Overview shows 2025 totals and the pill.
2. The checklist survives the first cheque and disappears once a goal or bucket exists.
3. Unchanged: explicit year navigation, `?year=all`.

## Out of Scope (Deferred)
Server-side dismissal; guided tours.

## Open Questions
None.
