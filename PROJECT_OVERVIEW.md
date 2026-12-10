# ChequeMate: Strategic Salary, Tax & Income Management — Project Overview

> **ChequeMate** is a precision personal salary and income tracking platform. It lets users log take-home paycheques and full paystub breakdowns, manage diversified income sources (jobs, government benefits, contractor work), analyze tax withholdings and reserves, split deposits into pay-yourself-first buckets, project upcoming paydays, and benchmark progress against annual goals.

---

## 1. Executive Summary

ChequeMate is engineered for clean, exact visibility into net and gross earnings from the **income side** of personal finance:

- **Integer-Cents Precision**: All monetary amounts (`amount_cents`, `gross_cents`, `tax_cents`, `deductions_cents`, `reimbursement_cents`, `fixed_cents`, `goal_cents`) and rates (`tax_reserve_bps`, `weight_bps`) are stored and calculated as exact integers, eliminating floating-point rounding drift.
- **Paystub & Contractor Tax Intelligence**: Optional Gross Pay, Income Tax Withheld, and Deductions tracking alongside automatic contractor tax reserve set-aside calculations.
- **Pay-Yourself-First Allocations**: Deterministic integer-cent distribution across custom spending, savings, and investment buckets using the Largest Remainder Method.
- **Explicit Schedules & Predictive Paydays**: Per-source `pay_schedule` support (`auto`, `weekly`, `biweekly`, `semimonthly`, `monthly`, `irregular`) with 1-click `"Log"` prefill from the dashboard.
- **Bidirectional CSV Workflows**: Query-filtered CSV export with formula-injection protection and idempotent SHA-256 deduplicated bulk CSV import.

When launched against an empty database, the backend seeds a Demo User (`demo@payday.local`) with historical earnings data (Kung Fu Tea, Softchoice Co-op, CRA / Government benefits) matching records from `Salary.pdf`, while newly registered users start with a clean workspace and the 3-step onboarding checklist.

---

## 2. System Architecture & Tech Stack

```mermaid
flowchart TD
    Client["Browser / Client"]

    subgraph Frontend ["Frontend (Next.js 15 App Router)"]
        UI["UI Views (Overview, Paycheques, Taxes, Allocations, Sources)"]
        Components["Chart.js / Sparklines / Native Dialogs / Skeletons"]
        ServerActions["Server Actions & Zod Validation"]
        ProxyRoute["API Proxy Route (/api/[...path] + query forwarding)"]
    end

    subgraph Backend ["Backend Service (FastAPI on Port 8000 / 8001)"]
        API["FastAPI Routers (Sources, Paycheques, Settings, Allocations)"]
        Domain["Pydantic v2 Validators, CSV Engine & SHA-256 Deduplication"]
        Postgres[("PostgreSQL 16 Database (Alembic + asyncpg + Row Locking)")]
    end

    Client -->|Navigates / Interacts / Uploads CSV| UI
    UI --> Components
    Components -->|Mutations| ServerActions
    Components -->|Filtered Export| ProxyRoute
    ServerActions -->|HTTP JSON| ProxyRoute
    ProxyRoute -->|HTTP / JSON / CSV| API
    API --> Domain
    Domain --> Postgres
```

### Technology Highlights

