---
date: 2026-12-09
category: performance
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 26 — `get_admin_overview` Full-Table Python Scans

## Problem / Symptom
Every `GET /api/admin/overview` loaded all rows of `users` and `import_pipeline_logs` into Python memory and looped over them, causing RAM and latency to grow linearly with total users and logs.

## Root Cause
`get_admin_overview` (`backend/src/admin/service.py`) used `select(User.role, ...)` and `select(ImportPipelineLog.status, ...)` instead of SQL aggregate functions.

## Solution
Replaced both Python loops with SQL `func.count`, `func.sum`, `case(...)`, and `group_by(...)` queries.

## Prevention / Guardrail
Verified exact overview response fields via `test_rbac_system_impersonation_and_admin_controls` in `backend/test_app.py`.
