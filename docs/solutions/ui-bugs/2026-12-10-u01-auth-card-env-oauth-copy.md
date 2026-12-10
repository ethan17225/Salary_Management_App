---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U01
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U01 — `.env` setup copy exposed on public login/register pages

## Problem / Symptom
When Google OAuth was disabled, `/login` and `/register` rendered a disabled "Sign in with Google" button plus internal setup instructions ("Configure Google OAuth in .env to enable Google sign-in.").

## Root Cause
`AuthCard` in `frontend/src/features/auth/components/auth-card.tsx` rendered the Google button and `.env` helper text unconditionally instead of gating them on `providers.google`.

## Solution
Wrapped the Google sign-in button and its `"or"` divider in `{providers.google ? (...) : null}` in `auth-card.tsx`, rendering nothing when OAuth is off.

## Prevention / Guardrail
Verified via `npm run build` and `agent-browser` check on `/login` with Google OAuth off.
