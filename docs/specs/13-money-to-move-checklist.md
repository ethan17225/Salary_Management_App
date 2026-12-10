---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F13]
---

# Spec: "Money to Move" Checklist — V1

## Assumptions
1. Uses the `paycheque_splits` table from Spec 12 (Alembic `0006`); no additional schema migration is required.
2. `PATCH` is enabled in FastAPI CORS (`backend/src/main.py`) and Next.js proxy/client (`frontend/src/lib/db.ts`, `app/api/[...path]/route.ts`).

## Objective
Close the payday execution loop by giving users an actionable checklist for moving allocated bucket transfers (`/allocations`) and setting aside contractor tax reserves (`/taxes`), plus expandable split copy controls on `/sources/[id]`.

## Current Behavior
- Logging a paycheque ends at a toast (`paycheque-dialog.tsx`), and transfer tracking requires manually expanding rows on `/paycheques`.
- `/sources/[id]` (`source-paycheque-ledger.tsx`) has no split breakdown or Copy buttons.

## New Behavior / UX
- **Allocations — "Money to move" card:** Mounted at the top of `/allocations`. Shows incomplete `kind = 'bucket'` snapshotted splits grouped by paycheque (newest first). Default window: last 60 days from `today`, with a **"Show older"** toggle when older incomplete splits exist. Each row has a Copy amount button and **"Mark moved"**; each paycheque group has **"Mark all moved"**; completing offers an Undo toast. Completed items collapse behind a toggle showing `"Moved on <date>"`. Empty state: `"All caught up"`.
- **Taxes — "Tax to set aside" card:** Mounted on `/taxes` for users with snapshotted `kind = 'tax_reserve'` rows. Shows incomplete reserve items (last 60 days + `"Show older"`), Copy button, **"Mark set aside"**, Undo toast, and a year-to-date set-aside vs planned summary.
- **Overview header badge:** When incomplete snapshotted bucket or reserve splits exist in the last 60 days, Overview shows a compact link badge (`"<N> transfers to move"`) pointing to `/allocations` (preserving `?year=`).
- **Source detail ledger:** `/sources/[id]` (`source-paycheque-ledger.tsx`) receives `allocations` and gains the same expandable split breakdown + Copy buttons and `"Estimated with current rules"` legacy label as `/paycheques`.
- **Motion:** Honor `prefers-reduced-motion` on any completion transitions.

## Data Model & API
- `PATCH /api/paycheques/{paycheque_id}/splits/{split_id}` `{ completed: bool }` -> sets/clears `completed_at` (ISO-8601 UTC), returns `PaychequeSplitResponse`.
- `POST /api/paycheques/splits/complete` `{ split_ids: int[], completed: bool }` -> bulk all-or-nothing scoped to `current_user.id` (404 if any split is missing or owned by another user), returns `{ updated_count, splits }`.

## Tech Stack
- Existing FastAPI + Next.js 15 + Astryx `@astryxdesign/core` components.

## Commands
- `cd backend && pytest && ruff check .`
- `cd frontend && npm test && npm run typecheck && npm run build`

## Project Structure
- `backend/src/main.py`, `backend/src/paycheques/{schemas,service,router}.py`
- `frontend/src/lib/db.ts`, `frontend/src/app/api/[...path]/route.ts`
- `frontend/src/features/paycheques/actions/split-actions.ts`
- `frontend/src/features/allocations/components/money-to-move-card.tsx`
- `frontend/src/features/taxes/components/tax-reserve-checklist-card.tsx`
- `frontend/src/features/overview/components/overview-dashboard.tsx`
- `frontend/src/features/sources/{services/get-source-by-id.ts,types/source-types.ts,components/source-detail-view.tsx,components/source-paycheque-ledger.tsx}`

## Code Style
```tsx
<Button
  type="button"
  size="sm"
  variant="secondary"
  label="Mark moved"
  onClick={() => void handleComplete([split.id], true)}
/>
```

## Testing Strategy
- `backend/test_app.py`: single toggle (`PATCH`), bulk all-or-nothing (`POST /splits/complete`), and cross-user 404 isolation.
- Frontend typecheck + production build + `agent-browser` QA across `/allocations`, `/taxes`, `/`, and `/sources/[id]`.

## Boundaries
- **Always:** Set `completed_at` server-side; enforce user ownership on all split IDs in bulk updates; preserve `?year=` on Overview link.
- **Ask first:** Adding automated reminders or bank-link integrations.
- **Never:** Allow completing splits belonging to another user.

## Success Criteria
1. Marking a split moved updates `completed_at`, moves it to the collapsed completed view, and Undo restores `completed_at = null`.
2. Bulk "Mark all moved" updates all splits for a paycheque atomically and rejects cross-user IDs with 404.
3. Overview displays the pending count badge when recent incomplete splits exist, and `/sources/[id]` expands splits with Copy buttons.

## Out of Scope (Deferred)
- Recurring reminders or push/email notifications.

## Open Questions
None.

## Tasks
- [x] Task: Enable `PATCH` across backend CORS & Next.js proxy and implement `PATCH /splits/{id}` + `POST /splits/complete` endpoints + backend tests.
  - Acceptance: Endpoints update `completed_at` atomically, scoped to `current_user`.
  - Verify: `cd backend && pytest && ruff check .`
  - Files: `backend/src/main.py`, `backend/src/paycheques/{schemas,service,router}.py`, `frontend/src/lib/db.ts`, `frontend/src/app/api/[...path]/route.ts`
- [x] Task: Build `MoneyToMoveCard`, `TaxReserveChecklistCard`, Overview header badge, and `/sources/[id]` expandable split + Copy UI.
  - Acceptance: Checklists, Undo toasts, 60-day window + Show older, and source detail split Copy work end to end.
  - Verify: `cd frontend && npm test && npm run typecheck`
  - Files: `frontend/src/features/paycheques/actions/split-actions.ts`, `frontend/src/features/allocations/...`, `frontend/src/features/taxes/...`, `frontend/src/features/overview/...`, `frontend/src/features/sources/...`
