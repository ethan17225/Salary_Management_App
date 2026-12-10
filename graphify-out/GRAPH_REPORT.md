# Graph Report - Salary_Management_App  (2026-12-09)

## Corpus Check
- 294 files · ~504,451 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2120 nodes · 6366 edges · 139 communities (107 shown, 32 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 727 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4ae2b43e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- test_app.py
- allocations.py
- paycheques/router.py
- allocations-dashboard.tsx
- llm_extract
- package.json
- import-dialog.tsx
- benchmark-run-detail-view.tsx
- sources/schemas.py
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
- BadRequestError
- Source
- Income & Ingestion
- overview-charts.tsx
- paycheques/index.ts
- User
- oauth.py
- useDialogs
- middleware.ts
- admin/service.py
- admin-inspector-view.tsx
- auth/dependencies.py
- payday.ts
- _check_zip_bomb
- CustomModel
- auth-actions.ts
- ensure_schema_migrations
- admin/services/guards.ts
- frontend_src_features_allocations_index_allocationsdashboard
- .gross_cents
- frontend_src_features_overview_index_overviewdashboard
- Any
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
- clean_money
- benchmark-actions.ts
- seed_demo_user.py
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
- GoalUpdate
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- paycheques/service.py
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- auth/router.py
- 25 — Concurrent `POST /api/paycheques/import` Race on `import_hash`
- import-log-actions.ts
- alias-loader.mjs
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- AllocationRulePayload
- ADR: Multi-User Authentication & Tenant Isolation
- parse_cents
- src/themes/ledger/ledger.js
- database.py
- dependencies
- vision_extract
- score_row
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- UserRole
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- requireDeveloperPage
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- seed_database
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- docs/README.md
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- test_remember_me_session_persistence_and_logout_all
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- PaychequeLedger
- src/models.py
- 01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed
- 26 — `get_admin_overview` Full-Table Python Scans
- ImportLogDetailView
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- BenchmarkSample
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- test_oauth_google_flow
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- scripts
- app/layout.tsx
- Option 2: Local Development
- 36 — Cross-Repo Lean Cleanup and Deduplication
- 07 — Unverified OAuth Email Allowed to Create New Accounts
- 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`
- ledger.settings.ts
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- paycheque-dialog.tsx
- 02 — OAuth Pre-Account Takeover via Silent Email Auto-Linking
- add_no_store_header
- benchmark/index.ts
- dashboard-shell.tsx

## God Nodes (most connected - your core abstractions)
1. `User` - 82 edges
2. `CustomModel` - 64 edges
3. `useDialogs()` - 58 edges
4. `react` - 56 edges
5. `next` - 55 edges
6. `UserRole` - 47 edges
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

## Communities (139 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.23
Nodes (21): YearOption, computeOverviewYearSlice(), parseGoalsByYear(), getOverviewData, OverviewData, computeSourceYearSlice(), getSourceById, addDays() (+13 more)

### Community 1 - "db_session_factory"
Cohesion: 0.23
Nodes (17): client(), db_session_factory(), dev_client(), async_sessionmaker, AsyncSession, Path, test_auth_register_login_me_profile_and_logout(), test_auth_security_guards() (+9 more)

### Community 2 - "test_app.py"
Cohesion: 0.13
Nodes (33): AsyncClient, asyncio, detect_mime(), Trust magic bytes, never the client's extension or Content-Type. The extension…, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings() (+25 more)

### Community 3 - "allocations.py"
Cohesion: 0.15
Nodes (24): AllocationPresetPayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations(), _lock_user_allocations() (+16 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.08
Nodes (62): FileTooLarge, compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+54 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.19
Nodes (17): applyAllocationPresetAction(), deleteAllocationRuleAction(), idSchema, saveAllocationRuleAction(), AllocationsDashboard(), applyPresetConfirmed(), handleApplyPreset(), handleDeleteRule() (+9 more)

### Community 6 - "llm_extract"
Cohesion: 0.14
Nodes (14): _compact_for_llm(), _llm(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text, Prevention / Guardrail, Problem / Symptom (+6 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.05
Nodes (51): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution, 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom (+43 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.20
Nodes (18): deleteBatchLogAction(), BenchmarkRunDetailView(), handleDelete(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), confirmDelete(), runStatusBadge() (+10 more)

### Community 10 - "sources/schemas.py"
Cohesion: 0.19
Nodes (12): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, Any, field_validator (+4 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/router.py"
Cohesion: 0.18
Nodes (25): AdminContextDep, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs(), get_config() (+17 more)

### Community 14 - "parsers.py"
Cohesion: 0.09
Nodes (42): UnsupportedFileType, clean_date(), _clean_day(), clean_hours(), _clean_month(), _clean_text(), _clean_year(), _header_match() (+34 more)

### Community 17 - "ChequeMate Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 18 - "parse_upload"
Cohesion: 0.12
Nodes (28): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text() (+20 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.18
Nodes (10): API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Project Structure (+2 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.13
Nodes (11): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.24
Nodes (13): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot(), normalize_database_url() (+5 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.14
Nodes (32): BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep (+24 more)

### Community 28 - "extractors.py"
Cohesion: 0.10
Nodes (24): _auto_crop_paper(), _enhance_ink_contrast(), _is_dark_background(), llm_available(), _ocr_engine(), ocr_text(), prepare_images(), preprocess_document_image() (+16 more)

### Community 29 - "BadRequestError"
Cohesion: 0.16
Nodes (24): BadRequestError, _extract_sqlstate(), is_fk_violation(), is_unique_violation(), CurrentUserDep, DBDep, description, ge (+16 more)

### Community 30 - "Source"
Cohesion: 0.13
Nodes (23): DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, AllocationsDashboardProps, CumulativeChartProps, MonthlyChartProps, SplitChartProps, PaychequeLedgerProps (+15 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.30
Nodes (16): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColors() (+8 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.14
Nodes (25): pruneImportLogsAction(), asNumber(), asString(), DEFAULT_OPEN_STEPS, isRecord(), ReturnedOutputCard(), STEP_BAR_COLORS, StepBody() (+17 more)

### Community 34 - "User"
Cohesion: 0.17
Nodes (34): get_app_setting_rows(), Any, AsyncSession, record_audit_log(), utc_now_iso(), clear_user_logs(), delete_user_allocation_rule(), delete_user_paycheque() (+26 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (36): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+28 more)

### Community 36 - "useDialogs"
Cohesion: 0.10
Nodes (45): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work, Why This Works (+37 more)

### Community 38 - "admin/service.py"
Cohesion: 0.16
Nodes (28): AdminAppConfigUpdate, AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats, AdminSystemHealth, AdminUserWorkspaceResponse, AuditLogEntry (+20 more)

### Community 39 - "admin-inspector-view.tsx"
Cohesion: 0.06
Nodes (64): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, AdminAuditPage(), AdminControlsPage(), AdminInspectorPage() (+56 more)

### Community 40 - "auth/dependencies.py"
Cohesion: 0.11
Nodes (22): can_impersonate(), _extract_token(), get_auth_context(), get_current_user(), AuthContextDep, DBDep, Request, require_admin() (+14 more)

### Community 41 - "payday.ts"
Cohesion: 0.08
Nodes (36): dynamic, proxy(), RouteContext, DEFAULT_STATUS, DEFAULT_PROVIDERS, UpdateGoalInput, updateGoalSchema, PaychequeImportResult (+28 more)

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "CustomModel"
Cohesion: 0.21
Nodes (13): AuthProvidersResponse, PublicAppStatus, BenchmarkExpected, BenchmarkManifest, BenchmarkPruneRequest, BenchmarkRunCreate, BenchmarkRunDetail, BenchmarkRunSummary (+5 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.08
Nodes (43): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), DashboardLayout(), dynamic, BrandLogo() (+35 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.21
Nodes (14): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+6 more)

### Community 46 - "admin/services/guards.ts"
Cohesion: 0.16
Nodes (15): AllocationsPage(), PageProps, OverviewPage(), PageProps, PageProps, PaychequesPage(), PageProps, SourceDetailPage() (+7 more)

### Community 48 - ".gross_cents"
Cohesion: 0.11
Nodes (23): 4. Invariants (do not break), 1.3 Dialect-Safe SQLAlchemy Models, 1.4 Service & Error-Handling Updates, 2. Key Architectural Decisions & Trade-offs, 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence (+15 more)

### Community 50 - "Any"
Cohesion: 0.20
Nodes (9): Any, field_validator, UserUpdate, _validate_email(), _validate_password(), Any, field_validator, SystemUserCreate (+1 more)

### Community 66 - "providers.tsx"
Cohesion: 0.21
Nodes (10): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+2 more)

### Community 67 - "AppConfig"
Cohesion: 0.13
Nodes (10): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings, Decision, 1.1 Configuration (`backend/src/config.py`), 1. Codebase Audit — Exact SQLite Coupling Inventory, 35 — Defense-in-Depth Hardening (Action IDs, Login Timing, HTTPS Cookies, Migration `0005`) (+2 more)

### Community 68 - "clean_money"
Cohesion: 0.15
Nodes (13): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' -> '1842.50'. Rejects negative strings unless…, _sanitize_llm_fields(), 15 — Backend `clean_money` Turning Negative Amounts into Positive Income, Problem / Symptom, Root Cause, Solution (+5 more)

### Community 69 - "benchmark-actions.ts"
Cohesion: 0.21
Nodes (14): createBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog(), handleSubmit(), PruneBatchLogsDialog() (+6 more)

### Community 70 - "seed_demo_user.py"
Cohesion: 0.16
Nodes (20): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+12 more)

### Community 71 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.29
Nodes (5): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "GoalUpdate"
Cohesion: 0.39
Nodes (5): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator

### Community 73 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.10
Nodes (35): ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id() (+27 more)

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
Cohesion: 0.21
Nodes (28): get_effective_app_config(), _parse_bool(), get_app_status(), get_auth_providers(), get_me(), google_oauth_callback(), _issue_session_response(), login() (+20 more)

### Community 81 - "25 — Concurrent `POST /api/paycheques/import` Race on `import_hash`"
Cohesion: 0.40
Nodes (4): 25 — Concurrent `POST /api/paycheques/import` Race on `import_hash`, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 82 - "import-log-actions.ts"
Cohesion: 0.23
Nodes (11): createImportLogAction(), idSchema, revalidateLogPaths(), updateImportLogAction(), ImportLogFormDialog(), handleSubmit(), importLogCreateSchema, importLogUpdateSchema (+3 more)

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

### Community 90 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 91 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 92 - "parse_cents"
Cohesion: 0.08
Nodes (27): pdf_extract(), check_row(), cents(), parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., Apply cheque sanity guards and flag review items in exact integer cents., cents(), _sum_money_cells() (+19 more)

### Community 93 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 94 - "database.py"
Cohesion: 0.10
Nodes (35): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+27 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "vision_extract"
Cohesion: 0.11
Nodes (27): get_active_parse_config(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _try_vision_parse() (+19 more)

### Community 97 - "score_row"
Cohesion: 0.29
Nodes (9): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), test_oidc_negative_cases_and_score_row_non_numeric(), 28 — `score_row` Crash on Non-Numeric Extractor Money Strings, Prevention / Guardrail, Problem / Symptom, Root Cause (+1 more)

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "UserRole"
Cohesion: 0.19
Nodes (26): ErrorCode, StrEnum, UserRole, DuplicateEmailError, InvalidCredentialsError, ImpersonatorInfo, UserLogin, UserRegister (+18 more)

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

### Community 106 - "seed_database"
Cohesion: 0.21
Nodes (12): AsyncEngine, get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), lifespan() (+4 more)

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "docs/README.md"
Cohesion: 0.28
Nodes (3): Wave 1: Infrastructure, Docker & Supply Chain, Wave 6: Solution Docs, Verification & Container Rebuild, Whole-Repo Quality & Security Review Fixes (Items 1–36)

### Community 109 - "12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`"
Cohesion: 0.33
Nodes (5): 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 110 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 112 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 113 - "PaychequeLedger"
Cohesion: 0.20
Nodes (13): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, CopyJsonButton(), handleCopy(), normalizeMonthFilter() (+5 more)

### Community 114 - "src/models.py"
Cohesion: 0.07
Nodes (45): create_access_token(), health_check(), get, CreatedResponse, ErrorResponse, OkResponse, Settings and aggregate state bounded context., get_state() (+37 more)

### Community 115 - "01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed"
Cohesion: 0.28
Nodes (7): test_security_config_and_demo_seed_gates(), 01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail

### Community 116 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 117 - "ImportLogDetailView"
Cohesion: 0.16
Nodes (16): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+8 more)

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

