---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L08
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff

## Problem / Symptom
- A semi-monthly paycheque paid early before a weekend (e.g. Fri `2026-11-13` when the 15th fell on Sunday) predicted `2026-11-15` (`every 2d`) instead of `2026-11-30`.
- Same-day bonus cheques created 0-day gaps in `auto` mode median calculation.
- Overdue sources vanished after `gap * 2 + 7` days from last payday instead of showing overdue badges up to 3 missed cycles.

## Root Cause
`nextSemimonthly` and `computeUpcomingPaydays` in `frontend/src/lib/utils.ts` used `day < 15`, did not filter out `<= 0` day gaps in `auto` mode, and dropped entries when `diffDays(last, today) > gap * 2 + 7`.

## Solution
Updated `nextSemimonthly`, `advancePayDate`, and `computeUpcomingPaydays` in `frontend/src/lib/utils.ts`:
- Treat days `12..14` (within 3 days before the 15th) as the mid-month anchor (`day < 12` predicts the 15th).
- Filter `g > 0` before computing the `auto` median gap and explicitly sort paycheques by `paid_on` ascending.
- Keep overdue sources visible while `diffDays(next, today) <= gap * 3`.

## Prevention / Guardrail
Covered by `computeUpcomingPaydays handles early semimonthly, same-day bonus cheques, and 3-cycle late visibility` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
