# ADR: Display Currency Preference Without FX

- **Date:** 2026-12-10
- **Status:** accepted
- **Spec:** [`docs/specs/19-display-currency-preference.md`](../specs/19-display-currency-preference.md)

## Context
ChequeMate formatted every amount as CAD (`lib/utils.ts`), while the source dialog already offers US tax treatments (W-2/1099). Users paid in USD, EUR, GBP, or AUD saw the wrong symbol, and the parser silently dropped currency codes from imported amounts.

## Decision
- One per-user settings key, `currency` ∈ {CAD, USD, EUR, GBP, AUD} (default CAD), set with `PUT /api/settings/currency` and read from `GET /api/state` `settings`.
- **Display only.** Stored integer cents are never converted. The locale follows the currency (`en-CA`, `en-US`, `en-IE`, `en-GB`, `en-AU`).
- Client components read the formatter through `CurrencyProvider` / `useMoney()` (React context set once in the dashboard layout). Server components take the currency as a prop and call `moneyFormatter(currency)`. Admin and system views of other users keep CAD.
- The CSV export adds a trailing `currency` column. The importer ignores it silently, like `tax_reserve`.
- The parser records `detected_currency` on rows. Parse and remap add "Amount was in USD; ChequeMate doesn't convert currencies." when it differs from the user's setting.

## Alternatives considered
- **Module-level mutable currency in `lib/utils.ts`.** Rejected: client components also render on the server, so one user's currency could leak into another user's concurrent render.
- **Currency in CSV header names (`amount (USD)`).** Rejected: it breaks the export → import round trip (L16).
- **FX conversion or per-source currencies.** Rejected per plan §9: false precision and permanent rate drift.

## Consequences / Trade-offs
- Mixed-currency income still sums as one number. The import warning is the only guard, by design.
- Every new component that formats money must call `useMoney()` (or take a `currency` prop on the server). The plain `fmt` export stays CAD for tests and admin views.
