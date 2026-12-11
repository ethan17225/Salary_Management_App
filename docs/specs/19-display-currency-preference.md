---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F19]
---

# Spec: Display Currency Preference (No FX) — V1

## Assumptions
1. **Display only.** Stored integer cents are never converted or rewritten. Changing the currency only changes the symbol and locale used to format numbers.
2. **Settings KV, no schema change.** The preference lives in the existing `settings` table under key `currency` and is already returned by `GET /api/state` in `settings`.
3. **One formatter per currency, read through React context.** Every `fmt()` call is inside a client component body, so a `useMoney()` hook replaces the module-level CAD formatter in user-facing components. A module-level mutable currency would leak between users during server rendering. Server components (`SourceGrid`) take the currency as a prop. Admin and system views of other users keep the CAD default.
4. **CSV export adds a column, not new headers.** Renaming `amount` to `amount (USD)` would break the export → import round trip (L16), so the export gets a trailing `currency` column that the importer ignores silently, like `tax_reserve`.

## Objective
As a user paid in USD (W-2/1099) or EUR/GBP/AUD, I see my own currency symbol everywhere instead of a hardcoded CAD format. I am warned when an imported amount is marked with a different currency, because ChequeMate never converts.

## Current Behavior
- `frontend/src/lib/utils.ts:7-11` hardcodes `Intl.NumberFormat('en-CA', { currency: 'CAD' })`; `shortCurrency` hardcodes `$`.
- `source-dialog.tsx` advertises `W-2` / `1099` tax treatments.
- `backend/src/paycheques/parsers.py:220` `clean_money` silently strips `CAD|USD|EUR|GBP|AUD|NZD` markers.

## New Behavior / UX
- **Account & settings** gets a "Currency" `Selector`: Canadian dollar (CAD), US dollar (USD), Euro (EUR), British pound (GBP), Australian dollar (AUD). Supporting text: "Changes how amounts are shown. ChequeMate doesn't convert between currencies." Saving shows the toast "Currency set to USD". The new symbol shows after the layout refreshes.
- Locale follows the currency: CAD `en-CA`, USD `en-US`, EUR `en-IE`, GBP `en-GB`, AUD `en-AU`. Chart tick labels (`shortCurrency`) use the same symbol.
- **Import warning:** a parsed row whose amount cell or text carried a currency code different from the user's currency gets the warning "Amount was in USD; ChequeMate doesn't convert currencies." The row stays importable.
- **CSV export:** a trailing `currency` column holds the user's code on every row.

## Data Model & API
- No migration. Settings key `currency` ∈ {`CAD`,`USD`,`EUR`,`GBP`,`AUD`}; absent means `CAD`.
- **`PUT /api/settings/currency`** `{ currency }` → `200 { ok: true }`; any other value → `422`/`400`.
- `ParsedPaychequeRow.detected_currency: str | None` (response-only), filled where the parser read the amount; the parse and remap services append the warning when it differs from the user's currency.
- Zod `currencySchema = z.enum(CURRENCIES)`.

## Tech Stack
Existing stack; `Intl.NumberFormat` only. No new dependencies.

## Commands
- `cd backend && .venv/bin/python -m pytest && ruff check .`
- `cd frontend && npm test && npm run typecheck && npm run build`

## Project Structure
- Backend: `src/settings/{schemas,service,router}.py`, `src/paycheques/{schemas,parsers,service}.py`, `test_app.py`
- Frontend: `lib/utils.ts`, `lib/currency-context.tsx` (new), `app/(dashboard)/layout.tsx`, `features/paycheques/services/get-paycheques.ts`, `features/auth/{components/user-menu.tsx,actions/…}`, every user-facing component that calls `fmt`/`formatDollars`/`shortCurrency`, `features/sources/components/source-grid.tsx` + its page, `lib/__tests__/financial-and-mapper.test.ts`

## Code Style
```tsx
export function useMoney(): Money {
  return moneyFormatter(useContext(CurrencyContext));
}
```

## Testing Strategy
- `backend/test_app.py::test_currency_setting_export_column_and_foreign_currency_warning`: default CAD in state, PUT USD, reject `JPY`, export has a `currency` column with `USD`, the export re-imports with no "Ignored columns" notice, and a parsed `EUR` amount gets the warning.
- `frontend …test.ts`: `moneyFormatter('EUR').fmt(150000) === '€1,500.00'`, `moneyFormatter('GBP').shortCurrency(12000) === '£12k'`, CAD default unchanged, and `currencySchema` rejects `JPY`.

## Boundaries
- **Always:** keep cents untouched; keep CAD as the default when the key is missing or invalid.
- **Ask first:** adding currencies beyond the five, or per-source currencies.
- **Never:** FX conversion; changing CSV column names.

## Success Criteria
1. Switching to EUR shows `€` on Overview, Paycheques, Sources, Taxes, Allocations, dialogs, and chart ticks, with identical numeric values.
2. A `USD` amount imported by a CAD user shows the no-conversion warning; a CAD amount does not.
3. Export → import round trip still yields 0 duplicates and no ignored-column notice.
4. Unchanged: stored cents, totals, CAD users' display.

## Out of Scope (Deferred)
- Per-source currency, FX conversion, multi-currency totals.

## Open Questions
None.

## Tasks
- [x] Task: Backend currency setting, `detected_currency` + import warning, export `currency` column, tests.
  - Acceptance: New backend test passes; L16 round-trip test still passes.
  - Verify: `cd backend && .venv/bin/python -m pytest && ruff check .`
  - Files: `backend/src/settings/{schemas,service,router}.py`, `backend/src/paycheques/{schemas,parsers,service}.py`, `backend/test_app.py`
- [x] Task: `moneyFormatter` + `CurrencyProvider`/`useMoney`, wire the layout and components, add the Account & settings selector.
  - Acceptance: Tests, typecheck, and build pass. Browser QA: switching to EUR changes symbols on every main route.
  - Verify: `cd frontend && npm test && npm run typecheck && npm run build`
  - Files: `frontend/src/lib/{utils.ts,currency-context.tsx}`, `frontend/src/app/(dashboard)/layout.tsx`, `frontend/src/features/**/components/*.tsx` (formatter call sites), `frontend/src/features/auth/components/user-menu.tsx`
