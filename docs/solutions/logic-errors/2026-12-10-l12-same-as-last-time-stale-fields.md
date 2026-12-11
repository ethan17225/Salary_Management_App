---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L12
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync

## Problem / Symptom
Clicking "Same as last time" in the Paycheque dialog kept any previously typed `gross`, `tax`, `deductions`, or `hours` values when the source's last paycheque was net-only, and unconditionally disabled net auto-sync even when the copied cheque had an exact gross-to-net breakdown.

## Root Cause
The click handler in `frontend/src/features/paycheques/components/paycheque-dialog.tsx` fell back to `f.gross`, `f.tax`, `f.deductions`, and `f.hours` on null fields and called `setNetAutoSynced(false)`.

## Solution
Updated the "Same as last time" handler in `paycheque-dialog.tsx` to reset null fields to `''`, set `showDrawer` to `lastForSrc.gross_cents != null`, and re-enable `netAutoSynced` whenever the copied paycheque is net-only or has an exact breakdown (`gross - tax - deductions === amount`).

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
