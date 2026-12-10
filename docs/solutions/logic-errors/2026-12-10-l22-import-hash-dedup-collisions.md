---
date: 2026-12-10
category: logic-errors
severity: high
issue_id: L22
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
related_spec: docs/specs/16-multi-file-import-and-review.md
---

# L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported

## Problem / Symptom
- (a) Two real deposits from the same source on the same day for the same amount (for example a regular cheque plus a same-day bonus of equal value) imported as one. The second was counted in "skipped duplicates" with no way to keep it.
- (b) A paycheque that was edited after import (or entered by hand) lost its `import_hash`. Re-uploading the original file then imported it again as a new paycheque.
- Neither case was visible before clicking Import.

## Root Cause
`import_paycheques_batch` in `backend/src/paycheques/service.py` deduplicated only on `sha256(source_id:paid_on:amount_cents)` against stored `import_hash` values. Identical tuples had no override. Rows whose hash was cleared on edit (solution `2026-12-09-21`) no longer matched anything. The parse step returned no duplicate information, so the review table couldn't warn.

## Solution
- Backend: `seen_hashes` now also includes the computed tuple hash of every existing paycheque, so edited and manual rows match (b). `annotate_duplicate_rows` sets `duplicate_of` on Stage-1 parse and remap rows. A row sent with `allow_duplicate: true` gets `sha256(base + ":" + n)` for the lowest unused `n >= 2`. The partial unique index stays valid, and re-uploading the same file is still idempotent (a).
- Frontend: `flagImportDuplicates` (`features/paycheques/lib/import-row-reconcile.ts`) marks rows the server flagged and rows repeated earlier in the same upload. They show "Duplicate — skipping" and are not sent unless the user ticks **Import anyway**. Partial-failure row numbers are re-indexed against the rows actually submitted.

## Prevention / Guardrail
- `test_parse_duplicate_preview_and_forced_duplicate_import` in `backend/test_app.py` covers hashed and manual-row `duplicate_of`, default skip, and the `:2` forced insert.
- `importRowSchema validates hours, note, and allow_duplicate; flagImportDuplicates matches the backend tuple` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
