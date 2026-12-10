---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L13
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today

## Problem / Symptom
Clicking "Add" on an upcoming payday card prefilled only amount and source, omitted gross/tax/deductions/hours from that source's previous stub, and silently overwrote future `u.next` dates with `today`.

## Root Cause
`PaychequePrefill` in `frontend/src/components/ui/dialog-provider.tsx` lacked breakdown/hours fields, `UpcomingPaydaysList` in `frontend/src/features/overview/components/upcoming-paydays-list.tsx` clamped `paidOn: u.next <= today ? u.next : today`, and `PaychequeDialog` did not hydrate breakdown fields from `prefill`.

## Solution
- Extended `PaychequePrefill` with optional `grossCents`, `taxCents`, `deductionsCents`, and `hours`.
- Passed `paycheques` to `UpcomingPaydaysList` from `overview-dashboard.tsx`, copied breakdown/hours from the source's last paycheque, and passed `paidOn: u.next` directly.
- Updated `PaychequeDialog` in `frontend/src/features/paycheques/components/paycheque-dialog.tsx` to hydrate breakdown fields, `showDrawer`, and `netAutoSynced` from `prefill`.

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
