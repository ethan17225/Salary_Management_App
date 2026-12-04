# Graph Report - Salary_Management_App  (2026-12-03)

## Corpus Check
- 206 files · ~470,096 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1501 nodes · 4224 edges · 104 communities (72 shown, 32 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 359 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2c2a16f7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- settings/service.py
- test_app.py
- create_allocation
- paycheques/router.py
- AllocationsDashboard
- payday.ts
- package.json
- import-dialog.tsx
- benchmark-run-detail-view.tsx
- main.py
- Docker Compose backend Service
- compilerOptions
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- parsers.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- ImportLogDetailView
- providers.tsx
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- extractors.py
- src/exceptions.py
- paycheque-dialog.tsx
- Income & Ingestion
- overview-charts.tsx
- import-log-detail-view.tsx
- Option 2: Local Development
- route.ts
- paycheque-ledger.tsx
- middleware.ts
- dashboard-shell.tsx
- vision_extract
- react
- paycheques/index.ts
- _HtmlTableParser
- benchmark/index.ts
- auth-actions.ts
- ensure_schema_migrations
- .amount_cents
- frontend_src_features_allocations_index_allocationsdashboard
- PaychequePayload
- frontend_src_features_overview_index_overviewdashboard
- 3. Phased Implementation Plan
- frontend_src_features_paycheques_index_getimportlogbyid
- postcss.config.mjs
- zoneinfo
- frontend_src_features_paycheques_index_getimportlogs
- frontend_src_features_paycheques_index_getpaychequesdata
- frontend_src_features_paycheques_index_importlogdetailview
- frontend_src_features_paycheques_index_importlogsview
- frontend_src_features_paycheques_index_paychequedialog
- frontend_src_features_paycheques_index_paychequesview
- frontend_src_features_sources_index_getsourcebyid
- frontend_src_features_sources_index_getsourcesdata
- frontend_src_features_sources_index_sourcedetailview
- frontend_src_features_sources_index_sourcedialog
- frontend_src_features_sources_index_sourcegrid
- frontend_src_features_taxes_index_taxesdashboard
- dependencies
- AppConfig
- ChequeMate Documentation
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- devDependencies
- ADR: Multi-User Authentication & Tenant Isolation
- clean_money
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- paycheques/service.py
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- oauth.py
- auth/router.py
- [logId]/page.tsx
- auth/service.py
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- src/themes/ledger/ledger.js
- ledger.settings.ts
- CustomModel
- get_current_user
- database.py
- sources/schemas.py
- ParsedPaychequeRow
- valid_paycheque_id
- is_unique_violation
- scripts
- Concepts
- cryptography_hazmat_primitives_asymmetric_utils
- Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision
- chequemate-backend

## God Nodes (most connected - your core abstractions)
1. `react` - 42 edges
2. `CustomModel` - 39 edges
3. `@astryxdesign/core` - 36 edges
4. `useDialogs()` - 36 edges
5. `next` - 35 edges
6. `User` - 33 edges
7. `Source` - 33 edges
8. `fmt()` - 31 edges
9. `Paycheque` - 31 edges
10. `parse_cents()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-03-google-oauth-signin.md → backend/src/database.py
- `Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/database.py
- `Step 4 — Parallel pages for multi-page scans (deferred)` --references--> `_try_vision_parse()`  [INFERRED]
  docs/plans/2026-12-vision-latency/plan.md → backend/src/paycheques/parsers.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (104 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.14
Nodes (30): Solution, What Didn't Work, Why This Works, OverviewPage(), PageProps, PageProps, SourceDetailPage(), PageProps (+22 more)

### Community 1 - "settings/service.py"
Cohesion: 0.14
Nodes (22): AllocationRuleResponse, list_allocations(), PaychequeResponse, Settings and aggregate state bounded context., get_state(), CurrentUserDep, DBDep, put (+14 more)

### Community 2 - "test_app.py"
Cohesion: 0.05
Nodes (76): AsyncClient, asyncio, migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot() (+68 more)

### Community 3 - "create_allocation"
Cohesion: 0.10
Nodes (25): AllocationPresetPayload, AllocationRulePayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+17 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.09
Nodes (44): alias, get_auth_providers(), compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any (+36 more)

### Community 5 - "AllocationsDashboard"
Cohesion: 0.24
Nodes (12): AllocationsPage(), PageProps, applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), handleApplyPreset(), handleDeleteRule() (+4 more)

### Community 6 - "payday.ts"
Cohesion: 0.09
Nodes (32): SourcesPage(), deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput, savePaychequeSchema, deleteSourceAction(), saveSourceAction(), KIND_OPTIONS (+24 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.06
Nodes (47): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution, Skeleton(), importPaychequesAction(), PaychequeImportResult (+39 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.24
Nodes (16): BenchmarkRunDetailView(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), runStatusBadge(), FIELD_LABELS, FIELD_ORDER, formatScore() (+8 more)

### Community 10 - "main.py"
Cohesion: 0.09
Nodes (28): AsyncEngine, init_db(), async_sessionmaker, add_no_store_header(), health_check(), lifespan(), FastAPI, Request (+20 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 14 - "parsers.py"
Cohesion: 0.13
Nodes (27): _clean_day(), _clean_month(), _clean_year(), _header_match(), _map_header_columns(), _match_known_source(), _norm_header_key(), _parse_section_banner() (+19 more)

### Community 17 - "docs/README.md"
Cohesion: 0.28
Nodes (3): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Context

### Community 18 - "parse_upload"
Cohesion: 0.15
Nodes (17): llm_available(), vision_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _llm_fallback_for_text(), parse_upload(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -… (+9 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.18
Nodes (10): API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Project Structure (+2 more)

### Community 23 - "ImportLogDetailView"
Cohesion: 0.14
Nodes (16): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+8 more)

### Community 24 - "providers.tsx"
Cohesion: 0.15
Nodes (13): dmMono, metadata, viewport, Providers(), ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug (+5 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (30): main(), Run the labelled benchmark set through the real parse pipeline and save the…, get_benchmark_run(), list_benchmark_runs(), CurrentUserDep, DBDep, ge, le (+22 more)

### Community 28 - "extractors.py"
Cohesion: 0.11
Nodes (25): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_extract(), _ocr_engine(), ocr_text() (+17 more)

### Community 29 - "src/exceptions.py"
Cohesion: 0.10
Nodes (34): AppError, BadRequestError, ConflictError, NotFoundError, Exception, FastAPI, register_exception_handlers(), UnauthorizedError (+26 more)

### Community 30 - "paycheque-dialog.tsx"
Cohesion: 0.14
Nodes (21): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+13 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.25
Nodes (8): Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source, Source Alias, Statutory Withholding, Two-Stage Import

### Community 32 - "overview-charts.tsx"
Cohesion: 0.37
Nodes (14): useThemeMode(), configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColor(), SourceSplitChart() (+6 more)

### Community 33 - "import-log-detail-view.tsx"
Cohesion: 0.15
Nodes (20): asNumber(), asString(), DEFAULT_OPEN_STEPS, isRecord(), ReturnedOutputCard(), STEP_BAR_COLORS, StepBody(), PARSER_OPTIONS (+12 more)

### Community 34 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 35 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 36 - "paycheque-ledger.tsx"
Cohesion: 0.13
Nodes (28): DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, ExportButton(), YearOption, AllocationsDashboardProps (+20 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.25
Nodes (9): BrandLogo(), BrandLogoProps, DashboardShell(), HASH_ROUTES, HashAndYearSync(), NAV_ITEMS, SidebarNavContent(), userInitials() (+1 more)

### Community 39 - "vision_extract"
Cohesion: 0.22
Nodes (13): _encode_vision_jpeg_b64(), vision_extract(), json(), 1. Where the time goes (measured), 2. Steps, 3. Tried and rejected (measured 2026-12-01), 4. Expected result, 5. Verification (+5 more)

### Community 40 - "react"
Cohesion: 0.11
Nodes (35): PageHeader(), PageHeaderProps, useDialogs(), YearDropdown(), YearDropdownProps, CATEGORY_LABELS, CATEGORY_OPTIONS, PRESET_CARDS (+27 more)

### Community 41 - "paycheques/index.ts"
Cohesion: 0.22
Nodes (10): DashboardLayout(), dynamic, ImportLogsPage(), PageProps, PageProps, PaychequesPage(), DialogProvider(), PaychequesView() (+2 more)

### Community 43 - "benchmark/index.ts"
Cohesion: 0.33
Nodes (8): BenchmarkPage(), PageProps, getBenchmarkRuns, BenchmarkMiss, BenchmarkResult, BenchmarkRunDetail, BenchmarkRunSummary, ImportLogParser

### Community 44 - "auth-actions.ts"
Cohesion: 0.09
Nodes (35): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), demoLoginAction(), loginAction(), logoutAction() (+27 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.21
Nodes (14): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _set_sqlite_pragma(), _table_columns(), _table_exists() (+6 more)

### Community 46 - ".amount_cents"
Cohesion: 0.31
Nodes (10): 4. Invariants (do not break), _safe_csv_cell(), 1.3 Dialect-Safe SQLAlchemy Models, 1.4 Service & Error-Handling Updates, 2. Key Architectural Decisions & Trade-offs, Phase 1 — Expand: Dual-Dialect Safe Backend Code, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary (+2 more)

### Community 48 - "PaychequePayload"
Cohesion: 0.33
Nodes (4): PaychequePayload, Any, field_validator, model_validator

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.14
Nodes (13): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+5 more)

### Community 66 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 67 - "AppConfig"
Cohesion: 0.16
Nodes (6): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, 1.1 Configuration (`backend/src/config.py`), 1. Codebase Audit — Exact SQLite Coupling Inventory

### Community 68 - "ChequeMate Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 69 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.22
Nodes (8): pdf_extract(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 70 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "clean_money"
Cohesion: 0.22
Nodes (16): clean_date(), clean_hours(), clean_money(), _clean_text(), _infer_headerless_columns(), _is_banner_row(), _is_row_data_like(), Extract multi-row tabular schedules from ruled PDF tables (e.g. annual salary… (+8 more)

### Community 73 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.11
Nodes (34): ErrorCode, StrEnum, InvalidSourceReference, Paycheques bounded context., Paycheque, cents(), cents(), PaychequeImportPayload (+26 more)

### Community 76 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.15
Nodes (12): 2. System Architecture & Tech Stack, 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure, 7. Setup & Execution (+4 more)

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "oauth.py"
Cohesion: 0.11
Nodes (37): build_google_authorize_url(), create_oauth_state_token(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair(), _is_email_verified() (+29 more)

### Community 81 - "auth/router.py"
Cohesion: 0.21
Nodes (22): decode_oauth_cookie(), get_me(), google_oauth_callback(), _issue_session_response(), login(), login_demo(), logout(), _oauth_error_redirect() (+14 more)

### Community 82 - "[logId]/page.tsx"
Cohesion: 0.33
Nodes (7): BenchmarkLogPage(), PageProps, toId(), BenchmarkRunPage(), PageProps, getBenchmarkRunById, getImportLogById

### Community 83 - "auth/service.py"
Cohesion: 0.27
Nodes (18): ErrorCode, StrEnum, DuplicateEmailError, InvalidCredentialsError, User, OAuthIdentity, authenticate_oauth_user(), authenticate_user() (+10 more)

### Community 84 - "src/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 85 - "frontend/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 86 - "ledger.palette.ts"
Cohesion: 0.50
Nodes (3): black, palette, white

### Community 90 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 91 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 92 - "CustomModel"
Cohesion: 0.23
Nodes (12): AuthProvidersResponse, Any, field_validator, UserLogin, UserRegister, UserResponse, UserUpdate, _validate_email() (+4 more)

### Community 93 - "get_current_user"
Cohesion: 0.17
Nodes (11): _extract_token(), get_current_user(), DBDep, Request, decode_access_token(), Any, ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered (+3 more)

### Community 94 - "database.py"
Cohesion: 0.11
Nodes (41): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+33 more)

### Community 95 - "sources/schemas.py"
Cohesion: 0.20
Nodes (11): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, Any, field_validator (+3 more)

### Community 96 - "ParsedPaychequeRow"
Cohesion: 0.13
Nodes (24): check_row(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _norm_cell() (+16 more)

### Community 97 - "valid_paycheque_id"
Cohesion: 0.33
Nodes (6): CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id()

### Community 98 - "is_unique_violation"
Cohesion: 0.70
Nodes (5): _extract_sqlstate(), is_fk_violation(), is_unique_violation(), Decision, IntegrityError

### Community 99 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 100 - "Concepts"
Cohesion: 0.40
Nodes (4): Accounts & Tenancy, Concepts, Flagged ambiguities, User Account

## Knowledge Gaps
- **239 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+234 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 475 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `ParsedPaychequeRow`, `paycheque-ledger.tsx`, `react`, `parsers.py`, `.amount_cents`, `Income & Ingestion`?**
  _High betweenness centrality (0.371) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `vision_extract`, `clean_money`, `import-dialog.tsx`, `ensure_schema_migrations`, `docs/README.md`, `parse_upload`?**
  _High betweenness centrality (0.279) - this node is a cross-community bridge._
- **Why does `ParsedPaychequeRow` connect `ParsedPaychequeRow` to `test_app.py`, `clean_money`, `paycheques/service.py`, `parsers.py`, `parse_upload`, `benchmarks/service.py`, `CustomModel`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _239 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1358974358974359 - nodes in this community are weakly interconnected._
- **Should `settings/service.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14193548387096774 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05106382978723404 - nodes in this community are weakly interconnected._