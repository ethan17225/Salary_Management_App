# Plain copy on Taxes and Allocations

## Context

An impeccable audit/polish pass (desktop 1440px, phone 390px, demo account) found `/taxes` and `/allocations` drifting from the house copy rules in `design-taste-frontend`: Title Case headings, engineering terms ("True Spendable Net", "Net Retention Rate", "Contractor Tax Reserve", "W-2 / T4 vs. 1099 / T4A"), and a text `+` standing in for the plus icon. Overview, Paycheques, and Sources already used sentence case and plain words.

## Decision

- Headings and labels on both pages use sentence case and the words a user would say: "Spendable", "Kept after deductions", "Tax to set aside", "Where your gross pay went", "Tax by source", "Paystub details", "Pay yourself first", "Try a split", "Add bucket".
- Domain code, types, and specs keep their existing names (`trueSpendableNet`, `netRetentionBps`, `contractorTaxReserve`). Only UI copy changed.
- Table header cells no longer carry `.num`: headers are words, so they render in the sans face; numeric cells keep `.num` for tabular alignment.

## Alternatives considered

- Keep "True spendable net" as a named concept: rejected, because "true" implies other numbers are false, and the number already reads clearly as "Spendable".
- Fix the header font in `globals.css`: rejected, because `.num` is a Tailwind utility and outranks base-layer rules, so the class had to come off the header cells.

## Consequences

- Specs `01-gross-to-net-tax-intelligence.md` and `02-pay-yourself-first-allocations.md` still quote the old UI labels; treat the code as the source of truth for copy.
