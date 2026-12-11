# Graph Report - Salary_Management_App  (2026-12-02)

## Corpus Check
- 196 files · ~111,133 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1388 nodes · 3885 edges · 90 communities (61 shown, 29 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 342 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `636b6435`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- CustomModel
- test_app.py
- allocations.py
- paycheques/service.py
- create_source
- allocations-dashboard.tsx
- package.json
- ImportDialog
- PaychequePayload
- src/exceptions.py
- Docker Compose backend Service
- compilerOptions
- import-dialog.tsx
- parsers.py
- import_logs.py
- frontend_src_features_overview_index_getoverviewdata
- AllocationsDashboard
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
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- Income & Ingestion
- overview-charts.tsx
- paycheques/index.ts
- SourcePayload
- AppConfig
- Source
- parse_upload
- dashboard-shell.tsx
- vision_extract
- react
- providers.tsx
- _HtmlTableParser
- payday.ts
- next
- sheet-mapper.ts
- Payday: Salary & Income Management App — Project Overview
- frontend_src_features_allocations_index_allocationsdashboard
- import-schema.ts
- frontend_src_features_overview_index_overviewdashboard
- Scroll Layout Inside Astryx `<Dialog>`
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
- parse_cents
- Payday Documentation
- dependencies
- 3. Phased Implementation Plan
- docs/README.md
- skeleton.tsx
- AGENTS.md — Payday (Salary & Income Management App)
- devDependencies
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- src/themes/ledger/ledger.js
- ledger.settings.ts
- scripts
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- add_no_store_header
- database.py
- _deterministic_text_row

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

## Communities (90 total, 29 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.13
Nodes (32): AllocationsPage(), PageProps, OverviewPage(), PageProps, PageProps, SourceDetailPage(), YearDropdownProps, YearOption (+24 more)

### Community 1 - "CustomModel"
Cohesion: 0.15
Nodes (27): AllocationRuleResponse, UserResponse, CustomModel, PaychequeResponse, parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., Setting, get_state() (+19 more)

### Community 2 - "test_app.py"
Cohesion: 0.05
Nodes (81): AsyncClient, AsyncEngine, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection (+73 more)

### Community 3 - "allocations.py"
Cohesion: 0.15
Nodes (26): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+18 more)

### Community 4 - "paycheques/service.py"
Cohesion: 0.10
Nodes (41): NotFoundError, ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path (+33 more)

### Community 5 - "create_source"
Cohesion: 0.18
Nodes (13): create_source(), delete_source(), list_sources(), CurrentUserDep, DBDep, delete, get, post (+5 more)

