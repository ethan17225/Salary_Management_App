---
date: 2026-12-10
category: security
severity: high
related_plan: docs/archive/2026-12-roadmap-post-review-fixes/plan.md
---

# Single-Use Password Reset Lifecycle, Reverse-Proxy Rate Limiting & Impersonation Audit Attribution

## Problem / Symptom
Post-roadmap security auditing identified several auth and audit-trail gaps:
1. Password changes (`update_user_profile`, admin password/email changes) and `"Sign out all devices"` (`logout-all`, admin session revocation) left outstanding `PasswordResetToken` rows valid for the remainder of their 30-minute lifetime, and `reset_password` used a non-atomic read-then-write check.
2. `POST /api/auth/forgot-password` throttled on `request.client.host` (which is the Next.js server IP for Server Actions), letting 10 unauthenticated requests lock forgot-password for all users.
3. Impersonated `GET /api/export/account.json`, `sources.merge`, and `import_batch_undo` used `CurrentUserDep` instead of `AuthContextDep`, attributing privileged actions to the impersonated user instead of `ctx.effective_actor`.
4. `sanitizeNextPath` accepted control characters (`/\t//evil.example`, `/\r\n/`), `smtp.starttls()` lacked an explicit TLS context, demo accounts weren't blocked on Google link/unlink endpoints, and `maintenance_mode` was checked after user creation on OAuth login.

## Root Cause
Reset-token invalidation lived only inside `reset_password`; impersonation audit helpers were wired inconsistently across routes; URL normalization inspected raw prefixes without `URL` parsing + C0 stripping.

## Solution
- Added `revoke_unused_reset_tokens(session, user_id)` and called it across all self and admin password/email/session-revocation paths; switched `reset_password` to an atomic `UPDATE ... WHERE id = :id AND used_at IS NULL RETURNING user_id, expires_at` claim and offloaded scrypt hashing to `asyncio.to_thread`.
- Removed the shared-container `request.client.host` IP bucket from `password_reset.py` (retaining bounded-memory per-email throttling `3/hour`, with a `shortcut:` note to handle edge IP throttling at Cloudflare/reverse proxy).
- Switched `account.export`, `sources.merge`, and `paycheques.import_batch_undo` to `AuthContextDep` recording `ctx.effective_actor` and impersonation metadata.
- Hardened `sanitizeNextPath` via control-char stripping + `new URL(trimmed, 'http://localhost')`, passed `ssl.create_default_context()` to `smtp.starttls()`, blocked demo accounts on OAuth link/unlink, and enforced `maintenance_mode` before user mutation.

## Prevention / Guardrail
Verified by `backend/test_app.py` (`test_password_reset_flow_and_token_invalidation`, `test_security_boundaries_and_config_validation`, `test_system_users_and_impersonation`) and `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
