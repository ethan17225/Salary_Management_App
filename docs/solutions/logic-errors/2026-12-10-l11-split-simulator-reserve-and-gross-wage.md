---
date: 2026-12-10
category: logic-errors
severity: medium
issue_id: L11
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
---

# L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage

## Problem / Symptom
The "Try a split" preview on `/allocations` split the entire deposit without deducting a contractor source's tax reserve, and its hourly mode asked for "Net hourly wage ($)" instead of a gross wage with withholding %.

## Root Cause
`AllocationsDashboard` in `frontend/src/features/allocations/components/allocations-dashboard.tsx` passed `simCents` directly to `allocateCentsLargestRemainder(simCents, rules)` with `taxReserveCents = 0` and had no source selector or withholding input.

## Solution
Added a source selector (defaulting to the most recent paycheque's source) to "Try a split" in `allocations-dashboard.tsx`:
- Deducts the selected contractor source's `tax_reserve_bps` before `allocateCentsLargestRemainder` and renders a dedicated "Tax reserve" row in the preview.
- Relabeled hourly wage to "Hourly wage (gross)" with an optional "Withholding %" input (defaulting to the source's historical effective withholding rate when stubs exist, else 0). Simulator state is never persisted.

## Prevention / Guardrail
Verified via `npm run typecheck`, `npm run build`, and `agent-browser` inspection on `/allocations`.
