---
date: 2026-12-09
category: ui-bugs
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 29 — Unhandled Server Action Transport Rejections in Dialogs

## Problem / Symptom
Submit, delete, toggle, and preset handlers in five client components (`paycheque-dialog.tsx`, `import-dialog.tsx`, `source-dialog.tsx`, `allocations-dashboard.tsx`, `goal-dialog.tsx`) used `try { ... } finally { setPending(...); }` without a `catch` block, causing network or proxy errors to fail silently with unhandled promise rejections.

## Root Cause
Missing `catch` blocks around Server Action `await` calls.

## Solution
Added `catch (err)` handlers to every action call across all five dialogs to surface readable error banners or toasts while resetting pending/confirm state.

## Prevention / Guardrail
Verified TypeScript compilation and production Next.js bundle via `npm run typecheck && npm run build`.
