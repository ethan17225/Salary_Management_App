# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 348 files · ~534,203 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2541 nodes · 7415 edges · 167 communities (135 shown, 32 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 948 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3da8a2a8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- asyncio
- allocations.py
- paycheques/router.py
- AllocationsDashboard
- _llm_fallback_for_text
- package.json
- import-dialog.tsx
- benchmark-runs-view.tsx
- Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)
- Docker Compose backend Service
- compilerOptions
- admin/service.py
- parsers.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- _parse_upload_inner
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- test_app.py
- 2. File-by-File Refactoring Plan
- benchmarks/router.py
- extractors.py
- Source
- source-dialog.tsx
- Income & Ingestion
- PaychequeDialog
- login/page.tsx
- User
- oauth.py
- useDialogs
- U09 — Taxes hero "True spendable" violated the plain-copy ADR
- 26 — `get_admin_overview` Full-Table Python Scans
- vision_extract
- Solution
- goal-schema.ts
- _check_zip_bomb
- react
- actionError
- ensure_schema_migrations
- payday.ts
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
- benchmark-run-detail-view.tsx
- paycheques/service.py
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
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
- alias-loader.mjs
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-paycheques.ts
- benchmarks/service.py
- _reconcile_vision_withholdings
- computeAggregateAllocations
- database.py
- dependencies
- import_logs.py
- L10 — New allocation bucket `sort_order = rules.length + 1` collisions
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
- L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs
- test_remember_me_session_persistence_and_logout_all
- ChequeMate Zero-Cost Production Deployment Plan
- ChequeMate Documentation
- settings/service.py
- .validate_goals
- UserMenu
- import-log-detail-view.tsx
- .amount_cents
- src/exceptions.py
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- test_benchmark_batch_scores_files_and_lists_logs_with_their_batch
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- test_oauth_google_flow
- ADR: Multi-User Authentication & Tenant Isolation
- scripts
- app/layout.tsx
- L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- ledger.settings.ts
- paycheques/exceptions.py
- dialog-provider.tsx
- 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`
- main.py
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- withYearQuery
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- clean_date
- parse_table_with_sheets
- L01 — Overview "All years" goal compared all-year earnings against goal-years only
- L03 — Overview "Latest paycheques" ignored the selected year
- L04 — Overview "across N income sources" counted archived sources as fallback
- L09 — Server-UTC vs browser-local "today" date drift
- L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- build_export_csv
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- U01 — `.env` setup copy exposed on public login/register pages
- U08 — "Save & add another" lost focus and kept the previous pay date
- skeleton.tsx
- import_paycheques_batch
- L02 — Goal % capped at 100% and December "Needed / mo" spike
- L05 — Taxes retention bar hid contractor reserve on partial coverage
- src/themes/ledger/ledger.js
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- parse_and_log
- route.ts
- middleware.ts
- add_no_store_header

## God Nodes (most connected - your core abstractions)
1. `User` - 85 edges
2. `CustomModel` - 73 edges
3. `useDialogs()` - 65 edges
4. `next` - 63 edges
5. `react` - 61 edges
6. `@astryxdesign/core` - 52 edges
7. `UserRole` - 48 edges
8. `fmt()` - 46 edges
9. `Paycheque` - 43 edges
10. `plural()` - 42 edges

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

## Communities (167 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.10
Nodes (45): Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), Root Cause, Solution, L06 — Retention rate showed "100.0% retained" for untaxed contractors, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution (+37 more)

### Community 1 - "db_session_factory"
Cohesion: 0.25
Nodes (18): client(), db_session_factory(), dev_client(), async_sessionmaker, AsyncSession, test_auth_register_login_me_profile_and_logout(), test_auth_security_guards(), test_concurrent_allocation_cap() (+10 more)

### Community 2 - "asyncio"
Cohesion: 0.12
Nodes (31): AsyncClient, asyncio, test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_allocations_batch_rebalance_reorder_and_restore(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown(), test_csv_export_import_roundtrip_unescapes_formula_prefixes_and_ignores_tax_reserve() (+23 more)

### Community 3 - "allocations.py"
Cohesion: 0.10
Nodes (38): AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), batch_update_allocations(), BatchAllocationItem, BatchAllocationPayload (+30 more)

### Community 4 - "paycheques/router.py"
Cohesion: 0.14
Nodes (33): use_parse_runtime_config(), backfill_paycheque_splits(), bulk_complete_paycheque_splits(), create_paycheque(), delete_paycheque(), import_paycheques(), list_paycheques(), parse_paycheque_file() (+25 more)

### Community 5 - "AllocationsDashboard"
Cohesion: 0.11
Nodes (26): L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, applyAllocationPresetAction(), batchUpdateAllocationsAction(), deleteAllocationRuleAction() (+18 more)

### Community 6 - "_llm_fallback_for_text"
Cohesion: 0.17
Nodes (14): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -… (+6 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "import-dialog.tsx"
Cohesion: 0.11
Nodes (21): CORE_MAPPING_FIELDS, DOT_CLASS, fileKind(), formatSize(), ImportDialog(), applySheetOverride(), handleFile(), MONEY_FIELDS (+13 more)

### Community 9 - "benchmark-runs-view.tsx"
Cohesion: 0.18
Nodes (20): createBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog(), handleSubmit(), PruneBatchLogsDialog() (+12 more)

### Community 10 - "Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)"
Cohesion: 0.07
Nodes (28): _safe_csv_cell(), 0.1 Read first (every session), 0.2 Two work-item types, 0.3 Feature loop (spec-driven, mandatory for every `F` item), 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item), 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`), 0.6 Spec template (project flavor of the skill template), 0.7 Verification gates (run the layer you touched; all of them at wave end) (+20 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/service.py"
Cohesion: 0.10
Nodes (56): AdminContextDep, get_app_setting_rows(), Any, AsyncSession, record_audit_log(), utc_now_iso(), admin_clear_user_logs(), admin_delete_allocation_rule() (+48 more)

### Community 14 - "parsers.py"
Cohesion: 0.10
Nodes (38): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., check_row(), clean_hours(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name() (+30 more)

### Community 17 - "docs/README.md"
Cohesion: 0.08
Nodes (19): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context (+11 more)

### Community 18 - "_parse_upload_inner"
Cohesion: 0.15
Nodes (15): UnsupportedFileType, detect_mime(), parse_upload(), _parse_upload_inner(), Trust magic bytes, never the client's extension or Content-Type. The extension…, 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text, Prevention / Guardrail, Problem / Symptom (+7 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+8 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.13
Nodes (11): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 24 - "test_app.py"
Cohesion: 0.15
Nodes (22): AsyncEngine, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot() (+14 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/router.py"
Cohesion: 0.12
Nodes (28): create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep, delete (+20 more)

### Community 28 - "extractors.py"
Cohesion: 0.07
Nodes (33): _auto_crop_paper(), count_pdf_pages(), _enhance_ink_contrast(), _is_dark_background(), _ocr_engine(), ocr_text(), pdf_extract(), prepare_images() (+25 more)

### Community 29 - "Source"
Cohesion: 0.08
Nodes (42): CreatedResponse, ErrorResponse, parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind (+34 more)

### Community 30 - "source-dialog.tsx"
Cohesion: 0.13
Nodes (21): SourcesPage(), deleteSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceDialog(), deleteSrc(), submitSrc() (+13 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "PaychequeDialog"
Cohesion: 0.11
Nodes (32): L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, useThemeMode(), PaychequePrefill, ChartThemeTokens (+24 more)

### Community 33 - "login/page.tsx"
Cohesion: 0.26
Nodes (12): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), AuthCardProps, DEFAULT_AUTH_PROVIDERS, getAuthProviders (+4 more)

### Community 34 - "User"
Cohesion: 0.15
Nodes (37): StrEnum, UserRole, AuthContext, can_impersonate(), User, is_unique_violation(), NotFoundError, create_user() (+29 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (37): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+29 more)

### Community 36 - "useDialogs"
Cohesion: 0.09
Nodes (49): Solution, 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Problem / Symptom, Problem / Symptom (+41 more)

### Community 37 - "U09 — Taxes hero "True spendable" violated the plain-copy ADR"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR

### Community 38 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 39 - "vision_extract"
Cohesion: 0.13
Nodes (23): get_active_parse_config(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _try_vision_parse() (+15 more)

### Community 40 - "Solution"
Cohesion: 0.25
Nodes (6): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause, Solution, SessionExpiredError

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "react"
Cohesion: 0.08
Nodes (40): PageHeader(), PageHeaderProps, ExportButton(), handleExport(), parseFilename(), SessionErrorBanner(), AdminAuditView(), SimpleUserOption (+32 more)

### Community 44 - "actionError"
Cohesion: 0.19
Nodes (19): demoLoginAction(), loginAction(), logoutAllDevicesAction(), registerAction(), setSessionCookie(), stopImpersonationAction(), updateProfileAction(), AuthCard() (+11 more)

### Community 45 - "ensure_schema_migrations"
Cohesion: 0.15
Nodes (17): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+9 more)

### Community 46 - "payday.ts"
Cohesion: 0.07
Nodes (46): AllocationsPage(), PageProps, DashboardLayout(), dynamic, OverviewPage(), PageProps, PageProps, PaychequesPage() (+38 more)

### Community 48 - "3. Phased Implementation Plan"
Cohesion: 0.14
Nodes (13): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+5 more)

### Community 50 - "auth/schemas.py"
Cohesion: 0.19
Nodes (10): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password() (+2 more)

### Community 66 - "providers.tsx"
Cohesion: 0.21
Nodes (10): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+2 more)

### Community 67 - "AppConfig"
Cohesion: 0.09
Nodes (18): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, 1. Executive Summary & Cost Ledger, Why This Architecture Fits ChequeMate, 1.1 Configuration (`backend/src/config.py`) (+10 more)

### Community 68 - "parse_cents"
Cohesion: 0.11
Nodes (23): allocate_cents_largest_remainder(), Split distributable cents across active rules using the Largest Remainder…, Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), cents(), cents(), parse_cents() (+15 more)

