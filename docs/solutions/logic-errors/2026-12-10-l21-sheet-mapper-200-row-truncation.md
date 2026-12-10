---
date: 2026-12-10
category: logic-errors
severity: high
issue_id: L21
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
related_spec: docs/specs/16-multi-file-import-and-review.md
---

# L21 — Sheet Mapper Silently Dropped Rows 201+

## Problem / Symptom
Importing a 250-row spreadsheet showed all 250 rows in the review table. Changing any column mapping (for example, pointing "Full date" at a `Pay day` column the parser didn't recognise) rebuilt the table with only 200 rows. Importing then saved 200 paycheques, with no warning that 50 were gone.

## Root Cause
`backend/src/paycheques/parsers.py` caps each `ParsedSheetPreview.raw_rows` at `_MAX_PREVIEW_ROWS = 200` to keep the parse response small. The frontend mapper (`buildRowsFromSheetOverride` in `frontend/src/features/paycheques/lib/sheet-mapper.ts`) rebuilt rows from that preview only. Any mapper edit therefore replaced the full server-parsed row list with a rebuild of the first 200 rows.

## Solution
- Backend: `ParsedSheetPreview.total_rows` reports the real sheet length. New `POST /api/paycheques/parse/remap` (`remap_sheet_and_annotate` → `remap_sheet_rows`) re-applies the user's mapping to every row of the named sheet, up to `_MAX_SPREADSHEET_ROWS = 10_000`, and annotates duplicates.
- Frontend (`import-dialog.tsx` `applySheetOverride`): when `total_rows > raw_rows.length`, mapping edits are debounced (400 ms) and sent with the original `File` to `/parse/remap`; the Import button is disabled while the remap is in flight. The mapper shows "Showing first 200 of N rows. Your mapping applies to every row."
- Small sheets keep the instant client-side rebuild.

## Prevention / Guardrail
- `test_large_sheet_total_rows_and_server_remap` in `backend/test_app.py` parses a 250-row CSV, asserts `total_rows`, and remaps all 250 rows.
- Browser QA (2026-12-10): remapping a 250-row CSV kept rows 249–250 (`2025-09-06`, `2025-09-07`) and imported 250 paycheques.
