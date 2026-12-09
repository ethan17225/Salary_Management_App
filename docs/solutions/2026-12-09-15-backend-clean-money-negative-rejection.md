---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 15 — Backend `clean_money` Turning Negative Amounts into Positive Income

## Problem / Symptom
`clean_money` in `backend/src/paycheques/parsers.py` stripped all characters outside `[\d.]`, converting debits/clawbacks like `"-$45.20"` or `"(45.20)"` into `"45.20"` and hyphenated dates like `"03-15-26"` into `"31526.00"`.

## Root Cause
`re.sub(r"[^\d.]", "", s)` ran unconditionally before checking for negative signs or internal hyphens.

## Solution
Added `allow_negative_abs: bool = False` to `clean_money` in `backend/src/paycheques/parsers.py`. Leading `-`, parenthesized `(...)`, and internal hyphens are now rejected by default (`None`), while tax/deduction/withholding callers pass `allow_negative_abs=True`.

## Prevention / Guardrail
Added negative-amount and hyphenated-string assertions to `test_parser_security_edge_cases_and_pii_redaction` in `backend/test_app.py`.
