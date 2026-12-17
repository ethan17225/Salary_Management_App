# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Multi-income earners — including students/co-ops, salaried employees with side or contractor work, and recipients of government transfers — using ChequeMate as a self-hosted or indie web application to track take-home pay, taxes, and payday transfers across multiple payers.

## Product Purpose

Give earners exact, zero-drift visibility into the income side of personal finance: log net and gross paycheques, reconcile tax withholdings and contractor tax reserves, split each deposit into pay-yourself-first buckets, track pending payday transfers ("Money to Move"), and pace earnings against annual income goals.

## Positioning

Income-side personal finance without bank linking: combines multi-format document and spreadsheet paystub import (CSV, XLSX, ODS, PDFs, cheque/deposit images), W-2/T4 vs. 1099/T4A tax reserve intelligence, and deterministic Largest Remainder payday splits rather than expense tracking or live bank aggregation.

## Operating Context

- Users log or import paycheques from spreadsheets, paystub PDFs, cheques, or e-Transfer/CRA deposit notices via a two-stage Parse → Review → Import workflow.
- Recurring payday ritual: review upcoming paydays, log or import deposits, copy exact split amounts from the "Money to Move" checklist into banking accounts, and mark transfers completed.
- Year-scoped analysis across Overview (`/`), Paycheques (`/paycheques`), Taxes (`/taxes`), Allocations (`/allocations`), and Sources (`/sources`, `/sources/[id]`), preserving `?year=` across navigation.
- Deployed via Docker Compose (Next.js 15 frontend, FastAPI backend, PostgreSQL 16) with multi-user email/password and Google OAuth authentication, full JSON account backup, and CSV exports.

## Capabilities and Constraints

- **Scope boundary:** Income, taxes, and payday splits only — do not expand into expense or transaction budgeting.
- **Accounting precision:** All monetary amounts are integer cents (`BIGINT`) and rates are integer basis points; never use floats for stored money or rates. Allocations use the Largest Remainder Method and conserve every cent (active rules ≤ 10000 bps per scope).
- **Historical immutability:** Paycheque splits (`paycheque_splits`) are frozen snapshots at write time; sources with recorded paycheques cannot be deleted (`ON DELETE RESTRICT`) and must be archived or merged instead.
- **Regional & currency model:** Canadian-first terminology (ChequeMate, T4/T4A, CPP/EI) with per-user display currency selection (`CAD`, `USD`, `EUR`, `GBP`, `AUD`) — formatting only, no FX conversion.
- **Security & export hygiene:** CSV exports escape formula injection; bulk imports are atomic and deduplicated by SHA-256 `import_hash`.
- **Open decision:** Live bank/Plaid syncing is not built; whether future versions stay strictly manual/document-only remains open.

## Brand Commitments

- **Name:** ChequeMate (internal/legacy identifiers may still use `payday`).
- **Voice:** Plain, direct, anti-slop UX copy.
- **Assets:** Brand logo at `public/logo/chequemate.jpeg`.

## Evidence on Hand

- `PROJECT_OVERVIEW.md` and `CONCEPTS.md`: full domain model, business rules, and API reference.
- `DESIGN.md`: existing design system specification (ChequeMate Warm Editorial Ledger).
- `public/logo/chequemate.jpeg`: brand logo asset.
- Seeded Demo User (`demo@payday.local`) with sample multi-source earnings data (Kung Fu Tea, Softchoice Co-op, CRA / Government benefits).
- No external testimonials, press, or third-party benchmarks on hand; do not fabricate them.

## Product Principles

1. **Exactness over approximation:** Integer-cent accounting, immutable split snapshots, and reconciled gross-to-net math build trust.
2. **Income-side focus:** Do paycheques, taxes, and payday allocations deeply instead of diluting into general expense budgeting.
3. **Actionable payday workflow:** Every logged deposit should make the next banking action ("Money to Move" and tax reserves) obvious and one-click copyable.
4. **User-owned, reversible data:** Atomic imports with batch undo, source merging, full JSON backup, and self-service account deletion keep users in control.

## Accessibility & Inclusion

- WCAG 2.2 AA compliance across all surfaces.
- Native `<dialog>` modals, keyboard-accessible navigation and charts, `tabular-nums` on numeric figures, and `prefers-reduced-motion` support.
