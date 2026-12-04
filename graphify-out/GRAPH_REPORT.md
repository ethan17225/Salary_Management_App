# Graph Report - Salary_Management_App  (2026-12-03)

## Corpus Check
- 255 files · ~494,043 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1829 nodes · 5825 edges · 117 communities (85 shown, 32 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 548 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `42ddc3c0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- settings/service.py
- test_app.py
- allocations.py
- import_logs.py
- allocations-dashboard.tsx
- payday.ts
- package.json
- ImportDialog
- benchmark-run-detail-view.tsx
- add_no_store_header
- Docker Compose backend Service
- compilerOptions
- admin/service.py
- parsers.py
- config_service.py
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- formatUtcTimestamp
- providers.tsx
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- extractors.py
- BadRequestError
- paycheques/index.ts
- Income & Ingestion
- overview-charts.tsx
- import-log-detail-view.tsx
- User
- route.ts
- @astryxdesign/core
- middleware.ts
- dashboard-shell.tsx
- admin/index.ts
- useDialogs
- (dashboard)/layout.tsx
- _HtmlTableParser
- benchmark/index.ts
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
- dependencies
- AppConfig
- ChequeMate Documentation
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- devDependencies
- ADR: Multi-User Authentication & Tenant Isolation
- parse_cents
- system/index.ts
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- paycheques/service.py
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- oauth.py
- auth/router.py
- requireDeveloperPage
- UserRole
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- src/themes/ledger/ledger.js
- ledger.settings.ts
- system/schemas.py
- auth/dependencies.py
- database.py
- SourcePayload
- ParsedPaychequeRow
- benchmark-actions.ts
- system/router.py
- scripts
- source-dialog.tsx
- cryptography_hazmat_primitives_asymmetric_utils
- import-log-actions.ts
- chequemate-backend
- import-dialog.tsx
- typing
- admin-inspector-view.tsx
- import-schema.ts
- sheet-mapper.ts
- AdminControlsView
- SystemUsersView
- getSystemUsers
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- Scroll Layout Inside Astryx `<Dialog>`
- skeleton.tsx
- ADR: PostgreSQL + asyncpg + Alembic Migration

## God Nodes (most connected - your core abstractions)
1. `User` - 73 edges
2. `CustomModel` - 64 edges
3. `useDialogs()` - 58 edges
4. `react` - 55 edges
5. `next` - 54 edges
6. `@astryxdesign/core` - 45 edges
7. `UserRole` - 44 edges
8. `fmt()` - 37 edges
9. `plural()` - 36 edges
10. `Source` - 35 edges

## Surprising Connections (you probably didn't know these)
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-01-postgresql-and-alembic-migration.md → backend/src/database.py
- `Context` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-01-postgresql-and-alembic-migration.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-03-google-oauth-signin.md → backend/src/database.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (117 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.14
Nodes (31): SourcesPage(), YearDropdownProps, YearOption, computeOverviewYearSlice(), parseGoalsByYear(), getOverviewData, OverviewData, SourceCardShell() (+23 more)

### Community 1 - "settings/service.py"
Cohesion: 0.10
Nodes (26): health_check(), lifespan(), FastAPI, ErrorResponse, OkResponse, Settings and aggregate state bounded context., get_state(), AuthContextDep (+18 more)

### Community 2 - "test_app.py"
Cohesion: 0.05
Nodes (77): AsyncClient, AsyncEngine, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection (+69 more)

### Community 3 - "allocations.py"
Cohesion: 0.07
Nodes (43): allocate_cents_largest_remainder(), AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation() (+35 more)

### Community 4 - "import_logs.py"
Cohesion: 0.13
Nodes (36): compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids(), prune_import_logs() (+28 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.23
Nodes (14): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), handleApplyPreset(), handleDeleteRule(), handleSaveRule(), handleToggleActive() (+6 more)

### Community 6 - "payday.ts"
Cohesion: 0.11
Nodes (24): AuthCardProps, DEFAULT_STATUS, DEFAULT_PROVIDERS, deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput, savePaychequeSchema, deleteSourceSchema (+16 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.18
Nodes (12): importPaychequesAction(), fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile(), handleImport(), reset() (+4 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.20
Nodes (17): deleteBatchLogAction(), BenchmarkRunDetailView(), handleDelete(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), confirmDelete(), runStatusBadge() (+9 more)

### Community 10 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/service.py"
Cohesion: 0.11
Nodes (54): AdminContextDep, utc_now_iso(), admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs() (+46 more)

### Community 14 - "parsers.py"
Cohesion: 0.11
Nodes (36): _clean_day(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+28 more)

### Community 15 - "config_service.py"
Cohesion: 0.09
Nodes (8): AppRuntimeConfig, default_runtime_config(), BaseModel, Runtime application configuration overrides (app_settings) and audit log…, collections_abc, contextvars, json, sqlalchemy_ext_asyncio

### Community 17 - "docs/README.md"
Cohesion: 0.10
Nodes (13): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context (+5 more)

### Community 18 - "parse_upload"
Cohesion: 0.12
Nodes (20): AppError, Exception, UnsupportedFileType, llm_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., truncate_text(), _deterministic_text_row() (+12 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+8 more)

### Community 23 - "formatUtcTimestamp"
Cohesion: 0.16
Nodes (19): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+11 more)

### Community 24 - "providers.tsx"
Cohesion: 0.15
Nodes (13): dmMono, metadata, viewport, Providers(), ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug (+5 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (43): Any, record_audit_log(), BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs() (+35 more)

### Community 28 - "extractors.py"
Cohesion: 0.07
Nodes (45): get_active_parse_config(), _auto_crop_paper(), _compact_for_llm(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), _enhance_ink_contrast() (+37 more)

### Community 29 - "BadRequestError"
Cohesion: 0.10
Nodes (30): BadRequestError, ConflictError, _extract_sqlstate(), is_fk_violation(), is_unique_violation(), FastAPI, register_exception_handlers(), ErrorCode (+22 more)

### Community 30 - "paycheques/index.ts"
Cohesion: 0.09
Nodes (39): DialogContext, DialogContextValue, DialogProvider(), PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, AllocationsDashboardProps, MonthlyChartProps (+31 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.29
Nodes (16): useThemeMode(), configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColor() (+8 more)

### Community 33 - "import-log-detail-view.tsx"
Cohesion: 0.13
Nodes (22): asNumber(), asString(), DEFAULT_OPEN_STEPS, isRecord(), logBadgeVariant(), ReturnedOutputCard(), STEP_BAR_COLORS, StepBody() (+14 more)

### Community 34 - "User"
Cohesion: 0.24
Nodes (24): AuthContext, get_current_user(), AuthContextDep, require_admin(), require_developer(), User, UserIdentity, ForbiddenError (+16 more)

### Community 35 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 36 - "@astryxdesign/core"
Cohesion: 0.14
Nodes (10): PageHeader(), PageHeaderProps, ExportButton(), SimpleUserOption, pruneImportLogsAction(), CopyJsonButton(), PruneImportLogsDialog(), handleSubmit() (+2 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.17
Nodes (14): BrandLogo(), BrandLogoProps, ADMIN_NAV_ITEMS, DashboardShell(), HASH_ROUTES, HashAndYearSync(), roleBadge(), SidebarNavContent() (+6 more)

### Community 39 - "admin/index.ts"
Cohesion: 0.22
Nodes (16): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), AdminAuditView(), getAdminAuditLogs, getAdminConfig (+8 more)

### Community 40 - "useDialogs"
Cohesion: 0.15
Nodes (34): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work, Why This Works (+26 more)

### Community 41 - "(dashboard)/layout.tsx"
Cohesion: 0.16
Nodes (17): AllocationsPage(), PageProps, DashboardLayout(), dynamic, OverviewPage(), PageProps, PageProps, PaychequesPage() (+9 more)

### Community 43 - "benchmark/index.ts"
Cohesion: 0.33
Nodes (8): PageProps, SystemBatchLogsPage(), getBenchmarkRuns, BenchmarkMiss, BenchmarkResult, BenchmarkRunDetail, BenchmarkRunSummary, ImportLogParser

### Community 44 - "auth-actions.ts"
Cohesion: 0.11
Nodes (31): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), MaintenanceScreen(), handleLogout(), demoLoginAction() (+23 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.21
Nodes (17): ensure_schema_migrations(), _exec_sql(), get_db(), init_db(), _is_in_transaction(), Any, async_sessionmaker, AsyncSession (+9 more)

### Community 46 - "Decision"
Cohesion: 0.51
Nodes (7): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 48 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.14
Nodes (13): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+5 more)

### Community 66 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 67 - "AppConfig"
Cohesion: 0.16
Nodes (6): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, 1.1 Configuration (`backend/src/config.py`), Phase 1 — Expand: Dual-Dialect Safe Backend Code

### Community 68 - "ChequeMate Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 69 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.22
Nodes (8): pdf_extract(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 70 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 71 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "parse_cents"
Cohesion: 0.16
Nodes (13): cents(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), _sum_money_cells(), parse_cents(), Any (+5 more)

### Community 73 - "system/index.ts"
Cohesion: 0.19
Nodes (15): UpdateGoalInput, updateGoalSchema, createSystemUserAction(), deleteSystemUserAction(), revalidateSystemUsers(), revokeUserSessionsAction(), updateSystemUserAction(), UserFormDialog() (+7 more)

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.08
Nodes (51): use_parse_runtime_config(), ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path (+43 more)

### Community 76 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "oauth.py"
Cohesion: 0.13
Nodes (32): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+24 more)

### Community 81 - "auth/router.py"
Cohesion: 0.17
Nodes (30): get_app_setting_rows(), get_effective_app_config(), _parse_bool(), AsyncSession, get_app_status(), get_auth_providers(), get_me(), google_oauth_callback() (+22 more)

### Community 82 - "requireDeveloperPage"
Cohesion: 0.11
Nodes (19): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+11 more)

### Community 83 - "UserRole"
Cohesion: 0.25
Nodes (21): ErrorCode, StrEnum, UserRole, DuplicateEmailError, InvalidCredentialsError, ImpersonatorInfo, UserLogin, UserResponse (+13 more)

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

### Community 92 - "system/schemas.py"
Cohesion: 0.19
Nodes (11): Any, field_validator, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password(), Any (+3 more)

### Community 93 - "auth/dependencies.py"
Cohesion: 0.27
Nodes (11): can_impersonate(), _extract_token(), get_auth_context(), DBDep, Request, decode_access_token(), password_fingerprint(), Any (+3 more)

### Community 94 - "database.py"
Cohesion: 0.10
Nodes (44): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+36 more)

### Community 95 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 96 - "ParsedPaychequeRow"
Cohesion: 0.13
Nodes (26): check_row(), clean_date(), clean_hours(), _norm_cell(), parse_written_amount(), Extract multi-row tabular schedules from ruled PDF tables (e.g. annual salary…, Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., Extract multi-row date + amount statement lists (e.g. Salary.pdf). (+18 more)

### Community 97 - "benchmark-actions.ts"
Cohesion: 0.23
Nodes (13): createBatchLogAction(), pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog(), handleSubmit(), PruneBatchLogsDialog(), handleSubmit() (+5 more)

### Community 98 - "system/router.py"
Cohesion: 0.24
Nodes (13): create_access_token(), create_user(), delete_user(), impersonate_user(), list_users(), DBDep, delete, DeveloperContextDep (+5 more)

### Community 99 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 100 - "source-dialog.tsx"
Cohesion: 0.21
Nodes (13): deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc(), SourceFormState (+5 more)

### Community 102 - "import-log-actions.ts"
Cohesion: 0.26
Nodes (10): createImportLogAction(), revalidateLogPaths(), updateImportLogAction(), ImportLogFormDialog(), handleSubmit(), importLogCreateSchema, importLogUpdateSchema, optionalParser (+2 more)

### Community 104 - "import-dialog.tsx"
Cohesion: 0.15
Nodes (12): CORE_MAPPING_FIELDS, DOT_CLASS, MONEY_FIELDS, OPTIONAL_MAPPING_FIELDS, ParsingFile, READ_AS, Row, Status (+4 more)

### Community 105 - "typing"
Cohesion: 0.29
Nodes (8): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., PaySchedule, StrEnum, SourceKind, enum, pydantic, typing

### Community 106 - "admin-inspector-view.tsx"
Cohesion: 0.36
Nodes (9): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), AdminInspectorView(), confirmSupportAction(), InspectorTab, PendingDelete (+1 more)

### Community 107 - "import-schema.ts"
Cohesion: 0.24
Nodes (8): PaychequeImportResult, importRowSchema, importRowsSchema, Nullable, ParsedRow, ParsedSheetPreview, ParseResponse, toCents()

### Community 108 - "sheet-mapper.ts"
Cohesion: 0.36
Nodes (9): buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell(), cleanHoursCell(), cleanMoneyCell(), cleanMonthCell(), cleanYearCell(), formatIsoDate() (+1 more)

### Community 109 - "AdminControlsView"
Cohesion: 0.42
Nodes (9): resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction(), updateAdminConfigAction(), AdminControlsView(), handleReset(), handleRevokeAll(), handleSave() (+1 more)

### Community 110 - "SystemUsersView"
Cohesion: 0.28
Nodes (8): handleImpersonate(), impersonateUserAction(), roleBadge(), SystemUsersView(), canDelete(), canEdit(), confirmDelete(), handleImpersonate()

### Community 111 - "getSystemUsers"
Cohesion: 0.43
Nodes (5): PageProps, SystemImportLogsPage(), SystemUsersPage(), getImportLogs, getSystemUsers

### Community 112 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 113 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

### Community 115 - "ADR: PostgreSQL + asyncpg + Alembic Migration"
Cohesion: 0.40
Nodes (4): ADR: PostgreSQL + asyncpg + Alembic Migration, Alternatives Considered, Consequences / Trade-offs, Context

## Knowledge Gaps
- **256 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+251 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 514 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `ParsedPaychequeRow`, `import-dialog.tsx`, `useDialogs`, `sheet-mapper.ts`, `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `parsers.py`, `Scroll Layout Inside Astryx `<Dialog>``, `paycheques/index.ts`, `Income & Ingestion`?**
  _High betweenness centrality (0.418) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `ImportDialog`, `docs/README.md`, `extractors.py`, `ensure_schema_migrations`?**
  _High betweenness centrality (0.284) - this node is a cross-community bridge._
- **Why does `useDialogs()` connect `useDialogs` to `utils.ts`, `allocations-dashboard.tsx`, `payday.ts`, `ImportDialog`, `benchmark-run-detail-view.tsx`, `formatUtcTimestamp`, `paycheques/index.ts`, `import-log-detail-view.tsx`, `@astryxdesign/core`, `dashboard-shell.tsx`, `auth-actions.ts`, `system/index.ts`, `benchmark-actions.ts`, `source-dialog.tsx`, `import-log-actions.ts`, `import-dialog.tsx`, `admin-inspector-view.tsx`, `AdminControlsView`, `SystemUsersView`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **Are the 49 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 49 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _256 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14376321353065538 - nodes in this community are weakly interconnected._
- **Should `settings/service.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10160427807486631 - nodes in this community are weakly interconnected._