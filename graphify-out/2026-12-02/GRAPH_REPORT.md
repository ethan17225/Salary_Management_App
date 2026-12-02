# Graph Report - Salary_Management_App  (2026-12-02)

## Corpus Check
- 196 files · ~109,763 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1384 nodes · 3880 edges · 99 communities (69 shown, 30 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 342 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a388c17`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- source-detail-view.tsx
- CustomModel
- test_app.py
- allocations.py
- paycheques/service.py
- utils.ts
- useDialogs
- package.json
- ImportDialog
- PaychequePayload
- Source
- Docker Compose backend Service
- compilerOptions
- get-overview-data.ts
- parsers.py
- import_logs.py
- frontend_src_features_overview_index_getoverviewdata
- benchmark-run-detail-view.tsx
- ensure_schema_migrations
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- AllocationRulePayload
- migrate_sqlite_to_postgres.py
- payday-backend
- benchmarks/service.py
- extractors.py
- auth/service.py
- validate_paystub_breakdown
- Income & Ingestion
- overview-charts.tsx
- import-log-detail-view.tsx
- SourcePayload
- benchmarks/router.py
- Source
- ParsedPaychequeRow
- dashboard-shell.tsx
- import-dialog.tsx
- react
- app/layout.tsx
- _HtmlTableParser
- payday.ts
- db.ts
- import-schema.ts
- Payday: Salary & Income Management App — Project Overview
- frontend_src_features_allocations_index_allocationsdashboard
- ImportLogDetailView
- frontend_src_features_overview_index_overviewdashboard
- sheet-mapper.ts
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
- Decision
- _row_from_vision
- Payday Documentation
- dependencies
- 3. Phased Implementation Plan
- ADR: Multi-User Authentication & Tenant Isolation
- skeleton.tsx
- middleware.ts
- docs/README.md
- devDependencies
- parse_cents
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- astryx-themes.ts
- ledger.settings.ts
- scripts
- database.py
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- add_no_store_header
- Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision
- paycheques/index.ts
- src/exceptions.py
- create_source
- benchmark/index.ts
- _deterministic_text_row
- [logId]/page.tsx
- Scroll Layout Inside Astryx `<Dialog>`

## God Nodes (most connected - your core abstractions)
1. `react` - 41 edges
2. `CustomModel` - 38 edges
3. `@astryxdesign/core` - 36 edges
4. `useDialogs()` - 36 edges
5. `next` - 35 edges
6. `Source` - 33 edges
7. `Paycheque` - 31 edges
8. `fmt()` - 29 edges
9. `User` - 27 edges
10. `parse_table_with_sheets()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/database.py
- `Step 4 — Parallel pages for multi-page scans (deferred)` --references--> `_try_vision_parse()`  [INFERRED]
  docs/plans/2026-12-vision-latency/plan.md → backend/src/paycheques/parsers.py
- `Goals & Non-Goals` --references--> `parse_upload()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/paycheques/parsers.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (99 total, 30 thin omitted)

### Community 0 - "source-detail-view.tsx"
Cohesion: 0.14
Nodes (28): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work, Why This Works (+20 more)

### Community 1 - "CustomModel"
Cohesion: 0.19
Nodes (23): AllocationRuleResponse, UserResponse, CustomModel, ErrorResponse, OkResponse, PaychequeResponse, Settings and aggregate state bounded context., Setting (+15 more)

### Community 2 - "test_app.py"
Cohesion: 0.05
Nodes (75): AsyncClient, AsyncEngine, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection (+67 more)

### Community 3 - "allocations.py"
Cohesion: 0.16
Nodes (27): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+19 more)

### Community 4 - "paycheques/service.py"
Cohesion: 0.10
Nodes (38): AppError, NotFoundError, Exception, ErrorCode, StrEnum, CurrentUserDep, DBDep, description (+30 more)

### Community 5 - "utils.ts"
Cohesion: 0.17
Nodes (18): AllocationsPage(), PageProps, SourcesPage(), PageProps, TaxesPage(), getSourcesData, SparkYearSpan, TaxesDashboard() (+10 more)

### Community 6 - "useDialogs"
Cohesion: 0.16
Nodes (24): useDialogs(), AllocationsDashboard(), LatestPaychequesList(), UpcomingPaydaysList(), deletePaychequeAction(), savePaychequeAction(), CopyJsonButton(), PaychequeDialog() (+16 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.18
Nodes (12): importPaychequesAction(), fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile(), handleImport(), reset() (+4 more)

### Community 9 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 10 - "Source"
Cohesion: 0.14
Nodes (26): BadRequestError, ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep, DBDep, description (+18 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "get-overview-data.ts"
Cohesion: 0.29
Nodes (8): OverviewPage(), PageProps, YearOption, getOverviewData, OverviewData, buildTimelineMonths(), UpcomingPayday, server-only

### Community 14 - "parsers.py"
Cohesion: 0.13
Nodes (30): _clean_day(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row(), _is_row_data_like() (+22 more)

### Community 15 - "import_logs.py"
Cohesion: 0.08
Nodes (43): alias, compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession (+35 more)

### Community 17 - "benchmark-run-detail-view.tsx"
Cohesion: 0.24
Nodes (16): BenchmarkRunDetailView(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), runStatusBadge(), FIELD_LABELS, FIELD_ORDER, formatScore() (+8 more)

### Community 18 - "ensure_schema_migrations"
Cohesion: 0.26
Nodes (12): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+4 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`) (+8 more)

