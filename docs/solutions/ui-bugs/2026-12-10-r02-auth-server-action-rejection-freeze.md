---
date: 2026-12-10
category: ui-bugs
severity: high
issue_id: R02
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# R02 — Server Action transport rejections froze auth/account spinners and un-closable modals

## Problem / Symptom
If a Server Action threw a transport/network rejection in `AuthCard`, `UserMenu`, `DashboardShell`, or `MaintenanceScreen`, `pending`/`signingOut`/`stoppingImp` never reset, locking the modal open or leaving buttons permanently spinning; `UserMenu.handleLogout` also ignored `logoutAction()`'s return status.

## Root Cause
`await` calls to Server Actions in `auth-card.tsx`, `user-menu.tsx`, `dashboard-shell.tsx`, and `maintenance-screen.tsx` lacked `try/catch/finally` guards.

## Solution
Wrapped every Server Action call across `auth-card.tsx`, `user-menu.tsx`, `dashboard-shell.tsx`, and `maintenance-screen.tsx` in `try/catch/finally` (resetting pending state in `finally`, checking `logoutAction()`'s `result.success`, and surfacing errors via banner or `errorToast`).

## Prevention / Guardrail
Verified via `npm run typecheck` and `npm run build`.
