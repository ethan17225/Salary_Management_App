---
date: 2026-12-10
category: ui-bugs
severity: low
issue_id: U11
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U11 — Adding an allocation bucket at 100% silently saved it as "Paused"

## Problem / Symptom
When active allocation rules already totaled 100%, opening "Add bucket" unchecked "Active in paycheque splits" silently with no explanation, leaving users surprised when the saved bucket appeared paused.

## Root Cause
`openRuleModal` in `frontend/src/features/allocations/components/allocations-dashboard.tsx` set `active: availBps > 0` without rendering an explanation or rebalance path in the dialog when `otherActiveBps >= 10000`.

## Solution
Added an inline note inside the Add Bucket dialog in `allocations-dashboard.tsx` when `!formState.id && otherActiveBps >= 10000` (`"You're at 100%. This bucket will be paused until you free up room."`) with a `"Rebalance"` button that closes the modal and scrolls/focuses `#allocation-buckets`.

## Prevention / Guardrail
Verified via `npm run build` and `agent-browser` check on `/allocations` at 100%.
