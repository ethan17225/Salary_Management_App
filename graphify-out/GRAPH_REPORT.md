# Graph Report - Salary_Management_App  (2026-12-01)

## Corpus Check
- 147 files · ~69,557 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 6, .example 1, .css 1)

## Summary
- 1120 nodes · 3148 edges · 72 communities (48 shown, 24 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 249 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `105a785e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- _rows_from_pdf_tables
- year-dropdown.tsx
- test_app.py
- CustomModel
- paycheques/service.py
- sources/schemas.py
- allocations.py
- package.json
- import-dialog.tsx
- PaychequePayload
- Source
- Docker Compose backend Service
- compilerOptions
- sources/index.ts
- parsers.py
- import_logs.py
- frontend_src_features_overview_index_getoverviewdata
- src/exceptions.py
- ensure_schema_migrations
- Payday — Salary & Income Management App
- src/__init__.py
- next-env.d.ts
- parse_cents
- db.ts
- payday-backend
- paycheques/router.py
- extractors.py
- auth/service.py
- utils.ts
- add_no_store_header
- Source
- paycheques/index.ts
- AllocationRulePayload
- Option 2: Local Development
- _deterministic_text_row
- parse_upload
- react
- validate_paystub_breakdown
- useDialogs
- app/layout.tsx
- _HtmlTableParser
- auth-actions.ts
- next
- frontend_src_features_allocations_index_allocationsdashboard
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
- AllocationsDashboard
- AGENTS.md — Payday (Salary & Income Management App)
- Income & Ingestion
- login/page.tsx
- ADR: Multi-User Authentication & Tenant Isolation
- Payday Documentation
- docs/README.md
- taxes-dashboard.tsx
- payday.ts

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
- `Consequences / Trade-offs` --references--> `compact_parse_response()`  [INFERRED]
  docs/decisions/2026-11-23-universal-import-aliases-and-sheet-mapper.md → backend/src/paycheques/import_logs.py
- `Problem` --references--> `parse_upload()`  [INFERRED]
  docs/solutions/logic-errors/corrupted-payroll-pdf-and-vlm-withholding-reconciliation.md → backend/src/paycheques/parsers.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (72 total, 24 thin omitted)

### Community 0 - "_rows_from_pdf_tables"
Cohesion: 0.23
Nodes (12): clean_date(), clean_hours(), _clean_text(), _infer_headerless_columns(), _match_known_source(), Resolve extracted source text via aliases/known sources, preserving…, Extract multi-row tabular schedules from ruled PDF tables (e.g. annual salary…, _resolve_source_name() (+4 more)

### Community 1 - "year-dropdown.tsx"
Cohesion: 0.29
Nodes (8): OverviewPage(), PageProps, YearDropdownProps, YearOption, computeOverviewYearSlice(), getOverviewData, OverviewData, UpcomingPayday

### Community 2 - "test_app.py"
Cohesion: 0.06
Nodes (59): AsyncClient, AsyncEngine, asyncio, allocate_cents_largest_remainder(), Splits `amount_cents` across `active_rules` using the Largest Remainder Method., AppConfig, field_validator, get_db() (+51 more)

### Community 3 - "CustomModel"
Cohesion: 0.24
Nodes (19): AllocationRuleResponse, UserResponse, CustomModel, PaychequeResponse, Setting, get_state(), CurrentUserDep, DBDep (+11 more)

### Community 4 - "paycheques/service.py"
Cohesion: 0.14
Nodes (29): BadRequestError, CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id(), Paycheque (+21 more)

### Community 5 - "sources/schemas.py"
Cohesion: 0.20
Nodes (11): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, Any, field_validator (+3 more)

### Community 6 - "allocations.py"
Cohesion: 0.16
Nodes (23): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+15 more)

### Community 7 - "package.json"
Cohesion: 0.06
Nodes (30): dependencies, chart.js, next, react, react-dom, server-only, zod, devDependencies (+22 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.07
Nodes (38): Skeleton(), importPaychequesAction(), DOT_CLASS, fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile() (+30 more)

### Community 9 - "PaychequePayload"
Cohesion: 0.11
Nodes (19): 4. Invariants (do not break), PaychequePayload, Any, field_validator, model_validator, parse_optional_cents(), 1. Executive Summary, 3.2. Paycheques Ledger (`/paycheques`) (+11 more)

### Community 10 - "Source"
Cohesion: 0.10
Nodes (33): CurrentUserDep, DBDep, description, ge, Path, valid_source_id(), DuplicateSourceName, SourceHasPaycheques (+25 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "sources/index.ts"
Cohesion: 0.26
Nodes (9): SourcesPage(), SourceCardShell(), SourceGrid(), getSourcesData, SourceCardSummary, SparkItem, SparkYearSpan, computeAggregateTaxSummary() (+1 more)

### Community 14 - "parsers.py"
Cohesion: 0.11
Nodes (28): _clean_day(), _clean_month(), _clean_year(), _header_match(), _is_banner_row(), _is_row_data_like(), _map_header_columns(), _norm_header_key() (+20 more)

### Community 15 - "import_logs.py"
Cohesion: 0.10
Nodes (41): alias, compact_parse_response(), compact_submitted_rows(), get_import_log(), list_import_logs(), list_linked_import_ids(), Any, AsyncSession (+33 more)

### Community 17 - "src/exceptions.py"
Cohesion: 0.15
Nodes (16): AppError, ConflictError, NotFoundError, FastAPI, register_exception_handlers(), ErrorCode, StrEnum, FileTooLarge (+8 more)

### Community 18 - "ensure_schema_migrations"
Cohesion: 0.27
Nodes (12): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _set_sqlite_pragma(), _table_columns(), _table_exists() (+4 more)

### Community 19 - "Payday — Salary & Income Management App"
Cohesion: 0.18
Nodes (10): API Overview, Backend, Backend (`backend/src/config.py`), Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Payday — Salary & Income Management App, Project Structure (+2 more)

### Community 23 - "parse_cents"
Cohesion: 0.15
Nodes (18): check_row(), cents(), clean_money(), parse_written_amount(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., $1,842.5 CAD' or '(150.00)' -> '1842.50' / '150.00', in exact cents via…, Apply cheque sanity guards and flag review items in exact integer cents. (+10 more)

### Community 24 - "db.ts"
Cohesion: 0.16
Nodes (10): dynamic, proxy(), RouteContext, AllocationsPage(), PageProps, PaychequeImportResult, db, FALLBACK_URLS (+2 more)

### Community 27 - "paycheques/router.py"
Cohesion: 0.13
Nodes (24): health_check(), lifespan(), FastAPI, get, Base, CreatedResponse, ErrorResponse, OkResponse (+16 more)

### Community 28 - "extractors.py"
Cohesion: 0.09
Nodes (30): _auto_crop_paper(), _compact_for_llm(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract() (+22 more)

### Community 29 - "auth/service.py"
Cohesion: 0.07
Nodes (55): ErrorCode, StrEnum, _extract_token(), get_current_user(), DBDep, Request, DuplicateEmailError, InvalidCredentialsError (+47 more)

### Community 30 - "utils.ts"
Cohesion: 0.22
Nodes (17): PageProps, SourceDetailPage(), PageProps, TaxesPage(), computeSourceYearSlice(), getSourceById, SourceDetailData, addDays() (+9 more)

### Community 31 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 32 - "Source"
Cohesion: 0.17
Nodes (25): DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, ToastState, configureChartDefaults(), CumulativeChartProps (+17 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.08
Nodes (45): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+37 more)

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
Cohesion: 0.18
Nodes (18): vision_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _llm_fallback_for_text(), parse_upload(), Extract multi-row date + amount statement lists (e.g. Salary.pdf)., Returns (row, used_llm). Runs deterministic rules first and only calls the… (+10 more)

### Community 38 - "react"
Cohesion: 0.18
Nodes (10): dynamic, HASH_ROUTES, NAV_ITEMS, NavbarSearchParamsSync(), NavLinks(), withYearParam(), DialogProvider(), CopyJsonButton() (+2 more)

### Community 39 - "validate_paystub_breakdown"
Cohesion: 0.25
Nodes (8): Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 40 - "useDialogs"
Cohesion: 0.23
Nodes (20): What Didn't Work, useDialogs(), updateGoalAction(), GoalDialogTrigger(), HeroTotalCounter(), LatestPaychequesList(), OverviewDashboard(), UpcomingPaydaysList() (+12 more)

### Community 41 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, outfit, viewport, frontend_src_styles_globals

### Community 44 - "auth-actions.ts"
Cohesion: 0.19
Nodes (20): demoLoginAction(), loginAction(), logoutAction(), registerAction(), setSessionCookie(), updateProfileAction(), AuthCard(), handleDemoLogin() (+12 more)

### Community 46 - "next"
Cohesion: 0.14
Nodes (15): deleteSourceAction(), saveSourceAction(), SourceDialog(), deleteSrc(), submitSrc(), SourceFormState, deleteSourceSchema, SaveSourceInput (+7 more)

### Community 50 - "allocations-dashboard.tsx"
Cohesion: 0.11
Nodes (29): AllocationsDashboardProps, CATEGORY_LABELS, PRESET_CARDS, deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay() (+21 more)

### Community 66 - "AllocationsDashboard"
Cohesion: 0.32
Nodes (10): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive() (+2 more)

### Community 67 - "AGENTS.md — Payday (Salary & Income Management App)"
Cohesion: 0.25
Nodes (8): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — Payday (Salary & Income Management App)

### Community 68 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 69 - "login/page.tsx"
Cohesion: 0.27
Nodes (7): dynamic, LoginPage(), dynamic, RegisterPage(), getCurrentUser, env, envSchema

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "Payday Documentation"
Cohesion: 0.33
Nodes (6): Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), Feature Specs (`specs/`), Folder Layout & Lifecycle, Payday Documentation

### Community 75 - "docs/README.md"
Cohesion: 0.22
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 76 - "taxes-dashboard.tsx"
Cohesion: 0.22
Nodes (13): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, Why This Works, Navbar() (+5 more)

### Community 77 - "payday.ts"
Cohesion: 0.18
Nodes (11): UpdateGoalInput, updateGoalSchema, deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput, savePaychequeSchema, ActionState, PaydaySettings (+3 more)

## Knowledge Gaps
- **157 isolated node(s):** `payday-backend`, `name`, `private`, `dev`, `build` (+152 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 342 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `Income & Ingestion`, `parse_upload`, `useDialogs`, `PaychequePayload`, `parsers.py`, `allocations-dashboard.tsx`?**
  _High betweenness centrality (0.410) - this node is a cross-community bridge._
- **Why does `Decision` connect `parse_upload` to `_rows_from_pdf_tables`, `import-dialog.tsx`, `docs/README.md`, `ensure_schema_migrations`, `extractors.py`?**
  _High betweenness centrality (0.290) - this node is a cross-community bridge._
- **Why does `ParsedPaychequeRow` connect `parse_upload` to `_rows_from_pdf_tables`, `test_app.py`, `CustomModel`, `_deterministic_text_row`, `parsers.py`, `parse_cents`, `paycheques/router.py`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **What connects `payday-backend`, `name`, `private` to the rest of the system?**
  _157 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.059237319511292116 - nodes in this community are weakly interconnected._
- **Should `paycheques/service.py` be split into smaller, more focused modules?**
  _Cohesion score 0.135632183908046 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._