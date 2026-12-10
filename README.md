# ChequeMate — Strategic Salary, Tax & Income Management

> **ChequeMate** is a personal salary and income tracking application built for exact visibility into net and gross earnings, multi-source income tracking, tax intelligence, pay-yourself-first allocations, and annual goal pacing.

---

## Key Features

- **Overview Dashboard (`/`)**:
  - Animated net income hero counter, year-over-year pacing delta, and native `YearDropdown` (`?year=...` or All Time with labeled net subtotals).
  - Executive KPIs (monthly average, best month, paycheque count, top source) and a 3-step first-run onboarding card when no paycheques exist yet.
  - Interactive Chart.js visualizations with annual **goal pace target lines** on monthly bar and cumulative line charts, plus an inline `▲ ahead / ▼ behind pace` delta badge.
  - Actionable **Next paydays** list with explicit per-source `pay_schedule` support (`auto`, `weekly`, `biweekly`, `semimonthly`, `monthly`, `irregular`) and 1-click **Log** deposit prefill.
- **Paycheques Ledger (`/paycheques`)**:
  - Monthly grouped deposit ledger with URL-synced filters (`?year=&source=&q=`), 1-click **Clear filters**, and expandable **Split** panels with 1-click **Copy** buttons for bucket & tax-reserve transfers.
  - Smart `PaychequeDialog` with collapsible Gross/Tax/Deductions drawer, live auto-net sync, live `$/h` rate preview, `"Same as last time"` preset, `"Save & add another"` batch mode, and 7-second undoable delete toasts.
  - **Filtered CSV Export** (`GET /api/export.csv?year=&source_id=&q=`) with formula-injection escaping and **Multi-Format Two-Stage Import** (`POST /api/paycheques/parse` $\rightarrow$ `POST /api/paycheques/import`) supporting spreadsheets (`.csv`, `.tsv`, `.xlsx`, `.xlsm`, `.ods`, HTML/text `.xls` with multi-sheet tabs, split `Month`/`Day`/`Year` columns, and interactive column/start-row mapping), paystub/summary PDFs, cheques, e-Transfer/CRA deposit notices, learned `source_aliases`, SHA-256 deduplication, and `/paycheques/logs` pipeline telemetry.
- **Income Sources (`/sources` & `/sources/[id]`)**:
  - Accessible stretched-link source cards with interactive 12-month sparklines (`data-tip` hover totals), hourly net/gross rates, custom pay schedules, tax treatment settings, and 2-step delete confirmation (blocked if paycheques exist).
- **Tax Intelligence (`/taxes`)**:
  - Gross-to-net retention breakdown aligned across tracked stubs (`frontend/src/lib/tax-intelligence.ts`), W-2/T4 withholding vs. 1099/T4A contractor tax reserve tracking, and per-source/per-stub breakdown tables.
- **Pay-Yourself-First Allocations (`/allocations`)**:
  - Integer-cent Largest Remainder allocation rules (`frontend/src/lib/allocation-engine.ts`), guarded 1-click presets (`window.confirm`), and a direct/hourly paycheque split simulator.
- **Productivity & Accessibility**:
  - Persistent `?year=` parameter across navigation tabs, structural loading skeletons (`loading.tsx`), <kbd>N</kbd> shortcut on fine-pointer devices, accessible `<dialog>` modals, ARIA live toasts, and global `prefers-reduced-motion` support.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Chart.js 4, Zod |
| **Backend** | Python 3.11+ (3.13 in Docker), FastAPI, Pydantic v2, SQLAlchemy 2.0 (async), `asyncpg`, Alembic |
| **Database** | PostgreSQL 16 (production / Docker) with `BIGINT` cents, `lower()` unique indexes, and `FOR UPDATE` allocation locking (SQLite `:memory:` fallback for offline unit tests) |
| **Containerization** | Docker & Docker Compose (`frontend`, `backend`, `migrate`, `postgres` with `payday-pgdata` volume) |

---

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
docker compose up -d --build
```

- **Frontend**: `http://localhost:8080` (configurable via `CHEQUEMATE_PORT`, with `PAYDAY_PORT` fallback)
- **Backend API**: `http://localhost:8001` (configurable via `BACKEND_PORT`)
- **Persistence**: PostgreSQL 16 database is stored in the `payday-pgdata` Docker volume (bound on `127.0.0.1:${POSTGRES_PORT:-5433}`); legacy `payday-data` stays mounted read-only at `/data` during burn-in.

### Option 2: Local Development

#### 1. Start the Backend

```bash
cd backend
pip install -e ".[dev]" # or: uv sync
fastapi dev src/main.py --port 8001
```

> **Note:** The frontend defaults `BACKEND_URL` to `http://127.0.0.1:8001`. If you run FastAPI on port `8000`, set `BACKEND_URL=http://127.0.0.1:8000` in the frontend environment.

#### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

- Frontend runs at `http://localhost:3000`.
- Type-check with `npm run typecheck`.

---

## Testing & Linting

### Backend

```bash
cd backend
pytest
ruff check .
```

### Frontend

```bash
cd frontend
npm run typecheck
npm run build
```

---

## API Overview

