---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F14, L20]
---

# Spec: Allocation Batch Rebalance & Reorder — V1

## Assumptions
1. No database schema change is required (`allocation_rules` already stores `weight_bps`, `active`, and `sort_order`).
2. Preset Undo restores the user's pre-preset rules via a dedicated `POST /api/allocations/restore` endpoint under `_lock_user_allocations` so deleted rules and custom names/colors/weights/order return in one atomic transaction.

## Objective
Allow users at 100% allocation to rebalance percentages across buckets in one atomic save instead of hitting 400 errors (`L20`), provide keyboard-accessible bucket reordering (`sort_order`) for display and LRM tie-break priority, and support one-click Undo after applying a preset.

## Current Behavior
- `PUT /api/allocations/{id}` (`backend/src/allocations.py:366-393`) checks `other_active + weight_bps <= 10000` per individual rule edit, rejecting any upward edit when total is already 10000 bps (`L20`).
- `sort_order` cannot be edited from the UI.
- `POST /api/allocations/presets` replaces all user rules with no Undo path.

## New Behavior / UX
- **"Edit split" mode on `/allocations`:** Clicking **"Edit split"** (or **"Rebalance"** from the Wave 1 U11 100%-full warning inside Add Bucket) switches the bucket grid into batch edit mode:
  - Every bucket shows an editable percentage input, an Active toggle, a **"Fill remaining X%"** helper button (when active room > 0 or to fill to 100%), and keyboard-accessible **Move up / Move down** buttons updating `sort_order`.
  - A live total bar shows the active percentage sum (e.g. `100.0% of 100%`) and disables **Save split** when active total exceeds 100%.
- **Preset Undo:** Before applying a preset, the client snapshots `rules`. The success toast includes an **Undo** button that calls `restoreAllocationRulesAction` (`POST /api/allocations/restore`).

## Data Model & API
- `PUT /api/allocations/batch` (registered before `PUT /api/allocations/{rule_id}`):
  - Request: `{ rules: [{ id: int, weight_bps: int (1..10000), active: 0|1, sort_order: int }] }`
  - Validates: non-empty list, unique IDs, all IDs belong to `current_user.id`, sum of `weight_bps` across all user's active rules after applying the batch `<= 10000`.
  - Executes atomically under `_lock_user_allocations`, returns `AllocationsListResponse`.
- `POST /api/allocations/restore`:
  - Request: `{ rules: [{ name, category, weight_bps, color, sort_order, active }] }`
  - Validates: active sum `<= 10000`, unique lowercase names, replaces user's rules atomically under `_lock_user_allocations`, returns `AllocationsListResponse`.

## Tech Stack
- Existing FastAPI + Pydantic v2 + Next.js 15 + Zod.

## Commands
- `cd backend && pytest && ruff check .`
- `cd frontend && npm test && npm run typecheck && npm run build`

## Project Structure
- `backend/src/allocations.py`
- `frontend/src/features/allocations/{schemas.ts,actions.ts,components/allocations-dashboard.tsx}`
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`

## Code Style
```python
@router.put("/batch", response_model=AllocationsListResponse)
async def batch_update_allocations(
    payload: BatchAllocationPayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> AllocationsListResponse:
    await _lock_user_allocations(db, current_user.id)
    ...
```

## Testing Strategy
- `backend/test_app.py`: atomic 100% rebalance succeeds (`L20`), > 10000 bps fails 400 with DB unchanged, reorder updates `sort_order` + LRM tie-break, `POST /api/allocations/restore` restores prior rules after preset.
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`: `batchAllocationRulesSchema` rejects > 100% active total and accepts rebalanced 100%.

## Boundaries
- **Always:** Validate all rule IDs belong to `current_user.id` and hold `_lock_user_allocations` before mutating.
- **Ask first:** Changing `allocation_rules` schema constraints.
- **Never:** Register `/batch` after `/{rule_id}` in FastAPI router.

## Success Criteria
1. Moving 5% between two buckets at 100% total saves in one request (`200 OK`) without temporary 400 errors.
2. Reordering buckets updates `sort_order` and persists across refresh.
3. Applying a preset and clicking Undo in the toast restores the previous rules.

## Out of Scope (Deferred)
- Drag-and-drop libraries (keyboard Move Up/Down buttons avoid dependencies and meet WCAG 2.2 AA).
- Fixed-dollar or per-source rules (`F21`, Wave 6).

## Open Questions
None.

## Tasks
- [x] Task: Add `PUT /api/allocations/batch` and `POST /api/allocations/restore` in `backend/src/allocations.py` plus backend tests.
  - Acceptance: Batch rebalance, reorder, validation rollback, and restore pass tests.
  - Verify: `cd backend && pytest && ruff check .`
  - Files: `backend/src/allocations.py`, `backend/test_app.py`
- [x] Task: Add Zod schemas, Server Actions, "Edit split" rebalance/reorder UI, U11 Rebalance wiring, and Preset Undo in frontend.
  - Acceptance: Schema unit tests pass, typecheck passes, and Edit split / Reorder / Undo work in UI.
  - Verify: `cd frontend && npm test && npm run typecheck`
  - Files: `frontend/src/features/allocations/{schemas.ts,actions.ts,components/allocations-dashboard.tsx}`, `frontend/src/lib/__tests__/financial-and-mapper.test.ts`
