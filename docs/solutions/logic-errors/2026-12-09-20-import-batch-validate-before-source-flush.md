---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 20 — `import_paycheques_batch` Committing Orphaned `Source` and `SourceAlias` Rows

## Problem / Symptom
When `POST /api/paycheques/import` ran with `auto_create_sources=True` and a row had a new `source_name` alongside an invalid date, amount, hours, or note, the backend still committed the newly created `Source` and mutated `SourceAlias` rows even though the paycheque row failed validation.

## Root Cause
`import_paycheques_batch` (`backend/src/paycheques/service.py`) flushed new `Source` rows and mutated `SourceAlias` before validating `paid_on`, `amount`, `gross`/`tax`/`deductions`, `hours`, `note`, or duplicate `import_hash`.

## Solution
Reordered `import_paycheques_batch` to validate all row fields (`source_name`, `paid_on`, money breakdown, `hours`, `note`) and check existing duplicate hashes before creating/flushing `Source` or upserting `SourceAlias`.

## Prevention / Guardrail
Added `test_import_batch_atomicity_and_update_hash_reset` in `backend/test_app.py` verifying invalid rows with `auto_create_sources=True` create zero sources.
