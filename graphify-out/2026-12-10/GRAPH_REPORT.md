# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 296 files · ~514,951 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2190 nodes · 6476 edges · 141 communities (111 shown, 30 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 767 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f4d5c963`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- test_app.py
- allocations.py
- paycheques/router.py
- AllocationsDashboard
- _llm_fallback_for_text
- package.json
- import-dialog.tsx
- benchmark-run-detail-view.tsx
- Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)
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
- CustomModel
- extractors.py
- Source
- payday.ts
- Income & Ingestion
- overview-charts.tsx
- import-log-detail-view.tsx
- User
- oauth.py
- useDialogs
- sources/index.ts
- admin/service.py
- admin-inspector-view.tsx
- auth/dependencies.py
- db.ts
- _check_zip_bomb
- system/index.ts
- auth-actions.ts
- ensure_schema_migrations
- (dashboard)/layout.tsx
- frontend_src_features_allocations_index_allocationsdashboard
- 3. Phased Implementation Plan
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
- parse_cents
- benchmark-actions.ts
- seed_demo_user.py
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
- GoalUpdate
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- paycheques/service.py
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- admin/index.ts
- Plain copy on Taxes and Allocations
- auth/router.py
- clean_date
- paycheques/index.ts
- alias-loader.mjs
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- system/service.py
- ADR: Multi-User Authentication & Tenant Isolation
- validate_paystub_breakdown
- src/themes/ledger/ledger.js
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
- next
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- seed_database
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- docs/README.md
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- test_remember_me_session_persistence_and_logout_all
- ChequeMate Zero-Cost Production Deployment Plan
- PaychequeLedger
- settings/service.py
- impersonate_user
- 26 — `get_admin_overview` Full-Table Python Scans
- import-logs-view.tsx
- .amount_cents
- src/exceptions.py
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- BenchmarkSample
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- test_oauth_google_flow
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- scripts
- app/layout.tsx
- Option 2: Local Development
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- 21 — `update_paycheque` Leaving Stale `import_hash`
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- ledger.settings.ts
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- paycheque-dialog.tsx
- 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`
- add_no_store_header
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- dashboard-shell.tsx
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses

## God Nodes (most connected - your core abstractions)
1. `User` - 82 edges
2. `CustomModel` - 64 edges
3. `useDialogs()` - 59 edges
4. `react` - 56 edges
5. `next` - 55 edges
6. `UserRole` - 47 edges
7. `@astryxdesign/core` - 46 edges
8. `fmt()` - 40 edges
9. `plural()` - 36 edges
10. `Source` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `Root Cause` --references--> `get_admin_overview()`  [INFERRED]
  docs/solutions/2026-12-09-26-admin-overview-sql-aggregation.md → backend/src/admin/service.py
- `Problem / Symptom` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/models.py
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `2. Pre-Flight Code & Repo Preparation (Before First Deploy)` --references--> `AppConfig`  [INFERRED]
  docs/deployment/oci-cloudflare-zero-cost-plan.md → backend/src/config.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (141 total, 30 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.15
Nodes (27): AllocationsPage(), PageProps, OverviewPage(), PageProps, PageProps, SourceDetailPage(), PageProps, TaxesPage() (+19 more)

### Community 1 - "db_session_factory"
Cohesion: 0.26
Nodes (16): create_access_token(), client(), db_session_factory(), dev_client(), async_sessionmaker, AsyncSession, test_auth_register_login_me_profile_and_logout(), test_auth_security_guards() (+8 more)

### Community 2 - "test_app.py"
Cohesion: 0.13
Nodes (33): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown(), test_deposit_mode_etransfer_cra_and_vision() (+25 more)

### Community 3 - "allocations.py"
Cohesion: 0.08
Nodes (41): AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum() (+33 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.08
Nodes (60): CreatedResponse, FileTooLarge, compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs() (+52 more)

### Community 5 - "AllocationsDashboard"
Cohesion: 0.27
Nodes (12): applyAllocationPresetAction(), deleteAllocationRuleAction(), idSchema, saveAllocationRuleAction(), AllocationsDashboard(), applyPresetConfirmed(), handleApplyPreset(), handleDeleteRule() (+4 more)

### Community 6 - "_llm_fallback_for_text"
Cohesion: 0.12
Nodes (18): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), Wave 4: Import Pipeline & File Upload Security (+10 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.05
Nodes (51): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+43 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.17
Nodes (22): deleteBatchLogAction(), BenchmarkRunDetailView(), handleDelete(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), confirmDelete(), runStatusBadge() (+14 more)

### Community 10 - "Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)"
Cohesion: 0.05
Nodes (44): 0.1 Read first (every session), 0.2 Two work-item types, 0.3 Feature loop (spec-driven, mandatory for every `F` item), 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item), 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`), 0.6 Spec template (project flavor of the skill template), 0.7 Verification gates (run the layer you touched; all of them at wave end), 0.8 Commits (+36 more)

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
Cohesion: 0.15
Nodes (24): _clean_day(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_row_data_like(), _map_header_columns() (+16 more)

### Community 17 - "ChequeMate Documentation"
Cohesion: 0.25
Nodes (8): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Deployment (`deployment/`), Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 18 - "parse_upload"
Cohesion: 0.10
Nodes (30): AppError, Exception, UnsupportedFileType, PipelineTrace, In-memory collector of ordered intermediate parser step outputs., detect_mime(), _deterministic_text_row(), _fields_from_summary_lines() (+22 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.18
Nodes (10): API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend, Frontend (`frontend/src/lib/env.ts`), Project Structure (+2 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.14
Nodes (10): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+2 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.21
Nodes (15): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot(), normalize_database_url() (+7 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "CustomModel"
Cohesion: 0.11
Nodes (44): BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep (+36 more)

### Community 28 - "extractors.py"
Cohesion: 0.09
Nodes (26): _auto_crop_paper(), _enhance_ink_contrast(), _is_dark_background(), _ocr_engine(), ocr_text(), prepare_images(), preprocess_document_image(), CPU-bound text/image extraction and optional OpenAI-compatible Vision OCR… (+18 more)

### Community 29 - "Source"
Cohesion: 0.08
Nodes (42): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep, DBDep (+34 more)

### Community 30 - "payday.ts"
Cohesion: 0.08
Nodes (40): PageHeader(), PageHeaderProps, DialogContext, DialogContextValue, PaychequeDialogRequest, PaychequePrefill, SourceDialogRequest, ExportButton() (+32 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.32
Nodes (15): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart(), resolveCanvasColors() (+7 more)

### Community 33 - "import-log-detail-view.tsx"
Cohesion: 0.39
Nodes (8): asNumber(), asString(), DEFAULT_OPEN_STEPS, isRecord(), ReturnedOutputCard(), STEP_BAR_COLORS, StepBody(), ImportLogStep

### Community 34 - "User"
Cohesion: 0.13
Nodes (26): get_app_setting_rows(), Any, AsyncSession, record_audit_log(), utc_now_iso(), clear_user_logs(), delete_user_allocation_rule(), delete_user_paycheque() (+18 more)

### Community 35 - "oauth.py"
Cohesion: 0.12
Nodes (36): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+28 more)

### Community 36 - "useDialogs"
Cohesion: 0.17
Nodes (30): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work, Why This Works (+22 more)

### Community 37 - "sources/index.ts"
Cohesion: 0.12
Nodes (22): SourcesPage(), YearDropdownProps, YearOption, OverviewData, deleteSourceAction(), saveSourceAction(), SourceCardShell(), SourceDialog() (+14 more)

### Community 38 - "admin/service.py"
Cohesion: 0.15
Nodes (21): AppRuntimeConfig, default_runtime_config(), BaseModel, Runtime application configuration overrides (app_settings) and audit log…, use_parse_runtime_config(), AdminAppConfigUpdate, AdminOverviewFinanceStats, AdminOverviewPipelineStats (+13 more)

### Community 39 - "admin-inspector-view.tsx"
Cohesion: 0.17
Nodes (21): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), idSchema, resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction() (+13 more)

### Community 40 - "auth/dependencies.py"
Cohesion: 0.14
Nodes (22): ErrorCode, StrEnum, AuthContext, can_impersonate(), _extract_token(), get_auth_context(), get_current_user(), AuthContextDep (+14 more)

### Community 41 - "db.ts"
Cohesion: 0.10
Nodes (20): dynamic, proxy(), RouteContext, UpdateGoalInput, updateGoalSchema, PaychequeImportResult, deletePaychequeSchema, optionalMoneySchema (+12 more)

### Community 42 - "_check_zip_bomb"
Cohesion: 0.15
Nodes (11): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom, Root Cause (+3 more)

### Community 43 - "system/index.ts"
Cohesion: 0.22
Nodes (17): createSystemUserAction(), deleteSystemUserAction(), idSchema, impersonateUserAction(), revalidateSystemUsers(), revokeUserSessionsAction(), updateSystemUserAction(), SystemUsersView() (+9 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.13
Nodes (29): Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), BrandLogo(), BrandLogoProps, MaintenanceScreen(), handleLogout(), demoLoginAction(), loginAction(), logoutAction() (+21 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.26
Nodes (12): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+4 more)

### Community 46 - "(dashboard)/layout.tsx"
Cohesion: 0.15
Nodes (18): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), DashboardLayout(), dynamic, PageProps (+10 more)

### Community 48 - "3. Phased Implementation Plan"
Cohesion: 0.15
Nodes (12): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+4 more)

### Community 50 - "auth/schemas.py"
Cohesion: 0.18
Nodes (12): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password() (+4 more)

### Community 66 - "providers.tsx"
Cohesion: 0.21
Nodes (10): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+2 more)

