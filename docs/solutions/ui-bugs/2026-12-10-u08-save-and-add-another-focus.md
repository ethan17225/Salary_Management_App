---
date: 2026-12-10
category: ui-bugs
severity: low
issue_id: U08
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U08 — "Save & add another" lost focus and kept the previous pay date

## Problem / Symptom
Clicking "Save & add another" in `PaychequeDialog` left focus on the submit button instead of returning to the Take-home input, and left `paid_on` unchanged even when the source had a known pay cadence.

## Root Cause
`handleSave(true)` in `frontend/src/features/paycheques/components/paycheque-dialog.tsx` cleared money fields without focusing the amount input or advancing `paid_on`.

## Solution
Attached `amountInputRef` to the Take-home `TextInput` in `paycheque-dialog.tsx`, focused it via `requestAnimationFrame` after `addAnother`, and nudged `paid_on` forward with `advancePayDate` when the source's `pay_schedule` is explicit (`weekly`, `biweekly`, `semimonthly`, `monthly`).

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
