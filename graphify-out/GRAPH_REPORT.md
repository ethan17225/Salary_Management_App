# Graph Report - Salary_Management_App  (2026-12-03)

## Corpus Check
- 198 files · ~116,145 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1421 nodes · 4009 edges · 89 communities (58 shown, 31 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 351 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fa2458de`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- CustomModel
- test_app.py
- allocations.py
- import_logs.py
- allocations-dashboard.tsx
- paycheque-dialog.tsx
- package.json
- import-dialog.tsx
- AsyncSession
- Source
- Docker Compose backend Service
- compilerOptions
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- parsers.py
- main.py
- frontend_src_features_overview_index_getoverviewdata
- seed_database
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- AllocationRulePayload
- database.py
- payday-backend
- benchmarks/service.py
- extractors.py
- auth/service.py
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- Income & Ingestion
- overview-charts.tsx
- paycheques/index.ts
- Option 2: Local Development
- route.ts
- paycheque-ledger.tsx
- middleware.ts
- dashboard-shell.tsx
- vision_extract
- react
- goal-dialog.tsx
- _HtmlTableParser
- payday.ts
- auth-actions.ts
- ensure_schema_migrations
- Decision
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
- _deterministic_text_row
- AppConfig
- Payday Documentation
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- build_async_engine
- ADR: Multi-User Authentication & Tenant Isolation
- _llm_fallback_for_text
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- AGENTS.md — Payday (Salary & Income Management App)
- Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision
- 7. Setup & Execution
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- add_no_store_header
- paycheques/service.py
- ParsedPaychequeRow

## God Nodes (most connected - your core abstractions)
1. `react` - 41 edges
2. `CustomModel` - 38 edges
3. `@astryxdesign/core` - 36 edges
4. `useDialogs()` - 36 edges
5. `next` - 35 edges
6. `Source` - 33 edges
7. `fmt()` - 31 edges
8. `Paycheque` - 31 edges
9. `User` - 30 edges
10. `parse_cents()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `compact_parse_response()`  [INFERRED]
  docs/decisions/2026-11-23-universal-import-aliases-and-sheet-mapper.md → backend/src/paycheques/import_logs.py
- `Goals & Non-Goals` --references--> `parse_upload()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/paycheques/parsers.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (89 total, 31 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.16
Nodes (27): AllocationsPage(), PageProps, PageProps, SourceDetailPage(), computeOverviewYearSlice(), parseGoalsByYear(), getOverviewData, computeSourceYearSlice() (+19 more)

### Community 1 - "CustomModel"
Cohesion: 0.12
Nodes (28): AllocationRuleResponse, UserResponse, CustomModel, ErrorResponse, PaychequeResponse, Settings and aggregate state bounded context., get_state(), CurrentUserDep (+20 more)

### Community 2 - "test_app.py"
Cohesion: 0.06
Nodes (72): AsyncClient, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path (+64 more)

### Community 3 - "allocations.py"
Cohesion: 0.16
Nodes (25): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+17 more)

### Community 4 - "import_logs.py"
Cohesion: 0.10
Nodes (39): alias, compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession (+31 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.21
Nodes (15): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive() (+7 more)

### Community 6 - "paycheque-dialog.tsx"
Cohesion: 0.14
Nodes (20): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+12 more)

### Community 7 - "package.json"
Cohesion: 0.04
Nodes (42): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+34 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.06
Nodes (46): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution, Skeleton(), importPaychequesAction(), CORE_MAPPING_FIELDS (+38 more)

### Community 9 - "AsyncSession"
Cohesion: 0.10
Nodes (25): CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id(), InvalidSourceReference, delete_paycheque() (+17 more)

### Community 10 - "Source"
Cohesion: 0.07
Nodes (43): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep, DBDep (+35 more)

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
Nodes (35): _clean_day(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+27 more)

### Community 15 - "main.py"
Cohesion: 0.15
Nodes (8): health_check(), lifespan(), FastAPI, get, OkResponse, collections_abc, contextlib, fastapi_middleware_cors

### Community 18 - "seed_database"
Cohesion: 0.17
Nodes (14): AsyncEngine, get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), 1.1 Configuration (`backend/src/config.py`) (+6 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.17
Nodes (11): API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Key Features, Payday — Salary & Income Management App (+3 more)

### Community 23 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 24 - "database.py"
Cohesion: 0.12
Nodes (39): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+31 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (29): main(), Run the labelled benchmark set through the real parse pipeline and save the…, get_benchmark_run(), list_benchmark_runs(), CurrentUserDep, DBDep, ge, get (+21 more)

### Community 28 - "extractors.py"
Cohesion: 0.10
Nodes (26): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_extract(), _ocr_engine(), ocr_text() (+18 more)

### Community 29 - "auth/service.py"
Cohesion: 0.06
Nodes (66): ErrorCode, StrEnum, _extract_token(), get_current_user(), DBDep, Request, DuplicateEmailError, InvalidCredentialsError (+58 more)

### Community 30 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.29
Nodes (16): useThemeMode(), configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColor() (+8 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.06
Nodes (70): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+62 more)

### Community 34 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 35 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 36 - "paycheque-ledger.tsx"
Cohesion: 0.13
Nodes (28): DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, YearDropdownProps, YearOption, AllocationsDashboardProps (+20 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.15
Nodes (14): DashboardLayout(), dynamic, PageProps, PaychequesPage(), DashboardShell(), HASH_ROUTES, HashAndYearSync(), NAV_ITEMS (+6 more)

### Community 39 - "vision_extract"
Cohesion: 0.13
Nodes (21): _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _reconcile_vision_withholdings(), cents(), _try_vision_parse(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered (+13 more)

### Community 40 - "react"
Cohesion: 0.11
Nodes (34): Solution, What Didn't Work, Why This Works, PageProps, TaxesPage(), PageHeader(), PageHeaderProps, useDialogs() (+26 more)

### Community 41 - "goal-dialog.tsx"
Cohesion: 0.17
Nodes (12): OverviewPage(), PageProps, updateGoalAction(), formatGoalInput(), GoalDialogTrigger(), GoalDialogTriggerProps, parseDraftCents(), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`) (+4 more)

