---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L14
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs

## Problem / Symptom
Editing any single field (such as picking a source name) in the Import review table wiped all parser warnings (including gross-to-net mismatches) and forced `confidence: 1`. On partial import errors, rows on another sheet stayed hidden under an empty current sheet tab.

## Root Cause
`updateRow` in `frontend/src/features/paycheques/components/import-dialog.tsx` unconditionally returned `{ ...r, ...patch, warnings: [], confidence: 1 }`, and `handleImport` replaced `rows` with failing rows without updating `activeSheet`.

## Solution
- Added `reconcileEditedImportRow` in `frontend/src/features/paycheques/lib/import-row-reconcile.ts` to prune only warnings tied to fields in `patch`, re-check gross-to-net consistency in integer cents and `importRowSchema`, and promote `confidence` to `1` only when zero warnings remain and schema validation passes.
- Updated `handleImport` in `import-dialog.tsx` to switch `activeSheet` to the first failing row's sheet when no failing rows belong to the currently selected sheet.

## Prevention / Guardrail
Covered by `reconcileEditedImportRow keeps unrelated warnings and re-checks gross-to-net math` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
