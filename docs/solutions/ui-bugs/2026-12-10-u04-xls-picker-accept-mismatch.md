---
date: 2026-12-10
category: ui-bugs
severity: low
issue_id: U04
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U04 — File picker accepted binary `.xls` while backend rejected with generic 415

## Problem / Symptom
The file picker in `ImportDialog` offered legacy `.xls` files in its `accept` filter, and uploading a binary OLE2 `.xls` file returned the generic 415 error instead of telling the user to save as `.xlsx` or `.csv`.

## Root Cause
`ACCEPT` in `frontend/src/features/paycheques/components/import-dialog.tsx` listed `.xls`, and `detect_mime` / `parse_upload` in `backend/src/paycheques/parsers.py` mapped OLE2 `.xls` to `application/octet-stream` and raised the generic `UnsupportedFileType`.

## Solution
- Removed `.xls` from `ACCEPT` in `import-dialog.tsx`.
- Updated `detect_mime` and `parse_upload` in `backend/src/paycheques/parsers.py` to detect OLE2 `.xls` (`\xd0\xcf\x11\xe0`) and return HTTP 415 with `"Old .xls files aren't supported. Save as .xlsx or .csv and try again."` (leaving HTML-table `.xls` bank exports working).

## Prevention / Guardrail
Covered by `test_parse_upload_guards_and_fuzzy_spreadsheets` in `backend/test_app.py`.
