# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 354 files · ~540,227 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2611 nodes · 7661 edges · 161 communities (129 shown, 32 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 991 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `98b9998b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- OverviewDashboard
- db_session_factory
- test_app.py
- allocations.py
- CustomModel
- AllocationsDashboard
- _llm_fallback_for_text
- package.json
- ImportDialog
- benchmark-run-detail-view.tsx
- Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)
- Docker Compose backend Service
- compilerOptions
- admin/service.py
- ParsedPaychequeRow
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- migrate_sqlite_to_postgres.py
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- extractors.py
- BadRequestError
- actionError
- Income & Ingestion
- overview-charts.tsx
- next
- User
- oauth.py
- utils.ts
- auth/dependencies.py
- 26 — `get_admin_overview` Full-Table Python Scans
- vision_extract
- NotFoundError
- sources/router.py
- _check_zip_bomb
- admin-inspector-view.tsx
- auth/index.ts
- ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)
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
- .validate_security_config
- parse_cents
- admin-controls-view.tsx
- paycheques/service.py
- 8. Wave 6 — Nice-to-Have (F21–F26)
- sheet-mapper.ts
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- SourcePayload
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- admin/index.ts
- Plain copy on Taxes and Allocations
- auth/router.py
- DialogProvider
- paycheques/index.ts
- import-row-reconcile.ts
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-dialog.tsx
- allocate_cents_largest_remainder
- score_row
- financial-and-mapper.test.ts
- src/models.py
- dependencies
- import_logs.py
- AppConfig
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- auth/service.py
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- requireDeveloperPage
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- 2. Master Tracker
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- handleImport
- test_remember_me_session_persistence_and_logout_all
- ChequeMate Zero-Cost Production Deployment Plan
- ChequeMate Documentation
- settings/service.py
- docs/README.md
- UserMenu
- Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation
- .amount_cents
- U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- test_benchmark_batch_scores_files_and_lists_logs_with_their_batch
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- test_oauth_google_flow
- ADR: Multi-User Authentication & Tenant Isolation
- scripts
- ErrorCode
- L05 — Taxes retention bar hid contractor reserve on partial coverage
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- ledger.settings.ts
- ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions
- payday.ts
- 21 — `update_paycheque` Leaving Stale `import_hash`
- database.py
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- withYearQuery
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- clean_date
- parsers.py
- L21 — Sheet Mapper Silently Dropped Rows 201+
- validate_paystub_breakdown
- ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)
- L09 — Server-UTC vs browser-local "today" date drift
- L19 — Rule and Tax Reserve Edits Rewriting Historical Paycheque Splits
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- advancePayDate
- skeleton.tsx
- seed_demo_user.py
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- db.ts
- middleware.ts

## God Nodes (most connected - your core abstractions)
1. `User` - 87 edges
2. `CustomModel` - 77 edges
3. `useDialogs()` - 65 edges
4. `next` - 64 edges
5. `react` - 61 edges
6. `@astryxdesign/core` - 52 edges
7. `UserRole` - 49 edges
8. `plural()` - 47 edges
9. `fmt()` - 46 edges
10. `Paycheque` - 43 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `Root Cause` --references--> `get_admin_overview()`  [INFERRED]
  docs/solutions/2026-12-09-26-admin-overview-sql-aggregation.md → backend/src/admin/service.py
