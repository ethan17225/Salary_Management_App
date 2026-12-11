---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U10
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer

## Problem / Symptom
Clicking `"Remove all"` / `"Remove goal"` in `GoalDialogTrigger` or `"Sign out all devices"` in `UserMenu` executed immediately without confirmation, and `"Sign out"` sat next to `"Close"` and `"Save account"` in `UserMenu`'s bottom footer row.

## Root Cause
`goal-dialog.tsx` and `user-menu.tsx` invoked `saveGoals('remove')` and `handleLogoutAll()` directly on button click, and `user-menu.tsx` placed the destructive `"Sign out"` button in the form action bar.

## Solution
- Added Astryx `AlertDialog` confirmations to `"Remove all"` / `"Remove goal"` in `goal-dialog.tsx` and `"Sign out all devices"` in `user-menu.tsx`.
- Moved `"Sign out"` into the sessions/danger card above the footer in `user-menu.tsx`, leaving only `"Close"` and `"Save account"` in the footer row.

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