### Community 123 - "test_vision_ocr_cheque_cross_check_and_rapidocr_fallback"
Cohesion: 0.47
Nodes (4): test_vision_ocr_cheque_cross_check_and_rapidocr_fallback(), _vision_bank_as_payer(), _vision_date_in_period_end(), _vision_match()

### Community 124 - "test_oauth_google_flow"
Cohesion: 0.17
Nodes (3): _make_rsa_jwk_and_signer(), _sign_id_token(), test_oauth_google_flow()

### Community 125 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, viewport, frontend_src_styles_globals, frontend_src_styles_layers

### Community 128 - "Option 2: Local Development"
Cohesion: 0.40
Nodes (5): 1. Start the Backend, 2. Start the Frontend, Option 1: Docker Compose (Recommended), Option 2: Local Development, Quick Start

### Community 129 - "36 — Cross-Repo Lean Cleanup and Deduplication"
Cohesion: 0.50
Nodes (3): 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Root Cause

### Community 130 - "07 — Unverified OAuth Email Allowed to Create New Accounts"
Cohesion: 0.33
Nodes (5): 07 — Unverified OAuth Email Allowed to Create New Accounts, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 131 - "27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`"
Cohesion: 0.33
Nodes (5): 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 132 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 133 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 134 - "paycheque-dialog.tsx"
Cohesion: 0.10
Nodes (30): Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, deletePaychequeAction(), savePaychequeAction() (+22 more)

