---
date: 2026-12-09
category: security
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 02 — OAuth Pre-Account Takeover via Silent Email Auto-Linking

## Problem / Symptom
An attacker could pre-register `victim@gmail.com` via `POST /api/auth/register` (no email verification required) and keep a password and 30-day JWT. When the victim later signed in with Google, `authenticate_oauth_user` silently linked the victim's Google identity to the attacker's `User` row without clearing `password_hash` or incrementing `token_version`.

## Root Cause
`backend/src/auth/service.py` auto-linked any verified OAuth identity to an existing `User` with a matching email, even when `user.has_password` was true.

## Solution
- Updated `authenticate_oauth_user` in `backend/src/auth/service.py` to raise `ConflictError` when an existing account has `user.has_password == True`.
- Caught `ConflictError` in `google_oauth_callback` (`backend/src/auth/router.py`) and redirected to `/login?oauth_error=account_exists`, with a matching message in `frontend/src/app/(auth)/login/page.tsx`.

## Prevention / Guardrail
Updated `test_oauth_google_flow` in `backend/test_app.py` to assert that Google login for a password-protected email redirects to `oauth_error=account_exists`, while passwordless accounts still link cleanly.
