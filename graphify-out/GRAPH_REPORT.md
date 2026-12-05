# Graph Report - Salary_Management_App  (2026-12-05)

## Corpus Check
- 256 files · ~495,077 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1838 nodes · 5856 edges · 109 communities (76 shown, 33 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 548 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aaa2eb4f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- OkResponse
- test_app.py
- allocations.py
- paycheques/router.py
- allocations-dashboard.tsx
- paycheques/index.ts
- package.json
- ImportDialog
- benchmark-run-detail-view.tsx
- admin/service.py
- Docker Compose backend Service
- compilerOptions
- admin/router.py
- parsers.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- ParsedPaychequeRow
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- parse_upload
- providers.tsx
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- extractors.py
- src/exceptions.py
- payday.ts
- Income & Ingestion
- overview-charts.tsx
- import-log-detail-view.tsx
- User
- seed_demo_user.py
- react
- middleware.ts
- dashboard-shell.tsx
- admin/index.ts
- useDialogs
- (dashboard)/layout.tsx
- _HtmlTableParser
- AllocationRulePayload
- auth-actions.ts
- seed_database
- .amount_cents
- frontend_src_features_allocations_index_allocationsdashboard
- PaychequePayload
- frontend_src_features_overview_index_overviewdashboard
- create_source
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
- dependencies
- AppConfig
- ChequeMate Documentation
- parse_cents
- devDependencies
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
- GoalUpdate
- db.ts
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- paycheques/service.py
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- auth/router.py
- app/layout.tsx
- system/index.ts
- Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- src/themes/ledger/ledger.js
- ledger.settings.ts
- database.py
- SourcePayload
- vision_extract
- scripts
- sources/index.ts
- cryptography_hazmat_primitives_asymmetric_utils
- chequemate-backend
- import-dialog.tsx
- CustomModel
- admin-inspector-view.tsx
- import-schema.ts
- sheet-mapper.ts
- SystemUsersView
- AppRuntimeConfig
- Scroll Layout Inside Astryx `<Dialog>`
- skeleton.tsx
- ensure_schema_migrations

## God Nodes (most connected - your core abstractions)
1. `User` - 73 edges
2. `CustomModel` - 64 edges
3. `useDialogs()` - 58 edges
4. `react` - 55 edges
5. `next` - 54 edges
6. `@astryxdesign/core` - 46 edges
7. `UserRole` - 44 edges
8. `fmt()` - 39 edges
9. `plural()` - 36 edges
10. `Source` - 35 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-03-google-oauth-signin.md → backend/src/database.py
- `Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup)` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/database.py
- `Goals & Non-Goals` --references--> `parse_upload()`  [INFERRED]
  docs/plans/2026-12-postgresql-migration/plan.md → backend/src/paycheques/parsers.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (109 total, 33 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.17
Nodes (25): PageProps, TaxesPage(), computeOverviewYearSlice(), parseGoalsByYear(), getOverviewData, computeSourceYearSlice(), getSourceById, getSourcesData (+17 more)

### Community 1 - "OkResponse"
Cohesion: 0.09
Nodes (20): FastAPI, register_exception_handlers(), add_no_store_header(), health_check(), Request, Response, ErrorResponse, OkResponse (+12 more)

### Community 2 - "test_app.py"
Cohesion: 0.05
Nodes (76): AsyncClient, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path (+68 more)

### Community 3 - "allocations.py"
Cohesion: 0.17
Nodes (23): AllocationPresetPayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations(), list_allocations() (+15 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.13
Nodes (34): get_import_log(), create_import_pipeline_log(), create_paycheque(), delete_import_pipeline_log(), delete_paycheque(), export_paycheques_csv(), get_import_pipeline_log(), import_paycheques() (+26 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.20
Nodes (16): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), applyPresetConfirmed(), handleApplyPreset(), handleDeleteRule(), handleSaveRule() (+8 more)

### Community 6 - "paycheques/index.ts"
Cohesion: 0.17
Nodes (18): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+10 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.18
Nodes (12): importPaychequesAction(), fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile(), handleImport(), reset() (+4 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.09
Nodes (40): PageProps, SystemBatchLogDetailPage(), PageProps, SystemBatchLogsPage(), createBatchLogAction(), deleteBatchLogAction(), pruneBatchLogsAction(), revalidateBatchPaths() (+32 more)

### Community 10 - "admin/service.py"
Cohesion: 0.14
Nodes (34): Any, record_audit_log(), utc_now_iso(), build_audit_csv(), clear_user_logs(), delete_user_allocation_rule(), delete_user_paycheque(), delete_user_source() (+26 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/router.py"
Cohesion: 0.20
Nodes (22): AdminContextDep, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs(), get_config() (+14 more)

### Community 14 - "parsers.py"
Cohesion: 0.11
Nodes (41): clean_date(), _clean_day(), clean_hours(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match() (+33 more)

### Community 17 - "docs/README.md"
Cohesion: 0.10
Nodes (14): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision, ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs (+6 more)

### Community 18 - "ParsedPaychequeRow"
Cohesion: 0.09
Nodes (28): llm_available(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text(), _llm_fallback_for_text() (+20 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+7 more)

### Community 23 - "parse_upload"
Cohesion: 0.13
Nodes (19): UnsupportedFileType, compact_parse_response(), compact_submitted_rows(), PipelineTrace, Any, Persist a pipeline log row on the injected session; never raises to callers., In-memory collector of ordered intermediate parser step outputs., save_import_log() (+11 more)

### Community 24 - "providers.tsx"
Cohesion: 0.21
Nodes (10): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+2 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (40): BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep (+32 more)

### Community 28 - "extractors.py"
Cohesion: 0.10
Nodes (27): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_extract(), _ocr_engine(), ocr_text() (+19 more)

### Community 29 - "src/exceptions.py"
Cohesion: 0.10
Nodes (37): AppError, ConflictError, _extract_sqlstate(), is_fk_violation(), is_unique_violation(), Exception, FileTooLarge, ErrorCode (+29 more)

### Community 30 - "payday.ts"
Cohesion: 0.10
Nodes (36): DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, YearDropdownProps, YearOption, AllocationsDashboardProps, MonthlyChartProps, OverviewData (+28 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.28
Nodes (16): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart() (+8 more)

### Community 33 - "import-log-detail-view.tsx"
Cohesion: 0.06
Nodes (57): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+49 more)

### Community 34 - "User"
Cohesion: 0.11
Nodes (59): ErrorCode, StrEnum, UserRole, AuthContext, can_impersonate(), _extract_token(), get_auth_context(), get_current_user() (+51 more)

### Community 35 - "seed_demo_user.py"
Cohesion: 0.22
Nodes (17): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+9 more)

### Community 36 - "react"
Cohesion: 0.16
Nodes (16): PageHeader(), PageHeaderProps, DialogContext, PaychequePrefill, ExportButton(), AdminAuditView(), SimpleUserOption, AdminOverviewView() (+8 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.22
Nodes (11): ADMIN_NAV_ITEMS, DashboardShell(), HASH_ROUTES, HashAndYearSync(), roleBadge(), SidebarNavContent(), SYSTEM_SUB_ITEMS, SystemDropdownNav() (+3 more)

### Community 39 - "admin/index.ts"
Cohesion: 0.23
Nodes (15): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), getAdminAuditLogs, getAdminConfig, getAdminOverview (+7 more)

### Community 40 - "useDialogs"
Cohesion: 0.12
Nodes (37): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work, Why This Works (+29 more)

### Community 41 - "(dashboard)/layout.tsx"
Cohesion: 0.11
Nodes (25): LoginPage(), dynamic, RegisterPage(), AllocationsPage(), PageProps, DashboardLayout(), dynamic, OverviewPage() (+17 more)

### Community 43 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 44 - "auth-actions.ts"
Cohesion: 0.13
Nodes (27): BrandLogo(), BrandLogoProps, MaintenanceScreen(), handleLogout(), demoLoginAction(), loginAction(), logoutAction(), registerAction() (+19 more)

### Community 45 - "seed_database"
Cohesion: 0.12
Nodes (21): AsyncEngine, get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), lifespan() (+13 more)

### Community 46 - ".amount_cents"
Cohesion: 0.31
Nodes (8): 4. Invariants (do not break), 2. Key Architectural Decisions & Trade-offs, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, PostgreSQL Migration Implementation Plan, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 48 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 50 - "create_source"
Cohesion: 0.22
Nodes (11): create_source(), delete_source(), list_sources(), CurrentUserDep, DBDep, delete, put, SourceCreate (+3 more)

### Community 66 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 67 - "AppConfig"
Cohesion: 0.18
Nodes (6): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, Decision, 1.1 Configuration (`backend/src/config.py`)

### Community 68 - "ChequeMate Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 69 - "parse_cents"
Cohesion: 0.11
Nodes (19): pdf_extract(), check_row(), cents(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, Apply cheque sanity guards and flag review items in exact integer cents., _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields() (+11 more)

### Community 70 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 71 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.29
Nodes (5): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "GoalUpdate"
Cohesion: 0.24
Nodes (9): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator, goal_key_for_year(), AsyncSession, _set_or_clear_setting() (+1 more)

### Community 73 - "db.ts"
Cohesion: 0.12
Nodes (23): dynamic, proxy(), RouteContext, dynamic, OAUTH_ERROR_MESSAGES, DEFAULT_PROVIDERS, createSystemUserAction(), revalidateSystemUsers() (+15 more)

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.12
Nodes (29): ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id() (+21 more)

### Community 76 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/router.py"
Cohesion: 0.05
Nodes (83): get_effective_app_config(), _parse_bool(), build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks() (+75 more)

### Community 81 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, viewport, frontend_src_styles_globals, frontend_src_styles_layers

### Community 82 - "system/index.ts"
Cohesion: 0.12
Nodes (21): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+13 more)

### Community 84 - "src/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 85 - "frontend/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 86 - "ledger.palette.ts"
Cohesion: 0.50
Nodes (3): black, palette, white

### Community 90 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 91 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 94 - "database.py"
Cohesion: 0.11
Nodes (33): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+25 more)

### Community 95 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 96 - "vision_extract"
Cohesion: 0.13
Nodes (24): get_active_parse_config(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _rows_from_vision() (+16 more)

### Community 99 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 100 - "sources/index.ts"
Cohesion: 0.20
Nodes (14): deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc(), SourceFormState (+6 more)

### Community 104 - "import-dialog.tsx"
Cohesion: 0.15
Nodes (12): CORE_MAPPING_FIELDS, DOT_CLASS, MONEY_FIELDS, OPTIONAL_MAPPING_FIELDS, ParsingFile, READ_AS, Row, Status (+4 more)

### Community 105 - "CustomModel"
Cohesion: 0.26
Nodes (17): AdminAppConfigUpdate, AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats, AdminSystemHealth, AdminUserWorkspaceResponse, AuditLogEntry (+9 more)

### Community 106 - "admin-inspector-view.tsx"
Cohesion: 0.16
Nodes (22): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction(), updateAdminConfigAction() (+14 more)

### Community 107 - "import-schema.ts"
Cohesion: 0.24
Nodes (8): PaychequeImportResult, importRowSchema, importRowsSchema, Nullable, ParsedRow, ParsedSheetPreview, ParseResponse, toCents()

### Community 108 - "sheet-mapper.ts"
Cohesion: 0.36
Nodes (9): buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell(), cleanHoursCell(), cleanMoneyCell(), cleanMonthCell(), cleanYearCell(), formatIsoDate() (+1 more)

### Community 110 - "SystemUsersView"
Cohesion: 0.38
Nodes (6): deleteSystemUserAction(), roleBadge(), SystemUsersView(), canDelete(), canEdit(), confirmDelete()

### Community 112 - "AppRuntimeConfig"
Cohesion: 0.29
Nodes (5): AppRuntimeConfig, default_runtime_config(), BaseModel, use_parse_runtime_config(), Decision

### Community 113 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

### Community 115 - "ensure_schema_migrations"
Cohesion: 0.21
Nodes (14): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+6 more)

## Knowledge Gaps
- **257 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+252 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 513 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `import-dialog.tsx`, `useDialogs`, `sheet-mapper.ts`, `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `parsers.py`, `Scroll Layout Inside Astryx `<Dialog>``, `ParsedPaychequeRow`, `payday.ts`, `Income & Ingestion`?**
  _High betweenness centrality (0.421) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `vision_extract`, `ImportDialog`, `ensure_schema_migrations`, `parsers.py`?**
  _High betweenness centrality (0.292) - this node is a cross-community bridge._
- **Why does `useDialogs()` connect `useDialogs` to `import-log-detail-view.tsx`, `react`, `allocations-dashboard.tsx`, `dashboard-shell.tsx`, `paycheques/index.ts`, `import-dialog.tsx`, `benchmark-run-detail-view.tsx`, `admin-inspector-view.tsx`, `ImportDialog`, `auth-actions.ts`, `sources/index.ts`, `SystemUsersView`, `db.ts`, `payday.ts`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Are the 49 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 49 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _257 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `OkResponse` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05306217858812529 - nodes in this community are weakly interconnected._