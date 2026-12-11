---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper

## Problem / Symptom
In the interactive spreadsheet mapper (`frontend/src/features/paycheques/lib/sheet-mapper.ts`):
1. Text dates like `"Jan 15, 2026"` parsed to local midnight and were formatted via `.toISOString().slice(0, 10)`, shifting them back one day (`"2026-01-14"`) in UTC+ browser timezones.
2. Negative amounts like `"-$500.00"` or `"($500.00)"` had their sign stripped by `raw.replace(/[^\d.]/g, '')` and were imported as `+$500.00` income.

## Root Cause
`cleanFullDateCell` converted local `Date` via UTC `.toISOString()`, and `cleanMoneyCell` stripped non-digits without checking for leading minus, parentheses, or internal hyphens.

## Solution
- Replaced `.toISOString().slice(0, 10)` in `cleanFullDateCell` with local `formatIsoDate(dt.getFullYear(), dt.getMonth() + 1, dt.getDate())`.
- Updated `cleanMoneyCell(raw, allowNegativeAbs = false)` to reject leading `-`, `(...)`, and internal hyphens by default, allowing `allowNegativeAbs = true` only for `tax` and `deductions`.

## Prevention / Guardrail
Added unit tests in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` verifying local text-date parsing, negative net amount rejection, and tax/deduction absolute-value handling.
