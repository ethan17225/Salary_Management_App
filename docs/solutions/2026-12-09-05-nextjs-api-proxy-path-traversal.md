---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 05 — Next.js `/api/[...path]` Proxy Prefix Traversal

## Problem / Symptom
Requesting `/api/%2e%2e/openapi.json` caused Next.js to decode `%2e%2e` into `params.path = ['..', 'openapi.json']`, normalizing the upstream `fetch` URL to `${BACKEND_URL}/openapi.json` and escaping the `/api/` prefix to reach non-`/api/` FastAPI routes (`/docs`, `/openapi.json`).

## Root Cause
`frontend/src/app/api/[...path]/route.ts` joined `path.join('/')` without validating segments or URL-encoding them.

## Solution
Rejected empty paths or any segment equal to `.`, `..`, or containing `/` or `\` with HTTP `400`, and joined remaining segments using `path.map(encodeURIComponent).join('/')`.

## Prevention / Guardrail
Validated segment allowlisting directly at the proxy route boundary and verified `next build` + `tsc --noEmit`.
