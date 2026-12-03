# ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)

- **Date:** 2026-12-03
- **Status:** Accepted

## Context
Payday needed "Sign in with Google" alongside email/password authentication while keeping the existing FastAPI + Next.js App Router session architecture (`payday_session` HTTP-only HS256 JWT cookie) and avoiding unnecessary Docker rebuild churn on `backend/pyproject.toml` (`llama-cpp-python` wheel compilation).

## Decision
1. **Backend-Driven OIDC Using Existing `httpx` + `cryptography`:**
   - Implement Google OAuth 2.0 / OIDC directly in `backend/src/auth/oauth.py` using `httpx` (async HTTP requests for token exchange and JWKS fetching), `cryptography` (RS256 `id_token` verification via Google's JWKS), and Python stdlib (`hmac`, `hashlib`, `secrets`).
   - No new Python or npm OAuth packages (such as `authlib`, `PyJWT`, or `next-auth`) were added.
2. **Sentinel `password_hash = ""` for OAuth-Only Users:**
   - Represent passwordless OAuth accounts with `users.password_hash = ""` instead of altering `users.password_hash` to nullable.
   - `verify_password(..., "")` returns `False`, blocking password login for OAuth-only accounts; `User.has_password` derives from `bool(self.password_hash)`; and `password_fingerprint("")` changes automatically as soon as the user sets a password, invalidating prior session tokens with zero changes to `get_current_user` or SQLite table rebuild migrations.
3. **CSRF & Replay Protection:**
   - Uses an HMAC-signed `state` token + `SameSite=Lax` HTTP-only cookie (`payday_oauth_state`) holding `{csrf, code_verifier, nonce}` + PKCE (`S256`) + `id_token.nonce`.
4. **Account Linking Policy:**
   - Look up `('google', provider_subject)` in `user_identities` first.
   - Auto-link to an existing `users` row by `lower(email)` only when Google's `id_token` asserts `email_verified` is true, preventing unverified-email account takeover.

## Alternatives Considered
- **NextAuth / Auth.js in Next.js:** Rejected because backend API routes and `backend/src/auth/` already own user persistence, `payday_session` JWT issuance/invalidation, and tenant isolation; splitting auth state across Next.js and FastAPI would duplicate session and user-linking logic.
- **Making `users.password_hash` nullable:** Rejected because changing nullability in SQLite requires rebuilding `users` (`PRAGMA foreign_keys = OFF`) for zero functional gain over the `""` sentinel.

## Consequences / Trade-offs
- Both local SQLite (`ensure_schema_migrations`) and PostgreSQL (Alembic revisions `0003` and `0004`) enforce `user_identities.provider = 'google'` without touching existing user tables.
- Unconfigured environments leave the Google button visible but disabled on `/login` and `/register` with a setup note, avoiding broken redirects while signaling supported sign-in methods.