### Community 6 - "allocations-dashboard.tsx"
Cohesion: 0.14
Nodes (21): CATEGORY_LABELS, CATEGORY_OPTIONS, PRESET_CARDS, PRESET_OPTIONS, deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast() (+13 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.18
Nodes (12): importPaychequesAction(), fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile(), handleImport(), reset() (+4 more)

### Community 9 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 10 - "src/exceptions.py"
Cohesion: 0.10
Nodes (33): AppError, BadRequestError, ConflictError, _extract_sqlstate(), is_fk_violation(), is_unique_violation(), Exception, FastAPI (+25 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "import-dialog.tsx"
Cohesion: 0.15
Nodes (12): CORE_MAPPING_FIELDS, DOT_CLASS, MONEY_FIELDS, OPTIONAL_MAPPING_FIELDS, ParsingFile, READ_AS, Row, Status (+4 more)

### Community 14 - "parsers.py"
Cohesion: 0.10
Nodes (35): _clean_day(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row(), _is_row_data_like() (+27 more)

### Community 15 - "import_logs.py"
Cohesion: 0.07
Nodes (41): alias, compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession (+33 more)

### Community 17 - "AllocationsDashboard"
Cohesion: 0.13
Nodes (18): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, Why This Works, SourcesPage() (+10 more)

### Community 18 - "ensure_schema_migrations"
Cohesion: 0.18
Nodes (16): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _set_sqlite_pragma(), _table_columns(), _table_exists() (+8 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`) (+7 more)

### Community 23 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 24 - "migrate_sqlite_to_postgres.py"
Cohesion: 0.16
Nodes (21): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+13 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (28): get_benchmark_run(), list_benchmark_runs(), CurrentUserDep, DBDep, ge, get, le, Query (+20 more)

### Community 28 - "extractors.py"
Cohesion: 0.11
Nodes (24): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_extract(), _ocr_engine(), ocr_text() (+16 more)

### Community 29 - "auth/service.py"
Cohesion: 0.10
Nodes (37): ErrorCode, StrEnum, DuplicateEmailError, InvalidCredentialsError, get_me(), _issue_session_response(), login(), login_demo() (+29 more)

### Community 30 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.22
Nodes (8): pdf_extract(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.34
Nodes (14): useThemeMode(), configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColor() (+6 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.06
Nodes (70): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+62 more)

### Community 34 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 35 - "AppConfig"
Cohesion: 0.22
Nodes (5): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, 1.1 Configuration (`backend/src/config.py`)

### Community 36 - "Source"
Cohesion: 0.13
Nodes (24): DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, AllocationsDashboardProps, MonthlyChartProps, SplitChartProps (+16 more)

### Community 37 - "parse_upload"
Cohesion: 0.14
Nodes (20): UnsupportedFileType, llm_available(), vision_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _llm_fallback_for_text(), parse_upload() (+12 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.15
Nodes (14): DashboardLayout(), dynamic, PageProps, PaychequesPage(), DashboardShell(), HASH_ROUTES, HashAndYearSync(), NAV_ITEMS (+6 more)

### Community 39 - "vision_extract"
Cohesion: 0.24
Nodes (12): _encode_vision_jpeg_b64(), vision_extract(), 1. Where the time goes (measured), 2. Steps, 3. Tried and rejected (measured 2026-12-01), 4. Expected result, 5. Verification, Step 1 — Keep the model loaded between uploads (recommended) (+4 more)

### Community 40 - "react"
Cohesion: 0.12
Nodes (30): What Didn't Work, PageHeader(), PageHeaderProps, useDialogs(), ExportButton(), updateGoalAction(), GoalDialogTrigger(), HeroTotalCounter() (+22 more)

### Community 41 - "providers.tsx"
Cohesion: 0.15
Nodes (13): dmMono, metadata, viewport, Providers(), ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug (+5 more)

### Community 43 - "payday.ts"
Cohesion: 0.22
Nodes (13): deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc(), SourceFormState (+5 more)

### Community 44 - "next"
Cohesion: 0.05
Nodes (58): dynamic, proxy(), RouteContext, dynamic, LoginPage(), dynamic, RegisterPage(), applyAllocationPresetAction() (+50 more)

### Community 45 - "sheet-mapper.ts"
Cohesion: 0.36
Nodes (9): buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell(), cleanHoursCell(), cleanMoneyCell(), cleanMonthCell(), cleanYearCell(), formatIsoDate() (+1 more)

### Community 46 - "Payday: Salary & Income Management App — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 48 - "import-schema.ts"
Cohesion: 0.25
Nodes (7): importRowSchema, importRowsSchema, Nullable, ParsedRow, ParsedSheetPreview, ParseResponse, toCents()

### Community 50 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

### Community 66 - "Decision"
Cohesion: 0.51
Nodes (7): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 67 - "parse_cents"
Cohesion: 0.13
Nodes (23): check_row(), cents(), clean_date(), clean_hours(), clean_money(), parse_written_amount(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'. (+15 more)

### Community 68 - "Payday Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 69 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 70 - "3. Phased Implementation Plan"
Cohesion: 0.13
Nodes (14): 1. Codebase Audit — Exact SQLite Coupling Inventory, 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup (+6 more)

### Community 71 - "docs/README.md"
Cohesion: 0.15
Nodes (8): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Context, ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 74 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App) (+1 more)

### Community 75 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 81 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 82 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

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

### Community 94 - "database.py"
Cohesion: 0.10
Nodes (31): main(), Run the labelled benchmark set through the real parse pipeline and save the…, _extract_token(), get_current_user(), DBDep, Request, User, _b64url_decode() (+23 more)

### Community 96 - "_deterministic_text_row"
Cohesion: 0.17
Nodes (15): _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable… (+7 more)

## Knowledge Gaps
- **221 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+216 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 441 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `_deterministic_text_row`, `react`, `import-dialog.tsx`, `parsers.py`, `sheet-mapper.ts`, `Payday: Salary & Income Management App — Project Overview`, `Scroll Layout Inside Astryx `<Dialog>``, `Income & Ingestion`?**
  _High betweenness centrality (0.385) - this node is a cross-community bridge._
- **Why does `Decision` connect `_deterministic_text_row` to `parse_upload`, `vision_extract`, `docs/README.md`, `ImportDialog`, `parsers.py`, `ensure_schema_migrations`?**
  _High betweenness centrality (0.278) - this node is a cross-community bridge._
- **Why does `ensure_schema_migrations()` connect `ensure_schema_migrations` to `_deterministic_text_row`, `Decision`, `test_app.py`, `3. Phased Implementation Plan`, `docs/README.md`, `auth/service.py`, `database.py`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _221 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12828282828282828 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.050331731869137496 - nodes in this community are weakly interconnected._
- **Should `paycheques/service.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09863945578231292 - nodes in this community are weakly interconnected._