### Community 69 - "benchmark-run-detail-view.tsx"
Cohesion: 0.20
Nodes (15): deleteBatchLogAction(), BenchmarkRunDetailView(), handleDelete(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), confirmDelete(), runStatusBadge() (+7 more)

### Community 70 - "paycheques/service.py"
Cohesion: 0.15
Nodes (24): _extract_sqlstate(), is_fk_violation(), _assert_owned_source(), backfill_missing_splits(), build_paycheque_splits(), bulk_complete_splits(), _commit_paycheque(), create_paycheque() (+16 more)

### Community 71 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.17
Nodes (10): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision, 7. Wave 5 — Account Ownership & Launch Readiness (F18, F19, F20), F18 — Full Account Backup + Self-Service Deletion → `docs/specs/18-account-backup-and-deletion.md`, F19 — Display Currency Preference → `docs/specs/19-display-currency-preference.md` (+2 more)

### Community 72 - "sheet-mapper.ts"
Cohesion: 0.21
Nodes (14): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell() (+6 more)

### Community 73 - "PaychequePayload"
Cohesion: 0.33
Nodes (4): PaychequePayload, Any, field_validator, model_validator

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 76 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 78 - "admin/index.ts"
Cohesion: 0.10
Nodes (35): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), SystemUsersPage(), adminClearUserLogsAction(), adminDeleteAllocationAction() (+27 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/router.py"
Cohesion: 0.10
Nodes (47): AppRuntimeConfig, default_runtime_config(), get_effective_app_config(), BaseModel, _extract_token(), get_auth_context(), get_current_user(), AuthContextDep (+39 more)

### Community 81 - "DialogProvider"
Cohesion: 0.14
Nodes (13): 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16), F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`, F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect (+5 more)

### Community 82 - "paycheques/index.ts"
Cohesion: 0.15
Nodes (21): createImportLogAction(), idSchema, pruneImportLogsAction(), revalidateLogPaths(), updateImportLogAction(), ImportLogFormDialog(), handleSubmit(), PruneImportLogsDialog() (+13 more)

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

### Community 90 - "import-paycheques.ts"
Cohesion: 0.20
Nodes (11): PaychequeImportResult, parseMoneyCents(), reconcileEditedImportRow(), warningBelongsToPatchedField(), importRowSchema, importRowsSchema, Nullable, ParsedRow (+3 more)

### Community 91 - "benchmarks/service.py"
Cohesion: 0.20
Nodes (17): BenchmarkResult, _apply_results(), create_manual_run(), delete_run(), load_manifest(), _now(), AsyncSession, Path (+9 more)

### Community 92 - "_reconcile_vision_withholdings"
Cohesion: 0.13
Nodes (13): _reconcile_vision_withholdings(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered, Consequences / Trade-offs, Context, Decision, Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem (+5 more)

### Community 93 - "computeAggregateAllocations"
Cohesion: 0.16
Nodes (14): Wave 1: Infrastructure, Docker & Supply Chain, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, Wave 6: Solution Docs, Verification & Container Rebuild, Whole-Repo Quality & Security Review Fixes (Items 1–36), 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause (+6 more)

### Community 94 - "database.py"
Cohesion: 0.09
Nodes (51): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+43 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "import_logs.py"
Cohesion: 0.18
Nodes (27): compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids(), prune_import_logs(), Any (+19 more)

### Community 97 - "L10 — New allocation bucket `sort_order = rules.length + 1` collisions"
Cohesion: 0.17
Nodes (11): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+3 more)

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "auth/service.py"
Cohesion: 0.12
Nodes (33): ErrorCode, DuplicateEmailError, InvalidCredentialsError, ImpersonatorInfo, UserResponse, authenticate_oauth_user(), authenticate_user(), build_user_response() (+25 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "requireDeveloperPage"
Cohesion: 0.09
Nodes (25): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+17 more)

### Community 105 - "10 — `.dockerignore` Omitted `.env*` and Key Files"
Cohesion: 0.33
Nodes (5): 10 — `.dockerignore` Omitted `.env*` and Key Files, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 106 - "R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`, Root Cause

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "2. Master Tracker"
Cohesion: 0.25
Nodes (8): 2. Master Tracker, Wave 1 — Trust & Correctness Hotfix (zero schema), Wave 2 — Payday Execution Loop, Wave 3 — Import Confidence & Batch Recovery, Wave 4 — Source Hygiene, Wave 5 — Account Ownership & Launch Readiness, Wave 6 — Nice-to-Have, Wave 7 — Close-out

