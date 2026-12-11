---
date: 2026-12-09
category: security
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization

## Problem / Symptom
A tiny (`<100 KB`) crafted `.ods` or `.xlsx` upload passed the raw upload byte cap (`router.py`) and then decompressed unbounded XML (`zf.read("content.xml")`) or materialized up to 1,048,576 rows (`ws.iter_rows(values_only=True)`), risking an OOM crash of the backend container.

## Root Cause
`_read_ods_sheets` and `_read_sheets` in `backend/src/paycheques/parsers.py` did not inspect ZIP entry sizes/compression ratios before reading, and `openpyxl` / ODS loops had no row or column caps.

## Solution
- Added `_check_zip_bomb` in `backend/src/paycheques/parsers.py` enforcing a 50 MB uncompressed limit and 100x compression-ratio limit (for payloads `>1 MB` uncompressed) before reading `.ods` or `.xlsx` ZIP archives.
- Capped `ws.iter_rows(max_row=10_000, max_col=64, values_only=True)` and bounded ODS row/column expansion to 10,000 rows and 64 columns.

## Prevention / Guardrail
Added a compressed ZIP-bomb fixture test in `test_parser_security_edge_cases_and_pii_redaction` (`backend/test_app.py`).
