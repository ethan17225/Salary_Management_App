---
status: shipped
date: 2026-12-03
---

# Spec: Sign in with Google

## Objective
Allow users to register and sign in to Payday using their Google account via OAuth 2.0 / OpenID Connect (OIDC), alongside the existing email/password and local demo flows, while preserving full per-user tenant isolation.

## Tech Stack
- **Backend**: FastAPI, SQLAlchemy 2.0 Async, `httpx`, `cryptography` (stdlib `hashlib`, `hmac`, `secrets`, `json`, `base64`; zero new dependencies added to `backend/pyproject.toml`)
- **Database**: PostgreSQL 16 (Alembic revisions `0003` and `0004`) + dual-dialect SQLite support in `ensure_schema_migrations`
- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Zod, Astryx Design System (`@astryxdesign/core`), HTTP-only `payday_session` cookie

## OAuth Flows & Endpoints
1. `GET /api/auth/providers`
   - Public endpoint returning `{ "google": boolean }` reflecting whether `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured on the backend.
2. `GET /api/auth/oauth/google/start`
   - Redirects (`302`) when unconfigured to `${PUBLIC_APP_URL}/login?oauth_error=not_configured`.
   - Generates PKCE (`code_verifier`, `S256` `code_challenge`), `nonce`, `csrf`, and an HMAC-signed `state` token; stores `{csrf, code_verifier, nonce}` in an HTTP-only `SameSite=Lax` cookie (`payday_oauth_state`, path `/api/auth/oauth`, 10-minute TTL); redirects to Google's OAuth authorize endpoint.
3. `GET /api/auth/oauth/google/callback`
   - Validates query `error` (`access_denied` → `oauth_error=cancelled`), HMAC-signed `state`, and `payday_oauth_state` CSRF/PKCE cookie; exchanges authorization code at Google's token endpoint; verifies RS256 `id_token` against Google's JWKS (`iss`, `aud`, `exp`, `nonce`, `sub`).
   - Resolves or creates the user, issues the `payday_session` HTTP-only cookie, clears `payday_oauth_state`, and redirects (`303`) to `${PUBLIC_APP_URL}/`.

## Account Linking & Passwords
- Identities are persisted in `user_identities (id, user_id, provider, provider_subject, email, created_at)` with `provider = 'google'` and a unique constraint on `(provider, provider_subject)`.
- On callback:
  1. Look up `('google', provider_subject)`. If found, sign into that `user_id`.
  2. Otherwise, require a valid email and `email_verified == True` when matching an existing `users` row by `lower(email)`, linking the new `user_identities` row to that existing user.
  3. Otherwise, create a new `users` row with `password_hash = ""` and a linked `user_identities` row.
- Passwordless OAuth accounts (`has_password = false`) cannot sign in via `POST /api/auth/login` (`401`) and can set an initial password via `PUT /api/auth/profile` without providing `current_password`. Setting or changing a password updates `password_hash` and invalidates prior session tokens via the `pwd` fingerprint claim.

## Frontend Proxy & UI
- `/api/[...path]` proxy forwards `redirect: 'manual'` and the `Location` response header so browser OAuth redirects reach Google and `/login` cleanly.
- `/login` and `/register` display a Google sign-in button above an `"or"` divider before the email/password form (enabled when configured, or disabled with a setup hint when unconfigured in `.env`).
- Account & settings dialog (`UserMenu`) displays connected Google sign-in and adapts the password form to `"Set a password"` (omitting `"Current password"`) when `user.has_password === false`.

## Commands
- Backend tests & lint: `cd backend && pytest && ruff check .`
- Frontend typecheck & build: `cd frontend && npm run typecheck && npm run build`
- Containers: `docker compose up -d --build && docker compose ps`

## Boundaries
- **Always**: Verify OIDC `id_token` signatures via Google JWKS, validate `iss`, `aud`, `exp`, and `nonce`, require verified emails before linking existing accounts, and validate inputs at Pydantic/Zod boundaries.
- **Never**: Add dependencies to `backend/pyproject.toml` unnecessarily, store OAuth access/refresh tokens we do not need, or allow unverified OAuth emails to hijack existing password accounts.

## Success Criteria
1. `GET /api/auth/providers` accurately reflects Google OAuth configuration state.
2. Google OAuth start/callback enforces PKCE `S256`, signed `state`, `payday_oauth_state` CSRF cookie, and RS256 JWKS `id_token` verification.
3. New Google OAuth users, repeat Google logins, verified-email linking, unverified-email rejection, cancellation redirects, and initial password setup work end-to-end.
4. Frontend `/login`, `/register`, `/api/[...path]` proxy, and Account settings dialog handle enabled/unconfigured Google OAuth states, OAuth error query messages, and passwordless accounts cleanly.
