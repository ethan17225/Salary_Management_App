---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L15
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L15 — PDF pages silently truncated at 5 OCR / 15 text pages

## Problem / Symptom
Uploading a PDF longer than `MAX_PDF_TEXT_PAGES` (15) or `MAX_OCR_PAGES` (5) silently dropped trailing pages without informing the user.

## Root Cause
`extractors.pdf_extract` and `extractors.prepare_images` sliced pages at `MAX_PDF_TEXT_PAGES` / `MAX_OCR_PAGES`, and `ParseResponse` had no top-level `warnings` field.

## Solution
- Added `count_pdf_pages` in `backend/src/paycheques/extractors.py` and `warnings: list[str]` to `ParseResponse` in `backend/src/paycheques/schemas.py` and `frontend/src/features/paycheques/schemas/import-schema.ts`.
- Added `_with_pdf_page_warning` in `backend/src/paycheques/parsers.py` to append `"Only the first N of M pages were read. Split the PDF to import the rest."` when pages are truncated, and rendered `meta.warnings` in `import-dialog.tsx`.

## Prevention / Guardrail
Covered by `test_pdf_page_cap_warning_for_ocr_and_text` in `backend/test_app.py`.
