---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary

## Problem / Symptom
`can_impersonate("DEVELOPER", "DEVELOPER")` is `False`, yet `_ensure_actor_can_manage_target` only blocked `ADMIN` targets. A `DEVELOPER` could reset a peer `DEVELOPER`'s password, revoke their sessions, delete them, or demote them to `USER` and then impersonate them.

## Root Cause
`backend/src/system/service.py` (`_ensure_actor_can_manage_target`) and `frontend/src/features/system/components/system-users-view.tsx` (`canEdit`) only checked `target.role === 'ADMIN'` rather than `target.role !== 'USER'`. `docs/specs/10-roles-system-and-admin-console.md` also needed alignment.

## Solution
- Updated `_ensure_actor_can_manage_target` in `backend/src/system/service.py` so `DEVELOPER` actors can only mutate `USER` targets (`target_role != UserRole.USER.value` raises `403`).
- Updated `canEdit` in `frontend/src/features/system/components/system-users-view.tsx` and `docs/specs/10-roles-system-and-admin-console.md` to match.

## Prevention / Guardrail
Added assertions in `test_rbac_system_impersonation_and_admin_controls` (`backend/test_app.py`) verifying `PUT`, `revoke-sessions`, and `DELETE` by a `DEVELOPER` against another `DEVELOPER` all return `403`.
