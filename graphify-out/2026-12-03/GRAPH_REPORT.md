# Graph Report - Salary_Management_App  (2026-12-03)

## Corpus Check
- 202 files · ~120,909 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1488 nodes · 4232 edges · 109 communities (77 shown, 32 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 360 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b8be9b44`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- CustomModel
- test_app.py
- allocations.py
- paycheques/router.py
- actions.ts
- delete-paycheque.ts
- package.json
- import-dialog.tsx
- paycheques/service.py
- auth/dependencies.py
- Docker Compose backend Service
- compilerOptions
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- parsers.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- seed_database
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- AllocationRulePayload
- seed_demo_user.py
- payday-backend
- benchmarks/service.py
- extractors.py
- src/exceptions.py
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- Income & Ingestion
- overview-charts.tsx
- import-log-detail-view.tsx
- Option 2: Local Development
- db.ts
- payday.ts
- middleware.ts
- dashboard-shell.tsx
- vision_extract
- react
- goal-dialog.tsx
- _HtmlTableParser
- sources/index.ts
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
- _rows_from_pdf_tables
- AppConfig
- Payday Documentation
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- migrate_sqlite_to_postgres.py
- ADR: Multi-User Authentication & Tenant Isolation
- parse_cents
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- AGENTS.md — Payday (Salary & Income Management App)
- Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision
- Payday: Salary & Income Management App — Project Overview
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- oauth.py
- auth/router.py
- benchmark/index.ts
- auth/service.py
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- add_no_store_header
- auth/utils.py
- auth/schemas.py
- providers.tsx
- database.py
- SourcePayload
- ParsedPaychequeRow
- login/page.tsx
- benchmarks/router.py
- dependencies
- devDependencies
- do_run_migrations
- PostgreSQL Migration Implementation Plan
- Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation
- src/themes/ledger/ledger.js
- ledger.settings.ts
- ADR: Sign in with Google & Sign in with Apple (Backend OIDC + Zero New Dependencies)
- scripts
- parse_written_amount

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
  docs/decisions/2026-12-03-oauth-google-and-apple-signin.md → backend/src/database.py
- `Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `compact_parse_response()`  [INFERRED]
  docs/decisions/2026-11-23-universal-import-aliases-and-sheet-mapper.md → backend/src/paycheques/import_logs.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (109 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.13
Nodes (32): Solution, What Didn't Work, Why This Works, OverviewPage(), PageProps, PageProps, SourceDetailPage(), PageProps (+24 more)

### Community 1 - "CustomModel"
Cohesion: 0.13
Nodes (30): AllocationRuleResponse, UserResponse, CustomModel, ErrorResponse, ParsedSheetPreview, PaychequeImportPayload, PaychequeResponse, Raw grid preview & inferred column/row config for interactive Excel/CSV mapping. (+22 more)

### Community 2 - "test_app.py"
Cohesion: 0.06
Nodes (63): AsyncClient, asyncio, allocate_cents_largest_remainder(), Splits `amount_cents` across `active_rules` using the Largest Remainder Method., BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored. (+55 more)

### Community 3 - "allocations.py"
Cohesion: 0.16
Nodes (26): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+18 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.10
Nodes (40): alias, compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession (+32 more)

### Community 5 - "actions.ts"
Cohesion: 0.30
Nodes (9): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive(), allocationPresetSchema (+1 more)

### Community 6 - "delete-paycheque.ts"
Cohesion: 0.16
Nodes (11): UpdateGoalInput, updateGoalSchema, deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput, savePaychequeSchema, deleteSourceSchema, SaveSourceInput (+3 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.06
Nodes (47): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution, Skeleton(), importPaychequesAction(), PaychequeImportResult (+39 more)

### Community 9 - "paycheques/service.py"
Cohesion: 0.12
Nodes (31): BadRequestError, ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path (+23 more)

### Community 10 - "auth/dependencies.py"
Cohesion: 0.10
Nodes (25): health_check(), lifespan(), FastAPI, OkResponse, CurrentUserDep, DBDep, description, ge (+17 more)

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
Cohesion: 0.12
Nodes (37): clean_date(), _clean_day(), clean_hours(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match() (+29 more)

### Community 18 - "seed_database"
Cohesion: 0.40
Nodes (6): AsyncEngine, get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database()

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.17
Nodes (11): API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Key Features, Payday — Salary & Income Management App (+3 more)

### Community 23 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 24 - "seed_demo_user.py"
Cohesion: 0.20
Nodes (18): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+10 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.13
Nodes (25): argparse, main(), Run the labelled benchmark set through the real parse pipeline and save the…, BenchmarkRun, BenchmarkManifest, BenchmarkResult, _apply_results(), get_run() (+17 more)

### Community 28 - "extractors.py"
Cohesion: 0.11
Nodes (25): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract(), _ocr_engine() (+17 more)

### Community 29 - "src/exceptions.py"
Cohesion: 0.11
Nodes (28): AppError, ConflictError, _extract_sqlstate(), is_fk_violation(), NotFoundError, Exception, FastAPI, register_exception_handlers() (+20 more)

### Community 30 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.37
Nodes (14): useThemeMode(), configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColor(), SourceSplitChart() (+6 more)

### Community 33 - "import-log-detail-view.tsx"
Cohesion: 0.08
Nodes (46): Solution, Why This Works, ImportLogDetailPage(), PageProps, BenchmarkRunDetailView(), ResultCell(), runStatusBadge(), BenchmarkRunsView() (+38 more)

### Community 34 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 35 - "db.ts"
Cohesion: 0.16
Nodes (11): dynamic, proxy(), RouteContext, AllocationsPage(), PageProps, DEFAULT_PROVIDERS, db, FALLBACK_URLS (+3 more)

### Community 36 - "payday.ts"
Cohesion: 0.07
Nodes (54): ImportLogsPage(), PageProps, PageProps, PaychequesPage(), DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, YearOption (+46 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.21
Nodes (10): DashboardLayout(), dynamic, DashboardShell(), HASH_ROUTES, HashAndYearSync(), NAV_ITEMS, SidebarNavContent(), userInitials() (+2 more)

### Community 39 - "vision_extract"
Cohesion: 0.22
Nodes (13): _encode_vision_jpeg_b64(), vision_extract(), json(), 1. Where the time goes (measured), 2. Steps, 3. Tried and rejected (measured 2026-12-01), 4. Expected result, 5. Verification (+5 more)

### Community 40 - "react"
Cohesion: 0.12
Nodes (32): PageHeader(), PageHeaderProps, DialogContext, PaychequePrefill, useDialogs(), ExportButton(), YearDropdown(), YearDropdownProps (+24 more)

### Community 41 - "goal-dialog.tsx"
Cohesion: 0.43
Nodes (5): updateGoalAction(), formatGoalInput(), GoalDialogTrigger(), GoalDialogTriggerProps, parseDraftCents()

### Community 43 - "sources/index.ts"
Cohesion: 0.16
Nodes (17): SourcesPage(), deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc() (+9 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.17
Nodes (20): demoLoginAction(), loginAction(), logoutAction(), registerAction(), setSessionCookie(), updateProfileAction(), AuthCard(), handleDemoLogin() (+12 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.20
Nodes (15): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _set_sqlite_pragma(), _table_columns(), _table_exists() (+7 more)

### Community 46 - ".amount_cents"
Cohesion: 0.47
Nodes (6): 4. Invariants (do not break), 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 1 — Expand: Dual-Dialect Safe Backend Code, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary

### Community 48 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.25
Nodes (8): 3. Phased Implementation Plan, Cutover Sequence, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script, Phase 4 — Test Suite & End-to-End Verification, Phase 5 — Production Cutover & Rollback Runbook, Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup), Rollback Plan

### Community 66 - "_rows_from_pdf_tables"
Cohesion: 0.33
Nodes (5): _fields_from_tables(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable…, Extract multi-row tabular schedules from ruled PDF tables (e.g. annual salary…, _rows_from_pdf_tables()

### Community 67 - "AppConfig"
Cohesion: 0.16
Nodes (6): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, Decision, 1.1 Configuration (`backend/src/config.py`)

### Community 68 - "Payday Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 69 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.22
Nodes (8): pdf_extract(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 70 - "migrate_sqlite_to_postgres.py"
Cohesion: 0.19
Nodes (17): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, Idempotent SQLite -> PostgreSQL data migration CLI with checksum verification., _read_sqlite_snapshot() (+9 more)

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "parse_cents"
Cohesion: 0.14
Nodes (16): check_row(), cents(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, Apply cheque sanity guards and flag review items in exact integer cents., _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), parse_cents() (+8 more)

### Community 73 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

### Community 74 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App) (+1 more)

### Community 76 - "Payday: Salary & Income Management App — Project Overview"
Cohesion: 0.12
Nodes (15): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3.6. Interactive Dialogs & Accessibility, 3. Comprehensive Feature Breakdown, 4. Data Integrity & Business Rules (+7 more)

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "oauth.py"
Cohesion: 0.12
Nodes (37): build_apple_authorize_url(), build_apple_client_secret(), build_google_authorize_url(), create_oauth_state_token(), encode_oauth_cookie(), exchange_apple_code(), exchange_google_code(), fetch_jwks() (+29 more)

### Community 81 - "auth/router.py"
Cohesion: 0.20
Nodes (24): decode_oauth_cookie(), apple_oauth_callback(), get_auth_providers(), get_me(), google_oauth_callback(), _issue_session_response(), login(), login_demo() (+16 more)

### Community 82 - "benchmark/index.ts"
Cohesion: 0.18
Nodes (15): BenchmarkLogPage(), PageProps, toId(), BenchmarkRunPage(), PageProps, BenchmarkPage(), PageProps, getBenchmarkRunById (+7 more)

### Community 83 - "auth/service.py"
Cohesion: 0.28
Nodes (17): ErrorCode, StrEnum, DuplicateEmailError, InvalidCredentialsError, User, authenticate_oauth_user(), authenticate_user(), build_user_response() (+9 more)

### Community 84 - "src/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 85 - "frontend/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 86 - "ledger.palette.ts"
Cohesion: 0.50
Nodes (3): black, palette, white

### Community 90 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 91 - "auth/utils.py"
Cohesion: 0.13
Nodes (15): _extract_token(), get_current_user(), DBDep, Request, decode_access_token(), password_fingerprint(), Any, Stdlib scrypt password hashing and HS256 JWT token helpers. (+7 more)

### Community 92 - "auth/schemas.py"
Cohesion: 0.29
Nodes (8): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password()

### Community 93 - "providers.tsx"
Cohesion: 0.15
Nodes (13): dmMono, metadata, viewport, Providers(), ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug (+5 more)

### Community 94 - "database.py"
Cohesion: 0.40
Nodes (8): UserIdentity, Base, DeclarativeBase, logging_config, sqlalchemy, sqlalchemy_dialects, sqlalchemy_engine, sqlalchemy_orm

### Community 95 - "SourcePayload"
Cohesion: 0.28
Nodes (7): PaySchedule, StrEnum, SourceKind, Any, field_validator, model_validator, SourcePayload

### Community 96 - "ParsedPaychequeRow"
Cohesion: 0.13
Nodes (28): UnsupportedFileType, vision_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _deterministic_text_row(), _fields_from_summary_lines(), _infer_source_name() (+20 more)

### Community 97 - "login/page.tsx"
Cohesion: 0.26
Nodes (9): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), getAuthProviders, getCurrentUser, env (+1 more)

### Community 98 - "benchmarks/router.py"
Cohesion: 0.29
Nodes (9): get_benchmark_run(), list_benchmark_runs(), CurrentUserDep, DBDep, ge, le, Query, BenchmarkRunDetail (+1 more)

### Community 99 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 101 - "do_run_migrations"
Cohesion: 0.29
Nodes (7): do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online()

### Community 102 - "PostgreSQL Migration Implementation Plan"
Cohesion: 0.29
Nodes (6): 1. Codebase Audit — Exact SQLite Coupling Inventory, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Executive Summary, Goals & Non-Goals, PostgreSQL Migration Implementation Plan

### Community 103 - "Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation"
Cohesion: 0.29
Nodes (7): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Symptoms, What Didn't Work

### Community 104 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 105 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 106 - "ADR: Sign in with Google & Sign in with Apple (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.40
Nodes (4): ADR: Sign in with Google & Sign in with Apple (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context

### Community 107 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 108 - "parse_written_amount"
Cohesion: 0.67
Nodes (3): parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., test_cheque_preprocessing_dates_written_amount_and_sanity_guards()

## Knowledge Gaps
- **228 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+223 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 463 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `ParsedPaychequeRow`, `payday.ts`, `react`, `Payday: Salary & Income Management App — Project Overview`, `parsers.py`, `Income & Ingestion`?**
  _High betweenness centrality (0.364) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `_rows_from_pdf_tables`, `vision_extract`, `import-dialog.tsx`, `ensure_schema_migrations`, `ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)`?**
  _High betweenness centrality (0.275) - this node is a cross-community bridge._
- **Why does `ensure_schema_migrations()` connect `ensure_schema_migrations` to `ParsedPaychequeRow`, `test_app.py`, `AppConfig`, `PostgreSQL Migration Implementation Plan`, `ADR: Multi-User Authentication & Tenant Isolation`, `ADR: Sign in with Google & Sign in with Apple (Backend OIDC + Zero New Dependencies)`, `.amount_cents`, `seed_database`, `3. Phased Implementation Plan`, `seed_demo_user.py`, `database.py`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _228 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1289198606271777 - nodes in this community are weakly interconnected._
- **Should `CustomModel` be split into smaller, more focused modules?**
  _Cohesion score 0.1251778093883357 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.059018367961457395 - nodes in this community are weakly interconnected._