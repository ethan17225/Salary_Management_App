---
date: 2026-12-09
category: logic-errors
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 23 — Unhandled 500 on Non-ASCII OAuth `state` or Cookie

## Problem / Symptom
Sending non-ASCII characters in the OAuth `state` query parameter (`?code=x&state=%C3%A9.sig`) or `payday_oauth_state` cookie raised an unhandled `UnicodeEncodeError` (HTTP 500) instead of redirecting to `/login?oauth_error=failed`.

## Root Cause
`encoded.encode("ascii")` in `_verify_blob` and `signing_input.encode("ascii")` in `verify_oidc_id_token` (`backend/src/auth/oauth.py`) sat outside their `try/except` blocks.

## Solution
Moved `encoded.encode("ascii")` inside the `try:` block in `_verify_blob` and caught `UnicodeEncodeError` alongside `InvalidSignature` in `verify_oidc_id_token`, raising `OAuthError`.

## Prevention / Guardrail
Added a non-ASCII `state` regression check to `test_oauth_google_flow` in `backend/test_app.py`.
