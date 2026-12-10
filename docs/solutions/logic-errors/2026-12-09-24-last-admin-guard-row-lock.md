---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 24 — Last-Admin Guard TOCTOU Race on PostgreSQL

## Problem / Symptom
Two active admins concurrently demoting, suspending, or deleting each other could both read `_count_active_admins() == 2 > 1` under PostgreSQL `READ COMMITTED` and commit, leaving zero active administrators.

## Root Cause
`_count_active_admins` in `backend/src/system/service.py` ran an unlocked `SELECT COUNT(*)` query.

## Solution
Updated `_count_active_admins` to lock active admin rows via `select(User.id).where(...).with_for_update()` on non-SQLite dialects and return `len(rows)`.

## Prevention / Guardrail
Dual-dialect safe lock path verified across `pytest` (SQLite) and `ruff check .`.
