# Graph Report - Salary_Management_App  (2026-12-09)

## Corpus Check
- 294 files · ~503,071 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2090 nodes · 6327 edges · 142 communities (107 shown, 35 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 723 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b4322dbe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- test_oauth_google_flow
- test_app.py
- allocations.py
- import_logs.py
- allocations-dashboard.tsx
- _llm_fallback_for_text
- package.json
- import-dialog.tsx
- benchmark-run-detail-view.tsx
- config_service.py
- Docker Compose backend Service
- compilerOptions
- admin/router.py
- parsers.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- ChequeMate Documentation
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- migrate_sqlite_to_postgres
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- extractors.py
- src/exceptions.py
- Source
- Income & Ingestion
- overview-charts.tsx
- paycheques/index.ts
- User
- oauth.py
- useDialogs
- middleware.ts
- settings/service.py
- admin/index.ts
- auth/dependencies.py
- payday.ts
- _check_zip_bomb
- admin/service.py
- (dashboard)/layout.tsx
- ensure_schema_migrations
- AsyncSession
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
- providers.tsx
- AppConfig
- clean_date
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- seed_demo_user.py
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
- GoalUpdate
- SystemUsersView
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- paycheques/service.py
- 3. Comprehensive Feature Breakdown
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- auth/router.py
- import_paycheques_batch
- system/index.ts
- alias-loader.mjs
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- valid_paycheque_id
- ADR: Multi-User Authentication & Tenant Isolation
- parse_cents
- ledger.settings.ts
- database.py
- dependencies
- vision_extract
- score_row
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- auth/service.py
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- requireDeveloperPage
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- admin-inspector-view.tsx
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- docs/README.md
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- AdminControlsView
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- PaychequeLedger
- system/router.py
- list_import_pipeline_logs
- 26 — `get_admin_overview` Full-Table Python Scans
- Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- BenchmarkSample
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- _make_rsa_jwk_and_signer
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- scripts
- Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label
- Option 2: Local Development
- 36 — Cross-Repo Lean Cleanup and Deduplication
- route.ts
- paycheque-dialog.tsx
- sheet-mapper.ts
- ImportDialog
- getSystemUsers
- dashboard-shell.tsx
- Scroll Layout Inside Astryx `<Dialog>`
- skeleton.tsx
- 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper

## God Nodes (most connected - your core abstractions)
1. `User` - 80 edges
2. `CustomModel` - 64 edges
3. `useDialogs()` - 58 edges
4. `react` - 56 edges
5. `next` - 55 edges
6. `UserRole` - 46 edges
7. `@astryxdesign/core` - 46 edges
8. `fmt()` - 39 edges
9. `plural()` - 36 edges
10. `Source` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `Root Cause` --references--> `get_admin_overview()`  [INFERRED]
  docs/solutions/2026-12-09-26-admin-overview-sql-aggregation.md → backend/src/admin/service.py
- `Root Cause` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-02-oauth-pre-account-takeover-auto-link.md → backend/src/auth/models.py
- `Problem / Symptom` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/models.py
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (142 total, 35 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.11
Nodes (37): AllocationsPage(), PageProps, DashboardLayout(), OverviewPage(), PageProps, PageProps, PaychequesPage(), PageProps (+29 more)

### Community 1 - "test_oauth_google_flow"
Cohesion: 0.19
Nodes (16): client(), db_session_factory(), dev_client(), async_sessionmaker, AsyncSession, test_auth_register_login_me_profile_and_logout(), test_auth_security_guards(), test_benchmark_batch_scores_files_and_lists_logs_with_their_batch() (+8 more)

### Community 2 - "test_app.py"
Cohesion: 0.13
Nodes (33): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown(), test_deposit_mode_etransfer_cra_and_vision() (+25 more)

### Community 3 - "allocations.py"
Cohesion: 0.07
Nodes (41): AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum() (+33 more)

### Community 4 - "import_logs.py"
Cohesion: 0.19
Nodes (26): compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids(), prune_import_logs() (+18 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.20
Nodes (16): applyAllocationPresetAction(), deleteAllocationRuleAction(), idSchema, saveAllocationRuleAction(), AllocationsDashboard(), applyPresetConfirmed(), handleApplyPreset(), handleDeleteRule() (+8 more)

### Community 6 - "_llm_fallback_for_text"
Cohesion: 0.13
Nodes (17): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text (+9 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.13
Nodes (16): CORE_MAPPING_FIELDS, DOT_CLASS, MONEY_FIELDS, OPTIONAL_MAPPING_FIELDS, ParsingFile, READ_AS, Row, Status (+8 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.12
Nodes (34): createBatchLogAction(), deleteBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog(), handleSubmit() (+26 more)

### Community 10 - "config_service.py"
Cohesion: 0.14
Nodes (15): AppRuntimeConfig, default_runtime_config(), get_active_parse_config(), BaseModel, Runtime application configuration overrides (app_settings) and audit log…, use_parse_runtime_config(), parse_paycheque_file(), parse_and_log() (+7 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/router.py"
Cohesion: 0.16
Nodes (25): AdminContextDep, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs(), get_config() (+17 more)

### Community 14 - "parsers.py"
Cohesion: 0.12
Nodes (30): _clean_day(), clean_hours(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+22 more)

### Community 17 - "ChequeMate Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 18 - "parse_upload"
Cohesion: 0.11
Nodes (27): UnsupportedFileType, PipelineTrace, In-memory collector of ordered intermediate parser step outputs., detect_mime(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name() (+19 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.17
Nodes (11): API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Key Features (+3 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.14
Nodes (10): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+2 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.17
Nodes (14): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot(), Path (+6 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.13
Nodes (37): BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep (+29 more)

### Community 28 - "extractors.py"
Cohesion: 0.10
Nodes (24): _auto_crop_paper(), _enhance_ink_contrast(), _is_dark_background(), _ocr_engine(), ocr_text(), prepare_images(), preprocess_document_image(), CPU-bound text/image extraction and optional OpenAI-compatible Vision OCR… (+16 more)

### Community 29 - "src/exceptions.py"
Cohesion: 0.10
Nodes (34): delete_user_source(), AppError, ConflictError, _extract_sqlstate(), is_fk_violation(), is_unique_violation(), NotFoundError, Exception (+26 more)

### Community 30 - "Source"
Cohesion: 0.11
Nodes (32): DialogContextValue, YearOption, AllocationsDashboardProps, MonthlyChartProps, OverviewData, MONTH_OPTIONS, PaychequeLedgerProps, PaychequeFilterParams (+24 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.28
Nodes (16): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart() (+8 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.09
Nodes (48): Solution, Why This Works, PageHeader(), PageHeaderProps, AdminAuditView(), SimpleUserOption, AdminOverviewView(), createImportLogAction() (+40 more)

### Community 34 - "User"
Cohesion: 0.23
Nodes (30): Any, record_audit_log(), clear_user_logs(), delete_user_allocation_rule(), delete_user_paycheque(), AsyncSession, revoke_all_non_admin_sessions(), UserRole (+22 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (36): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+28 more)

### Community 36 - "useDialogs"
Cohesion: 0.10
Nodes (40): Solution, What Didn't Work, Why This Works, DialogContext, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, useDialogs() (+32 more)

### Community 38 - "settings/service.py"
Cohesion: 0.18
Nodes (20): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, PaychequeResponse, Settings and aggregate state bounded context., get_state(), AuthContextDep, CurrentUserDep (+12 more)

### Community 39 - "admin/index.ts"
Cohesion: 0.23
Nodes (15): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), getAdminAuditLogs, getAdminConfig, getAdminOverview (+7 more)

### Community 40 - "auth/dependencies.py"
Cohesion: 0.12
Nodes (22): ErrorCode, StrEnum, _extract_token(), get_auth_context(), get_current_user(), AuthContextDep, DBDep, Request (+14 more)

### Community 41 - "payday.ts"
Cohesion: 0.09
Nodes (29): idSchema, updateAdminConfigSchema, DEFAULT_STATUS, UpdateGoalInput, updateGoalSchema, idSchema, PaychequeImportResult, importLogCreateSchema (+21 more)

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "admin/service.py"
Cohesion: 0.20
Nodes (20): utc_now_iso(), AdminAppConfigResponse, AdminAppConfigUpdate, AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats, AdminSystemHealth (+12 more)

### Community 44 - "(dashboard)/layout.tsx"
Cohesion: 0.08
Nodes (42): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), dynamic, BrandLogo(), BrandLogoProps (+34 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.10
Nodes (25): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+17 more)

### Community 46 - "AsyncSession"
Cohesion: 0.14
Nodes (20): InvalidSourceReference, create_paycheque(), delete_paycheque(), list_paycheques(), CurrentUserDep, delete, PaychequeCreate, PaychequeUpdate (+12 more)

### Community 48 - "PaychequePayload"
Cohesion: 0.07
Nodes (36): 4. Invariants (do not break), PaychequePayload, Any, field_validator, model_validator, Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs (+28 more)

### Community 50 - "auth/schemas.py"
Cohesion: 0.19
Nodes (12): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password() (+4 more)

### Community 66 - "providers.tsx"
Cohesion: 0.13
Nodes (15): dmMono, metadata, viewport, Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext (+7 more)

### Community 67 - "AppConfig"
Cohesion: 0.07
Nodes (27): AsyncEngine, AppConfig, field_validator, get_db(), init_db(), async_sessionmaker, AsyncSession, _set_sqlite_pragma() (+19 more)

### Community 68 - "clean_date"
Cohesion: 0.12
Nodes (18): clean_date(), parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., test_cheque_preprocessing_dates_written_amount_and_sanity_guards(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered, Consequences / Trade-offs, Decision (+10 more)

### Community 69 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.22
Nodes (8): pdf_extract(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 70 - "seed_demo_user.py"
Cohesion: 0.23
Nodes (15): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+7 more)

### Community 71 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.40
Nodes (4): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context

### Community 72 - "GoalUpdate"
Cohesion: 0.39
Nodes (5): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator

### Community 73 - "SystemUsersView"
Cohesion: 0.22
Nodes (9): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, SystemUsersView(), canDelete(), canEdit() (+1 more)

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.15
Nodes (24): ErrorCode, StrEnum, FileTooLarge, PaychequeNotFound, Paycheques bounded context., import_paycheques(), prune_import_pipeline_logs(), ImportPipelineLogDetail (+16 more)

### Community 76 - "3. Comprehensive Feature Breakdown"
Cohesion: 0.40
Nodes (5): 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown

### Community 78 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/router.py"
Cohesion: 0.17
Nodes (32): get_app_setting_rows(), get_effective_app_config(), _parse_bool(), AsyncSession, get_app_status(), get_auth_providers(), get_me(), google_oauth_callback() (+24 more)

### Community 81 - "import_paycheques_batch"
Cohesion: 0.18
Nodes (14): import_paycheques_batch(), _pick_alias(), Any, SourceAlias, 20 — `import_paycheques_batch` Committing Orphaned `Source` and `SourceAlias` Rows, Prevention / Guardrail, Problem / Symptom, Root Cause (+6 more)

### Community 82 - "system/index.ts"
Cohesion: 0.25
Nodes (15): createSystemUserAction(), deleteSystemUserAction(), idSchema, revalidateSystemUsers(), revokeUserSessionsAction(), updateSystemUserAction(), UserFormDialog(), handleRevokeSessions() (+7 more)

### Community 83 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 84 - "src/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 85 - "frontend/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 86 - "ledger.palette.ts"
Cohesion: 0.50
Nodes (3): black, palette, white

### Community 90 - "valid_paycheque_id"
Cohesion: 0.29
Nodes (7): CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id(), get_by_id()

### Community 91 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 92 - "parse_cents"
Cohesion: 0.10
Nodes (25): check_row(), cents(), clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' -> '1842.50'. Rejects negative strings unless…, Apply cheque sanity guards and flag review items in exact integer cents., _reconcile_vision_withholdings(), cents() (+17 more)

### Community 93 - "ledger.settings.ts"
Cohesion: 0.21
Nodes (6): ledgerTheme, ledgerTheme, ledgerSettings, ledgerTheme, ledgerPaletteRefs, @astryxdesign/theme-neutral

### Community 94 - "database.py"
Cohesion: 0.12
Nodes (33): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+25 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "vision_extract"
Cohesion: 0.12
Nodes (25): _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _rows_from_vision(), _try_vision_parse() (+17 more)

### Community 97 - "score_row"
Cohesion: 0.31
Nodes (8): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), 28 — `score_row` Crash on Non-Numeric Extractor Money Strings, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "auth/service.py"
Cohesion: 0.13
Nodes (25): UserIdentity, ImpersonatorInfo, UserResponse, authenticate_oauth_user(), authenticate_user(), build_user_response(), get_user_auth_providers(), get_user_by_email() (+17 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "requireDeveloperPage"
Cohesion: 0.11
Nodes (19): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+11 more)

### Community 105 - "10 — `.dockerignore` Omitted `.env*` and Key Files"
Cohesion: 0.33
Nodes (5): 10 — `.dockerignore` Omitted `.env*` and Key Files, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 106 - "admin-inspector-view.tsx"
Cohesion: 0.32
Nodes (11): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), AdminInspectorView(), confirmSupportAction(), handleImpersonate(), InspectorTab (+3 more)

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "docs/README.md"
Cohesion: 0.24
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 109 - "12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`"
Cohesion: 0.33
Nodes (5): 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 110 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 111 - "AdminControlsView"
Cohesion: 0.42
Nodes (9): resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction(), updateAdminConfigAction(), AdminControlsView(), handleReset(), handleRevokeAll(), handleSave() (+1 more)

### Community 112 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 113 - "PaychequeLedger"
Cohesion: 0.17
Nodes (15): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Solution, CopyJsonButton(), handleCopy() (+7 more)

### Community 114 - "system/router.py"
Cohesion: 0.09
Nodes (33): add_no_store_header(), health_check(), Request, Response, ErrorResponse, OkResponse, create_source(), delete_source() (+25 more)

### Community 115 - "list_import_pipeline_logs"
Cohesion: 0.33
Nodes (7): export_paycheques_csv(), list_import_pipeline_logs(), alias, ge, le, Query, Response

### Community 116 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 117 - "Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation"
Cohesion: 0.29
Nodes (7): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Symptoms, What Didn't Work

### Community 118 - "29 — Unhandled Server Action Transport Rejections in Dialogs"
Cohesion: 0.33
Nodes (5): 29 — Unhandled Server Action Transport Rejections in Dialogs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 119 - "30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses"
Cohesion: 0.33
Nodes (5): 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 120 - "31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)"
Cohesion: 0.33
Nodes (5): 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`), Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 121 - "32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`"
Cohesion: 0.33
Nodes (5): 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 122 - "BenchmarkSample"
Cohesion: 0.33
Nodes (4): BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored.

### Community 123 - "test_vision_ocr_cheque_cross_check_and_rapidocr_fallback"
Cohesion: 0.47
Nodes (4): test_vision_ocr_cheque_cross_check_and_rapidocr_fallback(), _vision_bank_as_payer(), _vision_date_in_period_end(), _vision_match()

### Community 125 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label"
Cohesion: 0.40
Nodes (5): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Symptoms

### Community 128 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 129 - "36 — Cross-Repo Lean Cleanup and Deduplication"
Cohesion: 0.50
Nodes (3): 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Root Cause

### Community 130 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 134 - "paycheque-dialog.tsx"
Cohesion: 0.13
Nodes (20): deletePaychequeAction(), savePaychequeAction(), PaychequeDialog(), deletePay(), handleSave(), submitPay(), PaychequeFormState, deleteSourceAction() (+12 more)

### Community 135 - "sheet-mapper.ts"
Cohesion: 0.20
Nodes (15): Root Cause, Solution, applySheetOverride(), buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell(), cleanHoursCell(), cleanMoneyCell() (+7 more)

### Community 136 - "ImportDialog"
Cohesion: 0.19
Nodes (11): importPaychequesAction(), fileKind(), formatSize(), ImportDialog(), handleFile(), handleImport(), reset(), parseStageLabel() (+3 more)

### Community 137 - "getSystemUsers"
Cohesion: 0.27
Nodes (8): PageProps, SystemBatchLogsPage(), PageProps, SystemImportLogsPage(), SystemUsersPage(), getBenchmarkRuns, getImportLogs, getSystemUsers

### Community 138 - "dashboard-shell.tsx"
Cohesion: 0.31
Nodes (8): ADMIN_NAV_ITEMS, HASH_ROUTES, HashAndYearSync(), SidebarNavContent(), SYSTEM_SUB_ITEMS, SystemDropdownNav(), USER_NAV_ITEMS, withYearQuery()

### Community 139 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

### Community 141 - "14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper"
Cohesion: 0.50
Nodes (3): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom

## Knowledge Gaps
- **330 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+325 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 635 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `admin/service.py` to `36 — Cross-Repo Lean Cleanup and Deduplication`, `dashboard-shell.tsx`, `paycheques/service.py`, `(dashboard)/layout.tsx`, `PaychequeLedger`, `list_import_pipeline_logs`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Why does `ImportDialog()` connect `ImportDialog` to `useDialogs`, `sheet-mapper.ts`, `import-dialog.tsx`, `Scroll Layout Inside Astryx `<Dialog>``, `3. Comprehensive Feature Breakdown`, `parsers.py`, `parse_upload`, `Source`, `Income & Ingestion`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **Why does `Decision` connect `parse_upload` to `vision_extract`, `ImportDialog`, `docs/README.md`, `ensure_schema_migrations`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Are the 55 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 55 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _330 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11137254901960784 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._