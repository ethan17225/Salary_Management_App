---
date: 2026-12-10
category: resilience
severity: high
issue_id: R01
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# R01 — Backend outage booted signed-in users to `/login`

## Problem / Symptom
When the FastAPI backend was unreachable or returned 5xx, signed-in users refreshing a dashboard page were redirected to `/login`, and `/login` silently fell back to default auth providers without telling the user the server was down.

## Root Cause
`getCurrentUser` (`frontend/src/features/auth/services/get-current-user.ts`) and `getAuthProviders` (`frontend/src/features/auth/services/get-auth-providers.ts`) swallowed network and 5xx errors, returning `null` / `DEFAULT_PROVIDERS`.

## Solution
- Added `BackendUnavailableError` in `frontend/src/lib/errors.ts`.
- Updated `getCurrentUser` to return `null` only on `401`/`403` and throw `BackendUnavailableError` on network/5xx errors.
- Updated `getAuthProviders` to throw `BackendUnavailableError` on network/non-ok responses.
- Caught `BackendUnavailableError` in `frontend/src/app/(dashboard)/layout.tsx` to render `<BackendUnavailableScreen />` (`frontend/src/components/ui/backend-unavailable-screen.tsx`) with a Retry button, and in `(auth)/login/page.tsx` and `(auth)/register/page.tsx` to display `"ChequeMate can't reach its server. Try again."`.

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
