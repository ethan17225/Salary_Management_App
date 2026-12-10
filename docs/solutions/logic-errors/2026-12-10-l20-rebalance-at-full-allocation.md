---
date: 2026-12-10
category: logic-errors
severity: medium
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
defect_id: L20
spec: docs/specs/14-allocation-rebalance-and-reorder.md
---

# L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First

## Problem / Symptom
When active allocation rules already totalled 100% (`10000` bps), increasing any bucket by 5% failed with `400 Bad Request` (`Total active allocations cannot exceed 100%`), forcing users to perform multi-step ordered edits first.

## Root Cause
`PUT /api/allocations/{rule_id}` in `backend/src/allocations.py` validated `other_active + weight_bps <= 10000` one rule at a time, and the `/allocations` UI only exposed a per-bucket edit modal with no batch rebalance mode.

## Solution
- Added atomic `PUT /api/allocations/batch` and `POST /api/allocations/restore` (registered before `PUT /{rule_id}`) under `_lock_user_allocations`, validating projected total active `weight_bps <= 10000` across the whole batch before committing.
- Added Zod `batchAllocationRulesSchema` / `restoreAllocationRulesSchema`, **"Edit split"** inline rebalance + keyboard Move Up/Down reorder (`sort_order`) on `AllocationsDashboard`, **"Fill remaining X%"**, U11 **Rebalance** quick-entry, and **Undo** toast after applying presets.

## Prevention / Guardrail
- `test_allocations_batch_rebalance_reorder_and_restore` in `backend/test_app.py` asserts 100%->100% swaps pass, over-100% batches roll back cleanly, and preset restore brings back custom rules.
- `batchAllocationRulesSchema` unit test in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` guards client-side active sum checks.
