---
date: 2026-12-10
category: resilience
severity: high
issue_id: R03
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects

## Problem / Symptom
When a session expired mid-edit in a dialog or on SSR navigation, Server Actions returned a raw 401 string without a re-login link, and redirecting to `/login` lost the user's current route and `?year=` query.

## Root Cause
`middleware.ts` and `db.ts` redirected to bare `/login`, `db.request` threw generic `Error` on 401, and `login/page.tsx` / `AuthCard` ignored `?next=`.

## Solution
- Added `sanitizeNextPath`, `loginHrefWithNext`, and `SESSION_EXPIRED_MESSAGE` in `frontend/src/lib/auth-redirect.ts` and `SessionExpiredError` + `actionError` in `errors.ts` / `action-error.ts`.
- Updated `middleware.ts`, `db.ts`, `(dashboard)/layout.tsx`, and admin/system guards to preserve sanitized `?next=` via URL or `x-pathname` header.
- Updated `db.request` and Server Actions to propagate `sessionExpired: true`, wired `<SessionErrorBanner>` / `errorToast` (including `/api/paycheques/parse` 401s) with a `"Sign in again"` link to `/login?next=...`, and updated `login/page.tsx` + `AuthCard` to redirect to sanitized `nextPath`.

## Prevention / Guardrail
Covered by `sanitizeNextPath permits only safe same-origin relative paths` in `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
