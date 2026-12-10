---
date: 2026-12-10
category: ui-bugs
severity: low
issue_id: U09
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U09 — Taxes hero "True spendable" violated the plain-copy ADR

## Problem / Symptom
`/taxes` displayed `"True spendable across all years"` / `"True spendable in <year>"` and `SourceDialog` mentioned `"True Spendable Net"`, contradicting `docs/decisions/2026-12-01-plain-copy-on-taxes-and-allocations.md`.

## Root Cause
Stale copy in `frontend/src/features/taxes/components/taxes-dashboard.tsx` and `frontend/src/features/sources/components/source-dialog.tsx`.

## Solution
Replaced `"True spendable ..."` in `taxes-dashboard.tsx` with `"Yours to spend across all years"` / `"Yours to spend in ${activeYear}"` (and `"% retained"` with `"% kept"`), and replaced `"True Spendable Net"` in `source-dialog.tsx` with `"spendable pay"`.

## Prevention / Guardrail
Verified via `npm run build` and `agent-browser` check on `/taxes`.