### Community 109 - "12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`"
Cohesion: 0.33
Nodes (5): 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 110 - "L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs"
Cohesion: 0.22
Nodes (9): Batch 1C — Paycheque dialog, import dialog, shell UI (`features/paycheques`, `components/`), L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, importPaychequesAction(), handleImport() (+1 more)

### Community 111 - "test_remember_me_session_persistence_and_logout_all"
Cohesion: 0.14
Nodes (3): _make_rsa_jwk_and_signer(), _sign_id_token(), test_remember_me_session_persistence_and_logout_all()

### Community 112 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.11
Nodes (18): 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml`, 6.2 `.env.production` (set `chmod 600 .env.production`, never commit) (+10 more)

### Community 113 - "ChequeMate Documentation"
Cohesion: 0.25
Nodes (8): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Deployment (`deployment/`), Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 114 - "settings/service.py"
Cohesion: 0.16
Nodes (21): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, Settings and aggregate state bounded context., get_state(), AuthContextDep, CurrentUserDep, DBDep (+13 more)

### Community 115 - ".validate_goals"
Cohesion: 0.60
Nodes (3): _parse_goal_year(), Any, field_validator

### Community 116 - "UserMenu"
Cohesion: 0.11
Nodes (23): Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals, Root Cause, Solution, Solution, Prevention / Guardrail (+15 more)

### Community 117 - "import-log-detail-view.tsx"
Cohesion: 0.11
Nodes (28): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+20 more)

### Community 118 - ".amount_cents"
Cohesion: 0.26
Nodes (12): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 21 — `update_paycheque` Leaving Stale `import_hash`, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 119 - "src/exceptions.py"
Cohesion: 0.22
Nodes (6): FastAPI, register_exception_handlers(), fastapi_exceptions, fastapi_responses, sqlalchemy_exc, starlette_exceptions

### Community 120 - "31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)"
Cohesion: 0.33
Nodes (5): 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`), Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 121 - "32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`"
Cohesion: 0.33
Nodes (5): 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 122 - "test_benchmark_batch_scores_files_and_lists_logs_with_their_batch"
Cohesion: 0.29
Nodes (4): BenchmarkSample, field_validator, Path, test_benchmark_batch_scores_files_and_lists_logs_with_their_batch()

