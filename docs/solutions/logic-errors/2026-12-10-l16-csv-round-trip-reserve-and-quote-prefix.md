---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L16
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix

## Problem / Symptom
Re-importing a CSV exported by ChequeMate flagged `tax_reserve` under "Ignored columns", and cells exported with a leading `'` to neutralize CSV formula injection (e.g. `'=Acme`) imported with the `'` intact, creating a duplicate source `'=Acme`.

## Root Cause
`_IGNORED_TOTAL_COL_RE` in `backend/src/paycheques/parsers.py` did not recognize `tax_reserve`, and neither `parsers.py` nor `import_paycheques_batch` in `backend/src/paycheques/service.py` stripped the formula-escape `'` prefix.

## Solution
- Added `tax reserve` to `_IGNORED_TOTAL_COL_RE` in `backend/src/paycheques/parsers.py`.
- Added `unescape_csv_cell` in `backend/src/paycheques/utils.py` to strip a single leading `'` only when followed by `=`, `+`, `-`, or `@`, and applied it to `source_name`, `note`, and `raw_source_name` in both `parsers.py` and `service.py`.

## Prevention / Guardrail
Covered by `test_csv_export_import_roundtrip_unescapes_formula_prefixes_and_ignores_tax_reserve` in `backend/test_app.py`.