- `F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md`` --references--> `allocate_cents_largest_remainder()`  [INFERRED]
  docs/plans/2026-12-product-ux-roadmap/plan.md → backend/src/allocations.py
- `Root Cause` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-02-oauth-pre-account-takeover-auto-link.md → backend/src/auth/models.py
- `Problem / Symptom` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/models.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (161 total, 32 thin omitted)

### Community 0 - "OverviewDashboard"
Cohesion: 0.07
Nodes (43): L01 — Overview "All years" goal compared all-year earnings against goal-years only, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom (+35 more)

### Community 1 - "db_session_factory"
Cohesion: 0.24
Nodes (21): create_access_token(), client(), db_session_factory(), dev_client(), async_sessionmaker, AsyncSession, test_auth_register_login_me_profile_and_logout(), test_auth_security_guards() (+13 more)

### Community 2 - "test_app.py"
Cohesion: 0.12
Nodes (38): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_allocations_batch_rebalance_reorder_and_restore(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown() (+30 more)

### Community 3 - "allocations.py"
Cohesion: 0.08
Nodes (42): AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), batch_update_allocations(), BatchAllocationItem, BatchAllocationPayload (+34 more)

### Community 4 - "CustomModel"
Cohesion: 0.11
Nodes (49): use_parse_runtime_config(), CreatedResponse, CustomModel, BaseModel, FileTooLarge, backfill_paycheque_splits(), bulk_complete_paycheque_splits(), bulk_paycheques_action() (+41 more)

### Community 5 - "AllocationsDashboard"
Cohesion: 0.06
Nodes (41): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom (+33 more)

### Community 6 - "_llm_fallback_for_text"
Cohesion: 0.17
Nodes (14): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -… (+6 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.30
Nodes (12): undoImportBatchAction(), formatSize(), ImportDialog(), applySheetOverride(), fillMissingSource(), handleFiles(), remapOnServer(), replaceSheetRows() (+4 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.10
Nodes (40): PageProps, SystemBatchLogDetailPage(), createBatchLogAction(), deleteBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction() (+32 more)

### Community 10 - "Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)"
Cohesion: 0.11
Nodes (17): 0.1 Read first (every session), 0.2 Two work-item types, 0.3 Feature loop (spec-driven, mandatory for every `F` item), 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item), 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`), 0.6 Spec template (project flavor of the skill template), 0.7 Verification gates (run the layer you touched; all of them at wave end), 0.8 Commits (+9 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/service.py"
Cohesion: 0.10
Nodes (44): AdminContextDep, AppRuntimeConfig, BaseModel, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv() (+36 more)

### Community 14 - "ParsedPaychequeRow"
Cohesion: 0.13
Nodes (25): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text() (+17 more)

### Community 17 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 18 - "parse_upload"
Cohesion: 0.13
Nodes (15): UnsupportedFileType, detect_mime(), parse_upload(), Trust magic bytes, never the client's extension or Content-Type. The extension…, 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text, Prevention / Guardrail, Problem / Symptom, Root Cause (+7 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+8 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.13
Nodes (11): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 24 - "migrate_sqlite_to_postgres.py"
Cohesion: 0.12
Nodes (24): argparse, AsyncEngine, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path (+16 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (43): BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep (+35 more)

### Community 28 - "extractors.py"
Cohesion: 0.07
Nodes (35): _auto_crop_paper(), count_pdf_pages(), _enhance_ink_contrast(), _is_dark_background(), _ocr_engine(), ocr_text(), pdf_extract(), prepare_images() (+27 more)

### Community 29 - "BadRequestError"
Cohesion: 0.09
Nodes (33): AppError, BadRequestError, ConflictError, _extract_sqlstate(), is_fk_violation(), is_unique_violation(), Exception, FastAPI (+25 more)

### Community 30 - "actionError"
Cohesion: 0.13
Nodes (17): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR, updateGoalAction(), UpdateGoalInput, updateGoalSchema (+9 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.28
Nodes (16): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart() (+8 more)

### Community 33 - "next"
Cohesion: 0.10
Nodes (26): L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, PaychequePrefill, SessionErrorBanner(), deletePaychequeAction() (+18 more)

### Community 34 - "User"
Cohesion: 0.25
Nodes (26): UserRole, AuthContext, can_impersonate(), get_current_user(), AuthContextDep, require_admin(), require_developer(), DuplicateEmailError (+18 more)

### Community 35 - "oauth.py"
Cohesion: 0.10
Nodes (37): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair(), _is_email_verified() (+29 more)

### Community 36 - "utils.ts"
Cohesion: 0.08
Nodes (63): Root Cause, Problem / Symptom, PageHeader(), PageHeaderProps, DialogContext, useDialogs(), ExportButton(), handleExport() (+55 more)

### Community 37 - "auth/dependencies.py"
Cohesion: 0.13
Nodes (25): _extract_token(), get_auth_context(), DBDep, Request, decode_access_token(), password_fingerprint(), Any, Stdlib scrypt password hashing and HS256 JWT token helpers. (+17 more)

### Community 38 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 39 - "vision_extract"
Cohesion: 0.11
Nodes (26): get_active_parse_config(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _try_vision_parse() (+18 more)

### Community 40 - "NotFoundError"
Cohesion: 0.17
Nodes (23): default_runtime_config(), get_app_setting_rows(), get_effective_app_config(), _parse_bool(), Any, AsyncSession, Runtime application configuration overrides (app_settings) and audit log…, record_audit_log() (+15 more)

### Community 41 - "sources/router.py"
Cohesion: 0.15
Nodes (15): ErrorResponse, Sources bounded context., create_source(), delete_source(), list_sources(), CurrentUserDep, DBDep, delete (+7 more)

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "admin-inspector-view.tsx"
Cohesion: 0.15
Nodes (27): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), AdminInspectorView(), confirmSupportAction(), handleImpersonate(), InspectorTab (+19 more)

### Community 44 - "auth/index.ts"
Cohesion: 0.10
Nodes (23): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution (+15 more)

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "(dashboard)/layout.tsx"
Cohesion: 0.10
Nodes (32): Solution, dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), DashboardLayout(), dynamic (+24 more)

### Community 48 - "3. Phased Implementation Plan"
Cohesion: 0.12
Nodes (15): 1.1 Configuration (`backend/src/config.py`), 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup (+7 more)

### Community 50 - "auth/schemas.py"
Cohesion: 0.19
Nodes (12): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password() (+4 more)

### Community 66 - "providers.tsx"
Cohesion: 0.13
Nodes (15): dmMono, metadata, viewport, Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext (+7 more)

### Community 67 - ".validate_security_config"
Cohesion: 0.15
Nodes (12): test_security_config_and_demo_seed_gates(), 1. Executive Summary & Cost Ledger, Why This Architecture Fits ChequeMate, 01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution (+4 more)

### Community 68 - "parse_cents"
Cohesion: 0.10
Nodes (24): check_row(), cents(), parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., Apply cheque sanity guards and flag review items in exact integer cents., _reconcile_vision_withholdings(), cents(), _row_from_vision() (+16 more)

### Community 69 - "admin-controls-view.tsx"
Cohesion: 0.26
Nodes (13): idSchema, resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction(), updateAdminConfigAction(), AdminControlsView(), handleReset(), handleRevokeAll() (+5 more)

### Community 70 - "paycheques/service.py"
Cohesion: 0.10
Nodes (49): add_cheque(), list_allocations(), ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge (+41 more)

### Community 71 - "8. Wave 6 — Nice-to-Have (F21–F26)"
Cohesion: 0.12
Nodes (15): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision, 7. Wave 5 — Account Ownership & Launch Readiness (F18, F19, F20), 8. Wave 6 — Nice-to-Have (F21–F26), F18 — Full Account Backup + Self-Service Deletion → `docs/specs/18-account-backup-and-deletion.md` (+7 more)

### Community 72 - "sheet-mapper.ts"
Cohesion: 0.15
Nodes (18): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell() (+10 more)

### Community 73 - "PaychequePayload"
Cohesion: 0.41
Nodes (4): PaychequePayload, Any, field_validator, parse_optional_cents()

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 76 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3.6. Interactive Dialogs & Accessibility, 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 78 - "admin/index.ts"
Cohesion: 0.26
Nodes (12): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), getAdminAuditLogs, getAdminConfig, getAdminOverview (+4 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/router.py"
Cohesion: 0.19
Nodes (29): exchange_google_code(), get_app_status(), get_auth_providers(), get_me(), google_oauth_callback(), _issue_session_response(), login(), login_demo() (+21 more)

### Community 81 - "DialogProvider"
Cohesion: 0.13
Nodes (14): 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16), F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`, F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect (+6 more)

### Community 82 - "paycheques/index.ts"
Cohesion: 0.07
Nodes (53): Solution, Why This Works, PageProps, SystemBatchFileLogPage(), toId(), PageProps, SystemImportLogDetailPage(), AdminOverview (+45 more)

### Community 83 - "import-row-reconcile.ts"
Cohesion: 0.23
Nodes (10): L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, flagImportDuplicates(), importRowKey(), parseMoneyCents() (+2 more)

### Community 84 - "src/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 85 - "frontend/themes/ledger/ledger.variants.d.ts"
Cohesion: 0.40
Nodes (4): @astryxdesign/core/Badge, @astryxdesign/core/ProgressBar, BadgeVariantMap, ProgressBarVariantMap

### Community 86 - "ledger.palette.ts"
Cohesion: 0.50
Nodes (3): black, palette, white

### Community 90 - "import-dialog.tsx"
Cohesion: 0.09
Nodes (25): importPaychequesAction(), PaychequeImportResult, UndoImportBatchResult, CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind (+17 more)

### Community 91 - "allocate_cents_largest_remainder"
Cohesion: 0.22
Nodes (9): allocate_cents_largest_remainder(), Split distributable cents across active rules using the Largest Remainder…, test_lrm_parity_vectors(), Wave 3: Backend Financial Domains, DB & Benchmarks, 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Problem / Symptom, Root Cause (+1 more)

### Community 92 - "score_row"
Cohesion: 0.29
Nodes (9): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), test_oidc_negative_cases_and_score_row_non_numeric(), 28 — `score_row` Crash on Non-Numeric Extractor Money Strings, Prevention / Guardrail, Problem / Symptom, Root Cause (+1 more)

### Community 93 - "financial-and-mapper.test.ts"
Cohesion: 0.07
Nodes (38): F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L06 — Retention rate showed "100.0% retained" for untaxed contractors (+30 more)

### Community 94 - "src/models.py"
Cohesion: 0.22
Nodes (14): do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online(), AuditLog (+6 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "import_logs.py"
Cohesion: 0.15
Nodes (33): build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+25 more)

### Community 97 - "AppConfig"
Cohesion: 0.22
Nodes (4): AppConfig, field_validator, test_ocr_runtime_switch(), BaseSettings

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "auth/service.py"
Cohesion: 0.10
Nodes (33): OAuthIdentity, ImpersonatorInfo, UserResponse, authenticate_oauth_user(), authenticate_user(), build_user_response(), get_user_auth_providers(), get_user_by_email() (+25 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "requireDeveloperPage"
Cohesion: 0.12
Nodes (18): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+10 more)

### Community 105 - "10 — `.dockerignore` Omitted `.env*` and Key Files"
Cohesion: 0.33
Nodes (5): 10 — `.dockerignore` Omitted `.env*` and Key Files, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 106 - "R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`"
Cohesion: 0.25
Nodes (7): Prevention / Guardrail, Problem / Symptom, R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`, Root Cause, Solution, close(), reset()

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "2. Master Tracker"
Cohesion: 0.25
Nodes (8): 2. Master Tracker, Wave 1 — Trust & Correctness Hotfix (zero schema), Wave 2 — Payday Execution Loop, Wave 3 — Import Confidence & Batch Recovery, Wave 4 — Source Hygiene, Wave 5 — Account Ownership & Launch Readiness, Wave 6 — Nice-to-Have, Wave 7 — Close-out

### Community 109 - "12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`"
Cohesion: 0.33
Nodes (5): 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 110 - "handleImport"
Cohesion: 0.25
Nodes (8): Batch 1C — Paycheque dialog, import dialog, shell UI (`features/paycheques`, `components/`), L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, handleImport(), updateRow()

### Community 112 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.11
Nodes (18): 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml`, 6.2 `.env.production` (set `chmod 600 .env.production`, never commit) (+10 more)

### Community 113 - "ChequeMate Documentation"
Cohesion: 0.25
Nodes (8): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Deployment (`deployment/`), Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 114 - "settings/service.py"
Cohesion: 0.10
Nodes (33): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, PaychequeResponse, parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., Settings and aggregate state bounded context., get_state() (+25 more)

### Community 115 - "docs/README.md"
Cohesion: 0.28
Nodes (3): Wave 1: Infrastructure, Docker & Supply Chain, Wave 6: Solution Docs, Verification & Container Rebuild, Whole-Repo Quality & Security Review Fixes (Items 1–36)

### Community 116 - "UserMenu"
Cohesion: 0.08
Nodes (30): Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom (+22 more)

### Community 117 - "Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation"
Cohesion: 0.29
Nodes (7): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Symptoms, What Didn't Work

### Community 118 - ".amount_cents"
Cohesion: 0.51
Nodes (7): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 1. Executive Summary, 4. Data Integrity & Business Rules

### Community 119 - "U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed"
Cohesion: 0.29
Nodes (6): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed, rowStatus()

### Community 120 - "31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)"
Cohesion: 0.33
Nodes (5): 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`), Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 121 - "32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`"
Cohesion: 0.33
Nodes (5): 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 122 - "test_benchmark_batch_scores_files_and_lists_logs_with_their_batch"
Cohesion: 0.12
Nodes (12): BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored., Path, test_benchmark_batch_scores_files_and_lists_logs_with_their_batch(), test_migrate_sqlite_to_postgres_and_sequence_sync(), 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005` (+4 more)

### Community 123 - "test_vision_ocr_cheque_cross_check_and_rapidocr_fallback"
Cohesion: 0.47
Nodes (4): test_vision_ocr_cheque_cross_check_and_rapidocr_fallback(), _vision_bank_as_payer(), _vision_date_in_period_end(), _vision_match()

### Community 124 - "test_oauth_google_flow"
Cohesion: 0.17
Nodes (3): _make_rsa_jwk_and_signer(), _sign_id_token(), test_oauth_google_flow()

### Community 125 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "ErrorCode"
Cohesion: 0.53
Nodes (4): ErrorCode, StrEnum, InvalidCredentialsError, UnauthorizedError

### Community 128 - "L05 — Taxes retention bar hid contractor reserve on partial coverage"
Cohesion: 0.17
Nodes (11): L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 131 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 132 - "ledger.settings.ts"
Cohesion: 0.21
Nodes (6): ledgerTheme, ledgerTheme, ledgerSettings, ledgerTheme, ledgerPaletteRefs, @astryxdesign/theme-neutral

### Community 133 - "ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions"
Cohesion: 0.33
Nodes (5): ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 134 - "payday.ts"
Cohesion: 0.08
Nodes (47): DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, YearOption, AdminUserWorkspace, AllocationsDashboardProps, CATEGORY_LABELS, CATEGORY_OPTIONS (+39 more)

### Community 135 - "21 — `update_paycheque` Leaving Stale `import_hash`"
Cohesion: 0.33
Nodes (5): 21 — `update_paycheque` Leaving Stale `import_hash`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 136 - "database.py"
Cohesion: 0.10
Nodes (32): ensure_schema_migrations(), _exec_sql(), get_db(), init_db(), _is_in_transaction(), Any, async_sessionmaker, AsyncSession (+24 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "withYearQuery"
Cohesion: 0.12
Nodes (17): Prevention / Guardrail, Problem / Symptom, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, BackToOverviewButton(), BrandLogo(), BrandLogoProps, ADMIN_NAV_ITEMS (+9 more)

### Community 139 - "29 — Unhandled Server Action Transport Rejections in Dialogs"
Cohesion: 0.33
Nodes (5): 29 — Unhandled Server Action Transport Rejections in Dialogs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 140 - "30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses"
Cohesion: 0.33
Nodes (5): 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 141 - "R01 — Backend outage booted signed-in users to `/login`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, R01 — Backend outage booted signed-in users to `/login`, Root Cause, Solution

### Community 142 - "clean_date"
Cohesion: 0.19
Nodes (11): clean_date(), 33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, 16 — `clean_date` `IndexError` on ISO Time Strings and `datetime.time` Misparsing, Prevention / Guardrail (+3 more)

### Community 143 - "parsers.py"
Cohesion: 0.09
Nodes (42): _clean_day(), clean_hours(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns() (+34 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.33
Nodes (5): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "validate_paystub_breakdown"
Cohesion: 0.40
Nodes (3): model_validator, Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown()

### Community 146 - "ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper)"
Cohesion: 0.40
Nodes (4): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context

### Community 147 - "L09 — Server-UTC vs browser-local "today" date drift"
Cohesion: 0.33
Nodes (5): L09 — Server-UTC vs browser-local "today" date drift, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 148 - "L19 — Rule and Tax Reserve Edits Rewriting Historical Paycheque Splits"
Cohesion: 0.50
Nodes (3): L19 — Rule and Tax Reserve Edits Rewriting Historical Paycheque Splits, Prevention / Guardrail, Problem / Symptom

### Community 149 - "L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync"
Cohesion: 0.33
Nodes (5): L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 150 - "L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix"
Cohesion: 0.33
Nodes (5): L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 151 - "L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`"
Cohesion: 0.33
Nodes (5): L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 152 - "L18 — Ledger search and CSV export missed `$1,500` and breakdown fields"
Cohesion: 0.33
Nodes (5): L18 — Ledger search and CSV export missed `$1,500` and breakdown fields, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 153 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