### Community 123 - "test_vision_ocr_cheque_cross_check_and_rapidocr_fallback"
Cohesion: 0.47
Nodes (4): test_vision_ocr_cheque_cross_check_and_rapidocr_fallback(), _vision_bank_as_payer(), _vision_date_in_period_end(), _vision_match()

### Community 124 - "test_oauth_google_flow"
Cohesion: 0.14
Nodes (6): test_oauth_google_flow(), 07 — Unverified OAuth Email Allowed to Create New Accounts, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 125 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, viewport, frontend_src_styles_globals, frontend_src_styles_layers

### Community 128 - "L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions"
Cohesion: 0.33
Nodes (6): L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, AggregateTaxSummary

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer"
Cohesion: 0.29
Nodes (6): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer, handleLogoutAll()

### Community 131 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 132 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 133 - "paycheques/exceptions.py"
Cohesion: 0.13
Nodes (15): AppError, Exception, ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge (+7 more)

### Community 134 - "dialog-provider.tsx"
Cohesion: 0.11
Nodes (39): DialogContext, DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, AllocationsDashboardProps, CATEGORY_LABELS, CATEGORY_OPTIONS, PRESET_CARDS (+31 more)

### Community 135 - "27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`"
Cohesion: 0.33
Nodes (5): 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 136 - "main.py"
Cohesion: 0.19
Nodes (14): get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), health_check(), lifespan() (+6 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "withYearQuery"
Cohesion: 0.10
Nodes (20): Solution, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, BackToOverviewButton(), ADMIN_NAV_ITEMS (+12 more)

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

### Community 143 - "parse_table_with_sheets"
Cohesion: 0.09
Nodes (34): _clean_day(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+26 more)

### Community 144 - "L01 — Overview "All years" goal compared all-year earnings against goal-years only"
Cohesion: 0.33
Nodes (5): L01 — Overview "All years" goal compared all-year earnings against goal-years only, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "L03 — Overview "Latest paycheques" ignored the selected year"
Cohesion: 0.33
Nodes (5): L03 — Overview "Latest paycheques" ignored the selected year, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 146 - "L04 — Overview "across N income sources" counted archived sources as fallback"
Cohesion: 0.33
Nodes (5): L04 — Overview "across N income sources" counted archived sources as fallback, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 147 - "L09 — Server-UTC vs browser-local "today" date drift"
Cohesion: 0.33
Nodes (5): L09 — Server-UTC vs browser-local "today" date drift, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 148 - "L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage"
Cohesion: 0.33
Nodes (5): L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 149 - "L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync"
Cohesion: 0.33
Nodes (5): L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 150 - "L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix"
Cohesion: 0.33
Nodes (5): L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 151 - "L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`"
Cohesion: 0.33
Nodes (5): L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 152 - "build_export_csv"
Cohesion: 0.11
Nodes (20): export_paycheques_csv(), list_import_pipeline_logs(), alias, ge, get, le, Query, Response (+12 more)

### Community 153 - "Scroll Layout Inside Astryx `<Dialog>`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Scroll Layout Inside Astryx `<Dialog>`, Solution

### Community 154 - "R04 — `ExportButton` saved 401/500 JSON responses as `.csv`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, R04 — `ExportButton` saved 401/500 JSON responses as `.csv`, Root Cause, Solution

### Community 155 - "U01 — `.env` setup copy exposed on public login/register pages"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U01 — `.env` setup copy exposed on public login/register pages

### Community 156 - "U08 — "Save & add another" lost focus and kept the previous pay date"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U08 — "Save & add another" lost focus and kept the previous pay date

### Community 158 - "import_paycheques_batch"
Cohesion: 0.16
Nodes (13): import_paycheques_batch(), _pick_alias(), Any, 20 — `import_paycheques_batch` Committing Orphaned `Source` and `SourceAlias` Rows, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution (+5 more)

### Community 159 - "L02 — Goal % capped at 100% and December "Needed / mo" spike"
Cohesion: 0.40
Nodes (4): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Solution

### Community 160 - "L05 — Taxes retention bar hid contractor reserve on partial coverage"
Cohesion: 0.40
Nodes (4): L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 161 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 162 - "U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Root Cause, Solution, U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus

### Community 163 - "parse_and_log"
Cohesion: 0.50
Nodes (5): compact_parse_response(), ParseResponse, parse_and_log(), Exception, Parse a file with the user's sources and save its step trace. Returns (result,…

### Community 164 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 166 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

## Knowledge Gaps
- **443 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+438 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 812 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `build_export_csv` to `withYearQuery`, `parse_cents`, `admin/service.py`, `useDialogs`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `withYearQuery` to `utils.ts`, `useDialogs`, `benchmark-run-detail-view.tsx`, `dialog-provider.tsx`, `benchmark-runs-view.tsx`, `react`, `import-log-detail-view.tsx`, `build_export_csv`, `computeAggregateAllocations`, `source-dialog.tsx`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Why does `useDialogs()` connect `useDialogs` to `PaychequeDialog`, `utils.ts`, `AllocationsDashboard`, `dialog-provider.tsx`, `benchmark-run-detail-view.tsx`, `import-dialog.tsx`, `benchmark-runs-view.tsx`, `withYearQuery`, `react`, `admin/index.ts`, `DialogProvider`, `paycheques/index.ts`, `UserMenu`, `import-log-detail-view.tsx`, `source-dialog.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 60 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 60 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _443 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09860859044162129 - nodes in this community are weakly interconnected._
- **Should `asyncio` be split into smaller, more focused modules?**
  _Cohesion score 0.12162162162162163 - nodes in this community are weakly interconnected._