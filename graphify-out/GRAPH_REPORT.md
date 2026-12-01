# Graph Report - Salary_Management_App  (2026-12-01)

## Corpus Check
- 153 files · ~77,979 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 7, .example 1, .ini 1)

## Summary
- 1188 nodes · 3362 edges · 78 communities (51 shown, 27 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c67eab9c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- _rows_from_pdf_tables
- payday.ts
- test_app.py
- CustomModel
- paycheques/service.py
- SourcePayload
- allocations.py
- package.json
- import-dialog.tsx
- PaychequePayload
- Source
- Docker Compose backend Service
- compilerOptions
- sources/index.ts
- parsers.py
- paycheques/router.py
- frontend_src_features_overview_index_getoverviewdata
- src/exceptions.py
- ensure_schema_migrations
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- parse_cents
- database.py
- payday-backend
- auth/dependencies.py
- extractors.py
- auth/service.py
- utils.ts
- taxes-dashboard.tsx
- overview-charts.tsx
- paycheques/index.ts
- AllocationRulePayload
- Option 2: Local Development
- _deterministic_text_row
- parse_upload
- next
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- react
- app/layout.tsx
- _HtmlTableParser
- Payday: Salary & Income Management App — Project Overview
- db.ts
- seed_database
- middleware.ts
- frontend_src_features_allocations_index_allocationsdashboard
- AppConfig
- frontend_src_features_overview_index_overviewdashboard
- allocations-dashboard.tsx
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
- 2. Key Architectural Decisions & Trade-offs
- 3. Phased Implementation Plan
- ADR: Multi-User Authentication & Tenant Isolation
- Payday Documentation
- Concepts
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label

## God Nodes (most connected - your core abstractions)
1. `react` - 35 edges
2. `useDialogs()` - 34 edges
3. `Source` - 33 edges
4. `CustomModel` - 32 edges
5. `next` - 31 edges
6. `Paycheque` - 31 edges
7. `fmt()` - 29 edges
8. `parse_table_with_sheets()` - 27 edges
9. `User` - 24 edges
10. `ensure_schema_migrations()` - 24 edges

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

## Communities (78 total, 27 thin omitted)

### Community 0 - "_rows_from_pdf_tables"
Cohesion: 0.17
Nodes (19): check_row(), cents(), clean_date(), clean_hours(), _clean_text(), _infer_headerless_columns(), _is_banner_row(), parse_written_amount() (+11 more)

### Community 1 - "payday.ts"
Cohesion: 0.16
Nodes (24): DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, ToastState, YearOption, AllocationsDashboardProps (+16 more)

### Community 2 - "test_app.py"
Cohesion: 0.07
Nodes (60): AsyncClient, asyncio, main(), migrate_sqlite_to_postgres(), _normalize_pg_url(), _open_sqlite_readonly(), Any, Connection (+52 more)

### Community 3 - "CustomModel"
Cohesion: 0.17
Nodes (23): AllocationRuleResponse, UserResponse, CustomModel, ErrorResponse, PaychequeResponse, parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., Settings and aggregate state bounded context. (+15 more)

### Community 4 - "paycheques/service.py"
Cohesion: 0.16
Nodes (27): BadRequestError, ErrorCode, StrEnum, InvalidSourceReference, Paycheque, import_paycheques(), PaychequeImportPayload, PaychequeImportResponse (+19 more)

### Community 5 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 6 - "allocations.py"
Cohesion: 0.15
Nodes (27): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+19 more)

