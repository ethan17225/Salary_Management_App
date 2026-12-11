---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 16 — `clean_date` `IndexError` on ISO Time Strings and `datetime.time` Misparsing

## Problem / Symptom
Uploading a spreadsheet with an ISO time-only cell (`"T12:34:56Z"`) caused `clean_date` to strip the string to `""` and raise `IndexError` on `s[0]`, failing the upload with `400`. An Excel `datetime.time(14, 30)` cell passed `hasattr(value, "strftime")` and silently parsed as `"1900-01-01"`.

## Root Cause
`clean_date` checked `hasattr(value, "strftime")` instead of `isinstance(value, dt_date)` and did not re-check `if not s:` after stripping the `T...` time suffix.

## Solution
Updated `clean_date` in `backend/src/paycheques/parsers.py` to check `isinstance(value, dt_date)` (which covers `date` and `datetime` but excludes `datetime.time`) and return `None` if `s` is empty after stripping the time suffix.

## Prevention / Guardrail
Added `"T12:34:56Z"` and `datetime.time(14, 30)` assertions to `test_parser_security_edge_cases_and_pii_redaction` in `backend/test_app.py`.
