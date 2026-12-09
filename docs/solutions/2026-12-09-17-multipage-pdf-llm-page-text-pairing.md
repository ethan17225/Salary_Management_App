---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text

## Problem / Symptom
In a multi-page PDF where Page 1 was a cover letter (skipped from `valid_results` because it had no date or amount) and Page 2 was a paystub needing LLM fallback, the LLM received Page 1's cover text instead of Page 2's paystub text.

## Root Cause
`parse_upload` in `backend/src/paycheques/parsers.py` filtered `page_results` into `valid_results` and then zipped `valid_results` against the unfiltered `page_texts[:len(valid_results)]`, shifting indices whenever an earlier page was dropped.

## Solution
Included `p_text` in each tuple of `page_results` before filtering `valid_results`, and iterated directly over `valid_results` during the LLM fallback loop.

## Prevention / Guardrail
Added a multi-page cover+paystub PDF test in `test_parser_security_edge_cases_and_pii_redaction` (`backend/test_app.py`) verifying `llm_extract` receives Page 2's text.