- **Frontend**:
  - **Framework**: [Next.js 15](https://nextjs.org/) (App Router, React 19, Server Components & Client Components).
  - **Language**: TypeScript (strict typing across domain types, actions, services, and Zod schemas).
  - **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@theme inline`, `@layer base`, `@layer components` in `frontend/src/styles/globals.css`), Outfit + DM Mono fonts, `tabular-nums`, native `<dialog>` modals, and global `prefers-reduced-motion: reduce` support.
  - **Visualizations**: [Chart.js 4](https://www.chartjs.org/) (stacked bar + target line, cumulative + goal-pace line, source split doughnut) and interactive CSS sparklines.
  - **Validation**: [Zod](https://zod.dev/) schemas validating every Server Action payload.
- **Backend**:
  - **Framework**: Modular FastAPI architecture with SQLAlchemy 2.0 Async, Pydantic v2, `asyncpg`, and Alembic (`backend/src/`, `backend/alembic/`).
  - **Database**: PostgreSQL 16 managed via Alembic migrations (`alembic upgrade head`), functional `lower(...)` unique indexes, `BIGINT` cents columns, partial unique indexes, and per-user `FOR UPDATE` locking on allocation mutations (with SQLite `:memory:` fallback for fast offline unit tests).
- **Containerization**:
  - **Docker Compose**: Multi-container `frontend` (Node 22 Alpine, port `8080->3000`), `backend` (non-root Python 3.13-slim with healthcheck, port `8001->8000`), one-shot `migrate` service, and `postgres` (`postgres:16-alpine`, host port `5433->5432`) backed by persistent `payday-pgdata` volume.

---

## 3. Comprehensive Feature Breakdown

### 3.1. Overview Dashboard (`/`)

| Feature Component | Description |
| :--- | :--- |
| **Hero Total Counter** | Displays total net income for the active period with an animated cubic-eased count-up (`HeroTotalCounter`) that automatically disables under `prefers-reduced-motion`. |
| **Year-over-Year Delta** | Compares earnings against the prior year up to the exact calendar date (`▲ +X%` or `▼ -X%`). |
| **Year Switcher (`YearDropdown`)** | Styled native `<select>` inside the Hero pill showing each year's labeled net subtotal (`Net $X`), updating `?year=` cleanly with full keyboard/Escape/ARIA support. |
| **First-Run Onboarding & Smart Year Landing** | When no `?year=` is set and the current year has no paycheques, automatically lands on the latest year with data (with a switch pill). The 3-step onboarding checklist stays visible until all 3 steps are done (or dismissed), and the header **Import** button opens the global `ImportDialog` directly. |
| **Executive KPI Cards** | Displays Monthly Average, Best Month, Paycheque Count (and average), and Top Source share, plus a compact header badge when incomplete "Money to move" transfers exist. |
| **Goal Pace Overlays & Projections** | `MonthlyIncomeChart` overlays a dashed monthly target line (`goal / 12`), `CumulativeIncomeChart` overlays an annual linear goal pace curve, and the Yearly Goal card shows an inline `▲ ahead / ▼ behind pace` dollar delta alongside projected year-end totals and monthly runway. |
| **Actionable Next Paydays (`UpcomingPaydaysList`)** | Predicts upcoming dates using each source's explicit `pay_schedule` (after 1 paycheque) or 3-cheque median-gap detection (`auto`), highlights due/late dates, and includes a 1-click **Log** button that opens `PaychequeDialog` prefilled with the source, date, and estimated breakdown. |
| **Interactive Drill-Downs & Records** | Source distribution doughnut slices link to `/sources/[id]`, monthly bars link to `/paycheques?year=&month=`, and "By year" rows switch `?year=` (all with keyboard-accessible link equivalents), alongside all-time milestones and the 5 latest paycheques for the active year. |

---

### 3.2. Paycheques Ledger (`/paycheques`)

| Feature Component | Description |
| :--- | :--- |
| **Hierarchical Monthly Ledger & Mobile Cards** | Groups paycheques by calendar month with monthly deposit counts and subtotals, rendering a sortable desktop table (`Date`, `Source`, `Amount` synced to `?sort=`) and an `md:hidden` mobile card view with explicit 44px **Edit** and **Split** buttons plus source links (`/sources/[id]?year=`). |
| **URL-Synced Filters** | Filters by **Year**, **Month**, **Source**, **Search** (`Note, source, or amount…`, matching formatted currency and breakdown fields), and **Sort** (`?year=&month=&source=&q=&sort=`), with a 1-click **Clear filters** reset. |
| **Multi-Select Bulk Actions & Import Batch Undo** | Row checkboxes and a sticky bulk action bar support all-or-nothing **Reassign source** and **Delete selected**. Every import links inserted rows to `import_log_id`, enabling one-click **Undo this import** (protected when splits are already marked moved). |
| **Inline Allocation & Reserve Splits** | Expandable `Split` panel on rows showing immutable `paycheque_splits` snapshots (or live estimates for legacy rows), complete with 1-click **Copy** buttons (`(cents / 100).toFixed(2)`) for quick banking transfers. |
| **Filtered CSV Export** | Downloads `/api/export.csv` scoped to active `year`, `month`, `source_id`, and `q` filters via fetch + blob, with spreadsheet formula-injection escaping (`_safe_csv_cell`) and currency-labeled headers. |
| **Multi-File Two-Stage Import** | Global `ImportDialog` uploads multiple spreadsheets (`.csv`, `.tsv`, `.xlsx`, `.xlsm`, `.ods`), PDFs (with page-cap warnings), and images sequentially with per-file status (`queued` → `reading` → `done`/`failed`), exposes editable `Hours`, `Note`, and `Reimbursement` columns, runs server-side remap (`POST /api/paycheques/parse/remap`) for >200-row sheets, previews likely duplicates with an **"Import anyway"** override, persists `source_aliases`, and commits atomically via `POST /api/paycheques/import`. |
| **Import Pipeline Telemetry (`/paycheques/logs`)** | Lists Stage 1 (`parse`) and Stage 2 (`import`) runs (`import_pipeline_logs`, gated to `DEVELOPER`/`ADMIN`) with status/parser/warning filters and a step-by-step detail inspector (`/paycheques/logs/[id]`). |

---

### 3.3. Gross-to-Net & Tax Intelligence (`/taxes`)

- **"Yours to spend" Hero & YoY Retention Delta**: Shows net income minus contractor tax reserve set-asides, kept-after-deductions percentage with a year-over-year percentage-point badge, and a **"Tax to set aside"** checklist card tracking completed `tax_reserve` snapshots.
- **Retention Bar & Partial-Coverage Alignment**: Uses matching semantic tokens across bar segments and legend items, includes contractor reserves even on partial gross coverage, and excludes non-taxable `reimbursement_cents` from tax retention math.
- **Source Treatment, Paystub Breakdown & Tax-Year CSV Export**: Separates source withholding (`W-2` / `T4`) from untaxed contractor sources (`1099` / `T4A` reserve rates), lists detailed gross/tax/deduction/other-withheld/reimbursement breakdowns, and exports a filing-ready per-source summary (`GET /api/export/tax-summary.csv?year=YYYY`).

---

### 3.4. Pay-Yourself-First Allocations (`/allocations`)

- **Immutable Split Snapshots & "Money to Move" Checklist**: New and imported paycheques persist `paycheque_splits` rows at write time so future rule or reserve edits never rewrite past years. The **"Money to move"** card tracks pending transfers with per-row and per-paycheque completion plus Undo, and legacy rows can be frozen on demand (`POST /api/paycheques/splits/backfill`).
- **Flexible Rules, Batch Rebalance & Reorder**: Supports both percentage (`weight_bps`, up to 100% per scope) and fixed-dollar priority (`fixed_cents`) buckets, optional per-source overrides (`source_id`), atomic multi-rule rebalance and keyboard-accessible reorder (`PUT /api/allocations/batch`), and a YoY allocated-share delta badge.
- **Guarded Presets with Undo & Split Simulator**: One-click templates (`50-30-20`, `student-coop`, `aggressive-saver`) protected by `AlertDialog` confirmation and reversible via toast Undo (`POST /api/allocations/restore`), alongside a source-aware direct/gross-hourly split simulator.

---

### 3.5. Income Sources (`/sources` & `/sources/[id]`)

- **Accessible Source Cards (`SourceCardShell`)**: Full-card stretched `<Link>` overlay (`Cmd/Ctrl+Click` and keyboard support, preserving `?year=`), accessible contrast labels, elevated `z-10` 12-month sparkline bars with hover dollar tooltips (`data-tip`), and dedicated `Edit` triggers.
- **Source Hygiene (Guided Archive, Merge & Alias Manager)**: `SourceDialog` checks `paycheque_count` so sources with paycheques offer one-click **Archive** and **Merge into…** (`POST /api/sources/{id}/merge`) instead of a dead-end delete, and exposes learned **Import names** (`GET /api/sources/{id}/aliases`, `DELETE /api/sources/aliases/{alias_id}`).
- **Source Drilldown (`/sources/[id]`)**: Per-source Hero total, share of income, explicit or detected cadence, KPI cards, monthly chart, year-by-year breakdown bar, records, and searchable source ledger with inline expandable splits and Copy buttons.

---

### 3.6. Account Ownership, Auth & Accessibility

- **Account Backup, Self-Service Deletion & Display Currency**: Account settings (`UserMenu`) provide a versioned full JSON backup download (`GET /api/export/account.json`), self-service account deletion (`DELETE /api/auth/me` with password/typed `DELETE` confirmation), display currency selection (`CAD`, `USD`, `EUR`, `GBP`, `AUD` — display-only, no FX), and Google account link/unlink.
- **Auth & Recovery**: Supports email/password registration with optional 30-day "Remember me", Google OAuth sign-in/linking, SMTP-gated forgot/reset password (`/forgot-password`, `/reset-password`), `?next=` safe redirect preservation on 401 session expiry, and dashboard error boundaries (`app/(dashboard)/error.tsx`).

---

### 3.6. Interactive Dialogs & Accessibility

| Component | Key Capabilities |
| :--- | :--- |
| **`PaychequeDialog`** | Source chips (`+ New source` inline shortcut), take-home input, collapsible paystub breakdown drawer (`Gross`, `Tax`, `Deductions`) with live auto-net sync & discrepancy alert, live `$/h` preview, `"Same as last time"` preset, `"Save & add another"` batch mode, 0-source guard, double-submit pending state (`Saving…` / `Deleting…`), split summary toast, and 7-second delete Undo. |
| **`SourceDialog`** | Name, kind (`job`, `government`, `other`), native `<input type="color">`, `Pay Schedule` selector, tax treatment (`withheld` vs. `untaxed` reserve presets), archive toggle, pending state, and 2-step delete confirmation (`Delete source` → `Confirm delete?`) with relational delete protection. |
| **`GoalDialogTrigger`** | Set, update, or remove yearly take-home goals with pending/disabled guards. |
| **Navigation & Loading** | Persistent `?year=` links across tabs in `Navbar`, horizontally scrollable mobile nav pills, structural route skeletons (`skeleton.tsx`, `loading.tsx`), skip-to-content link, `global-error.tsx` / `not-found.tsx` heading hierarchy, and touch-gated <kbd>N</kbd> shortcut hints. |

---

## 4. Data Integrity & Business Rules

1. **Integer Cents & Basis Points**: Currency values (`amount_cents`, `gross_cents`, `tax_cents`, `deductions_cents`, `reimbursement_cents`, `fixed_cents`, `goal_cents`) and percentages (`tax_reserve_bps`, `weight_bps`) are persisted as integers.
2. **Database Integrity Constraints**:
   - `sources`: Unique case-insensitive `name` (`COLLATE NOCASE`), `kind IN ('job', 'government', 'other')`, `is_tax_withheld IN (0, 1)`, `tax_reserve_bps BETWEEN 0 AND 6000`, `pay_schedule IN ('auto', 'weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular')`.
   - `paycheques`: `FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE RESTRICT`, `FOREIGN KEY (import_log_id) REFERENCES import_pipeline_logs(id) ON DELETE SET NULL`, `date(paid_on) = paid_on`, `amount_cents > 0`, `reimbursement_cents IS NULL OR (reimbursement_cents >= 0 AND reimbursement_cents < amount_cents)`, `gross_cents IS NULL OR gross_cents + COALESCE(reimbursement_cents, 0) >= amount_cents`, `tax_cents >= 0`, `deductions_cents >= 0`, `hours > 0`, and partial unique index `idx_paycheques_import_hash` on `import_hash WHERE import_hash IS NOT NULL`.
   - `paycheque_splits`: Immutable per-paycheque split snapshots (`kind IN ('tax_reserve', 'bucket')`, `rule_id` FK `ON DELETE SET NULL`, `amount_cents >= 0`, `completed_at` nullable ISO-8601 UTC) written atomically on paycheque create/import and cascaded on paycheque delete.
   - `allocation_rules`: Unique case-insensitive `name` per scope (`user_id`, `COALESCE(source_id, 0)` via `uq_allocation_rules_user_scope_lower_name`), `category IN ('essentials', 'investments', 'savings', 'lifestyle')`, XOR constraint requiring exactly one of `weight_bps` (`1..10000`) or `fixed_cents` (`> 0`), optional `source_id` FK (`ON DELETE CASCADE`), 6-digit hex `color`, `active IN (0, 1)`, and total active percentage sum `<= 10000` bps per scope enforced under a user row lock.
   - `source_aliases`: Unique case-insensitive `raw_name` (1–60 chars) with `FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE CASCADE`, persisted on import commit and manageable per source.
   - `password_reset_tokens`: Single-use SHA-256 hashed tokens (`expires_at`, `used_at`, `user_id` FK `ON DELETE CASCADE`) for SMTP-gated password resets.
   - `import_pipeline_logs`: Persists `parse` / `import` run telemetry (`stage`, `status`, optional `parse_log_id` self-FK `ON DELETE SET NULL`, `parser_used`, timings, `steps_json`, and compacted `response_json`).
3. **Transaction Safety**: Mutations and batch CSV imports run inside async SQLAlchemy transactions with rollback on `IntegrityError`.

---

## 5. API Reference

| Method | Endpoint | Description | Request / Query | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Health check probe | *None* | `{"ok": true}` |
| `POST` | `/api/auth/register` | Create user account & start session | `{ name, email, password, remember_me? }` | `{ user, token }` |
| `POST` | `/api/auth/login` | Sign in & start session | `{ email, password, remember_me? }` | `{ user, token }` |
| `POST` | `/api/auth/demo` | Sign in as seeded Demo User | *None* | `{ user, token }` |
| `POST` | `/api/auth/logout` | Clear session cookie | *None* | `{"ok": true}` |
| `GET` | `/api/auth/me` | Get authenticated user profile | *None* | `UserResponse` |
| `DELETE` | `/api/auth/me` | Self-service account deletion | `{ password?, confirm: "DELETE" }` | `204 No Content` |
| `PUT` | `/api/auth/profile` | Update name and/or password | `{ name, current_password?, new_password? }` | `UserResponse` |
| `GET` | `/api/auth/oauth/google/start` | Start Google sign-in or account link (`?intent=link`) | `?intent=login\|link&origin=...` | `302 Redirect` |
| `DELETE` | `/api/auth/oauth/google` | Unlink Google identity (requires password) | *None* | `{"ok": true}` |
| `POST` | `/api/auth/forgot-password` | Request SMTP password reset email | `{ email }` | `{"ok": true}` |
| `POST` | `/api/auth/reset-password` | Reset password with single-use token | `{ token, new_password }` | `{"ok": true}` |
| `GET` | `/api/state` | Full application snapshot (scoped to current user) | *None* | `{ user, sources, paycheques, settings, allocations }` |
| `GET` | `/api/export.csv` | Download filtered or full paycheques CSV | `?year=YYYY&month=MM&source_id=N&q=...` | Streamed UTF-8 CSV |
| `GET` | `/api/export/tax-summary.csv` | Download per-source tax-year summary CSV | `?year=YYYY` | Streamed UTF-8 CSV |
| `GET` | `/api/export/account.json` | Download versioned full JSON account backup | *None* | Streamed JSON attachment |
| `GET` | `/api/paycheques` | List paycheques (desc, with `splits`) | *None* | `PaychequeResponse[]` |
| `POST` | `/api/paycheques` | Create a paycheque + split snapshot | `{ source_id, paid_on, amount, gross?, tax?, deductions?, reimbursement?, hours?, note? }` | `{"id": int}` |
| `POST` | `/api/paycheques/parse` | Stage 1 parse of spreadsheet, PDF, or image | `multipart/form-data` (`file`) | `{ filename, detected_mime, parser_used, rows, sheets, parse_log_id, warnings }` |
| `POST` | `/api/paycheques/parse/remap` | Server-side full-sheet column remap (>200 rows) | `multipart/form-data` (`file`, `sheet_name`, `mapping`) | `{ rows, total_rows, warnings }` |
| `POST` | `/api/paycheques/import` | Atomic idempotent CSV/row import | `{ csv_text?, rows?, auto_create_sources, parse_log_id? }` | `{ ok, imported_count, skipped_duplicates, created_sources, import_log_id, errors }` |
| `DELETE` | `/api/paycheques/import-batches/{log_id}` | Undo an import batch (`?force=true` if splits completed) | `?force=bool` | `{ ok, deleted_count }` |
| `POST` | `/api/paycheques/bulk` | Bulk delete or reassign paycheques | `{ action: "delete"\|"reassign", ids, source_id? }` | `{ ok, affected_count }` |
| `PATCH` | `/api/paycheques/{id}/splits/{split_id}` | Mark a split row moved / pending | `{ completed: bool }` | `PaychequeSplitResponse` |
| `POST` | `/api/paycheques/splits/complete` | Bulk mark splits moved / pending | `{ split_ids, completed: bool }` | `{ ok, updated_count }` |
| `POST` | `/api/paycheques/splits/backfill` | Freeze splits for legacy paycheques | *None* | `{ ok, backfilled_count }` |
| `POST` | `/api/paycheques/{id}/splits/recalculate` | Recalculate stale splits after edit | *None* | `PaychequeSplitResponse[]` |
| `GET` | `/api/paycheques/import-logs` | List recent parse/import telemetry logs | `?limit=&stage=&status=&parser_used=&has_warnings=` | `ImportPipelineLogSummary[]` |
| `GET` | `/api/paycheques/import-logs/{log_id}` | Inspect step-by-step pipeline telemetry | *None* | `ImportPipelineLogDetail` |
| `PUT` | `/api/paycheques/{id}` | Update a paycheque | Same as create payload | `{"ok": true, "splits_stale": bool}` |
| `DELETE` | `/api/paycheques/{id}` | Delete a paycheque | *None* | `{"ok": true}` |
| `GET` | `/api/sources` | List all income sources | *None* | `SourceResponse[]` |
| `POST` | `/api/sources` | Create an income source | `{ name, kind, color, archived, is_tax_withheld, tax_reserve_bps, pay_schedule }` | `{"id": int}` |
| `PUT` | `/api/sources/{id}` | Update an income source | Same as create payload | `{"ok": true}` |
| `DELETE` | `/api/sources/{id}` | Delete a source (blocked if paycheques exist) | *None* | `{"ok": true}` |
| `POST` | `/api/sources/{id}/merge` | Merge source paycheques, rules & aliases into another source | `{ target_source_id, keep_name_as_alias? }` | `{ ok, moved_paycheques, moved_aliases, dropped_rules_count }` |
| `GET` | `/api/sources/{id}/aliases` | List learned import aliases for a source | *None* | `SourceAliasResponse[]` |
| `DELETE` | `/api/sources/aliases/{alias_id}` | Remove a learned import alias | *None* | `{"ok": true}` |
| `PUT` | `/api/settings` | Set yearly income goals or display currency | `{ goal?, year?, currency? }` | `{"ok": true}` |
| `GET` | `/api/allocations` | List allocation rules & totals | *None* | `{ allocations, total_active_bps, unallocated_bps }` |
| `POST` | `/api/allocations` | Create an allocation rule (percentage or fixed-dollar, global or per-source) | `{ name, category, weight_bps\|percentage\|fixed_cents, source_id?, color, sort_order, active }` | `{"id": int}` |
| `PUT` | `/api/allocations/batch` | Atomically rebalance weights & reorder rules | `{ rules: [{ id, weight_bps?, fixed_cents?, active, sort_order }] }` | `{ allocations, total_active_bps, unallocated_bps }` |
| `POST` | `/api/allocations/restore` | Restore full rule set (preset undo) | `{ rules: [...] }` | `{ ok, count }` |
| `PUT` | `/api/allocations/{rule_id}` | Update an allocation rule | Same as create payload | `{"ok": true}` |
| `DELETE` | `/api/allocations/{rule_id}` | Delete an allocation rule | *None* | `{"ok": true}` |
| `POST` | `/api/allocations/presets` | Replace rules with a preset | `{"preset": "50-30-20"\|"student-coop"\|"aggressive-saver"}` | `{"ok": true, "count": int}` |

---

## 6. Directory Structure

```text
Salary_Management_App/
├── backend/
│   ├── test_app.py                     # Async backend integration & invariant tests
│   ├── Dockerfile                      # Non-root Python 3.13-slim container with healthcheck
│   ├── pyproject.toml                  # FastAPI / SQLAlchemy / Ruff / Pytest config
│   └── src/
│       ├── main.py                     # FastAPI app, lifespan, CORS, health check
│       ├── config.py                   # AppConfig settings, DATABASE_URL & pool config
│       ├── database.py                 # Async engine factory, seeding & SQLite fallback
│       ├── exceptions.py               # Domain exception types, SQLSTATE helpers & handlers
│       ├── models.py                   # SQLAlchemy Base & shared Pydantic response models
│       ├── allocations.py              # AllocationRule model, Largest Remainder & router
│       ├── paycheques/                 # Paycheque domain, multi-tier parsers, extractors, telemetry & router
│       ├── settings/                   # Goal settings & full-state snapshot domain
│       └── sources/                    # Source models, schedules, schemas, router, service
├── frontend/
│   ├── Dockerfile                      # Multi-stage Next.js standalone build
│   ├── package.json                    # Next.js 15, React 19, Chart.js 4, Zod, Tailwind CSS v4
│   ├── next.config.mjs                 # Next.js config
│   └── src/
│       ├── app/
│       │   ├── layout.tsx              # Root HTML shell & fonts
│       │   ├── global-error.tsx        # Root error boundary
│       │   ├── not-found.tsx           # 404 page
│       │   ├── (dashboard)/
│       │   │   ├── layout.tsx          # Dashboard shell, Navbar & global dialogs
│       │   │   ├── loading.tsx         # Structural dashboard skeleton
│       │   │   ├── page.tsx            # Overview dashboard
│       │   │   ├── paycheques/
│       │   │   │   ├── page.tsx      # Paycheques ledger page
│       │   │   │   └── logs/         # Import pipeline logs list & detail inspector pages
│       │   │   ├── taxes/page.tsx      # Tax intelligence page
│       │   │   ├── allocations/page.tsx# Allocations & simulator page
│       │   │   └── sources/
│       │   │       ├── page.tsx        # Sources grid page
│       │   │       └── [id]/
│       │   │           ├── loading.tsx # Structural source-detail skeleton
│       │   │           └── page.tsx    # Source drilldown page
│       │   └── api/[...path]/route.ts  # Backend proxy forwarding path + query string
│       ├── components/
│       │   ├── layout/navbar.tsx       # Year-preserving navigation & skip link
│       │   └── ui/                     # DialogProvider, YearDropdown, Skeleton
│       ├── features/
│       │   ├── allocations/            # Allocation buckets, presets & simulator
│       │   ├── overview/               # Charts, KPIs, onboarding, goal dialog & upcoming paydays
│       │   ├── paycheques/             # Ledger, PaychequeDialog, ImportDialog, sheet-mapper & log views
│       │   ├── sources/                # SourceCardShell, sparklines, SourceDialog & detail views
│       │   └── taxes/                  # Gross-to-net retention bar & tax tables
│       ├── lib/                        # Allocation engine, tax intelligence, DB client, utils
│       ├── styles/globals.css          # Tailwind v4 theme tokens, base & component layers
│       └── types/payday.ts             # Shared domain TypeScript interfaces
├── docs/                               # Specs, active plans, solutions, decisions & archived audits
├── AGENTS.md                           # AI agent instructions & invariants
├── CONCEPTS.md                         # Shared domain vocabulary
├── docker-compose.yml                  # Multi-container orchestration
├── PROJECT_OVERVIEW.md                 # Architecture & feature overview
└── README.md                           # Quick start & reference
```

---

## 7. Setup & Execution

### Option A: Running with Docker Compose (Recommended)

```bash
docker compose up -d --build
```

- Frontend: `http://localhost:8080` (configurable via `CHEQUEMATE_PORT`, with `PAYDAY_PORT` fallback)
- Backend API: `http://localhost:8001` (configurable via `BACKEND_PORT`)
- Persistent SQLite data is stored in the `payday-data` volume (`/data/salary.db`).

### Option B: Running Locally

1. **Start Backend**:
   ```bash
   cd backend
   pip install -e ".[dev]"
   fastapi dev src/main.py --port 8001
   ```

2. **Verify Backend Tests & Lint**:
   ```bash
   cd backend
   pytest
   ruff check .
   ```

3. **Start Frontend & Verify Build**:
   ```bash
   cd frontend
   npm install
   npm run typecheck
   npm run dev
   # Runs on http://localhost:3000
   ```
