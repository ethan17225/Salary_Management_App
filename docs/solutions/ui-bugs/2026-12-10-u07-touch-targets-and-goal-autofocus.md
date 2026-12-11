---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U07
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus

## Problem / Symptom
Option rows in `YearDropdown` (`min-h-[38px]`) and the `+ New source` chip in `PaychequeDialog` (`min-h-[40px]`) fell under 44px on touch screens, and `GoalDialogTrigger` auto-focused a numeric input on mobile, immediately popping up the soft keyboard over the dialog.

## Root Cause
Missing `[@media(pointer:coarse)]:min-h-[44px]` classes on `year-dropdown.tsx:140` and `paycheque-dialog.tsx:323`, and unconditional `hasAutoFocus={y === focusYear}` in `goal-dialog.tsx`.

## Solution
- Added `[@media(pointer:coarse)]:min-h-[44px]` to `year-dropdown.tsx` option buttons and `paycheque-dialog.tsx`'s `+ New source` button.
- Guarded `hasAutoFocus` in `goal-dialog.tsx` with `!isCoarsePointer` detected via `window.matchMedia('(pointer: coarse)').matches` on modal open.

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
