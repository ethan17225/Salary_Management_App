# ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens

- **Date:** 2026-12-10
- **Status:** accepted
- **Spec:** [`docs/specs/20-password-reset.md`](../specs/20-password-reset.md)

## Context
Users had no way to recover a forgotten password; only an admin could reset it. The backend has no email stack, and ChequeMate is self-hosted, so many installs will never configure mail.

## Decision
- Send with stdlib `smtplib` + `email.message` from a FastAPI background task (no new dependency). The feature is **off** unless `SMTP_HOST` is set: `/api/auth/providers` reports `password_reset`, the login link is hidden, and both endpoints return 404.
- Table `password_reset_tokens` (Alembic `0008`, mirrored in SQLite `ensure_schema_migrations` and `migrate_sqlite_to_postgres.py`). Only `sha256(token)` is stored. TTL is 30 minutes. Using a token marks every open token for that user used.
- `POST /api/auth/forgot-password` always returns the same 200. Every path does one dummy password verify, and the email goes out after the response, so neither body nor timing reveals whether the account exists. Inactive, demo, and OAuth-only users are skipped silently.
- `POST /api/auth/reset-password` sets the password with the profile validator, bumps `token_version` (signs out every session), and writes an audit row.
- Rate limits are 3 per email and 10 per IP per hour, kept in process memory.

## Alternatives considered
- **An email library or hosted API (SendGrid, Resend).** Rejected: it adds a dependency and a vendor to a self-hosted app; plain SMTP covers every provider.
- **Signed stateless reset tokens (JWT).** Rejected: they can't be made single-use without storage, and they stay valid if leaked until expiry.
- **Sending the email inline before responding.** Rejected: SMTP latency would reveal which emails exist.

## Consequences / Trade-offs
- The in-memory rate limit resets on restart and doesn't span replicas. It is marked `shortcut:` in `auth/password_reset.py`; move it to a shared store before running more than one backend instance.
- SMTP failures are logged, not surfaced, because the response must not depend on them.
