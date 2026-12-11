---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F20]
---

# Spec: Forgot / Reset Password (SMTP-Gated) — V1

## Assumptions
1. Email is sent with stdlib `smtplib` + `email.message` through `asyncio.to_thread` (no new dependency). The feature is **off** unless `SMTP_HOST` is set.
2. The reset link is `${PUBLIC_APP_URL}/reset-password?token=<raw>`. `PUBLIC_APP_URL` already exists in `backend/src/config.py:63`.
3. Tokens are 32 random bytes (`secrets.token_urlsafe`). Only `sha256(token)` is stored. TTL is 30 minutes, single use.
4. Rate limiting is in memory (single instance) and marked with a `shortcut:` comment.

## Objective
As a user who forgot my password, I can reset it from the login page without asking an admin.

## Current Behavior
`backend/src/auth/router.py` and `features/auth/components/auth-card.tsx` have no recovery path. Only admins can reset passwords (`/api/system/users/{id}`). There is no email code in `backend/src/`.

## New Behavior / UX
- Login shows "Forgot password?" only when `/api/auth/providers` reports `password_reset: true`.
- `/forgot-password`: an email field, then always "If an account uses that email, we sent a reset link. It expires in 30 minutes."
- `/reset-password?token=`: new password + confirm. Success → "Password changed. Sign in with your new password." (redirect to `/login`). An invalid or expired token → "This reset link has expired or was already used. Request a new one." with a link.
- Both pages are public in `middleware.ts` and use `AuthCard` styling and plain copy.

## Data Model & API
- **Alembic `0008_password_reset_tokens`** (next free revision) + SQLite `ensure_schema_migrations` + `migrate_sqlite_to_postgres.py` (`COPY_ORDER`, `SERIAL_TABLES`, `TRUNCATE`): `password_reset_tokens(id PK, user_id FK users ON DELETE CASCADE, token_hash TEXT UNIQUE NOT NULL, expires_at TEXT NOT NULL, used_at TEXT NULL, created_at TEXT NOT NULL)`, plus an index on `user_id`.
- **Env** (`.env.example`, `README.md`, `docker-compose.yml` passthrough): `SMTP_HOST`, `SMTP_PORT=587`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_STARTTLS=true`.
- **`POST /api/auth/forgot-password`** `{ email }` → always `200 { ok: true }`, with a timing pad (reuses `_DUMMY_PASSWORD_HASH` from `auth/service.py:37`). Rate limit: 3 per email and 10 per IP per hour (`429` only for the IP limit; email-limit hits still return 200). Skips inactive users, the demo account, and OAuth-only users without a password (silently).
- **`POST /api/auth/reset-password`** `{ token, new_password }` → it validates the token, sets the password with the profile validator, marks the token used, increments `token_version` (revokes every session), and writes an audit row. It returns `200`, or `400` for an invalid or expired token.

## Testing Strategy
- `test_forgot_password_constant_response_and_rate_limit` (SMTP sender monkeypatched): an unknown and a known email return the same body; one email is captured with a link; the 11th call from one IP gets 429.
- `test_reset_password_single_use_expiry_and_session_revocation`: success changes the password; reuse gives 400; an expired token gives 400; the old JWT gives 401; the stored hash ≠ the raw token.
- `test_password_reset_disabled_without_smtp`: `password_reset: false` and both endpoints return 404.
- Frontend: Zod schemas for both forms.

## Boundaries
- **Always:** constant response; hash tokens; single use; bump `token_version`.
- **Ask first:** adding an email library or a hosted email API.
- **Never:** reveal whether an email exists; log raw tokens.

## Success Criteria
1. With SMTP set, the full flow works end to end; without it, nothing new is visible.
2. Account enumeration is not possible from response bodies, status codes, or timing.
3. Unchanged: login, register, OAuth, admin reset.

## Out of Scope (Deferred)
Email verification on register; magic-link login; shared-store rate limiting for multi-instance deploys.

## Open Questions
Resolved:
1. Rate limits 3/email/hour and 10/IP/hour (approved 2026-12-10).
2. OAuth-only users without a password are silently skipped (approved).

## Tasks
- [x] Task: Alembic 0008 + SQLite + migration script; SMTP config; forgot/reset endpoints; providers flag; tests.
  - Acceptance: Three new backend tests pass on SQLite; `alembic upgrade head` on Postgres.
  - Verify: `cd backend && .venv/bin/python -m pytest && ruff check .`
  - Files: `backend/alembic/versions/0008_password_reset_tokens.py`, `backend/src/{config.py,database.py,auth/*.py}`, `backend/scripts/migrate_sqlite_to_postgres.py`, `backend/test_app.py`
- [x] Task: `/forgot-password` and `/reset-password` pages, login link, middleware public paths, env docs.
  - Acceptance: typecheck/build pass; pages render; link hidden when SMTP off.
  - Verify: `cd frontend && npm test && npm run typecheck && npm run build`
  - Files: `frontend/src/app/(auth)/{forgot-password,reset-password}/page.tsx`, `frontend/src/features/auth/*`, `frontend/src/middleware.ts`, `.env.example`, `README.md`, `docker-compose.yml`
