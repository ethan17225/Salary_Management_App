# Graph Report - Salary_Management_App  (2026-12-03)

## Corpus Check
- 203 files · ~119,949 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1484 nodes · 4202 edges · 102 communities (70 shown, 32 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 359 edges (avg confidence: 0.94)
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
- get
- allocations-dashboard.tsx
- react
- package.json
- import-dialog.tsx
- Paycheque
- OkResponse
- Docker Compose backend Service
- compilerOptions
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- parsers.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- main.py
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- AllocationRulePayload
- seed_demo_user.py
- payday-backend
- benchmarks/service.py
- extractors.py
- Source
- paycheque-dialog.tsx
- Income & Ingestion
- overview-charts.tsx
- paycheques/index.ts
- Option 2: Local Development
- route.ts
- payday.ts
- middleware.ts
- dashboard-shell.tsx
- vision_extract
- useDialogs
- overview-dashboard.tsx
- _HtmlTableParser
- source-dialog.tsx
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
- paycheques/router.py
- AppConfig
- Payday Documentation
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- migrate_sqlite_to_postgres.py
- ADR: Multi-User Authentication & Tenant Isolation
- parse_cents
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- AGENTS.md — Payday (Salary & Income Management App)
- paycheques/service.py
- Payday: Salary & Income Management App — Project Overview
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- oauth.py
- auth/router.py
- import_logs.py
- auth/service.py
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- GoalUpdate
- auth/dependencies.py
- auth/schemas.py
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
- database.py
- SourcePayload
- ParsedPaychequeRow
- valid_paycheque_id
- register_exception_handlers
- parse_and_log
- Concepts
- cryptography_hazmat_primitives_asymmetric_utils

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
- `Consequences / Trade-offs` --references--> `compact_parse_response()`  [INFERRED]
  docs/decisions/2026-11-23-universal-import-aliases-and-sheet-mapper.md → backend/src/paycheques/import_logs.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (102 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.18
Nodes (20): AllocationsPage(), PageProps, PageProps, SourceDetailPage(), SourcesPage(), computeSourceYearSlice(), getSourceById, getSourcesData (+12 more)

### Community 1 - "CustomModel"
Cohesion: 0.19
Nodes (20): AllocationRuleResponse, UserResponse, CustomModel, ErrorResponse, PaychequeResponse, Settings and aggregate state bounded context., get_state(), CurrentUserDep (+12 more)

### Community 2 - "test_app.py"
Cohesion: 0.06
Nodes (62): AsyncClient, asyncio, allocate_cents_largest_remainder(), Splits `amount_cents` across `active_rules` using the Largest Remainder Method., BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored. (+54 more)

### Community 3 - "allocations.py"
Cohesion: 0.17
Nodes (22): AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations(), list_allocations(), _lock_user_allocations() (+14 more)

### Community 4 - "get"
Cohesion: 0.13
Nodes (22): alias, get_auth_providers(), create_paycheque(), delete_paycheque(), export_paycheques_csv(), list_import_pipeline_logs(), list_paycheques(), parse_paycheque_file() (+14 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.21
Nodes (15): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive() (+7 more)

### Community 6 - "react"
Cohesion: 0.12
Nodes (19): updateGoalAction(), formatGoalInput(), GoalDialogTrigger(), GoalDialogTriggerProps, parseDraftCents(), deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput (+11 more)

### Community 7 - "package.json"
Cohesion: 0.04
Nodes (42): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+34 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.06
Nodes (47): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution, Skeleton(), importPaychequesAction(), PaychequeImportResult (+39 more)

### Community 9 - "Paycheque"
Cohesion: 0.24
Nodes (15): InvalidSourceReference, Paycheque, _assert_owned_source(), build_export_csv(), _commit_paycheque(), create_paycheque(), delete_paycheque(), get_by_id() (+7 more)

### Community 10 - "OkResponse"
Cohesion: 0.19
Nodes (14): CreatedResponse, OkResponse, Sources bounded context., create_source(), delete_source(), list_sources(), CurrentUserDep, DBDep (+6 more)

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
Cohesion: 0.11
Nodes (33): _clean_day(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row(), _map_header_columns() (+25 more)

### Community 17 - "docs/README.md"
Cohesion: 0.24
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 18 - "main.py"
Cohesion: 0.13
Nodes (18): get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), add_no_store_header(), health_check() (+10 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.17
Nodes (11): API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Key Features, Payday — Salary & Income Management App (+3 more)

### Community 23 - "AllocationRulePayload"
Cohesion: 0.25
Nodes (7): AllocationPresetPayload, AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 24 - "seed_demo_user.py"
Cohesion: 0.22
Nodes (17): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+9 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (31): main(), Run the labelled benchmark set through the real parse pipeline and save the…, BenchmarkRun, get_benchmark_run(), list_benchmark_runs(), CurrentUserDep, DBDep, ge (+23 more)

### Community 28 - "extractors.py"
Cohesion: 0.10
Nodes (26): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract(), _ocr_engine() (+18 more)

### Community 29 - "Source"
Cohesion: 0.15
Nodes (25): _extract_sqlstate(), is_fk_violation(), is_unique_violation(), ErrorCode, CurrentUserDep, DBDep, description, ge (+17 more)

### Community 30 - "paycheque-dialog.tsx"
Cohesion: 0.15
Nodes (19): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+11 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.25
Nodes (8): Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source, Source Alias, Statutory Withholding, Two-Stage Import

### Community 32 - "overview-charts.tsx"
Cohesion: 0.32
Nodes (15): useThemeMode(), configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColor(), SourceSplitChart() (+7 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.05
Nodes (74): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+66 more)

### Community 34 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 35 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 36 - "payday.ts"
Cohesion: 0.15
Nodes (24): DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, AllocationsDashboardProps, CumulativeChartProps, MonthlyChartProps (+16 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.21
Nodes (10): DashboardLayout(), dynamic, DashboardShell(), HASH_ROUTES, HashAndYearSync(), NAV_ITEMS, SidebarNavContent(), userInitials() (+2 more)

### Community 39 - "vision_extract"
Cohesion: 0.15
Nodes (20): _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _try_vision_parse(), json(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered, Consequences / Trade-offs (+12 more)

### Community 40 - "useDialogs"
Cohesion: 0.13
Nodes (28): PageProps, TaxesPage(), PageHeader(), PageHeaderProps, useDialogs(), LatestPaychequesList(), UpcomingPaydaysList(), CopyJsonButton() (+20 more)

### Community 41 - "overview-dashboard.tsx"
Cohesion: 0.17
Nodes (18): Solution, What Didn't Work, Why This Works, OverviewPage(), PageProps, ExportButton(), YearDropdown(), YearDropdownProps (+10 more)

### Community 43 - "source-dialog.tsx"
Cohesion: 0.15
Nodes (17): deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc(), SourceFormState (+9 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.06
Nodes (49): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), dmMono, metadata, viewport (+41 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.21
Nodes (14): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+6 more)

### Community 46 - ".amount_cents"
Cohesion: 0.28
Nodes (10): 4. Invariants (do not break), 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Phase 1 — Expand: Dual-Dialect Safe Backend Code, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, PostgreSQL Migration Implementation Plan (+2 more)

### Community 48 - "PaychequePayload"
Cohesion: 0.33
Nodes (4): PaychequePayload, Any, field_validator, model_validator

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.29
Nodes (7): 3. Phased Implementation Plan, Cutover Sequence, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script, Phase 5 — Production Cutover & Rollback Runbook, Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup), Rollback Plan

### Community 66 - "paycheques/router.py"
Cohesion: 0.19
Nodes (14): AppError, BadRequestError, ConflictError, NotFoundError, Exception, FileTooLarge, PaychequeNotFound, UnsupportedFileType (+6 more)

### Community 67 - "AppConfig"
Cohesion: 0.16
Nodes (7): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, Decision, 1.1 Configuration (`backend/src/config.py`), 1. Codebase Audit — Exact SQLite Coupling Inventory

### Community 68 - "Payday Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 69 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.22
Nodes (8): pdf_extract(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 70 - "migrate_sqlite_to_postgres.py"
Cohesion: 0.18
Nodes (18): argparse, AsyncEngine, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path (+10 more)

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "parse_cents"
Cohesion: 0.15
Nodes (21): check_row(), cents(), clean_date(), clean_hours(), clean_money(), _is_row_data_like(), parse_written_amount(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -… (+13 more)

### Community 73 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

### Community 74 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.23
Nodes (15): ErrorCode, StrEnum, import_paycheques(), ParseResponse, PaychequeImportPayload, PaychequeImportResponse, import_paycheques_batch(), _pick_alias() (+7 more)

### Community 76 - "Payday: Salary & Income Management App — Project Overview"
Cohesion: 0.22
Nodes (8): 2. System Architecture & Tech Stack, 5. API Reference, 6. Directory Structure, 7. Setup & Execution, Option A: Running with Docker Compose (Recommended), Option B: Running Locally, Payday: Salary & Income Management App — Project Overview, Technology Highlights

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "oauth.py"
Cohesion: 0.11
Nodes (36): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+28 more)

### Community 81 - "auth/router.py"
Cohesion: 0.31
Nodes (16): get_me(), _issue_session_response(), login(), login_demo(), logout(), CurrentUserDep, DBDep, put (+8 more)

### Community 82 - "import_logs.py"
Cohesion: 0.23
Nodes (17): compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession, Structured trace collector and SQLite persistence for import pipeline telemetry. (+9 more)

### Community 83 - "auth/service.py"
Cohesion: 0.26
Nodes (19): ErrorCode, StrEnum, DuplicateEmailError, InvalidCredentialsError, User, OAuthIdentity, authenticate_oauth_user(), authenticate_user() (+11 more)

### Community 84 - "src/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 85 - "frontend/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 86 - "ledger.palette.ts"
Cohesion: 0.50
Nodes (3): black, palette, white

### Community 90 - "GoalUpdate"
Cohesion: 0.39
Nodes (5): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator

### Community 91 - "auth/dependencies.py"
Cohesion: 0.18
Nodes (13): _extract_token(), get_current_user(), DBDep, Request, decode_access_token(), password_fingerprint(), Any, Stdlib scrypt password hashing and HS256 JWT token helpers. (+5 more)

### Community 92 - "auth/schemas.py"
Cohesion: 0.27
Nodes (9): AuthProvidersResponse, Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name() (+1 more)

### Community 93 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.29
Nodes (5): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 94 - "database.py"
Cohesion: 0.23
Nodes (15): do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online(), UserIdentity (+7 more)

### Community 95 - "SourcePayload"
Cohesion: 0.23
Nodes (9): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., PaySchedule, StrEnum, SourceKind, Any, field_validator, model_validator (+1 more)

### Community 96 - "ParsedPaychequeRow"
Cohesion: 0.12
Nodes (27): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text() (+19 more)

### Community 97 - "valid_paycheque_id"
Cohesion: 0.33
Nodes (6): CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id()

### Community 99 - "parse_and_log"
Cohesion: 0.40
Nodes (5): detect_mime(), Trust magic bytes, never the client's extension or Content-Type. The extension…, parse_and_log(), Exception, Parse a file with the user's sources and save its step trace. Returns (result,…

### Community 100 - "Concepts"
Cohesion: 0.40
Nodes (4): Accounts & Tenancy, Concepts, Flagged ambiguities, User Account

## Knowledge Gaps
- **228 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+223 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 464 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `ParsedPaychequeRow`, `payday.ts`, `useDialogs`, `Paycheque`, `parsers.py`, `Income & Ingestion`?**
  _High betweenness centrality (0.390) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `import-dialog.tsx`, `docs/README.md`, `ensure_schema_migrations`, `vision_extract`?**
  _High betweenness centrality (0.295) - this node is a cross-community bridge._
- **Why does `ParsedPaychequeRow` connect `ParsedPaychequeRow` to `CustomModel`, `test_app.py`, `parse_cents`, `paycheques/service.py`, `parsers.py`, `benchmarks/service.py`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _228 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.059876543209876544 - nodes in this community are weakly interconnected._
- **Should `get` be split into smaller, more focused modules?**
  _Cohesion score 0.1341991341991342 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.11942959001782531 - nodes in this community are weakly interconnected._