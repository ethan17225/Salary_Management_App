# Graph Report - Salary_Management_App  (2026-12-01)

## Corpus Check
- 153 files · ~78,245 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 7, .example 1, .ini 1)

## Summary
- 1192 nodes · 3392 edges · 77 communities (51 shown, 26 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 312 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `162e7e35`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- _rows_from_pdf_tables
- payday.ts
- test_app.py
- CustomModel
- check_row
- overview-dashboard.tsx
- allocations.py
- package.json
- ImportDialog
- PaychequePayload
- src/exceptions.py
- Docker Compose backend Service
- compilerOptions
- sources/index.ts
- parsers.py
- paycheques/router.py
- frontend_src_features_overview_index_getoverviewdata
- db.ts
- ensure_schema_migrations
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- parse_cents
- database.py
- payday-backend
- main.py
- extractors.py
- auth/service.py
- utils.ts
- auth/dependencies.py
- overview-charts.tsx
- paycheques/index.ts
- AllocationRulePayload
- AllocationsDashboard
- update-goal.ts
- ParsedPaychequeRow
- react
- parse_upload
- useDialogs
- next
- _HtmlTableParser
- Payday: Salary & Income Management App — Project Overview
- auth-actions.ts
- login/page.tsx
- import-schema.ts
- frontend_src_features_allocations_index_allocationsdashboard
- AppConfig
- frontend_src_features_overview_index_overviewdashboard
- paycheque-dialog.tsx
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
- import-dialog.tsx
- 3. Phased Implementation Plan
- ADR: Multi-User Authentication & Tenant Isolation
- docs/README.md
- sheet-mapper.ts
- skeleton.tsx
- Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision

## God Nodes (most connected - your core abstractions)
1. `react` - 35 edges
2. `useDialogs()` - 34 edges
3. `Source` - 33 edges
4. `CustomModel` - 32 edges
5. `next` - 31 edges
6. `Paycheque` - 31 edges
7. `fmt()` - 29 edges
8. `parse_table_with_sheets()` - 27 edges
9. `User` - 25 edges
10. `ensure_schema_migrations()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/database.py
- `Goals & Non-Goals` --references--> `parse_upload()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/paycheques/parsers.py
- `Sheet Preview & Interactive Mapping` --references--> `ImportDialog()`  [INFERRED]
  CONCEPTS.md → frontend/src/features/paycheques/components/import-dialog.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (77 total, 26 thin omitted)

### Community 0 - "_rows_from_pdf_tables"
Cohesion: 0.25
Nodes (13): clean_date(), clean_hours(), _clean_text(), _infer_headerless_columns(), _is_banner_row(), Resolve extracted source text via aliases/known sources, preserving…, Extract multi-row tabular schedules from ruled PDF tables (e.g. annual salary…, _resolve_source_name() (+5 more)

### Community 1 - "payday.ts"
Cohesion: 0.10
Nodes (31): DialogContextValue, AllocationsDashboardProps, CATEGORY_LABELS, PRESET_CARDS, CumulativeChartProps, MonthlyChartProps, SplitChartProps, PaychequeLedgerProps (+23 more)

### Community 2 - "test_app.py"
Cohesion: 0.07
Nodes (64): AsyncClient, AsyncEngine, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection (+56 more)

### Community 3 - "CustomModel"
Cohesion: 0.23
Nodes (19): AllocationRuleResponse, UserResponse, CustomModel, ParsedSheetPreview, PaychequeResponse, Raw grid preview & inferred column/row config for interactive Excel/CSV mapping., parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%). (+11 more)

### Community 4 - "check_row"
Cohesion: 0.22
Nodes (9): check_row(), cents(), parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., Apply cheque sanity guards and flag review items in exact integer cents., Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), test_cheque_preprocessing_dates_written_amount_and_sanity_guards() (+1 more)

### Community 5 - "overview-dashboard.tsx"
Cohesion: 0.21
Nodes (13): OverviewPage(), PageProps, YearDropdownProps, YearOption, updateGoalAction(), GoalDialogTrigger(), HeroTotalCounter(), computeOverviewYearSlice() (+5 more)

