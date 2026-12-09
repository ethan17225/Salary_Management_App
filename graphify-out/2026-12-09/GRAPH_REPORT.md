# Graph Report - Salary_Management_App  (2026-12-09)

## Corpus Check
- 294 files · ~502,896 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2089 nodes · 6321 edges · 126 communities (94 shown, 32 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 723 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6f744ac8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- test_oauth_google_flow
- test_app.py
- allocations.py
- paycheques/router.py
- allocations-dashboard.tsx
- _llm_fallback_for_text
- package.json
- import-dialog.tsx
- benchmark-run-detail-view.tsx
- config_service.py
- Docker Compose backend Service
- compilerOptions
- admin/service.py
- parsers.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- ChequeMate Documentation
- ParsedPaychequeRow
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- migrate_sqlite_to_postgres
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- extractors.py
- BadRequestError
- paycheque-dialog.tsx
- Income & Ingestion
- Source
- paycheques/index.ts
- User
- oauth.py
- useDialogs
- middleware.ts
- dashboard-shell.tsx
- admin/index.ts
- auth/dependencies.py
- payday.ts
- _check_zip_bomb
- AllocationRulePayload
- auth-actions.ts
- ensure_schema_migrations
- Decision
- frontend_src_features_allocations_index_allocationsdashboard
- PaychequePayload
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
- sheet-mapper.ts
- AppConfig
- clean_date
- Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads
- import-schema.ts
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
- GoalUpdate
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- paycheques/service.py
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- Plain copy on Taxes and Allocations
- auth/router.py
- SourceAlias
- system/index.ts
- alias-loader.mjs
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- valid_paycheque_id
- ADR: Multi-User Authentication & Tenant Isolation
- parse_cents
- Scroll Layout Inside Astryx `<Dialog>`
- database.py
- SourcePayload
- parse_upload
- PostgreSQL Migration Implementation Plan
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- 07 — Unverified OAuth Email Allowed to Create New Accounts
- sources/index.ts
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
- 21 — `update_paycheque` Leaving Stale `import_hash`
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- PaychequeLedger
- add_no_store_header
- ADR: PostgreSQL + asyncpg + Alembic Migration
- 26 — `get_admin_overview` Full-Table Python Scans
- 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- skeleton.tsx
- 25 — Concurrent `POST /api/paycheques/import` Race on `import_hash`
- _make_rsa_jwk_and_signer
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
- `Problem / Symptom` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/models.py
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `Solution` --references--> `get_user_by_email()`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/service.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (126 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.13
Nodes (36): Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work, Why This Works (+28 more)

### Community 1 - "test_oauth_google_flow"
Cohesion: 0.17
Nodes (18): create_access_token(), BenchmarkSample, client(), db_session_factory(), dev_client(), async_sessionmaker, AsyncSession, test_auth_register_login_me_profile_and_logout() (+10 more)

### Community 2 - "test_app.py"
Cohesion: 0.12
Nodes (35): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown(), test_deposit_mode_etransfer_cra_and_vision() (+27 more)

### Community 3 - "allocations.py"
Cohesion: 0.16
Nodes (24): AllocationPresetPayload, AllocationsListResponse, apply_preset(), create_allocation(), delete_allocation(), get_active_bps_sum(), get_allocations(), list_allocations() (+16 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.09
Nodes (58): use_parse_runtime_config(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids(), prune_import_logs() (+50 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.20
Nodes (16): applyAllocationPresetAction(), deleteAllocationRuleAction(), idSchema, saveAllocationRuleAction(), AllocationsDashboard(), applyPresetConfirmed(), handleApplyPreset(), handleDeleteRule() (+8 more)

### Community 6 - "_llm_fallback_for_text"
Cohesion: 0.13
Nodes (17): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text (+9 more)

### Community 7 - "package.json"
Cohesion: 0.04
Nodes (43): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+35 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.13
Nodes (20): importPaychequesAction(), CORE_MAPPING_FIELDS, DOT_CLASS, fileKind(), formatSize(), ImportDialog(), handleFile(), handleImport() (+12 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.09
Nodes (43): PageProps, SystemBatchLogsPage(), createBatchLogAction(), deleteBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction() (+35 more)

### Community 10 - "config_service.py"
Cohesion: 0.17
Nodes (10): AppRuntimeConfig, default_runtime_config(), get_app_setting_rows(), _parse_bool(), AsyncSession, BaseModel, Runtime application configuration overrides (app_settings) and audit log…, contextlib (+2 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/service.py"
Cohesion: 0.08
Nodes (65): AdminContextDep, utc_now_iso(), admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs() (+57 more)

### Community 14 - "parsers.py"
Cohesion: 0.10
Nodes (38): _clean_day(), clean_hours(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns() (+30 more)

### Community 17 - "ChequeMate Documentation"
Cohesion: 0.29
Nodes (7): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 18 - "ParsedPaychequeRow"
Cohesion: 0.09
Nodes (32): check_row(), cents(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text() (+24 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+7 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.13
Nodes (11): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.19
Nodes (16): AsyncEngine, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot() (+8 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.08
Nodes (51): main(), BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias (+43 more)

### Community 28 - "extractors.py"
Cohesion: 0.07
Nodes (41): get_active_parse_config(), _auto_crop_paper(), _effective_vision_base_url(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _ocr_engine() (+33 more)

### Community 29 - "BadRequestError"
Cohesion: 0.10
Nodes (36): BadRequestError, ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep, DBDep, description (+28 more)

### Community 30 - "paycheque-dialog.tsx"
Cohesion: 0.11
Nodes (30): 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, deletePaychequeAction(), savePaychequeAction(), PaychequeDialog() (+22 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "Source"
Cohesion: 0.14
Nodes (31): useThemeMode(), DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, AllocationsDashboardProps, ChartThemeTokens, configureChartDefaults(), CumulativeChartProps (+23 more)

### Community 33 - "paycheques/index.ts"
Cohesion: 0.07
Nodes (55): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+47 more)

### Community 34 - "User"
Cohesion: 0.15
Nodes (36): Any, record_audit_log(), clear_user_logs(), delete_user_allocation_rule(), delete_user_paycheque(), delete_user_source(), AsyncSession, reset_admin_config() (+28 more)

### Community 35 - "oauth.py"
Cohesion: 0.10
Nodes (37): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+29 more)

### Community 36 - "useDialogs"
Cohesion: 0.12
Nodes (32): PageHeader(), PageHeaderProps, DialogContext, PaychequePrefill, useDialogs(), ExportButton(), YearDropdown(), YearDropdownProps (+24 more)

### Community 38 - "dashboard-shell.tsx"
Cohesion: 0.17
Nodes (13): BrandLogo(), BrandLogoProps, ADMIN_NAV_ITEMS, DashboardShell(), HASH_ROUTES, HashAndYearSync(), SidebarNavContent(), SYSTEM_SUB_ITEMS (+5 more)

### Community 39 - "admin/index.ts"
Cohesion: 0.18
Nodes (16): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), SystemUsersPage(), getAdminAuditLogs, getAdminConfig (+8 more)

### Community 40 - "auth/dependencies.py"
Cohesion: 0.19
Nodes (13): can_impersonate(), _extract_token(), get_auth_context(), DBDep, Request, decode_access_token(), password_fingerprint(), Any (+5 more)

### Community 41 - "payday.ts"
Cohesion: 0.07
Nodes (41): dynamic, proxy(), RouteContext, AllocationsPage(), PageProps, DashboardLayout(), dynamic, PageProps (+33 more)

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "AllocationRulePayload"
Cohesion: 0.28
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 44 - "auth-actions.ts"
Cohesion: 0.05
Nodes (55): 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Root Cause, Solution, dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic (+47 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.10
Nodes (32): hash_password(), ensure_schema_migrations(), _exec_sql(), get_db(), init_db(), _is_in_transaction(), Any, async_sessionmaker (+24 more)

### Community 46 - "Decision"
Cohesion: 0.51
Nodes (7): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 48 - "PaychequePayload"
Cohesion: 0.32
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 50 - "Any"
Cohesion: 0.21
Nodes (7): Any, field_validator, _validate_email(), _validate_name(), _validate_password(), Any, field_validator

### Community 66 - "sheet-mapper.ts"
Cohesion: 0.20
Nodes (15): Root Cause, Solution, applySheetOverride(), buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell(), cleanHoursCell(), cleanMoneyCell() (+7 more)

### Community 67 - "AppConfig"
Cohesion: 0.12
Nodes (12): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, 1.1 Configuration (`backend/src/config.py`), Phase 1 — Expand: Dual-Dialect Safe Backend Code, Problem / Symptom (+4 more)

### Community 68 - "clean_date"
Cohesion: 0.19
Nodes (11): clean_date(), 16 — `clean_date` `IndexError` on ISO Time Strings and `datetime.time` Misparsing, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, 33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths, Prevention / Guardrail (+3 more)

### Community 69 - "Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads"
Cohesion: 0.22
Nodes (8): pdf_extract(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Prevention, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 70 - "import-schema.ts"
Cohesion: 0.25
Nodes (7): importRowSchema, importRowsSchema, Nullable, ParsedRow, ParsedSheetPreview, ParseResponse, toCents()

### Community 71 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.29
Nodes (5): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 72 - "GoalUpdate"
Cohesion: 0.19
Nodes (12): CurrentUserDep, put, update_settings(), GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator (+4 more)

### Community 73 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "paycheques/service.py"
Cohesion: 0.08
Nodes (37): InvalidCredentialsError, AppError, ConflictError, _extract_sqlstate(), is_fk_violation(), Exception, FastAPI, register_exception_handlers() (+29 more)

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
Cohesion: 0.09
Nodes (65): get_effective_app_config(), ErrorCode, StrEnum, UserRole, UserIdentity, get_app_status(), get_auth_providers(), get_me() (+57 more)

### Community 81 - "SourceAlias"
Cohesion: 0.43
Nodes (6): SourceAlias, 20 — `import_paycheques_batch` Committing Orphaned `Source` and `SourceAlias` Rows, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 82 - "system/index.ts"
Cohesion: 0.22
Nodes (17): createSystemUserAction(), deleteSystemUserAction(), idSchema, impersonateUserAction(), revalidateSystemUsers(), revokeUserSessionsAction(), updateSystemUserAction(), SystemUsersView() (+9 more)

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
Cohesion: 0.33
Nodes (6): CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id()

### Community 91 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 92 - "parse_cents"
Cohesion: 0.16
Nodes (13): Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), parse_cents(), Any, test_parse_cents(), sum_cents() (+5 more)

### Community 93 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

### Community 94 - "database.py"
Cohesion: 0.10
Nodes (41): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+33 more)

### Community 95 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 96 - "parse_upload"
Cohesion: 0.09
Nodes (26): UnsupportedFileType, _effective_vision_model_name(), compact_parse_response(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs., detect_mime(), parse_upload(), Trust magic bytes, never the client's extension or Content-Type. The extension… (+18 more)

### Community 97 - "PostgreSQL Migration Implementation Plan"
Cohesion: 0.33
Nodes (5): 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Executive Summary, Goals & Non-Goals, PostgreSQL Migration Implementation Plan

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "07 — Unverified OAuth Email Allowed to Create New Accounts"
Cohesion: 0.33
Nodes (5): 07 — Unverified OAuth Email Allowed to Create New Accounts, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 100 - "sources/index.ts"
Cohesion: 0.13
Nodes (20): deleteSourceAction(), saveSourceAction(), AddSourceButton(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc() (+12 more)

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
Cohesion: 0.17
Nodes (21): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), idSchema, resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction() (+13 more)

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "docs/README.md"
Cohesion: 0.14
Nodes (9): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Wave 1: Infrastructure, Docker & Supply Chain, Wave 3: Backend Financial Domains, DB & Benchmarks, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, Wave 6: Solution Docs, Verification & Container Rebuild (+1 more)

### Community 109 - "12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`"
Cohesion: 0.33
Nodes (5): 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 110 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 111 - "21 — `update_paycheque` Leaving Stale `import_hash`"
Cohesion: 0.33
Nodes (5): 21 — `update_paycheque` Leaving Stale `import_hash`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 112 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 113 - "PaychequeLedger"
Cohesion: 0.20
Nodes (13): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, CopyJsonButton(), handleCopy(), normalizeMonthFilter() (+5 more)

### Community 114 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 115 - "ADR: PostgreSQL + asyncpg + Alembic Migration"
Cohesion: 0.40
Nodes (4): ADR: PostgreSQL + asyncpg + Alembic Migration, Alternatives Considered, Consequences / Trade-offs, Context

### Community 116 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 117 - "27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`"
Cohesion: 0.33
Nodes (5): 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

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

### Community 123 - "25 — Concurrent `POST /api/paycheques/import` Race on `import_hash`"
Cohesion: 0.40
Nodes (4): 25 — Concurrent `POST /api/paycheques/import` Race on `import_hash`, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 125 - "14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper"
Cohesion: 0.50
Nodes (3): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom

## Knowledge Gaps
- **330 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+325 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 636 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `admin/service.py` to `paycheques/router.py`, `dashboard-shell.tsx`, `paycheques/service.py`, `auth-actions.ts`, `PaychequeLedger`?**
  _High betweenness centrality (0.173) - this node is a cross-community bridge._
- **Why does `ImportDialog()` connect `import-dialog.tsx` to `sheet-mapper.ts`, `useDialogs`, `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `parsers.py`, `ParsedPaychequeRow`, `Scroll Layout Inside Astryx `<Dialog>``, `Income & Ingestion`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Why does `Decision` connect `ParsedPaychequeRow` to `parse_upload`, `import-dialog.tsx`, `extractors.py`, `ensure_schema_migrations`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Are the 55 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 55 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _330 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13232323232323231 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12050739957716702 - nodes in this community are weakly interconnected._