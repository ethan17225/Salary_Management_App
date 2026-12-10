---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U13
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
related_spec: docs/specs/17-source-merge-and-alias-manager.md
---

# U13 — Delete Source → Confirm → 409 Dead End

## Problem / Symptom
In the source dialog, "Delete source" → "Confirm delete?" on a source with paycheques ended in a red banner ("Source has paycheques"). Nothing told the user what to do instead, and duplicate sources (OCR typos such as "Acme Crop") could not be cleaned up at all.

## Root Cause
`features/sources/components/source-dialog.tsx` always rendered Delete in edit mode without knowing whether the source was in use. The backend correctly refused (`paycheques.source_id ON DELETE RESTRICT` → `SourceHasPaycheques` in `backend/src/sources/service.py:delete_source`), and the API had no merge to offer as an alternative.

## Solution
- `app/(dashboard)/layout.tsx` counts paycheques per source from the data it already loads and passes `paychequeCounts` to `SourceDialog`.
- When the count is above 0, Delete is hidden. The dialog shows "N paycheques use this source, so it can't be deleted…" with **Archive** (one click) and **Merge into…** (picker + "Keep “name” as an import name" + `AlertDialog` confirm with counts).
- New `POST /api/sources/{id}/merge` moves paycheques and aliases, then deletes the source in one transaction (ADR `2026-12-10-source-merge-semantics.md`).

## Prevention / Guardrail
- `test_source_merge_moves_paycheques_aliases_and_deletes_source` in `backend/test_app.py`.
- `mergeSourceSchema rejects self-merge…` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
- The backend `RESTRICT` stays as the final guard if counts are stale.
