---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: U06
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open

## Problem / Symptom
The sidebar footer rendered both a `"Settings"` `SideNavItem` and a profile button that both opened the same `UserMenu` dialog, and on mobile clicking the profile button left the navigation drawer open behind the modal.

## Root Cause
`DashboardShell` (`frontend/src/components/layout/dashboard-shell.tsx`) rendered two triggers in `sideNav`'s `footer` and did not call Astryx's `useAppShellMobile().closeMobileNav()`.

## Solution
Removed the duplicate `"Settings"` `SideNavItem` and moved the profile button into an inner `SidebarAccountButton` component rendered inside `<AppShell>`'s context (`sideNav.footer`), labelled `"Account & settings — <name>"`, calling `closeMobileNav()` before `openAccountDialog()`.

## Prevention / Guardrail
Verified via `npm run build` and `agent-browser` at 390px mobile width.
