---
status: shipped
date: 2026-12-09
---

# Spec: Remember Me & Session Persistence — V1

Baseline specs: [07 — Multi-User Authentication & Tenant Isolation](./07-multi-user-authentication-and-tenancy.md), [09 — Sign in with Google](./09-google-oauth-signin.md).

## Objective
Add an opt-in "Remember me" option on `/login` so users on trusted devices can stay signed in for 30 days, while tightening standard (unchecked) logins to a browser session cookie with a 12-hour server-side JWT expiration cap. Pair extended persistence with a self-service "Sign out all devices" control in the Account modal so users can immediately revoke remembered sessions across all browsers.

## Session Policy & Security Model

### 1. Session Tiers
| Mode | Trigger | Cookie Persistence (`payday_session`) | Server JWT `exp` | JWT `rem` Claim |
| :--- | :--- | :--- | :--- | :--- |
| Standard (default) | `remember_me = false` (checkbox unchecked) | Session cookie (omit `Max-Age` and `Expires`) | `now + AUTH_SESSION_TTL_SECONDS` (`43200` s / 12 h) | `false` |
| Remembered | `remember_me = true` (checkbox checked) | Persistent cookie (`Max-Age = AUTH_REMEMBER_TTL_SECONDS`, `2592000` s / 30 d) | `now + AUTH_REMEMBER_TTL_SECONDS` (`2592000` s / 30 d) | `true` |

All session cookies preserve `HttpOnly=true`, `SameSite=Lax`, `Secure=AUTH_COOKIE_SECURE`, and `Path=/`. No session tokens, passwords, or credentials are stored in `localStorage` or `sessionStorage`.

### 2. Flow Scope & Exclusions
- **Applies to:**
  - Email/password login (`POST /api/auth/login` with `remember_me: bool = False`).
  - Google OAuth sign-in (`GET /api/auth/oauth/google/start?remember_me=true|false`), carried inside the HMAC-signed `HttpOnly` `payday_oauth_state` cookie (`"rem": bool`) and read on `/api/auth/oauth/google/callback` — never trusted from an unsigned client cookie or callback query param.
- **Excluded (always standard session — never 30-day remembered):**
  - Account registration (`POST /api/auth/register`).
  - Local demo login (`POST /api/auth/demo`).
  - Admin/developer impersonation sessions (`impersonate` and `stop_impersonation` always issue standard non-remembered sessions).
- **Profile / credential updates (`PUT /api/auth/profile`):**
  - Re-issues the session token preserving the caller's existing `rem` claim (`claims["rem"]`) so updating a display name or password does not silently upgrade a 12-hour session to 30 days or shorten an active remembered session. (Changing password still invalidates all other sessions via the `pwd` fingerprint claim.)

### 3. Global Revocation ("Sign out all devices")
- Add `POST /api/auth/logout-all` (requires `AuthContextDep`).
- **Impersonation guard:** Reject with `403 Forbidden` when `ctx.is_impersonating` is `true` so an admin/developer cannot revoke the target user's sessions while impersonating.
- **Maintenance mode:** Allow `/api/auth/logout-all` in `_MAINTENANCE_SAFE_PATHS` so locked-out users can still revoke sessions.
- **Behavior:** Increment `user.token_version += 1`, commit, delete the `payday_session` cookie, and return `OkResponse`. Because `get_auth_context` verifies `claims["tv"] == user.token_version`, every existing standard and remembered JWT for that user becomes invalid on the next request across all devices.

## API & Frontend Contract
- **Backend config (`backend/src/config.py`):**
  - `AUTH_SESSION_TTL_SECONDS: int = 60 * 60 * 12` (12 hours).
  - `AUTH_REMEMBER_TTL_SECONDS: int = 60 * 60 * 24 * 30` (30 days; `AUTH_TOKEN_TTL_SECONDS` remains `2592000` or aliases `AUTH_REMEMBER_TTL_SECONDS` for backwards compatibility).
- **Backend schemas (`backend/src/auth/schemas.py`):**
  - `UserLogin`: add `remember_me: bool = False`.
  - `AuthResponse`: add `remember_me: bool = False` so callers know whether to persist the cookie.