### Community 154 - "R04 — `ExportButton` saved 401/500 JSON responses as `.csv`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, R04 — `ExportButton` saved 401/500 JSON responses as `.csv`, Root Cause, Solution

### Community 156 - "advancePayDate"
Cohesion: 0.11
Nodes (21): 3. Wave 1 — Trust & Correctness Hotfix, Batch 1A — Overview & goal math (`frontend/src/features/overview/`), Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), Batch 1E — Import/export backend correctness (`backend/src/paycheques/`), L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause (+13 more)

### Community 158 - "seed_demo_user.py"
Cohesion: 0.17
Nodes (19): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+11 more)

### Community 162 - "U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Root Cause, Solution, U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus

### Community 164 - "db.ts"
Cohesion: 0.13
Nodes (18): dynamic, proxy(), RouteContext, AllocationsPage(), PageProps, PageProps, TaxesPage(), SparkYearSpan (+10 more)

## Knowledge Gaps
- **457 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+452 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 829 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `utils.ts`, `sheet-mapper.ts`, `R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx``, `admin/service.py`, `ParsedPaychequeRow`, `parsers.py`, `(dashboard)/layout.tsx`, `DialogProvider`, `parse_upload`, `handleImport`, `import-row-reconcile.ts`, `paycheques/index.ts`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `Income & Ingestion`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Why does `Problem / Symptom` connect `allocate_cents_largest_remainder` to `CustomModel`, `paycheques/service.py`, `NotFoundError`, `withYearQuery`, `admin-inspector-view.tsx`, `admin/service.py`, `financial-and-mapper.test.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Why does `allocate_cents_largest_remainder()` connect `allocate_cents_largest_remainder` to `test_app.py`, `allocations.py`, `paycheques/service.py`, `8. Wave 6 — Nice-to-Have (F21–F26)`, `ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)`, `financial-and-mapper.test.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 62 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 62 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _457 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `OverviewDashboard` be split into smaller, more focused modules?**
  _Cohesion score 0.07184325108853411 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._