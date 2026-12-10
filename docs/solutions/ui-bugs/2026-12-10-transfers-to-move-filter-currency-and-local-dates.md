---
date: 2026-12-10
category: ui-bugs
severity: medium
related_plan: docs/archive/2026-12-roadmap-post-review-fixes/plan.md
---

# "Money to Move" Count Alignment, Local-Timezone Moved Dates, and Reactive Currency Formatting

## Problem / Symptom
1. Overview's "Money to move" pill counted every incomplete `paycheque_splits` row (including `tax_reserve` rows and `$0.00` bucket splits), while `MoneyToMoveCard` on Allocations only tracks transfers into savings/investment/spending buckets — creating a count mismatch and surfacing `$0.00` rows.
2. `MoneyToMoveCard` and `TaxReserveChecklistCard` sliced `completed_at.slice(0, 10)` (UTC date) instead of formatting in the user's browser timezone, causing evening transfers in the Americas to show tomorrow's date, and displayed completion history unsorted.
3. Switching display currency in `UserMenu` updated DOM text but left Chart.js canvases (`overview-charts.tsx`, `source-income-chart.tsx`) and `HeroTotalCounter` stale until reload, and left hardcoded `($)` strings on money inputs.

## Root Cause
- Overview and `MoneyToMoveCard` lacked the shared filter `s.kind === 'bucket' && s.amount_cents > 0`.
- `completed_at` timestamps are stored in UTC ISO-8601, so `.slice(0, 10)` skipped timezone conversion.
- Chart `useEffect` and `HeroTotalCounter` hooks omitted `formatDollars`, `shortCurrency`, and `fmt` dependencies from `useMoney()`.

## Solution
- Filtered both Overview's transfer badge and `MoneyToMoveCard` strictly on `kind === 'bucket' && amount_cents > 0`.
- Added `localDateLabel(isoTimestamp, timeZone?)` in `frontend/src/lib/utils.ts` and sorted completed split history by `completed_at DESC` with a truncation indicator when capped.
- Added `formatDollars`, `shortCurrency`, and `fmt` to Chart.js and `HeroTotalCounter` effect dependencies, stripped `[$€£,\s]` across schemas/search/import reconciliation, replaced `($)` labels with `${symbol}`, and set `; secure` on HTTPS + first-visit `router.refresh()` for the `tz` cookie.

## Prevention / Guardrail
Verified with unit tests in `frontend/src/lib/__tests__/financial-and-mapper.test.ts` covering `localDateLabel` timezone conversion and `[$€£,\s]` parsing.