Interactive OpenAPI docs are available at `/docs` when `ENVIRONMENT` is `local` or `staging`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/auth/register` | Register a new user account |
| `POST` | `/api/auth/login` | Sign in with email and password |
| `POST` | `/api/auth/demo` | Sign in to the seeded Demo User account |
| `POST` | `/api/auth/logout` | Clear session cookie |
| `GET` | `/api/auth/me` | Get authenticated user profile |
| `PUT` | `/api/auth/profile` | Update display name or password |
| `GET` | `/api/state` | Full user-scoped application state (user, sources, paycheques, settings, allocations) |
| `PUT` | `/api/settings` | Set or clear the annual income goal |
| `GET` | `/api/sources` | List all income sources |
| `POST` | `/api/sources` | Create an income source (includes `pay_schedule` and tax reserve config) |
| `PUT` | `/api/sources/{id}` | Update an income source |
| `DELETE` | `/api/sources/{id}` | Delete an income source (blocked if paycheques exist) |
| `GET` | `/api/paycheques` | List paycheques |
| `POST` | `/api/paycheques` | Create a paycheque |
| `POST` | `/api/paycheques/parse` | Stage 1 multi-format file parser (spreadsheets, PDFs, cheques, deposits) |
| `POST` | `/api/paycheques/import` | Atomic bulk CSV/row import with SHA-256 deduplication & alias learning |
| `GET` | `/api/paycheques/import-logs` | List recent parse and import telemetry runs |
| `GET` | `/api/paycheques/import-logs/{log_id}` | Inspect step-by-step parser telemetry for a log run |
| `PUT` | `/api/paycheques/{id}` | Update a paycheque |
| `DELETE` | `/api/paycheques/{id}` | Delete a paycheque |
| `GET` | `/api/export.csv` | Export paycheques as CSV (`?year=&source_id=&q=` optional filters) |
| `GET` | `/api/allocations` | List allocation rules |
| `POST` | `/api/allocations` | Create an allocation rule |
| `PUT` | `/api/allocations/{rule_id}` | Update an allocation rule |
| `DELETE` | `/api/allocations/{rule_id}` | Delete an allocation rule |
| `POST` | `/api/allocations/presets` | Apply allocation presets |

---

## Project Structure

```text
Salary_Management_App/
├── backend/
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── test_app.py
│   └── src/
│       ├── main.py              # FastAPI entrypoint, CORS, lifespan, health check
│       ├── config.py            # Pydantic settings (DB_PATH, PORT, CORS_ORIGINS)
│       ├── database.py          # Async SQLite engine, migrations & seeding
│       ├── models.py            # Shared SQLAlchemy & Pydantic models
│       ├── allocations.py       # Pay-yourself-first allocation rules API
│       ├── auth/                # Multi-user auth domain (scrypt, HS256 JWT, router, service)
│       ├── paycheques/          # Paycheque domain (router, service, import/export, schemas, models)
│       ├── sources/             # Source domain (router, service, schedules, schemas, models)
│       └── settings/            # Settings & full-state snapshot domain
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app/
│       │   ├── (dashboard)/     # Overview, Paycheques, Sources, Taxes, Allocations & skeletons
│       │   └── api/[...path]/   # Proxy route forwarding path + query parameters to FastAPI
│       ├── components/          # Navbar, DialogProvider, YearDropdown, Skeleton
│       ├── features/            # Feature-sliced UI, actions, schemas, services
│       ├── lib/                 # Allocation engine, tax intelligence, DB & env helpers
│       └── styles/              # Tailwind CSS v4 design tokens & utility layers
├── docs/                        # Specs, active plans, solutions, decisions & archived audits
├── AGENTS.md                    # AI agent instructions & invariants
├── CONCEPTS.md                  # Shared domain vocabulary
├── docker-compose.yml           # Multi-container orchestration
├── PROJECT_OVERVIEW.md          # Detailed architecture & feature documentation
└── README.md                    # Project quick start & reference
```

---

## Environment Variables

### Backend (`backend/src/config.py`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `ENVIRONMENT` | `local` | Enables `/docs` when `local` or `staging` |
| `DATABASE_URL` | unset | PostgreSQL async connection string (`postgresql+asyncpg://...`); falls back to SQLite `DB_PATH` when unset |
| `DB_PATH` | `data/salary.db` | Path to SQLite database file (offline tests / fallback) |
| `PORT` | `8000` | Backend listen port |
| `CORS_ORIGINS` | `["*"]` | Allowed CORS origins |
| `AUTH_SECRET_KEY` | dev default | Secret used to sign session JWTs and OAuth state cookies (set a strong 32+ byte secret in production) |
| `AUTH_COOKIE_SECURE` | `false` | Set `true` behind HTTPS |
| `ENABLE_DEMO_LOGIN` | `false` | Enables the demo login endpoint and login-page button |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | unset | Enables Google OAuth sign-in and account linking when set |
| `OCR_RUNTIME` | `docker` | `"local"` routes Vision OCR to host Ollama/OpenAI API; `"docker"` uses RapidOCR + CPU LLM |
| `VISION_API_BASE_URL` | `None` | Vision endpoint override (defaults to `http://host.docker.internal:11434/v1` when `OCR_RUNTIME=local`) |
| `VISION_MODEL_NAME` | `qwen3-vl:4b-instruct` | Local Vision model name for paystubs, cheques, and deposit screenshots |
| `PUBLIC_APP_URL` | `http://localhost:8080` | Public origin used for OAuth callbacks and password-reset links |
| `SMTP_HOST` | unset | Turns on "Forgot password?" when set; reset emails go out over SMTP |
| `SMTP_PORT` | `587` | SMTP port |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | unset | SMTP login (skipped when the username is empty) |
| `SMTP_FROM` | `SMTP_USERNAME` | From address on reset emails |
| `SMTP_STARTTLS` | `true` | Upgrade the SMTP connection with STARTTLS |

### Frontend (`frontend/src/lib/env.ts`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `BACKEND_URL` | `http://127.0.0.1:8001` | Upstream FastAPI backend URL |