- **Backend JWT helpers (`backend/src/auth/utils.py`):**
  - `create_access_token(..., remember_me: bool = False)` sets `ttl = AUTH_REMEMBER_TTL_SECONDS if remember_me else AUTH_SESSION_TTL_SECONDS` (unless explicit `ttl_seconds` is passed) and includes `"rem": bool(remember_me)`.
  - `decode_access_token` returns `"rem": bool(payload.get("rem", False))`.
- **Frontend Server Actions & cookie helper (`frontend/src/lib/db.ts`, `frontend/src/features/auth/actions/auth-actions.ts`, `frontend/src/features/auth/schemas/auth-schema.ts`):**
  - `loginSchema` adds `remember_me: z.boolean().optional().default(false)`.
  - `setSessionCookie(token, rememberMe = false)` sets `maxAge: SESSION_REMEMBER_MAX_AGE_SECONDS` (30 days) only when `rememberMe === true`; when `false`, `maxAge` is omitted so the browser creates a session cookie.
  - Add `logoutAllDevicesAction()` calling `POST /api/auth/logout-all` and deleting `SESSION_COOKIE_NAME`.
- **Frontend UI (`frontend/src/features/auth/components/auth-card.tsx`, `user-menu.tsx`):**
  - On `/login` (`mode === 'login'` only, omitted on `/register`), render an Astryx `CheckboxInput` labeled `"Remember me for 30 days"`, unchecked by default (`false`).
  - Pass `remember_me` to `loginAction({ email, password, remember_me })` and append `?remember_me=true` to `/api/auth/oauth/google/start` when checked.
  - In `UserMenu` (Account modal, hidden when `isImpersonating`), add a `"Sign out all devices"` action button that calls `logoutAllDevicesAction()`, shows a confirmation toast, and routes to `/login`.

## Tech Stack
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy 2.0 Async, stdlib `hmac` / `hashlib` HS256 JWT (zero new dependencies, zero Alembic schema changes — reuses existing `users.token_version`).
- **Frontend:** Next.js 15 App Router, React 19, TypeScript strict, Zod, `@astryxdesign/core/CheckboxInput`, HTTP-only `payday_session` cookie.

## Commands
- Backend tests & lint: `cd backend && pytest && ruff check .`
- Frontend typecheck & build: `cd frontend && npm run typecheck && npm run build`
- Refresh knowledge graph: `graphify update .`
- Rebuild and verify containers: `docker compose up -d --build && docker compose ps`

## Project Structure
- `backend/src/config.py` — Session vs. remembered TTL settings
- `backend/src/auth/utils.py` — `rem` claim and TTL selection in `create_access_token` / `decode_access_token`
- `backend/src/auth/schemas.py` — `UserLogin.remember_me`, `AuthResponse.remember_me`
- `backend/src/auth/oauth.py` — `remember_me` persisted inside signed `payday_oauth_state` cookie
- `backend/src/auth/dependencies.py` — `AuthContext.remember_me`, `_MAINTENANCE_SAFE_PATHS` update
- `backend/src/auth/router.py` — `set_session_cookie(..., remember_me=...)`, `/login`, `/profile`, `/oauth/google/*`, `/logout-all`
- `backend/test_app.py` — Auth session persistence, OAuth state, and `logout-all` tests
- `frontend/src/lib/db.ts` — Session cookie max-age constants
- `frontend/src/features/auth/schemas/auth-schema.ts` — `loginSchema` `remember_me` field
- `frontend/src/features/auth/actions/auth-actions.ts` — `setSessionCookie(token, rememberMe)` and `logoutAllDevicesAction`
- `frontend/src/features/auth/components/auth-card.tsx` — `"Remember me for 30 days"` checkbox on `/login`
- `frontend/src/features/auth/components/user-menu.tsx` — `"Sign out all devices"` button in Account modal

## Code Style
Backend cookie helper and frontend Astryx checkbox pattern:

```python
def set_session_cookie(
    response: Response,
    token: str,
    *,
    remember_me: bool = False,
) -> None:
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=token,
        max_age=settings.AUTH_REMEMBER_TTL_SECONDS if remember_me else None,
        httponly=True,
        samesite="lax",
        secure=settings.AUTH_COOKIE_SECURE,
        path="/",
    )
```

