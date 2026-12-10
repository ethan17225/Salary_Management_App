---
date: 2026-12-09
category: logic-errors
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 25 — Concurrent `POST /api/paycheques/import` Race on `import_hash`

## Problem / Symptom
Two concurrent CSV import requests for the same user (e.g., double-click) could both read `seen_hashes` before either committed, insert duplicate `import_hash` values, and fail the second commit with `IntegrityError` (`400 "Failed to commit CSV import batch."`) instead of skipping duplicates.

## Root Cause
`import_paycheques_batch` (`backend/src/paycheques/service.py`) did not serialize per-user imports on PostgreSQL.

## Solution
Locked the user's row (`SELECT id FROM users WHERE id = :uid FOR UPDATE`) at the start of `import_paycheques_batch` when running on PostgreSQL, matching `_lock_user_allocations` in `backend/src/allocations.py`.

## Prevention / Guardrail
Consistent with the existing PostgreSQL per-user serialization pattern verified in `backend/test_app.py`.