### Community 6 - "allocations.py"
Cohesion: 0.15
Nodes (27): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+19 more)

### Community 7 - "package.json"
Cohesion: 0.06
Nodes (30): dependencies, chart.js, next, react, react-dom, server-only, zod, devDependencies (+22 more)

### Community 8 - "ImportDialog"
Cohesion: 0.16
Nodes (11): importPaychequesAction(), fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile(), handleImport(), parseStageLabel() (+3 more)

### Community 9 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 10 - "src/exceptions.py"
Cohesion: 0.06
Nodes (53): ConflictError, _extract_sqlstate(), is_fk_violation(), is_unique_violation(), FastAPI, register_exception_handlers(), ErrorCode, PaySchedule (+45 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "sources/index.ts"
Cohesion: 0.36
Nodes (8): SourcesPage(), deleteSourceAction(), saveSourceAction(), SourceDialog(), deleteSrc(), submitSrc(), SourceGrid(), getSourcesData

### Community 14 - "parsers.py"
Cohesion: 0.14
Nodes (22): _clean_day(), _clean_month(), _clean_year(), _header_match(), _is_row_data_like(), _map_header_columns(), _match_known_source(), _norm_header_key() (+14 more)

### Community 15 - "paycheques/router.py"
Cohesion: 0.05
Nodes (81): alias, AppError, BadRequestError, NotFoundError, ErrorCode, StrEnum, CurrentUserDep, DBDep (+73 more)

### Community 17 - "db.ts"
Cohesion: 0.15
Nodes (12): dynamic, proxy(), RouteContext, AllocationsPage(), PageProps, deleteSourceSchema, SaveSourceInput, saveSourceSchema (+4 more)

### Community 18 - "ensure_schema_migrations"
Cohesion: 0.20
Nodes (15): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _set_sqlite_pragma(), _table_columns(), _table_exists() (+7 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`) (+8 more)

### Community 23 - "parse_cents"
Cohesion: 0.19
Nodes (13): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' or '(150.00)' -> '1842.50' / '150.00', in exact cents via…, _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), _sum_money_cells(), parse_cents() (+5 more)

### Community 24 - "database.py"
Cohesion: 0.16
Nodes (23): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+15 more)

### Community 27 - "main.py"
Cohesion: 0.12
Nodes (15): get_db(), init_db(), async_sessionmaker, AsyncSession, add_no_store_header(), health_check(), lifespan(), FastAPI (+7 more)

### Community 28 - "extractors.py"
Cohesion: 0.10
Nodes (29): _auto_crop_paper(), _compact_for_llm(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract() (+21 more)

### Community 29 - "auth/service.py"
Cohesion: 0.07
Nodes (55): ErrorCode, StrEnum, _extract_token(), get_current_user(), DBDep, Request, DuplicateEmailError, InvalidCredentialsError (+47 more)

### Community 30 - "utils.ts"
Cohesion: 0.17
Nodes (21): PageProps, SourceDetailPage(), PageProps, TaxesPage(), computeSourceYearSlice(), getSourceById, SourceDetailData, SparkItem (+13 more)

### Community 31 - "auth/dependencies.py"
Cohesion: 0.19
Nodes (11): ErrorResponse, OkResponse, Settings and aggregate state bounded context., get_state(), CurrentUserDep, DBDep, get, put (+3 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.44
Nodes (11): configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), MonthlyIncomeChart(), SourceSplitChart(), SourceIncomeChart(), formatDollars(), pad() (+3 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.08
Nodes (48): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+40 more)

### Community 34 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 35 - "AllocationsDashboard"
Cohesion: 0.32
Nodes (10): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive() (+2 more)

### Community 36 - "update-goal.ts"
Cohesion: 0.22
Nodes (8): UpdateGoalInput, updateGoalSchema, deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput, savePaychequeSchema, ActionState, zod

### Community 37 - "ParsedPaychequeRow"
Cohesion: 0.13
Nodes (23): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text() (+15 more)

### Community 38 - "react"
Cohesion: 0.13
Nodes (17): dynamic, HASH_ROUTES, NAV_ITEMS, NavbarSearchParamsSync(), NavLinks(), withYearParam(), DialogContext, DialogProvider() (+9 more)

### Community 39 - "parse_upload"
Cohesion: 0.23
Nodes (11): vision_available(), truncate_text(), parse_upload(), _try_vision_parse(), ParseResponse, Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem, Related Issues (+3 more)

### Community 40 - "useDialogs"
Cohesion: 0.17
Nodes (29): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work, Why This Works (+21 more)

### Community 41 - "next"
Cohesion: 0.14
Nodes (8): dmMono, metadata, outfit, viewport, config, PUBLIC_PATHS, frontend_src_styles_globals, next

### Community 43 - "Payday: Salary & Income Management App — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.19
Nodes (20): demoLoginAction(), loginAction(), logoutAction(), registerAction(), setSessionCookie(), updateProfileAction(), AuthCard(), handleDemoLogin() (+12 more)

### Community 45 - "login/page.tsx"
Cohesion: 0.27
Nodes (7): dynamic, LoginPage(), dynamic, RegisterPage(), getCurrentUser, env, envSchema

### Community 46 - "import-schema.ts"
Cohesion: 0.24
Nodes (8): PaychequeImportResult, importRowSchema, importRowsSchema, Nullable, ParsedRow, ParsedSheetPreview, ParseResponse, toCents()

### Community 48 - "AppConfig"
Cohesion: 0.20
Nodes (6): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, 1.1 Configuration (`backend/src/config.py`), 1. Codebase Audit — Exact SQLite Coupling Inventory

### Community 50 - "paycheque-dialog.tsx"
Cohesion: 0.35
Nodes (9): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+1 more)

### Community 66 - ".amount_cents"
Cohesion: 0.39
Nodes (8): 4. Invariants (do not break), _safe_csv_cell(), 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 1 — Expand: Dual-Dialect Safe Backend Code, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 67 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.25
Nodes (8): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App)

### Community 68 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 69 - "import-dialog.tsx"
Cohesion: 0.18
Nodes (10): DOT_CLASS, MONEY_FIELDS, ParsingFile, READ_AS, Row, Status, TONE_CLASS, MAPPING_FIELDS (+2 more)

### Community 70 - "3. Phased Implementation Plan"
Cohesion: 0.14
Nodes (13): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+5 more)

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "docs/README.md"
Cohesion: 0.14
Nodes (10): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Context, Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`) (+2 more)

### Community 73 - "sheet-mapper.ts"
Cohesion: 0.36
Nodes (9): buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell(), cleanHoursCell(), cleanMoneyCell(), cleanMonthCell(), cleanYearCell(), formatIsoDate() (+1 more)

### Community 75 - "Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision"
Cohesion: 0.50
Nodes (3): Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision, Problem, Root Cause

## Knowledge Gaps
- **167 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+162 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 362 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `Income & Ingestion`, `import-dialog.tsx`, `ParsedPaychequeRow`, `useDialogs`, `sheet-mapper.ts`, `Payday: Salary & Income Management App — Project Overview`, `parsers.py`?**
  _High betweenness centrality (0.396) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `_rows_from_pdf_tables`, `docs/README.md`, `ImportDialog`, `ensure_schema_migrations`, `extractors.py`?**
  _High betweenness centrality (0.283) - this node is a cross-community bridge._
- **Why does `ensure_schema_migrations()` connect `ensure_schema_migrations` to `test_app.py`, `.amount_cents`, `ParsedPaychequeRow`, `3. Phased Implementation Plan`, `ADR: Multi-User Authentication & Tenant Isolation`, `src/exceptions.py`, `AppConfig`, `database.py`, `main.py`, `auth/service.py`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _167 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `payday.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1006006006006006 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06594594594594595 - nodes in this community are weakly interconnected._
- **Should `allocations.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1455026455026455 - nodes in this community are weakly interconnected._