```tsx
<CheckboxInput
  htmlName="remember_me"
  label="Remember me for 30 days"
  value={rememberMe}
  onChange={setRememberMe}
  isDisabled={pending !== null}
/>
```

## Testing Strategy
- **Backend (`backend/test_app.py`):**
  1. `POST /api/auth/login` with default (`remember_me=False`) omits `Max-Age`/`Expires` on `payday_session` and issues a JWT expiring in `~12h` with `rem=False`.
  2. `POST /api/auth/login` with `remember_me=True` sets `Max-Age=2592000` on `payday_session` and issues a JWT expiring in `~30d` with `rem=True`.
  3. `GET /api/auth/oauth/google/start?remember_me=true` stores `rem=True` inside the signed `payday_oauth_state` cookie, and `/oauth/google/callback` issues a 30-day persistent cookie/JWT; omitting `remember_me` issues a browser session cookie and 12-hour JWT; tampered `payday_oauth_state` fails.
  4. `PUT /api/auth/profile` preserves `rem=True` for remembered sessions and `rem=False` for standard sessions.
  5. `POST /api/auth/register`, `POST /api/auth/demo`, and impersonation endpoints never issue `rem=True` or `Max-Age=2592000`.
  6. `POST /api/auth/logout-all` increments `user.token_version`, clears `payday_session`, rejects previously issued tokens (`401`) on subsequent `/api/auth/me` calls, and returns `403` when called while impersonating.
- **Frontend & E2E:**
  - `cd frontend && npm run typecheck && npm run build`.
  - Verify `/login` checkbox state, Google OAuth start URL query parameter, and Account modal `"Sign out all devices"` flow via `agent-browser`.

## Boundaries
- **Always:** Validate `remember_me` at Pydantic and Zod boundaries, keep `HttpOnly` and `SameSite=Lax` on all auth cookies, preserve `ctx.remember_me` across `/api/auth/profile` updates, and run backend/frontend verification commands after edits.
- **Ask first:** Adding any database table/column or Alembic migration, adding any Python or npm dependency, or changing session TTL durations away from 12h / 30d.
- **Never:** Store tokens or passwords in `localStorage`/`sessionStorage`, trust an unsigned client cookie or callback parameter for OAuth `remember_me`, allow demo or impersonation sessions to persist for 30 days, or allow an impersonating actor to trigger `logout-all`.

## Success Criteria
1. Unchecked `/login` (default) sets an `HttpOnly` browser session cookie (no `Max-Age`) backed by a 12-hour JWT (`rem=false`).
2. Checked `"Remember me for 30 days"` on `/login` sets an `HttpOnly` 30-day persistent cookie (`Max-Age=2592000`) backed by a 30-day JWT (`rem=true`) for both email/password login and Google OAuth sign-in.
3. Registration, local demo login, and admin/developer impersonation never issue 30-day remembered sessions.
4. `PUT /api/auth/profile` preserves the session's `rem` state without silently extending or shortening session lifetime.
5. `POST /api/auth/logout-all` (and the `"Sign out all devices"` control in the Account modal) increments `token_version`, invalidates all existing JWTs across devices, clears the cookie, and is blocked with `403` during impersonation.
6. All backend `pytest` + `ruff check .` checks and frontend `npm run typecheck && npm run build` pass.

## Out of Scope (Deferred)
- **Database-backed opaque refresh tokens & sliding renewal:** Deferred to V2 if per-session rotation or automatic idle extension is required; current V1 relies on existing stateless HS256 JWT + `token_version`.
- **Per-device active session list (IP, user-agent, last active, individual revoke):** Deferred to V2 because tracking individual devices requires a new `user_sessions` table and Alembic migration.
- **"Remember my email" input pre-fill:** Deferred; browser password managers already handle credential autofill without persisting PII in `localStorage`.
- **Step-up re-authentication / MFA before sensitive actions:** Deferred to V2 alongside future MFA/passkey support.

## Open Questions
None.