### Community 7 - "package.json"
Cohesion: 0.06
Nodes (30): dependencies, chart.js, next, react, react-dom, server-only, zod, devDependencies (+22 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.07
Nodes (39): Skeleton(), importPaychequesAction(), PaychequeImportResult, DOT_CLASS, fileKind(), formatSize(), ImportDialog(), applySheetOverride() (+31 more)

### Community 9 - "PaychequePayload"
Cohesion: 0.33
Nodes (4): PaychequePayload, Any, field_validator, model_validator

### Community 10 - "Source"
Cohesion: 0.15
Nodes (25): ConflictError, ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep, DBDep, description (+17 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "sources/index.ts"
Cohesion: 0.20
Nodes (13): SourcesPage(), deleteSourceAction(), saveSourceAction(), SourceCardShell(), SourceDialog(), deleteSrc(), submitSrc(), SourceGrid() (+5 more)

### Community 14 - "parsers.py"
Cohesion: 0.13
Nodes (25): _clean_day(), _clean_month(), _clean_year(), _header_match(), _is_row_data_like(), _map_header_columns(), _match_known_source(), _norm_header_key() (+17 more)

### Community 15 - "paycheques/router.py"
Cohesion: 0.09
Nodes (45): alias, compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession (+37 more)

### Community 17 - "src/exceptions.py"
Cohesion: 0.10
Nodes (22): AppError, _extract_sqlstate(), is_fk_violation(), NotFoundError, FastAPI, register_exception_handlers(), UnauthorizedError, CurrentUserDep (+14 more)

### Community 18 - "ensure_schema_migrations"
Cohesion: 0.26
Nodes (12): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+4 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.17
Nodes (11): API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Key Features, Payday — Salary & Income Management App (+3 more)

### Community 23 - "parse_cents"
Cohesion: 0.14
Nodes (16): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' or '(150.00)' -> '1842.50' / '150.00', in exact cents via…, _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), _sum_money_cells(), parse_cents() (+8 more)

### Community 24 - "database.py"
Cohesion: 0.15
Nodes (23): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+15 more)

### Community 27 - "auth/dependencies.py"
Cohesion: 0.09
Nodes (26): add_no_store_header(), health_check(), get, Request, Response, OkResponse, Paycheques bounded context., Sources bounded context. (+18 more)

### Community 28 - "extractors.py"
Cohesion: 0.08
Nodes (30): _auto_crop_paper(), _compact_for_llm(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract() (+22 more)

### Community 29 - "auth/service.py"
Cohesion: 0.08
Nodes (52): ErrorCode, StrEnum, _extract_token(), get_current_user(), DBDep, Request, DuplicateEmailError, InvalidCredentialsError (+44 more)

### Community 30 - "utils.ts"
Cohesion: 0.28
Nodes (18): Solution, computeOverviewYearSlice(), getOverviewData, computeSourceYearSlice(), getSourceById, addDays(), addMonthsClamped(), buildTimelineMonths() (+10 more)

### Community 31 - "taxes-dashboard.tsx"
Cohesion: 0.22
Nodes (10): PageProps, TaxesPage(), TaxesDashboard(), AggregateTaxSummary, computeAggregateTaxSummary(), computePaychequeBreakdown(), PaychequeRecord, PaychequeTaxBreakdown (+2 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.37
Nodes (12): configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), MonthlyIncomeChart(), SourceSplitChart(), SplitChartProps, SourceIncomeChart() (+4 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.08
Nodes (48): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+40 more)

### Community 34 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 35 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 36 - "_deterministic_text_row"
Cohesion: 0.24
Nodes (10): _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable… (+2 more)

### Community 37 - "parse_upload"
Cohesion: 0.19
Nodes (18): vision_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _llm_fallback_for_text(), parse_upload(), Extract multi-row date + amount statement lists (e.g. Salary.pdf)., Returns (row, used_llm). Runs deterministic rules first and only calls the… (+10 more)

### Community 38 - "next"
Cohesion: 0.10
Nodes (16): dynamic, OverviewPage(), PageProps, PageProps, SourceDetailPage(), HASH_ROUTES, NAV_ITEMS, Navbar() (+8 more)

### Community 39 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.29
Nodes (6): Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 40 - "react"
Cohesion: 0.17
Nodes (24): What Didn't Work, Why This Works, useDialogs(), YearDropdown(), YearDropdownProps, HeroTotalCounter(), LatestPaychequesList(), OverviewDashboard() (+16 more)

### Community 41 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, outfit, viewport, frontend_src_styles_globals

### Community 43 - "Payday: Salary & Income Management App — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 44 - "db.ts"
Cohesion: 0.05
Nodes (56): dynamic, proxy(), RouteContext, dynamic, LoginPage(), dynamic, RegisterPage(), AllocationsPage() (+48 more)

### Community 45 - "seed_database"
Cohesion: 0.19
Nodes (13): AsyncEngine, build_async_engine(), get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma() (+5 more)

### Community 48 - "AppConfig"
Cohesion: 0.19
Nodes (7): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, Decision, 1.1 Configuration (`backend/src/config.py`), 1. Codebase Audit — Exact SQLite Coupling Inventory

### Community 50 - "allocations-dashboard.tsx"
Cohesion: 0.14
Nodes (19): AllocationsDashboard(), CATEGORY_LABELS, PRESET_CARDS, deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay() (+11 more)

### Community 66 - ".amount_cents"
Cohesion: 0.47
Nodes (6): 4. Invariants (do not break), 1.3 Dialect-Safe SQLAlchemy Models, Phase 1 — Expand: Dual-Dialect Safe Backend Code, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 67 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.25
Nodes (8): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App)

### Community 68 - "Income & Ingestion"
Cohesion: 0.25
Nodes (8): Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source, Source Alias, Statutory Withholding, Two-Stage Import

### Community 69 - "2. Key Architectural Decisions & Trade-offs"
Cohesion: 0.29
Nodes (6): 2. Key Architectural Decisions & Trade-offs, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Executive Summary, Goals & Non-Goals, PostgreSQL Migration Implementation Plan

### Community 70 - "3. Phased Implementation Plan"
Cohesion: 0.29
Nodes (7): 3. Phased Implementation Plan, Cutover Sequence, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script, Phase 5 — Production Cutover & Rollback Runbook, Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup), Rollback Plan

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "Payday Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 73 - "Concepts"
Cohesion: 0.40
Nodes (4): Accounts & Tenancy, Concepts, Flagged ambiguities, User Account

### Community 75 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 76 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

## Knowledge Gaps
- **167 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+162 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 361 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `payday.ts`, `Income & Ingestion`, `parse_upload`, `react`, `Payday: Salary & Income Management App — Project Overview`, `parsers.py`?**
  _High betweenness centrality (0.396) - this node is a cross-community bridge._
- **Why does `Decision` connect `parse_upload` to `_rows_from_pdf_tables`, `import-dialog.tsx`, `ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)`, `ensure_schema_migrations`, `extractors.py`?**
  _High betweenness centrality (0.284) - this node is a cross-community bridge._
- **Why does `useDialogs()` connect `react` to `payday.ts`, `next`, `import-dialog.tsx`, `db.ts`, `sources/index.ts`, `allocations-dashboard.tsx`, `taxes-dashboard.tsx`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _167 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06881287726358148 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `import-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06787330316742081 - nodes in this community are weakly interconnected._