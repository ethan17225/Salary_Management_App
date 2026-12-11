---
date: 2026-12-10
category: security
severity: high
issue_id: S01
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# S01 — Shared demo account could have its password/name changed and sessions revoked; demo button ignored backend toggle

## Problem / Symptom
Any visitor signed into the shared demo account could change its password, overwrite its display name, or revoke all sessions, and `login/page.tsx` showed the `"Try demo account"` button whenever `env.ENABLE_DEMO_LOGIN === 'true'` even if the backend disabled demo login.

## Root Cause
`update_user_profile` (`backend/src/auth/service.py`) and `logout_all` (`backend/src/auth/router.py`) did not block the seeded demo accounts, `UserResponse` did not expose `is_demo`, and `frontend/src/app/(auth)/login/page.tsx` OR'd `env.ENABLE_DEMO_LOGIN === 'true'` with `providers.demo_login`.

## Solution
- Added `is_demo_account` in `backend/src/auth/service.py` and exposed `is_demo: bool` on `UserResponse` (`backend/src/auth/schemas.py`).
- Blocked `update_user_profile` and `POST /api/auth/logout-all` for demo accounts with HTTP 403 (`"The demo account can't be changed."`).
- Updated `login/page.tsx` to use `providers.demo_login` only, and updated `UserMenu` (`frontend/src/features/auth/components/user-menu.tsx`) to hide profile edit/password/logout-all controls and show `"This shared demo account is read-only."` when `user.is_demo` is true.

## Prevention / Guardrail
Covered by `test_security_boundaries_and_config_validation` in `backend/test_app.py`.
