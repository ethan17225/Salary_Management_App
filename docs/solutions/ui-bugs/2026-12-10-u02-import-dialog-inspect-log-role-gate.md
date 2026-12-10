---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U02
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U02 — "Inspect log #" link shown to `USER` role causing silent redirect

## Problem / Symptom
After parsing an uploaded file in `ImportDialog`, standard `USER` accounts saw an `"Inspect log #..."` link that opened `/paycheques/logs/[id]` and silently redirected back to `/` because log inspection requires `DEVELOPER` or `ADMIN`.

## Root Cause
`ImportDialog` (`frontend/src/features/paycheques/components/import-dialog.tsx`) rendered the link whenever `meta.parse_log_id` existed, and `DialogProvider` did not expose the current user's role.

## Solution
Passed `userRole={user.role}` from `frontend/src/app/(dashboard)/layout.tsx` into `DialogProvider` (`frontend/src/components/ui/dialog-provider.tsx`) and gated the `"Inspect log #"` link in `import-dialog.tsx` on `userRole === 'DEVELOPER' || userRole === 'ADMIN'`.

## Prevention / Guardrail
Verified via `npm run typecheck`, `npm run build`, and `agent-browser` check in the import dialog as the demo `USER`.
