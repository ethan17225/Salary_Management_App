---
date: 2026-12-09
category: security
severity: low
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 35 — Defense-in-Depth Hardening (Action IDs, Login Timing, HTTPS Cookies, Migration `0005`)

## Problem / Symptom
Four defense-in-depth gaps were confirmed:
1. Several Next.js Server Actions (`allocations`, `admin`, `system`, `import-log`, `benchmark`) interpolated unvalidated numeric ID arguments into `/api/...` paths.
2. `POST /api/auth/login` skipped `hashlib.scrypt` when `user is None` or `password_hash == ""`, creating a timing delta for account enumeration when registration is disabled.
3. `validate_security_config` did not enforce `AUTH_COOKIE_SECURE=True` when `PUBLIC_APP_URL` uses `https://` in non-local environments.
4. Alembic `0005_roles_admin_audit.py` unconditionally promoted hardcoded personal emails during `upgrade()`.

## Root Cause
Missing runtime coercion in Server Actions, early return before scrypt, missing HTTPS cookie check in config validation, and un-gated owner bootstrap SQL in migration `0005`.

## Solution
- Validated all Server Action numeric ID parameters with `z.coerce.number().int().positive()`.
- Added `_DUMMY_PASSWORD_HASH` in `backend/src/auth/service.py` so `authenticate_user` always executes `verify_password` on scrypt.
- Enforced `AUTH_COOKIE_SECURE=True` for `https://` origins outside `local` in `backend/src/config.py`.
- Gated personal-email promotions in `backend/alembic/versions/0005_roles_admin_audit.py` behind `BOOTSTRAP_OWNER_EMAILS=1`.

## Prevention / Guardrail
Added `AUTH_COOKIE_SECURE` validation assertion in `test_security_config_and_demo_seed_gates` (`backend/test_app.py`) and verified `tsc --noEmit` + `next build`.