### Community 23 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 24 - "migrate_sqlite_to_postgres.py"
Cohesion: 0.17
Nodes (19): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+11 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.14
Nodes (23): main(), Run the labelled benchmark set through the real parse pipeline and save the…, User, BenchmarkRun, BenchmarkManifest, BenchmarkResult, _apply_results(), get_run() (+15 more)

### Community 28 - "extractors.py"
Cohesion: 0.06
Nodes (40): _auto_crop_paper(), _compact_for_llm(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract() (+32 more)

### Community 29 - "auth/service.py"
Cohesion: 0.07
Nodes (54): ErrorCode, StrEnum, _extract_token(), get_current_user(), DBDep, Request, DuplicateEmailError, InvalidCredentialsError (+46 more)

### Community 30 - "validate_paystub_breakdown"
Cohesion: 0.22
Nodes (8): Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.43
Nodes (12): useThemeMode(), configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), SourceSplitChart(), SourceIncomeChart() (+4 more)

### Community 33 - "import-log-detail-view.tsx"
Cohesion: 0.15
Nodes (20): asNumber(), asString(), DEFAULT_OPEN_STEPS, isRecord(), ReturnedOutputCard(), STEP_BAR_COLORS, StepBody(), PARSER_OPTIONS (+12 more)

### Community 34 - "SourcePayload"
Cohesion: 0.27
Nodes (6): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., Any, field_validator, model_validator, SourcePayload

### Community 35 - "benchmarks/router.py"
Cohesion: 0.16
Nodes (14): get_benchmark_run(), list_benchmark_runs(), CurrentUserDep, DBDep, ge, get, le, Query (+6 more)

### Community 36 - "Source"
Cohesion: 0.12
Nodes (26): DialogContextValue, AllocationsDashboardProps, CumulativeChartProps, MonthlyChartProps, SplitChartProps, normalizeYearFilter(), PaychequeLedgerProps, PaychequeFilterParams (+18 more)

### Community 37 - "ParsedPaychequeRow"
Cohesion: 0.14
Nodes (23): vision_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _llm_fallback_for_text(), parse_upload(), Extract multi-row date + amount statement lists (e.g. Salary.pdf)., Returns (row, used_llm). Runs deterministic rules first and only calls the… (+15 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.31
Nodes (7): DashboardShell(), HASH_ROUTES, HashAndYearSync(), NAV_ITEMS, SidebarNavContent(), userInitials(), withYearParam()

### Community 39 - "import-dialog.tsx"
Cohesion: 0.15
Nodes (12): CORE_MAPPING_FIELDS, DOT_CLASS, MONEY_FIELDS, OPTIONAL_MAPPING_FIELDS, ParsingFile, READ_AS, Row, Status (+4 more)

### Community 40 - "react"
Cohesion: 0.10
Nodes (23): ThemeMode, ThemeModeContext, ThemeModeContextValue, PageHeader(), PageHeaderProps, DialogContext, PaychequeDialogRequest, PaychequePrefill (+15 more)

### Community 41 - "app/layout.tsx"
Cohesion: 0.25
Nodes (6): dmMono, metadata, viewport, Providers(), frontend_src_styles_globals, frontend_src_styles_layers

### Community 43 - "payday.ts"
Cohesion: 0.21
Nodes (13): deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc(), SourceFormState (+5 more)

### Community 44 - "db.ts"
Cohesion: 0.06
Nodes (53): dynamic, proxy(), RouteContext, dynamic, LoginPage(), dynamic, RegisterPage(), applyAllocationPresetAction() (+45 more)

### Community 45 - "import-schema.ts"
Cohesion: 0.24
Nodes (8): PaychequeImportResult, importRowSchema, importRowsSchema, Nullable, ParsedRow, ParsedSheetPreview, ParseResponse, toCents()

### Community 46 - "Payday: Salary & Income Management App — Project Overview"
Cohesion: 0.13
Nodes (14): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3.6. Interactive Dialogs & Accessibility, 3. Comprehensive Feature Breakdown, 5. API Reference (+6 more)

### Community 48 - "ImportLogDetailView"
Cohesion: 0.14
Nodes (16): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+8 more)

