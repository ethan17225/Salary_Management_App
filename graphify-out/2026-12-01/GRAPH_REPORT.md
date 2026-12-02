# Graph Report - Salary_Management_App  (2026-12-01)

## Corpus Check
- 172 files · ~85,467 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 7, .example 1, .ini 1)

## Summary
- 1299 nodes · 3721 edges · 82 communities (56 shown, 26 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 343 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8f689fa7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- paycheques/router.py
- 2. Key Architectural Decisions & Trade-offs
- test_app.py
- allocations.py
- paycheques/service.py
- source-detail-view.tsx
- AllocationRulePayload
- package.json
- import-dialog.tsx
- PaychequePayload
- Source
- Docker Compose backend Service
- compilerOptions
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- parsers.py
- import_logs.py
- frontend_src_features_overview_index_getoverviewdata
- route.ts
- ensure_schema_migrations
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- _row_from_vision
- database.py
- payday-backend
- benchmarks/service.py
- extractors.py
- auth/service.py
- utils.ts
- sources/schemas.py
- Source
- import-log-detail-view.tsx
- SourcePayload
- allocations-dashboard.tsx
- payday.ts
- ParsedPaychequeRow
- dialog-provider.tsx
- parse_upload
- useDialogs
- app/layout.tsx
- _HtmlTableParser
- _llm_fallback_for_text
- auth-actions.ts
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- Payday: Salary & Income Management App — Project Overview
- frontend_src_features_allocations_index_allocationsdashboard
- AppConfig
- frontend_src_features_overview_index_overviewdashboard
- paycheques/index.ts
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
- .amount_cents
- AGENTS.md — Payday (Salary & Income Management App)
- Income & Ingestion
- ADR: PostgreSQL + asyncpg + Alembic Migration
- 3. Phased Implementation Plan
- ADR: Multi-User Authentication & Tenant Isolation
- middleware.ts
- Payday Documentation
- parse_cents
- ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards
- Plain copy on Taxes and Allocations
- Concepts
- Option 2: Local Development
- add_no_store_header

## God Nodes (most connected - your core abstractions)
1. `CustomModel` - 38 edges
2. `react` - 38 edges
3. `next` - 35 edges
4. `useDialogs()` - 34 edges
5. `Source` - 33 edges
6. `Paycheque` - 31 edges
7. `fmt()` - 29 edges
8. `User` - 27 edges
9. `parse_table_with_sheets()` - 27 edges
10. `parse_cents()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-01-postgresql-and-alembic-migration.md → backend/src/database.py
- `Context` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-01-postgresql-and-alembic-migration.md → backend/src/database.py
- `Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/database.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (82 total, 26 thin omitted)

### Community 0 - "paycheques/router.py"
Cohesion: 0.10
Nodes (23): AppError, ConflictError, NotFoundError, Exception, FastAPI, register_exception_handlers(), ErrorCode, StrEnum (+15 more)

### Community 1 - "2. Key Architectural Decisions & Trade-offs"
Cohesion: 0.29
Nodes (6): 2. Key Architectural Decisions & Trade-offs, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Executive Summary, Goals & Non-Goals, PostgreSQL Migration Implementation Plan

### Community 2 - "test_app.py"
Cohesion: 0.06
Nodes (72): AsyncClient, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path (+64 more)

### Community 3 - "allocations.py"
Cohesion: 0.09
Nodes (48): AllocationPresetPayload, AllocationRule, AllocationRuleResponse, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum() (+40 more)

### Community 4 - "paycheques/service.py"
Cohesion: 0.17
Nodes (26): BadRequestError, InvalidSourceReference, Paycheque, PaychequeImportPayload, PaychequeImportResponse, _assert_owned_source(), build_export_csv(), _commit_paycheque() (+18 more)

### Community 5 - "source-detail-view.tsx"
Cohesion: 0.15
Nodes (26): Solution, What Didn't Work, Why This Works, OverviewPage(), PageProps, PageProps, SourceDetailPage(), Navbar() (+18 more)

### Community 6 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 7 - "package.json"
Cohesion: 0.06
Nodes (30): dependencies, chart.js, next, react, react-dom, server-only, zod, devDependencies (+22 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.07
Nodes (38): Skeleton(), importPaychequesAction(), DOT_CLASS, fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile() (+30 more)

### Community 9 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 10 - "Source"
Cohesion: 0.09
Nodes (36): _extract_sqlstate(), is_fk_violation(), is_unique_violation(), CurrentUserDep, DBDep, description, ge, Path (+28 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

### Community 14 - "parsers.py"
Cohesion: 0.11
Nodes (35): _clean_day(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+27 more)

### Community 15 - "import_logs.py"
Cohesion: 0.11
Nodes (34): alias, compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), AsyncSession, Structured trace collector and SQLite persistence for import pipeline telemetry., _safe_json_loads() (+26 more)

### Community 17 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 18 - "ensure_schema_migrations"
Cohesion: 0.20
Nodes (17): AsyncEngine, ensure_schema_migrations(), _exec_sql(), init_db(), _is_in_transaction(), Any, async_sessionmaker, Idempotently upgrades single-user or older schemas to multi-user Payday schema. (+9 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.17
Nodes (11): API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Key Features, Payday — Salary & Income Management App (+3 more)

### Community 23 - "_row_from_vision"
Cohesion: 0.24
Nodes (12): check_row(), cents(), clean_date(), clean_hours(), parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., Apply cheque sanity guards and flag review items in exact integer cents., _row_from_fields() (+4 more)

### Community 24 - "database.py"
Cohesion: 0.13
Nodes (22): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+14 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.08
Nodes (38): main(), Run the labelled benchmark set through the real parse pipeline and save the…, get_benchmark_run(), list_benchmark_runs(), CurrentUserDep, DBDep, ge, get (+30 more)

### Community 28 - "extractors.py"
Cohesion: 0.08
Nodes (37): _auto_crop_paper(), _compact_for_llm(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_extract(), _ocr_engine() (+29 more)

### Community 29 - "auth/service.py"
Cohesion: 0.08
Nodes (52): ErrorCode, StrEnum, _extract_token(), get_current_user(), DBDep, Request, DuplicateEmailError, InvalidCredentialsError (+44 more)

### Community 30 - "utils.ts"
Cohesion: 0.26
Nodes (12): AllocationsPage(), PageProps, SourcesPage(), getSourcesData, addDays(), addMonthsClamped(), CAD, computeUpcomingPaydays() (+4 more)

### Community 31 - "sources/schemas.py"
Cohesion: 0.31
Nodes (8): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, enum, re

### Community 32 - "Source"
Cohesion: 0.21
Nodes (22): DialogContextValue, AllocationsDashboardProps, configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), MonthlyChartProps, MonthlyIncomeChart() (+14 more)

### Community 33 - "import-log-detail-view.tsx"
Cohesion: 0.06
Nodes (66): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+58 more)

### Community 34 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 35 - "allocations-dashboard.tsx"
Cohesion: 0.25
Nodes (13): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive() (+5 more)

### Community 36 - "payday.ts"
Cohesion: 0.12
Nodes (21): PaychequeImportResult, deleteSourceAction(), saveSourceAction(), SourceDialog(), deleteSrc(), submitSrc(), SourceFormState, deleteSourceSchema (+13 more)

### Community 37 - "ParsedPaychequeRow"
Cohesion: 0.14
Nodes (22): _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable… (+14 more)

### Community 38 - "dialog-provider.tsx"
Cohesion: 0.13
Nodes (16): DashboardLayout(), dynamic, PageProps, PaychequesPage(), HASH_ROUTES, NAV_ITEMS, NavbarSearchParamsSync(), NavLinks() (+8 more)

### Community 39 - "parse_upload"
Cohesion: 0.14
Nodes (20): vision_available(), compact_parse_response(), PipelineTrace, Any, Persist a pipeline log row on the injected session; never raises to callers., In-memory collector of ordered intermediate parser step outputs., save_import_log(), truncate_text() (+12 more)

### Community 40 - "useDialogs"
Cohesion: 0.12
Nodes (30): PageProps, TaxesPage(), useDialogs(), updateGoalAction(), GoalDialogTrigger(), HeroTotalCounter(), LatestPaychequesList(), UpcomingPaydaysList() (+22 more)

### Community 41 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, outfit, viewport, frontend_src_styles_globals

### Community 42 - "_HtmlTableParser"
Cohesion: 0.25
Nodes (4): _HtmlTableParser, _read_ods_sheets(), _read_sheets(), HTMLParser

### Community 43 - "_llm_fallback_for_text"
Cohesion: 0.40
Nodes (4): llm_available(), _llm_fallback_for_text(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, _sanitize_llm_fields()

### Community 44 - "auth-actions.ts"
Cohesion: 0.08
Nodes (36): dynamic, LoginPage(), dynamic, RegisterPage(), demoLoginAction(), loginAction(), logoutAction(), registerAction() (+28 more)

### Community 45 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 46 - "Payday: Salary & Income Management App — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 48 - "AppConfig"
Cohesion: 0.21
Nodes (6): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, Decision, 1.1 Configuration (`backend/src/config.py`)

### Community 50 - "paycheques/index.ts"
Cohesion: 0.15
Nodes (21): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+13 more)

### Community 66 - ".amount_cents"
Cohesion: 0.47
Nodes (6): 4. Invariants (do not break), 1.3 Dialect-Safe SQLAlchemy Models, Phase 1 — Expand: Dual-Dialect Safe Backend Code, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 67 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.25
Nodes (8): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App)

### Community 68 - "Income & Ingestion"
Cohesion: 0.25
Nodes (8): Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source, Source Alias, Statutory Withholding, Two-Stage Import

### Community 69 - "ADR: PostgreSQL + asyncpg + Alembic Migration"
Cohesion: 0.40
Nodes (4): ADR: PostgreSQL + asyncpg + Alembic Migration, Alternatives Considered, Consequences / Trade-offs, Context

### Community 70 - "3. Phased Implementation Plan"
Cohesion: 0.25
Nodes (8): 3. Phased Implementation Plan, Cutover Sequence, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script, Phase 4 — Test Suite & End-to-End Verification, Phase 5 — Production Cutover & Rollback Runbook, Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup), Rollback Plan

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 74 - "Payday Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 76 - "parse_cents"
Cohesion: 0.12
Nodes (15): _reconcile_vision_withholdings(), cents(), _sum_money_cells(), parse_cents(), Any, Any, field_validator, test_parse_cents() (+7 more)

