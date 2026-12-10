---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L18
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L18 — Ledger search and CSV export missed `$1,500` and breakdown fields

## Problem / Symptom
Searching `$1,500` in the Paycheques ledger or `/api/export.csv?q=...` failed to match a `150000`-cent deposit, searching `gross`/`tax`/`deductions` amounts did not match, and undefined `p.note` interpolated `"undefined"` into the client search haystack.

## Root Cause
`PaychequeLedger` (`frontend/src/features/paycheques/components/paycheque-ledger.tsx`) and `build_export_csv` (`backend/src/paycheques/service.py`) performed raw substring checks against unformatted `amount_cents / 100` without stripping `$`/`,`/spaces or including `gross`/`tax`/`deductions`.

## Solution
Added matching helpers `matchesPaychequeSearch` (`frontend/src/lib/utils.ts`) and `_matches_paycheque_search` (`backend/src/paycheques/service.py`) that include `p.note ?? ''` and `0.00`-formatted `amount`, `gross`, `tax`, and `deductions`, and normalize `$`, `,`, and spaces on numeric queries.

## Prevention / Guardrail
Covered by `matchesPaychequeSearch matches formatted money, breakdown fields, and ignores missing notes` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` and `test_export_csv_money_search_matches_formatted_amounts_and_breakdown` in `backend/test_app.py`.
