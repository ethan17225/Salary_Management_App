---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`

## Problem / Symptom
`import_pipeline_logs.steps_json` stored up to 4,000 characters of raw paystub text (`text_preview`) and 3 full PDF tables (`tables_preview`) verbatim, capturing SIN/SSN and bank/MICR account numbers with no redaction or TTL and exposing them across tenants to `DEVELOPER` and `ADMIN` accounts.

## Root Cause
`truncate_text()` and `tables_preview` serialization in `backend/src/paycheques/import_logs.py` and `backend/src/paycheques/parsers.py` persisted raw extracted text without masking sensitive digit sequences.

## Solution
- Added `redact_pii` and `redact_tables` in `backend/src/paycheques/import_logs.py` to mask 9-digit SIN/SSN patterns (`[REDACTED-ID]`) and 7–16 digit bank/transit/MICR runs (`[REDACTED-ACCT]`).
- Applied `redact_pii` inside `truncate_text` and `redact_tables` to `tables[:MAX_STORED_TABLES]` in `backend/src/paycheques/parsers.py`.

## Prevention / Guardrail
Added `redact_pii` and `redact_tables` assertions to `test_parser_security_edge_cases_and_pii_redaction` in `backend/test_app.py`.