### Community 43 - "payday.ts"
Cohesion: 0.13
Nodes (20): SourcesPage(), PaychequeImportResult, deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc() (+12 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.06
Nodes (49): dynamic, LoginPage(), dynamic, RegisterPage(), dmMono, metadata, viewport, Providers() (+41 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.26
Nodes (12): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+4 more)

### Community 46 - "Decision"
Cohesion: 0.24
Nodes (11): 4. Invariants (do not break), Decision, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 2. System Architecture & Tech Stack, 4. Data Integrity & Business Rules, 5. API Reference (+3 more)

### Community 48 - "PaychequePayload"
Cohesion: 0.33
Nodes (4): PaychequePayload, Any, field_validator, model_validator

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.15
Nodes (12): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+4 more)

### Community 66 - "_deterministic_text_row"
Cohesion: 0.24
Nodes (10): _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable… (+2 more)

### Community 67 - "AppConfig"
Cohesion: 0.25
Nodes (4): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings

### Community 68 - "Payday Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 69 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.29
Nodes (6): Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 70 - "build_async_engine"
Cohesion: 0.53
Nodes (6): normalize_database_url(), build_async_engine(), _resolve_pg_engine_args(), test_database_url_ssl_and_seed_guard(), Pool, URL

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "_llm_fallback_for_text"
Cohesion: 0.40
Nodes (4): llm_available(), _llm_fallback_for_text(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, _sanitize_llm_fields()

### Community 73 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

### Community 74 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App) (+1 more)

### Community 76 - "7. Setup & Execution"
Cohesion: 0.67
Nodes (3): 7. Setup & Execution, Option A: Running with Docker Compose (Recommended), Option B: Running Locally

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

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

### Community 94 - "paycheques/service.py"
Cohesion: 0.18
Nodes (21): ErrorCode, StrEnum, FileTooLarge, PaychequeNotFound, Paycheques bounded context., ParseResponse, PaychequeImportPayload, PaychequeImportResponse (+13 more)

### Community 96 - "ParsedPaychequeRow"
Cohesion: 0.12
Nodes (29): UnsupportedFileType, PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), check_row(), cents(), clean_date(), clean_hours() (+21 more)

## Knowledge Gaps
- **226 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+221 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 448 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `ParsedPaychequeRow`, `paycheque-ledger.tsx`, `react`, `AsyncSession`, `parsers.py`, `Income & Ingestion`?**
  _High betweenness centrality (0.373) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `import-dialog.tsx`, `ensure_schema_migrations`, `ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)`, `vision_extract`?**
  _High betweenness centrality (0.281) - this node is a cross-community bridge._
- **Why does `ParsedPaychequeRow` connect `ParsedPaychequeRow` to `CustomModel`, `test_app.py`, `_deterministic_text_row`, `_llm_fallback_for_text`, `parsers.py`, `benchmarks/service.py`, `paycheques/service.py`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _226 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CustomModel` be split into smaller, more focused modules?**
  _Cohesion score 0.1214574898785425 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05630252100840336 - nodes in this community are weakly interconnected._
- **Should `import_logs.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._