### Community 67 - "AppConfig"
Cohesion: 0.10
Nodes (16): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, 1. Executive Summary & Cost Ledger, Why This Architecture Fits ChequeMate, 01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed (+8 more)

### Community 68 - "parse_cents"
Cohesion: 0.08
Nodes (28): clean_money(), _is_banner_row(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' -> '1842.50'. Rejects negative strings unless…, cents(), _sanitize_llm_fields(), _sum_money_cells(), parse_cents() (+20 more)

### Community 69 - "benchmark-actions.ts"
Cohesion: 0.20
Nodes (15): createBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog(), handleSubmit(), PruneBatchLogsDialog() (+7 more)

### Community 70 - "seed_demo_user.py"
Cohesion: 0.14
Nodes (25): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+17 more)

### Community 71 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.40
Nodes (4): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context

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
Cohesion: 0.12
Nodes (29): ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id() (+21 more)

### Community 76 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 78 - "admin/index.ts"
Cohesion: 0.23
Nodes (15): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), getAdminAuditLogs, getAdminConfig, getAdminOverview (+7 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/router.py"
Cohesion: 0.18
Nodes (31): get_effective_app_config(), _parse_bool(), get_app_status(), get_auth_providers(), get_me(), google_oauth_callback(), _issue_session_response(), login() (+23 more)

### Community 81 - "clean_date"
Cohesion: 0.14
Nodes (19): check_row(), cents(), clean_date(), clean_hours(), parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., Apply cheque sanity guards and flag review items in exact integer cents., _reconcile_vision_withholdings() (+11 more)

### Community 82 - "paycheques/index.ts"
Cohesion: 0.17
Nodes (20): createImportLogAction(), idSchema, pruneImportLogsAction(), revalidateLogPaths(), updateImportLogAction(), ImportLogFormDialog(), handleSubmit(), PruneImportLogsDialog() (+12 more)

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

### Community 90 - "system/service.py"
Cohesion: 0.39
Nodes (18): UserRole, DuplicateEmailError, register_user(), hash_password(), BadRequestError, SystemUserSummary, _count_active_admins(), create_system_user() (+10 more)

### Community 91 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 92 - "validate_paystub_breakdown"
Cohesion: 0.18
Nodes (10): pdf_extract(), Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms (+2 more)

### Community 93 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 94 - "database.py"
Cohesion: 0.15
Nodes (26): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+18 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "vision_extract"
Cohesion: 0.11
Nodes (26): get_active_parse_config(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _try_vision_parse() (+18 more)

### Community 97 - "score_row"
Cohesion: 0.29
Nodes (9): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), test_oidc_negative_cases_and_score_row_non_numeric(), 28 — `score_row` Crash on Non-Numeric Extractor Money Strings, Prevention / Guardrail, Problem / Symptom, Root Cause (+1 more)

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "auth/service.py"
Cohesion: 0.17
Nodes (22): OAuthIdentity, ImpersonatorInfo, authenticate_oauth_user(), authenticate_user(), build_user_response(), get_user_auth_providers(), get_user_by_email(), get_user_by_id() (+14 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "next"
Cohesion: 0.08
Nodes (29): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+21 more)

### Community 105 - "10 — `.dockerignore` Omitted `.env*` and Key Files"
Cohesion: 0.33
Nodes (5): 10 — `.dockerignore` Omitted `.env*` and Key Files, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 106 - "seed_database"
Cohesion: 0.17
Nodes (15): AsyncEngine, get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), lifespan() (+7 more)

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

