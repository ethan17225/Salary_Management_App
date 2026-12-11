---
date: 2026-12-10
category: ui-bugs
severity: low
issue_id: U03
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# U03 — `N` shortcut hint unreachable and `Shift+N` triggered shortcut

## Problem / Symptom
Pressing `Shift+N` opened the Add Paycheque dialog unexpectedly, while the only `"Press N to add one."` hint lived inside `LatestPaychequesList`'s empty branch (which `OverviewDashboard` hides behind onboarding when empty).

## Root Cause
`DialogProvider` (`frontend/src/components/ui/dialog-provider.tsx`) checked `e.key.toLowerCase() === 'n'` without checking `!e.shiftKey`, and `LatestPaychequesList` held the only keyboard hint.

## Solution
- Added `!e.shiftKey` to the shortcut guard in `dialog-provider.tsx`.
- Removed the unreachable hint from `latest-paycheques-list.tsx`.
- Added a `<kbd>N</kbd>` badge (hidden on coarse pointers) via `endContent` inside the primary "Add paycheque" buttons in `overview-dashboard.tsx`, `paycheque-ledger.tsx`, and `taxes-dashboard.tsx`.

## Prevention / Guardrail
Verified via `npm run build` and `agent-browser` keyboard check (`N` opens modal, `Shift+N` does not).