### Community 78 - "ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards"
Cohesion: 0.50
Nodes (4): ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered, Consequences / Trade-offs, Context

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 81 - "Concepts"
Cohesion: 0.40
Nodes (4): Accounts & Tenancy, Concepts, Flagged ambiguities, User Account

### Community 82 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 83 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

## Knowledge Gaps
- **180 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+175 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 388 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `Income & Ingestion`, `ParsedPaychequeRow`, `useDialogs`, `parsers.py`, `Payday: Salary & Income Management App — Project Overview`, `paycheques/index.ts`?**
  _High betweenness centrality (0.380) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `import-dialog.tsx`, `ensure_schema_migrations`, `extractors.py`, `ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)`?**
  _High betweenness centrality (0.270) - this node is a cross-community bridge._
- **Why does `ensure_schema_migrations()` connect `ensure_schema_migrations` to `2. Key Architectural Decisions & Trade-offs`, `.amount_cents`, `test_app.py`, `ParsedPaychequeRow`, `ADR: PostgreSQL + asyncpg + Alembic Migration`, `ADR: Multi-User Authentication & Tenant Isolation`, `3. Phased Implementation Plan`, `AppConfig`, `database.py`, `auth/service.py`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _180 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `paycheques/router.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.057703081232493 - nodes in this community are weakly interconnected._
- **Should `allocations.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09225589225589226 - nodes in this community are weakly interconnected._