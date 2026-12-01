# Graph Report - Salary_Management_App  (2026-11-30)

## Corpus Check
- 147 files · ~68,950 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 6, .example 1, .css 1)

## Summary
- 1117 nodes · 3119 edges · 79 communities (54 shown, 25 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 240 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0b93cf34`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- _rows_from_pdf_tables
- overview-dashboard.tsx
- test_app.py
- CustomModel
- BadRequestError
- SourcePayload
- allocations.py
- package.json
- import-dialog.tsx
- PaychequePayload
- Source
- Docker Compose backend Service
- compilerOptions
- payday.ts
- parsers.py
- paycheques/router.py
- frontend_src_features_overview_index_getoverviewdata
- src/exceptions.py
- database.py
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- parse_cents
- db.ts
- payday-backend
- main.py
- extractors.py
- auth/schemas.py
- utils.ts
- add_no_store_header
- overview-charts.tsx
- paycheques/index.ts
- auth/dependencies.py
- import_logs.py
- _deterministic_text_row
- parse_upload
- (dashboard)/layout.tsx
- paycheques/service.py
- useDialogs
- app/layout.tsx
- _HtmlTableParser
- Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision
- auth-actions.ts
- auth/service.py
- next
- frontend_src_features_allocations_index_allocationsdashboard
- auth/router.py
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
- actions.ts
- AGENTS.md — Payday (Salary & Income Management App)
- Income & Ingestion
- get-current-user.ts
- user-menu.tsx
- ADR: Multi-User Authentication & Tenant Isolation
- Payday Documentation
- Concepts
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- update-goal.ts
- Environment Variables

## God Nodes (most connected - your core abstractions)
1. `react` - 35 edges
2. `useDialogs()` - 34 edges
3. `Source` - 33 edges
4. `CustomModel` - 32 edges
5. `next` - 31 edges
6. `Paycheque` - 31 edges
7. `fmt()` - 29 edges
8. `parse_table_with_sheets()` - 27 edges
9. `parse_cents()` - 23 edges
10. `cn()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `3. Project map` --references--> `ensure_schema_migrations()`  [INFERRED]
  AGENTS.md → backend/src/database.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Technology Highlights` --references--> `ensure_schema_migrations()`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `compact_parse_response()`  [INFERRED]
  docs/decisions/2026-11-23-universal-import-aliases-and-sheet-mapper.md → backend/src/paycheques/import_logs.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (79 total, 25 thin omitted)

### Community 0 - "_rows_from_pdf_tables"
Cohesion: 0.17
Nodes (19): check_row(), cents(), clean_date(), clean_hours(), _clean_text(), _infer_headerless_columns(), _is_banner_row(), parse_written_amount() (+11 more)

### Community 1 - "overview-dashboard.tsx"
Cohesion: 0.23
Nodes (13): OverviewPage(), PageProps, YearOption, updateGoalAction(), GoalDialogTrigger(), HeroTotalCounter(), OverviewDashboard(), computeOverviewYearSlice() (+5 more)

### Community 2 - "test_app.py"
Cohesion: 0.07
Nodes (49): AsyncClient, asyncio, AppConfig, field_validator, detect_mime(), Trust magic bytes, never the client's extension or Content-Type. The extension…, client(), db_session_factory() (+41 more)

### Community 3 - "CustomModel"
Cohesion: 0.19
Nodes (22): AllocationRuleResponse, UserResponse, CustomModel, ErrorResponse, PaychequeResponse, Settings and aggregate state bounded context., Setting, get_state() (+14 more)

### Community 4 - "BadRequestError"
Cohesion: 0.18
Nodes (19): BadRequestError, CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id(), Paycheque (+11 more)

### Community 5 - "SourcePayload"
Cohesion: 0.27
Nodes (6): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., Any, field_validator, model_validator, SourcePayload

### Community 6 - "allocations.py"
Cohesion: 0.09
Nodes (33): allocate_cents_largest_remainder(), AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation() (+25 more)

### Community 7 - "package.json"
Cohesion: 0.06
Nodes (30): dependencies, chart.js, next, react, react-dom, server-only, zod, devDependencies (+22 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.07
Nodes (38): Skeleton(), importPaychequesAction(), DOT_CLASS, fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile() (+30 more)

### Community 9 - "PaychequePayload"
Cohesion: 0.10
Nodes (22): 4. Invariants (do not break), PaychequePayload, Any, field_validator, model_validator, _safe_csv_cell(), 1. Executive Summary, 2. System Architecture & Tech Stack (+14 more)

### Community 10 - "Source"
Cohesion: 0.16
Nodes (25): ConflictError, NotFoundError, ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep, DBDep (+17 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "payday.ts"
Cohesion: 0.14
Nodes (24): DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, ToastState, AllocationsDashboardProps, CATEGORY_LABELS (+16 more)

### Community 14 - "parsers.py"
Cohesion: 0.14
Nodes (22): _clean_day(), _clean_month(), _clean_year(), _header_match(), _is_row_data_like(), _match_known_source(), _parse_section_banner(), parse_table() (+14 more)

### Community 15 - "paycheques/router.py"
Cohesion: 0.11
Nodes (29): alias, FileTooLarge, compact_parse_response(), Paycheques bounded context., create_paycheque(), delete_paycheque(), export_paycheques_csv(), list_import_pipeline_logs() (+21 more)

### Community 17 - "src/exceptions.py"
Cohesion: 0.17
Nodes (8): AppError, FastAPI, register_exception_handlers(), UnsupportedFileType, Exception, fastapi_exceptions, fastapi_responses, starlette_exceptions

### Community 18 - "database.py"
Cohesion: 0.17
Nodes (21): AsyncEngine, ensure_schema_migrations(), _exec_sql(), get_db(), init_db(), _is_in_transaction(), Any, async_sessionmaker (+13 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.15
Nodes (13): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Frontend, Key Features, Option 1: Docker Compose (Recommended), Option 2: Local Development (+5 more)

### Community 23 - "parse_cents"
Cohesion: 0.13
Nodes (17): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' or '(150.00)' -> '1842.50' / '150.00', in exact cents via…, _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), _sum_money_cells(), parse_cents() (+9 more)

### Community 24 - "db.ts"
Cohesion: 0.12
Nodes (15): dynamic, proxy(), RouteContext, AllocationsPage(), PageProps, deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput (+7 more)

### Community 27 - "main.py"
Cohesion: 0.11
Nodes (23): health_check(), lifespan(), FastAPI, get, CreatedResponse, OkResponse, Sources bounded context., create_source() (+15 more)

### Community 28 - "extractors.py"
Cohesion: 0.10
Nodes (29): _auto_crop_paper(), _compact_for_llm(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract() (+21 more)

### Community 29 - "auth/schemas.py"
Cohesion: 0.20
Nodes (12): ErrorCode, StrEnum, Any, field_validator, model_validator, UserLogin, UserRegister, UserUpdate (+4 more)

### Community 30 - "utils.ts"
Cohesion: 0.14
Nodes (26): What Didn't Work, PageProps, SourceDetailPage(), SourcesPage(), PageProps, TaxesPage(), AddSourceButton(), computeSourceYearSlice() (+18 more)

### Community 31 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 32 - "overview-charts.tsx"
Cohesion: 0.34
Nodes (13): configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), MonthlyIncomeChart(), SourceSplitChart(), SplitChartProps, SourceIncomeChart() (+5 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.08
Nodes (48): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+40 more)

### Community 34 - "auth/dependencies.py"
Cohesion: 0.13
Nodes (17): _extract_token(), get_current_user(), DBDep, Request, _b64url_decode(), _b64url_encode(), create_access_token(), decode_access_token() (+9 more)

### Community 35 - "import_logs.py"
Cohesion: 0.21
Nodes (18): compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession, Structured trace collector and SQLite persistence for import pipeline telemetry., Persist a pipeline log row on the injected session; never raises to callers. (+10 more)

### Community 36 - "_deterministic_text_row"
Cohesion: 0.24
Nodes (10): _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable… (+2 more)

### Community 37 - "parse_upload"
Cohesion: 0.19
Nodes (18): vision_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _llm_fallback_for_text(), parse_upload(), Extract multi-row date + amount statement lists (e.g. Salary.pdf)., Returns (row, used_llm). Runs deterministic rules first and only calls the… (+10 more)

### Community 38 - "(dashboard)/layout.tsx"
Cohesion: 0.19
Nodes (12): dynamic, HASH_ROUTES, NAV_ITEMS, NavbarSearchParamsSync(), NavLinks(), withYearParam(), DialogProvider(), deleteSourceAction() (+4 more)

### Community 39 - "paycheques/service.py"
Cohesion: 0.20
Nodes (18): ErrorCode, StrEnum, InvalidSourceReference, PaychequeNotFound, PaychequeImportPayload, PaychequeImportResponse, compute_paycheque_import_hash(), import_paycheques_batch() (+10 more)

### Community 40 - "useDialogs"
Cohesion: 0.16
Nodes (26): Solution, Why This Works, Navbar(), useDialogs(), YearDropdown(), YearDropdownProps, AllocationsDashboard(), LatestPaychequesList() (+18 more)

### Community 41 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, outfit, viewport, frontend_src_styles_globals

### Community 43 - "Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision"
Cohesion: 0.33
Nodes (5): _map_header_columns(), _norm_header_key(), Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision, Problem, Root Cause

### Community 44 - "auth-actions.ts"
Cohesion: 0.27
Nodes (14): demoLoginAction(), loginAction(), registerAction(), setSessionCookie(), AuthCard(), handleDemoLogin(), handleSubmit(), AuthCardProps (+6 more)

### Community 45 - "auth/service.py"
Cohesion: 0.33
Nodes (14): DuplicateEmailError, InvalidCredentialsError, User, authenticate_user(), get_user_by_email(), get_user_by_id(), login_demo_user(), AsyncSession (+6 more)

### Community 46 - "next"
Cohesion: 0.17
Nodes (8): PaychequeImportResult, deleteSourceSchema, SaveSourceInput, saveSourceSchema, config, PUBLIC_PATHS, ActionState, next

### Community 48 - "auth/router.py"
Cohesion: 0.30
Nodes (14): get_me(), _issue_session_response(), login(), login_demo(), logout(), CurrentUserDep, DBDep, get (+6 more)

### Community 50 - "paycheque-dialog.tsx"
Cohesion: 0.14
Nodes (20): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+12 more)

### Community 66 - "actions.ts"
Cohesion: 0.30
Nodes (9): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive(), allocationPresetSchema (+1 more)

### Community 67 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.25
Nodes (8): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App)

### Community 68 - "Income & Ingestion"
Cohesion: 0.25
Nodes (8): Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source, Source Alias, Statutory Withholding, Two-Stage Import

### Community 69 - "get-current-user.ts"
Cohesion: 0.39
Nodes (5): dynamic, LoginPage(), dynamic, RegisterPage(), getCurrentUser

### Community 70 - "user-menu.tsx"
Cohesion: 0.43
Nodes (6): logoutAction(), updateProfileAction(), userInitials(), UserMenu(), handleLogout(), handleSave()

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "Payday Documentation"
Cohesion: 0.33
Nodes (6): Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 74 - "Concepts"
Cohesion: 0.40
Nodes (4): Accounts & Tenancy, Concepts, Flagged ambiguities, User Account

### Community 75 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 76 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

### Community 77 - "update-goal.ts"
Cohesion: 0.50
Nodes (3): UpdateGoalInput, updateGoalSchema, zod

### Community 78 - "Environment Variables"
Cohesion: 0.67
Nodes (3): Backend (`backend/src/config.py`), Environment Variables, Frontend (`frontend/src/lib/env.ts`)

## Knowledge Gaps
- **157 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+152 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 342 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `Income & Ingestion`, `parse_upload`, `useDialogs`, `PaychequePayload`, `payday.ts`, `parsers.py`?**
  _High betweenness centrality (0.414) - this node is a cross-community bridge._
- **Why does `Decision` connect `parse_upload` to `_rows_from_pdf_tables`, `import-dialog.tsx`, `ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)`, `database.py`, `extractors.py`?**
  _High betweenness centrality (0.286) - this node is a cross-community bridge._
- **Why does `ParsedPaychequeRow` connect `parse_upload` to `_rows_from_pdf_tables`, `test_app.py`, `CustomModel`, `_deterministic_text_row`, `paycheques/service.py`, `parsers.py`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _157 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0706605222734255 - nodes in this community are weakly interconnected._
- **Should `allocations.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09390243902439024 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._