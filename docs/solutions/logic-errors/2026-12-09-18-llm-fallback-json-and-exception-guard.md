---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 18 — Uncaught LLM `JSONDecodeError` or Runtime Error Discarding Deterministic PDF Parse

## Problem / Symptom
When the local fallback LLM returned truncated `{...` JSON or raised a runtime error, the exception bubbled out of `_parse_json_object` and `_llm_fallback_for_text` into `parse_upload`'s 400 catch-all, discarding the already-extracted deterministic `det_row`.

## Root Cause
- `_parse_json_object` (`backend/src/paycheques/extractors.py`) ran `json.loads(match.group(0))` without catching `json.JSONDecodeError`.
- `_llm_fallback_for_text` (`backend/src/paycheques/parsers.py`) did not guard `extractors.llm_extract` with `try/except Exception`.

## Solution
- Wrapped `json.loads(match.group(0))` in `try/except json.JSONDecodeError: return {}` in `extractors.py`.
- Wrapped `extractors.llm_extract` in `try/except Exception` in `_llm_fallback_for_text`, logging the failure to `trace` and returning `(row, False)` so deterministic fields are preserved.

## Prevention / Guardrail
Added malformed-JSON and `RuntimeError` fallback assertions in `test_parser_security_edge_cases_and_pii_redaction` (`backend/test_app.py`).
