---
date: 2026-12-09
category: testing
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths

## Problem / Symptom
The frontend had zero automated unit tests for pure financial, tax, date, and spreadsheet mapping modules (`allocation-engine.ts`, `tax-intelligence.ts`, `utils.ts`, `sheet-mapper.ts`), and `backend/test_app.py` lacked coverage for `.ods`, negative `clean_money`, `clean_date` time cells, multi-page cover+stub LLM fallback, malformed LLM JSON, negative `verify_oidc_id_token` checks, and `admin` `clear-logs`/`delete-allocation-rule` endpoints.

## Root Cause
Test suites had not kept pace with parser edge cases, OIDC failure paths, and client-side financial utilities.

## Solution
- Added a zero-dependency `node --test` suite (`frontend/src/lib/__tests__/financial-and-mapper.test.ts` with `alias-loader.mjs` and `"test"` script in `frontend/package.json`).
- Added targeted regression tests in `backend/test_app.py` covering all identified backend parser, OIDC, RBAC, config, and import atomicity paths.

## Prevention / Guardrail
Both `cd backend && pytest` and `cd frontend && npm test` run cleanly as fast deterministic checks.