### Community 135 - "02 — OAuth Pre-Account Takeover via Silent Email Auto-Linking"
Cohesion: 0.40
Nodes (4): 02 — OAuth Pre-Account Takeover via Silent Email Auto-Linking, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 136 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 137 - "benchmark/index.ts"
Cohesion: 0.24
Nodes (11): PageProps, SystemBatchLogDetailPage(), PageProps, SystemBatchLogsPage(), getBenchmarkRunById, getBenchmarkRuns, BenchmarkMiss, BenchmarkResult (+3 more)

### Community 138 - "dashboard-shell.tsx"
Cohesion: 0.21
Nodes (12): Solution, ADMIN_NAV_ITEMS, DashboardShell(), HASH_ROUTES, HashAndYearSync(), SidebarNavContent(), SYSTEM_SUB_ITEMS, SystemDropdownNav() (+4 more)

## Knowledge Gaps
- **331 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+326 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 654 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `import-dialog.tsx` to `useDialogs`, `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `parsers.py`, `parse_upload`, `Income & Ingestion`?**
  _High betweenness centrality (0.169) - this node is a cross-community bridge._
- **Why does `Problem / Symptom` connect `User` to `36 — Cross-Repo Lean Cleanup and Deduplication`, `paycheques/router.py`, `admin/service.py`, `dashboard-shell.tsx`, `paycheques/service.py`, `PaychequeLedger`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Why does `Decision` connect `parse_upload` to `vision_extract`, `import-dialog.tsx`, `ensure_schema_migrations`, `ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Are the 57 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 57 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _331 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.13205128205128205 - nodes in this community are weakly interconnected._
- **Should `allocations.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._