### Community 111 - "test_remember_me_session_persistence_and_logout_all"
Cohesion: 0.14
Nodes (3): _make_rsa_jwk_and_signer(), _sign_id_token(), test_remember_me_session_persistence_and_logout_all()

### Community 112 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.11
Nodes (18): 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml`, 6.2 `.env.production` (set `chmod 600 .env.production`, never commit) (+10 more)

### Community 113 - "PaychequeLedger"
Cohesion: 0.19
Nodes (13): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, CopyJsonButton(), handleCopy(), normalizeMonthFilter() (+5 more)

### Community 114 - "settings/service.py"
Cohesion: 0.11
Nodes (28): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, UserResponse, health_check(), get, ErrorResponse, OkResponse (+20 more)

### Community 115 - "impersonate_user"
Cohesion: 0.22
Nodes (14): create_user(), delete_user(), impersonate_user(), list_users(), DBDep, delete, DeveloperContextDep, get (+6 more)

### Community 116 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 117 - "import-logs-view.tsx"
Cohesion: 0.11
Nodes (28): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+20 more)

### Community 118 - ".amount_cents"
Cohesion: 0.51
Nodes (7): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 119 - "src/exceptions.py"
Cohesion: 0.22
Nodes (6): FastAPI, register_exception_handlers(), fastapi_exceptions, fastapi_responses, sqlalchemy_exc, starlette_exceptions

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
Nodes (4): test_oauth_google_flow(), 23 — Unhandled 500 on Non-ASCII OAuth `state` or Cookie, Prevention / Guardrail, Problem / Symptom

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

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "21 — `update_paycheque` Leaving Stale `import_hash`"
Cohesion: 0.33
Nodes (5): 21 — `update_paycheque` Leaving Stale `import_hash`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 131 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 132 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 133 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 134 - "paycheque-dialog.tsx"
Cohesion: 0.10
Nodes (35): Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, Solution, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause (+27 more)

### Community 135 - "27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`"
Cohesion: 0.33
Nodes (5): 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 136 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "dashboard-shell.tsx"
Cohesion: 0.18
Nodes (10): ADMIN_NAV_ITEMS, DashboardShell(), HASH_ROUTES, HashAndYearSync(), SidebarNavContent(), SYSTEM_SUB_ITEMS, SystemDropdownNav(), USER_NAV_ITEMS (+2 more)

### Community 139 - "29 — Unhandled Server Action Transport Rejections in Dialogs"
Cohesion: 0.33
Nodes (5): 29 — Unhandled Server Action Transport Rejections in Dialogs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 140 - "30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses"
Cohesion: 0.33
Nodes (5): 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

## Knowledge Gaps
- **364 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+359 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 686 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `User` to `paycheques/router.py`, `paycheque-dialog.tsx`, `admin/service.py`, `benchmark-run-detail-view.tsx`, `PaychequeLedger`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Why does `ImportDialog()` connect `import-dialog.tsx` to `useDialogs`, `Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)`, `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `parsers.py`, `parse_upload`, `payday.ts`, `Income & Ingestion`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Why does `clean_money()` connect `parse_cents` to `test_app.py`, `_llm_fallback_for_text`, `Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)`, `parsers.py`, `clean_date`, `parse_upload`, `test_parser_security_edge_cases_and_pii_redaction`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 57 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 57 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _364 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14864864864864866 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.13076923076923078 - nodes in this community are weakly interconnected._