---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 21 — `update_paycheque` Leaving Stale `import_hash`

## Problem / Symptom
Editing an imported paycheque's `source_id`, `paid_on`, or `amount_cents` via `PUT /api/paycheques/{id}` left its original `import_hash` intact, permanently causing future imports matching the old `(source_id, paid_on, amount_cents)` tuple to be skipped as duplicates.

## Root Cause
`update_paycheque` (`backend/src/paycheques/service.py`) did not reset `paycheque.import_hash` when key tuple fields changed.

## Solution
Cleared `paycheque.import_hash = None` in `update_paycheque` whenever `source_id`, `paid_on`, or `amount_cents` changes (dedup on the edited values continues to work via computed hashes).

## Prevention / Guardrail
Added an edit-then-reimport assertion to `test_import_batch_atomicity_and_update_hash_reset` in `backend/test_app.py`.
