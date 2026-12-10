---
date: 2026-12-09
category: logic-errors
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 28 — `score_row` Crash on Non-Numeric Extractor Money Strings

## Problem / Symptom
If a vision/LLM extractor returned a non-numeric string (such as `"N/A"`) in `amount`, `gross`, `tax`, or `deductions`, `score_row` raised `ValueError` inside `parse_cents` and aborted the entire `run_benchmark` batch with status `"error"`.

## Root Cause
`score_row` (`backend/src/benchmarks/service.py`) called `parse_cents(got, ...)` without catching `ValueError`.

## Solution
Wrapped `parse_cents` in `try/except ValueError` inside `score_row` so unparseable money values record `ok = False` as a field miss instead of aborting the batch.

## Prevention / Guardrail
Added a non-numeric `"N/A"` assertion to `test_oidc_negative_cases_and_score_row_non_numeric` in `backend/test_app.py`.
