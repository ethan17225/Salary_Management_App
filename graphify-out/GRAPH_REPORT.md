# Graph Report - Salary_Management_App  (2026-12-05)

## Corpus Check
- 256 files · ~495,205 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 1839 nodes · 5859 edges · 116 communities (84 shown, 32 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 548 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b1e9b8f4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- register_exception_handlers
- test_app.py
- allocations.py
- paycheques/router.py
- allocations-dashboard.tsx
- ActionState
- package.json
- import-dialog.tsx
- benchmark/index.ts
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
- Source
- paycheque-ledger.tsx
- Income & Ingestion
- overview-charts.tsx
- import-logs-view.tsx
- system/service.py
- oauth.py
- react
- middleware.ts
- dashboard-shell.tsx
- admin/index.ts
- useDialogs
- db.ts
- _HtmlTableParser
- AllocationRulePayload
- (dashboard)/layout.tsx
- seed_database
- Decision
- frontend_src_features_allocations_index_allocationsdashboard
- PaychequePayload
- frontend_src_features_overview_index_overviewdashboard
- auth/schemas.py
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
- Source
- validate_paystub_breakdown
- devDependencies
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
- GoalUpdate
- benchmark-run-detail-view.tsx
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
- parse_cents
- ImportLogDetailView
- database.py
- SourcePayload
- Decision
- 3. Phased Implementation Plan
- paycheques/index.ts
- scripts
- payday.ts
- cryptography_hazmat_primitives_asymmetric_utils
- import-log-detail-view.tsx
- chequemate-backend
- batch-logs/[id]/logs/[logId]/page.tsx
- CustomModel
- admin-inspector-view.tsx
- goal-dialog.tsx
- use_parse_runtime_config
- DBDep
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- AppRuntimeConfig
- copy-json-button.tsx
- add_no_store_header
- ensure_schema_migrations

## God Nodes (most connected - your core abstractions)
1. `User` - 73 edges
2. `CustomModel` - 64 edges
3. `useDialogs()` - 58 edges
4. `react` - 56 edges
5. `next` - 55 edges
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

## Communities (116 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.15
Nodes (30): Solution, Why This Works, PageProps, SourceDetailPage(), SourcesPage(), OverviewDashboard(), computeOverviewYearSlice(), parseGoalsByYear() (+22 more)

### Community 2 - "test_app.py"
Cohesion: 0.05
Nodes (76): AsyncClient, asyncio, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path (+68 more)

### Community 3 - "allocations.py"
Cohesion: 0.18
Nodes (23): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations() (+15 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.12
Nodes (38): ErrorResponse, get_import_log(), _safe_json_loads(), serialize_log_detail(), serialize_log_summary(), create_import_pipeline_log(), create_paycheque(), delete_import_pipeline_log() (+30 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.22
Nodes (15): applyAllocationPresetAction(), deleteAllocationRuleAction(), saveAllocationRuleAction(), AllocationsDashboard(), applyPresetConfirmed(), handleApplyPreset(), handleDeleteRule(), handleSaveRule() (+7 more)

### Community 6 - "ActionState"
Cohesion: 0.36
Nodes (5): deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput, savePaychequeSchema, ActionState

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.06
Nodes (47): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution, Skeleton(), importPaychequesAction(), PaychequeImportResult (+39 more)

### Community 9 - "benchmark/index.ts"
Cohesion: 0.19
Nodes (18): createBatchLogAction(), pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog(), handleSubmit(), PruneBatchLogsDialog(), handleSubmit() (+10 more)

### Community 10 - "admin/service.py"
Cohesion: 0.12
Nodes (40): get_app_setting_rows(), Any, AsyncSession, Runtime application configuration overrides (app_settings) and audit log…, record_audit_log(), utc_now_iso(), AppSetting, AuditLog (+32 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/router.py"
Cohesion: 0.17
Nodes (26): AdminContextDep, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs(), get_config() (+18 more)

### Community 14 - "parsers.py"
Cohesion: 0.12
Nodes (35): clean_date(), _clean_day(), clean_hours(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns() (+27 more)

### Community 17 - "docs/README.md"
Cohesion: 0.12
Nodes (12): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision, Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`) (+4 more)

### Community 18 - "ParsedPaychequeRow"
Cohesion: 0.13
Nodes (21): llm_available(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., _deterministic_text_row(), _fields_from_summary_lines(), _infer_source_name(), is_cheque_text(), is_deposit_text() (+13 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+7 more)

### Community 23 - "parse_upload"
Cohesion: 0.21
Nodes (13): UnsupportedFileType, Persist a pipeline log row on the injected session; never raises to callers., save_import_log(), truncate_text(), detect_mime(), parse_upload(), Trust magic bytes, never the client's extension or Content-Type. The extension…, parse_paycheque_file() (+5 more)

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
Cohesion: 0.07
Nodes (45): get_active_parse_config(), _auto_crop_paper(), _compact_for_llm(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), _enhance_ink_contrast() (+37 more)

### Community 29 - "Source"
Cohesion: 0.08
Nodes (43): ConflictError, CreatedResponse, parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind (+35 more)

### Community 30 - "paycheque-ledger.tsx"
Cohesion: 0.11
Nodes (29): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), buildSavedToast(), deletePay(), handleSave(), submitPay(), PaychequeFormState (+21 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.34
Nodes (14): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColors() (+6 more)

### Community 33 - "import-logs-view.tsx"
Cohesion: 0.16
Nodes (18): createImportLogAction(), pruneImportLogsAction(), revalidateLogPaths(), updateImportLogAction(), ImportLogFormDialog(), handleSubmit(), PruneImportLogsDialog(), handleSubmit() (+10 more)

### Community 34 - "system/service.py"
Cohesion: 0.11
Nodes (56): ErrorCode, StrEnum, UserRole, AuthContext, can_impersonate(), _extract_token(), get_auth_context(), get_current_user() (+48 more)

### Community 35 - "oauth.py"
Cohesion: 0.12
Nodes (32): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+24 more)

### Community 36 - "react"
Cohesion: 0.15
Nodes (18): PageHeader(), PageHeaderProps, DialogContext, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, ExportButton(), AdminAuditView() (+10 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.17
Nodes (13): BrandLogo(), BrandLogoProps, ADMIN_NAV_ITEMS, DashboardShell(), HASH_ROUTES, HashAndYearSync(), roleBadge(), SidebarNavContent() (+5 more)

### Community 39 - "admin/index.ts"
Cohesion: 0.22
Nodes (16): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), getAdminAuditLogs, getAdminConfig, getAdminOverview (+8 more)

### Community 40 - "useDialogs"
Cohesion: 0.33
Nodes (13): useDialogs(), YearDropdown(), HeroTotalCounter(), LatestPaychequesList(), UpcomingPaydaysList(), AddSourceButton(), SourceDetailHeaderActions(), SourceRecordItemButton() (+5 more)

### Community 41 - "db.ts"
Cohesion: 0.08
Nodes (31): dynamic, proxy(), RouteContext, dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage() (+23 more)

### Community 43 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 44 - "(dashboard)/layout.tsx"
Cohesion: 0.12
Nodes (29): dynamic, DialogProvider(), MaintenanceScreen(), handleLogout(), demoLoginAction(), loginAction(), logoutAction(), registerAction() (+21 more)

### Community 45 - "seed_database"
Cohesion: 0.23
Nodes (12): AsyncEngine, get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), lifespan() (+4 more)

### Community 46 - "Decision"
Cohesion: 0.51
Nodes (7): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 48 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 50 - "auth/schemas.py"
Cohesion: 0.19
Nodes (11): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password() (+3 more)

### Community 66 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 67 - "AppConfig"
Cohesion: 0.16
Nodes (6): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, 1.1 Configuration (`backend/src/config.py`), Phase 1 — Expand: Dual-Dialect Safe Backend Code

### Community 68 - "Source"
Cohesion: 0.15
Nodes (21): DialogContextValue, YearDropdownProps, YearOption, AllocationsDashboardProps, CumulativeChartProps, MonthlyChartProps, SplitChartProps, OverviewData (+13 more)

### Community 69 - "validate_paystub_breakdown"
Cohesion: 0.18
Nodes (10): pdf_extract(), Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms (+2 more)

### Community 70 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 71 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.29
Nodes (5): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "GoalUpdate"
Cohesion: 0.18
Nodes (13): CurrentUserDep, DBDep, put, update_settings(), GoalUpdate, _parse_goal_year(), Any, field_validator (+5 more)

### Community 73 - "benchmark-run-detail-view.tsx"
Cohesion: 0.18
Nodes (18): deleteBatchLogAction(), BenchmarkRunDetailView(), handleDelete(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), confirmDelete(), runStatusBadge() (+10 more)

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.09
Nodes (38): AppError, _extract_sqlstate(), is_fk_violation(), Exception, ErrorCode, StrEnum, CurrentUserDep, DBDep (+30 more)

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
Cohesion: 0.16
Nodes (32): get_effective_app_config(), _parse_bool(), get_app_status(), get_auth_providers(), get_me(), google_oauth_callback(), _issue_session_response(), login() (+24 more)

### Community 81 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, viewport, frontend_src_styles_globals, frontend_src_styles_layers

### Community 82 - "system/index.ts"
Cohesion: 0.09
Nodes (32): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+24 more)

### Community 83 - "Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision"
Cohesion: 0.50
Nodes (3): Excel split-date (Month/Date) parsing, forward-fill, and banner year money collision, Problem, Root Cause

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

### Community 92 - "parse_cents"
Cohesion: 0.14
Nodes (19): check_row(), cents(), clean_money(), _fields_from_tables(), _norm_cell(), Read ruled PDF summary tables (skipping unmapped columns like CIT Taxable…, Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, Extract multi-row tabular schedules from ruled PDF tables (e.g. annual salary… (+11 more)

### Community 93 - "ImportLogDetailView"
Cohesion: 0.16
Nodes (17): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+9 more)

### Community 94 - "database.py"
Cohesion: 0.10
Nodes (40): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+32 more)

### Community 95 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 96 - "Decision"
Cohesion: 0.13
Nodes (13): compact_parse_response(), compact_submitted_rows(), Any, _rows_from_vision(), ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context (+5 more)

### Community 97 - "3. Phased Implementation Plan"
Cohesion: 0.14
Nodes (13): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+5 more)

### Community 98 - "paycheques/index.ts"
Cohesion: 0.25
Nodes (10): PageProps, SystemImportLogsPage(), PaychequesView(), getImportLogs, ImportLogFilterParams, ImportLogStage, ImportLogStatus, ImportLogStep (+2 more)

### Community 99 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, start, typecheck

### Community 100 - "payday.ts"
Cohesion: 0.14
Nodes (19): deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc(), SourceFormState (+11 more)

### Community 102 - "import-log-detail-view.tsx"
Cohesion: 0.27
Nodes (10): asNumber(), asString(), DEFAULT_OPEN_STEPS, isRecord(), ReturnedOutputCard(), STEP_BAR_COLORS, StepBody(), PARSER_LABELS (+2 more)

### Community 104 - "batch-logs/[id]/logs/[logId]/page.tsx"
Cohesion: 0.24
Nodes (9): PageProps, SystemBatchFileLogPage(), toId(), PageProps, SystemBatchLogDetailPage(), PageProps, SystemImportLogDetailPage(), getBenchmarkRunById (+1 more)

### Community 105 - "CustomModel"
Cohesion: 0.17
Nodes (23): AdminAppConfigUpdate, AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats, AdminSystemHealth, AdminUserWorkspaceResponse, AuditLogEntry (+15 more)

### Community 106 - "admin-inspector-view.tsx"
Cohesion: 0.16
Nodes (22): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction(), updateAdminConfigAction() (+14 more)

### Community 107 - "goal-dialog.tsx"
Cohesion: 0.31
Nodes (7): updateGoalAction(), formatGoalInput(), GoalDialogTrigger(), GoalDialogTriggerProps, parseDraftCents(), UpdateGoalInput, updateGoalSchema

### Community 108 - "use_parse_runtime_config"
Cohesion: 0.29
Nodes (6): use_parse_runtime_config(), ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 109 - "DBDep"
Cohesion: 0.38
Nodes (7): delete_user(), DBDep, delete, DeveloperContextDep, put, revoke_user_sessions(), update_user()

### Community 110 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 111 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.33
Nodes (6): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms, What Didn't Work

### Community 112 - "AppRuntimeConfig"
Cohesion: 0.40
Nodes (3): AppRuntimeConfig, default_runtime_config(), BaseModel

### Community 113 - "copy-json-button.tsx"
Cohesion: 0.47
Nodes (5): CopyJsonButton(), handleCopy(), copyCents(), copyTextToClipboard(), legacyCopyText()

### Community 114 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 115 - "ensure_schema_migrations"
Cohesion: 0.26
Nodes (12): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+4 more)

## Knowledge Gaps
- **257 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+252 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 514 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `Decision`, `useDialogs`, `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `parsers.py`, `paycheque-ledger.tsx`, `Income & Ingestion`?**
  _High betweenness centrality (0.419) - this node is a cross-community bridge._
- **Why does `Decision` connect `Decision` to `import-dialog.tsx`, `parse_cents`, `ParsedPaychequeRow`, `ensure_schema_migrations`, `extractors.py`?**
  _High betweenness centrality (0.294) - this node is a cross-community bridge._
- **Why does `useDialogs()` connect `useDialogs` to `utils.ts`, `import-logs-view.tsx`, `react`, `allocations-dashboard.tsx`, `dashboard-shell.tsx`, `import-log-detail-view.tsx`, `import-dialog.tsx`, `benchmark/index.ts`, `admin-inspector-view.tsx`, `benchmark-run-detail-view.tsx`, `(dashboard)/layout.tsx`, `goal-dialog.tsx`, `copy-json-button.tsx`, `system/index.ts`, `payday.ts`, `ImportLogDetailView`, `paycheque-ledger.tsx`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Are the 49 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 49 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _257 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05306217858812529 - nodes in this community are weakly interconnected._
- **Should `paycheques/router.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11666666666666667 - nodes in this community are weakly interconnected._