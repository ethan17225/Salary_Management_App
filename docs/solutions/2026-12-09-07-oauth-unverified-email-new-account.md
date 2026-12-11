---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 07 — Unverified OAuth Email Allowed to Create New Accounts

## Problem / Symptom
An OAuth login with `email_verified=False` could create a brand-new `User` row claiming that email address.

## Root Cause
In `authenticate_oauth_user` (`backend/src/auth/service.py`), `if not identity.email_verified:` was placed inside `if user is not None:`, so new OAuth accounts skipped email-verification enforcement.

## Solution
Moved `if not identity.email_verified:` above `get_user_by_email` in `backend/src/auth/service.py` so both new and existing OAuth logins require a verified email.

## Prevention / Guardrail
Updated `test_oauth_google_flow` in `backend/test_app.py` to test an unverified OAuth login for a brand-new email (`brandnew.unverified@example.com`) and assert it redirects to `oauth_error=failed`.
