---
date: 2026-12-10
category: ui-bugs
severity: medium
issue_id: R04
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# R04 — `ExportButton` saved 401/500 JSON responses as `.csv`

## Problem / Symptom
Clicking Export when unauthenticated or when the backend errored downloaded or navigated to a JSON error payload saved with a `.csv` filename.

## Root Cause
`ExportButton` in `frontend/src/components/ui/export-button.tsx` used a raw `<a href download>` element with no `fetch` status check.

## Solution
Replaced the anchor in `export-button.tsx` with a `Button` that calls `fetch(href)`, shows `errorToast` on `!res.ok` (with a `"Sign in again"` link on 401), and triggers a `Blob` download preserving the `Content-Disposition` filename on success.

## Prevention / Guardrail
Verified via `npm run typecheck`, `npm run build`, and `agent-browser` export check.
