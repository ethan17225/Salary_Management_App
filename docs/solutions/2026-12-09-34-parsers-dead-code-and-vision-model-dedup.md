---
date: 2026-12-09
category: lean-cleanup
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 34 — Dead Code and Duplicated Vision Model Lookup in `parsers.py`

## Problem / Symptom
`parse_table()` and `_match_known_source()` in `backend/src/paycheques/parsers.py` had zero callers, and `_try_vision_parse` repeated the active-config vision `model_name` ternary three times.

## Root Cause
Leftover helpers from earlier refactors and inline config lookups instead of reusing `extractors._effective_vision_model_name()`.

## Solution
Deleted `parse_table()` and `_match_known_source()`, and replaced the 3 repeated `model_name` blocks in `_try_vision_parse` with a single `model_name = extractors._effective_vision_model_name()`.

## Prevention / Guardrail
Verified zero remaining callers via grep and ran `pytest` and `ruff check .`.
