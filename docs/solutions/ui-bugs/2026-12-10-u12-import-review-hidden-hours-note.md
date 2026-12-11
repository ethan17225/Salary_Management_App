---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U12
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
related_spec: docs/specs/16-multi-file-import-and-review.md
---

# U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed

## Problem / Symptom
A row with an invalid hours value (1000 or more) or a note over 200 characters showed a red status ("Too big…"). The Import button stayed disabled, but the review table had no Hours or Note column, so the only way out was to remove the row.

## Root Cause
`importRowSchema` (`frontend/src/features/paycheques/schemas/import-schema.ts`) validates `hours` and `note`, but the review table in `import-dialog.tsx` rendered only Source, Pay date, and the four money fields. The status column also showed Zod's default English ("Too big: expected number to be <1000") instead of plain copy.

## Solution
- Added editable **Hours** (`type="number"`) and **Note** columns to the review table.
- Each input whose field has a schema issue gets `aria-invalid` and a red border (`rowStatus` returns the failing field set).
- `importRowSchema.hours` now has plain messages ("Hours must be under 1000"). `reconcileEditedImportRow` drops hours/note parser warnings when those fields are edited.

## Prevention / Guardrail
- `importRowSchema validates hours, note, and allow_duplicate…` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` asserts that `hours: 1000` and a 201-character note fail.
- Browser QA (2026-12-10): typing `1200` in Hours blocked the row with the input marked invalid; changing it to `12` returned the row to Ready.
