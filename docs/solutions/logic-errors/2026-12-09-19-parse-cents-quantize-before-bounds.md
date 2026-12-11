---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 19 — `parse_cents` Bounds Checked Before Rounding

## Problem / Symptom
Passing `"0.001"` to `parse_cents(..., allow_zero=False)` passed `d > 0` and returned `0` cents, violating `CheckConstraint("amount_cents > 0")` at commit time and rolling back entire CSV import batches (or storing `"0"` in `PUT /api/settings`). Similarly, `"9999999.999"` rounded up to `MAX_DOLLARS`.

## Root Cause
`parse_cents` in `backend/src/paycheques/utils.py` checked `(d < 0 if allow_zero else d <= 0) or d >= MAX_DOLLARS` before quantizing `d * 100` to integer cents.

## Solution
Computed `cents = int((d * 100).quantize(Decimal(1), ROUND_HALF_UP))` immediately after `d.is_finite()`, then validated `(cents < 0 if allow_zero else cents <= 0) or cents >= MAX_DOLLARS * 100`.

## Prevention / Guardrail
Extended `test_parse_cents` in `backend/test_app.py` to assert `"0.001"` and `"9999999.999"` raise `ValueError` when `allow_zero=False`.
