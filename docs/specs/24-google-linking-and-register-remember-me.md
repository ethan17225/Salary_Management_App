---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F24]
---

# Spec: Google Link/Unlink + "Remember Me" on Register — V1

## Assumptions
1. Linking reuses `user_oauth_identities` and the signed OAuth state cookie (`auth/router.py:330-352`, `oauth.OAUTH_STATE_COOKIE_NAME`). No schema change.
2. It never merges two existing accounts. It keeps the security posture of solutions `2026-12-09-02` and `-07`.
3. Register's "Remember me" reuses spec 11 plumbing (`remember_me` → cookie max-age).

## Objective
As a password user, I can connect Google so I can sign in either way, disconnect it later, and stay signed in after registering.

## Current Behavior
- `backend/src/auth/service.py:169-172` rejects Google sign-in for an existing password account and offers no way to link.
- `features/auth/components/user-menu.tsx` shows providers read-only.
- Registration never persists the session (`auth-card.tsx`, `auth-actions.ts`, `auth/router.py:147`).
- OAuth errors from `/register` bounce to `/login`, and `oauth_start` skips the maintenance and registration checks.

## New Behavior / UX
- Account & settings → Sign-in methods: **Connect Google** (when not linked and Google is configured), or **Disconnect Google** (only when `has_password`; otherwise the note "Add a password before disconnecting Google").
- After Google consent, the callback returns to `/` with the toast "Google connected", or with an error: "That Google account is already linked to another ChequeMate account" or "Your Google email doesn't match. Sign in with Google from the login page instead."
- The register form adds a "Remember me for 30 days" checkbox.

## Data Model & API
- **`GET /api/auth/oauth/google/start?intent=link`**: requires a session and no impersonation. It puts `link_user_id` and `intent` into the signed state token and cookie.
- **Callback, link intent:** the state's `link_user_id` must equal the session user. Reject when the Google `sub` is already linked to another user. Attach when the verified Google email equals the user's email; if the emails differ, reject (proposed, see Open Questions). Audit-logged.
- **`DELETE /api/auth/oauth/google`** → `200`; `400` unless `has_password`.
- `oauth_start` checks `maintenance_mode` and, for sign-up intent, `allow_registration` first. Error redirects keep the origin page (`/register` vs `/login`) through the state's `return_to`.
- `RegisterPayload.remember_me: bool = false`.

## Testing Strategy
- `test_google_link_requires_session_same_user_and_unique_sub` (mocked IdP from the existing OIDC tests).
- `test_google_unlink_requires_password`.
- `test_oauth_start_respects_maintenance_and_registration_flags`.
- `test_register_remember_me_sets_long_cookie`.

## Boundaries
- **Always:** verify state signature, nonce, and session user; audit link and unlink.
- **Ask first:** linking more providers; account merging.
- **Never:** merge two accounts; link while impersonating.

## Success Criteria
1. A password user can link and then sign in with Google; unlinking without a password is refused.
2. A Google account linked elsewhere can't be attached.
3. Unchanged: existing Google sign-in and sign-up flows.

## Out of Scope (Deferred)
Other OAuth providers; linking with a mismatched email after re-auth.

## Open Questions
Resolved:
1. Mismatched Google email: refuse the link (approved 2026-12-10).

## Tasks
- [x] Task: Link intent in OAuth start/callback, unlink endpoint, start-time flag checks, register remember_me + tests.
  - Acceptance: Four new backend tests pass; existing OIDC tests unchanged.
  - Verify: `cd backend && .venv/bin/python -m pytest && ruff check .`
  - Files: `backend/src/auth/{router,service,oauth,schemas}.py`, `backend/test_app.py`
- [x] Task: Connect/Disconnect Google in Account & settings; register Remember me checkbox.
  - Acceptance: typecheck/build pass.
  - Verify: `cd frontend && npm test && npm run typecheck && npm run build`
  - Files: `frontend/src/features/auth/{components/user-menu.tsx,components/auth-card.tsx,actions/auth-actions.ts,schemas/auth-schema.ts}`
