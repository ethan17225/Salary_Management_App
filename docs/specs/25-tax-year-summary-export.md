---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F25]
---

# Spec: Tax-Year Summary CSV Export — V1

## Assumptions
1. The math mirrors `computePaychequeBreakdown` (`frontend/src/lib/tax-intelligence.ts`) per paycheque, so the file matches `/taxes`. Gross counts only when `gross_cents >= amount_cents`, otherwise net is used. Withholding is split into tax, deductions, and "other withheld" (the unclassified rest). The reserve is the snapshot `tax_reserve` split when present, else the live contractor formula.
2. This file is never re-imported, so money headers carry the currency code (F19), e.g. `Gross (CAD)`.
3. `year` is required. On `/taxes` in "All years" mode the button is hidden.

## Objective
At filing time, I download one CSV per tax year with my totals per income source instead of rebuilding them by hand.

## Current Behavior
`/taxes` (`features/taxes/components/taxes-dashboard.tsx`) has no export. `/api/export.csv` exports individual paycheques only.

## New Behavior / UX
- `/taxes` header gets **Export tax summary** (the R04 `ExportButton` fetch pattern) when a single year is selected. The file is named `chequemate-tax-summary-<year>.csv`.
- Columns: `Source, Kind, Tax treatment, Paycheques, With paystub breakdown, Gross (CUR), Tax (CUR), Deductions (CUR), Other withheld (CUR), Take-home (CUR), Reserve planned (CUR), Reserve set aside (CUR)`. Sources are ordered by name and only sources with pay in that year are listed. A final `Total` row sums every numeric column.
- Tax treatment reads `Withheld at source` or `Untaxed (set aside yourself)`. `Reserve set aside` sums `tax_reserve` splits marked moved (F13).
- Money is integer cents formatted `0.00`. Text cells go through `_safe_csv_cell`.

## Data Model & API
- No migration. **`GET /api/export/tax-summary.csv?year=YYYY`** → `200 text/csv`; a missing or invalid year → `400`/`422`.

## Tech Stack / Commands
Existing stack. `cd backend && .venv/bin/python -m pytest && ruff check .`; `cd frontend && npm run typecheck && npm run build`.

## Project Structure
`backend/src/paycheques/{service,router}.py`, `backend/test_app.py`, `frontend/src/features/taxes/components/taxes-dashboard.tsx`.

## Code Style
```python
writer.writerow([_safe_csv_cell(name), kind, treatment, count, covered, *(_money(v) for v in totals)])
```

## Testing Strategy
`backend/test_app.py::test_tax_summary_csv_per_source_totals_and_reserves`: a T4 source with a full stub plus an untaxed contractor with a 20% reserve and one moved split. It asserts the per-source columns, the totals row, `Other withheld`, the planned vs set-aside reserve, year filtering, the currency in headers, formula escaping, and that a missing year returns 4xx.

## Boundaries
- **Always:** scope by `user_id`; escape text cells; keep the math identical to the frontend breakdown.
- **Never:** jurisdiction brackets or estimated tax owed (plan §9).

## Success Criteria
1. Per-source gross, tax, deductions, other, and net match the `/taxes` table for the same year.
2. The totals row equals the column sums.
3. Unchanged: `/api/export.csv`.

## Out of Scope (Deferred)
Per-month breakdowns, PDF output, multi-year files.

## Open Questions
None.

## Tasks
- [x] Task: Backend `build_tax_summary_csv` + route + test; `/taxes` Export tax summary button.
  - Acceptance: New test passes; typecheck and build pass; the button downloads the file for 2026.
  - Verify: backend and frontend gates above.
  - Files: `backend/src/paycheques/{service,router}.py`, `backend/test_app.py`, `frontend/src/features/taxes/components/taxes-dashboard.tsx`
