---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`

## Problem / Symptom
`npm audit` reported high-severity `zod@3.25.76` vulnerability `GHSA-mrhx-c7xc-m3w5` (excessive memory usage on oversized constrained collections) on the frontend where Zod validates Server Actions and form inputs.

## Root Cause
`frontend/package.json` depended on `zod` v3 (`3.25.76`).

## Solution
- Upgraded `zod` to `^4.6.7` in `frontend/package.json` and `frontend/package-lock.json`.
- Updated `invalid_type_error` to Zod v4's `error` option in `frontend/src/features/paycheques/schemas/import-schema.ts`.

## Prevention / Guardrail
Verified `npm audit` no longer reports any `zod` advisory and `npm run typecheck` + `npm run build` pass.
