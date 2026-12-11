---
date: 2026-12-09
category: ui-bugs
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses

## Problem / Symptom
`new Response(await res.arrayBuffer(), { status: res.status, headers })` throws `TypeError` in Fetch/Node when the backend returns `204 No Content` or `304 Not Modified` because an `ArrayBuffer` (even empty) is non-null.

## Root Cause
`frontend/src/app/api/[...path]/route.ts` unconditionally passed `await res.arrayBuffer()` as the `Response` body.

## Solution
Passed `null` as the body whenever `res.status === 204 || res.status === 304`.

## Prevention / Guardrail
Verified TypeScript compilation and production Next.js build (`npm run typecheck && npm run build`).