### Community 50 - "sheet-mapper.ts"
Cohesion: 0.36
Nodes (9): buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell(), cleanHoursCell(), cleanMoneyCell(), cleanMonthCell(), cleanYearCell(), formatIsoDate() (+1 more)

### Community 66 - "Decision"
Cohesion: 0.51
Nodes (7): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 67 - "_row_from_vision"
Cohesion: 0.20
Nodes (14): check_row(), cents(), clean_date(), clean_hours(), parse_written_amount(), Extract multi-row tabular schedules from ruled PDF tables (e.g. annual salary…, Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., Apply cheque sanity guards and flag review items in exact integer cents. (+6 more)

### Community 68 - "Payday Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 69 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 70 - "3. Phased Implementation Plan"
Cohesion: 0.14
Nodes (13): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+5 more)

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 74 - "docs/README.md"
Cohesion: 0.12
Nodes (11): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App) (+3 more)

### Community 75 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 76 - "parse_cents"
Cohesion: 0.21
Nodes (11): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' or '(150.00)' -> '1842.50' / '150.00', in exact cents via…, _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), _sum_money_cells(), parse_cents() (+3 more)

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "astryx-themes.ts"
Cohesion: 0.32
Nodes (5): defaultThemeSlug, themes, ThemeSlug, frontend_src_themes_ledger_ledger_fonts, ledgerTheme

### Community 81 - "ledger.settings.ts"
Cohesion: 0.28
Nodes (5): ledgerTheme, ledgerSettings, ledgerTheme, ledgerPaletteRefs, @astryxdesign/theme-neutral

### Community 82 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 83 - "database.py"
Cohesion: 0.13
Nodes (21): get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), health_check(), lifespan() (+13 more)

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

### Community 91 - "Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision"
Cohesion: 0.50
Nodes (3): Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision, Problem, Root Cause

### Community 92 - "paycheques/index.ts"
Cohesion: 0.22
Nodes (10): DashboardLayout(), dynamic, ImportLogsPage(), PageProps, PageProps, PaychequesPage(), DialogProvider(), PaychequesView() (+2 more)

### Community 93 - "src/exceptions.py"
Cohesion: 0.19
Nodes (9): _extract_sqlstate(), is_fk_violation(), FastAPI, register_exception_handlers(), fastapi_exceptions, fastapi_responses, IntegrityError, sqlalchemy_exc (+1 more)

### Community 94 - "create_source"
Cohesion: 0.18
Nodes (13): create_source(), delete_source(), list_sources(), CurrentUserDep, DBDep, delete, get, post (+5 more)

### Community 95 - "benchmark/index.ts"
Cohesion: 0.33
Nodes (8): BenchmarkPage(), PageProps, getBenchmarkRuns, BenchmarkMiss, BenchmarkResult, BenchmarkRunDetail, BenchmarkRunSummary, ImportLogParser

### Community 96 - "_deterministic_text_row"
Cohesion: 0.24
Nodes (10): _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable… (+2 more)

### Community 97 - "[logId]/page.tsx"
Cohesion: 0.33
Nodes (7): BenchmarkLogPage(), PageProps, toId(), BenchmarkRunPage(), PageProps, getBenchmarkRunById, getImportLogById

### Community 98 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

## Knowledge Gaps
- **220 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+215 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 440 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `Scroll Layout Inside Astryx `<Dialog>``, `Source`, `ParsedPaychequeRow`, `useDialogs`, `import-dialog.tsx`, `parsers.py`, `Payday: Salary & Income Management App — Project Overview`, `sheet-mapper.ts`, `Income & Ingestion`?**
  _High betweenness centrality (0.384) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `_row_from_vision`, `ImportDialog`, `docs/README.md`, `ensure_schema_migrations`, `extractors.py`?**
  _High betweenness centrality (0.267) - this node is a cross-community bridge._
- **Why does `ensure_schema_migrations()` connect `ensure_schema_migrations` to `test_app.py`, `Decision`, `ParsedPaychequeRow`, `3. Phased Implementation Plan`, `ADR: Multi-User Authentication & Tenant Isolation`, `database.py`, `auth/service.py`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _220 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `source-detail-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05112279025322503 - nodes in this community are weakly interconnected._
- **Should `paycheques/service.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09830866807610994 - nodes in this community are weakly interconnected._