---
date: 2026-12-09
category: ui-bugs
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 22 — `PaychequeLedger` Stripping `?year=all` on Mount

## Problem / Symptom
Navigating from Overview with `All` selected (`/?year=all`) to `/paycheques?year=all` caused `PaychequeLedger` to rewrite the URL to `/paycheques` via `replaceState`, dropping `year=all` so navigating back to Overview/Taxes/Allocations snapped back to the current year.

## Root Cause
`normalizeYearFilter` in `frontend/src/features/paycheques/components/paycheque-ledger.tsx` mapped `'all'` to `''`, and the mount URL-sync effect omitted `year` when `fYear` was empty.

## Solution
Normalized `"All years"` in `PaychequeLedger` to `'all'` (matching `Selector` option `{ value: 'all', label: 'All years' }`), preserving `?year=all` in the URL while still excluding `year=all` from `isFiltered` and `/api/export.csv` filter params.

## Prevention / Guardrail
Verified `?year=all` handling in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` and `next build`.
