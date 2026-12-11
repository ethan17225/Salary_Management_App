# Graph Report - Salary_Management_App  (2026-12-11)

## Corpus Check
- 377 files · ~555,711 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2844 nodes · 8554 edges · 177 communities (145 shown, 32 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1099 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e556d081`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- async_sessionmaker
- asyncio
- allocations.py
- allocate_cents_largest_remainder
- AllocationsDashboard
- import_logs.py
- package.json
- ImportDialog
- sources/service.py
- getSystemUsers
- Docker Compose backend Service
- compilerOptions
- admin/router.py
- system/service.py
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`
- app/layout.tsx
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- (dashboard)/layout.tsx
- auth/dependencies.py
- extractors.py
- Income & Ingestion
- providers.tsx
- payday.ts
- useDialogs
- oauth.py
- ParsedPaychequeRow
- clean_date
- GoalUpdate
- vision_extract
- ChequeMate Zero-Cost Production Deployment Plan
- requireDeveloperPage
- _read_sheets
- system/index.ts
- admin/schemas.py
- ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)
- db.ts
- frontend_src_features_allocations_index_allocationsdashboard
- ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)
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
- test_password_reset_tls_race_admin_revocation_and_pruning
- paycheques/exceptions.py
- parse_cents
- User
- paycheques/service.py
- auth-actions.ts
- sheet-mapper.ts
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- SourcePayload
- .amount_cents
- react
- Plain copy on Taxes and Allocations
- Any
- DialogProvider
- ChequeMate Design System
- UserMenu
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-dialog.tsx
- paycheques/index.ts
- clean_money
- skeleton.tsx
- database.py
- dependencies
- alias-loader.mjs
- test_benchmark_batch_scores_files_and_lists_logs_with_their_batch
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- auth/service.py
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- init_db
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- logoutAction
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- L01 — Overview "All years" goal compared all-year earnings against goal-years only
- L03 — Overview "Latest paycheques" ignored the selected year
- AppConfig
- CustomModel
- import-row-reconcile.ts
- L04 — Overview "across N income sources" counted archived sources as fallback
- getUserTodayIso
- U01 — `.env` setup copy exposed on public login/register pages
- U13 — Delete Source → Confirm → 409 Dead End
- U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- ledger.settings.ts
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- test_remember_me_session_persistence_and_logout_all
- test_google_link_unlink_register_remember_and_start_flags
- scripts
- ADR: Display Currency Preference Without FX
- allocations-dashboard.tsx
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- auth/router.py
- R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects
- auth/index.ts
- L02 — Goal % capped at 100% and December "Needed / mo" spike
- dialog-provider.tsx
- test_app.py
- ensure_schema_migrations
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- benchmark-run-detail-view.tsx
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions
- parsers.py
- L21 — Sheet Mapper Silently Dropped Rows 201+
- Alembic Constraint Names Doubled by the Naming Convention
- paycheque-ledger.tsx
- U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- add_no_store_header
- U08 — "Save & add another" lost focus and kept the previous pay date
- ADR: Reimbursements as a Separate Column; Clawbacks Deferred
- import_paycheques_batch
- ADR: Source Merge Semantics (Move, Then Delete; No Schema Change)
- L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- PaychequeDialog
- src/themes/ledger/ledger.js
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- middleware.ts
- U09 — Taxes hero "True spendable" violated the plain-copy ADR
- withYearQuery
- test_paycheque_split_snapshots_immutability_and_stale_recalc
- logoutAllDevicesAction
- ADR: Fixed-Dollar Priority Buckets and Per-Source Rule Overrides
- L05 — Taxes retention bar hid contractor reserve on partial coverage
- ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions
- ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens
- Per-Scope Allocation Bucket Names and Lossless Source Merge
- password-reset-card.tsx
- route.ts

## God Nodes (most connected - your core abstractions)
1. `User` - 101 edges
2. `CustomModel` - 84 edges
3. `next` - 70 edges
4. `actionError()` - 68 edges
5. `useDialogs()` - 64 edges
6. `react` - 63 edges
7. `UserRole` - 57 edges
8. `@astryxdesign/core` - 53 edges
9. `plural()` - 50 edges
10. `Paycheque` - 47 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `Problem / Symptom` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/models.py
- `2. Pre-Flight Code & Repo Preparation (Before First Deploy)` --references--> `AppConfig`  [INFERRED]
  docs/deployment/oci-cloudflare-zero-cost-plan.md → backend/src/config.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py
- `Consequences / Trade-offs` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-12-03-google-oauth-signin.md → backend/src/database.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (177 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.13
Nodes (30): Root Cause, OverviewPage(), PageProps, YearDropdownProps, YearOption, computeOverviewYearSlice(), parseGoalsByYear(), getOverviewData (+22 more)

### Community 1 - "async_sessionmaker"
Cohesion: 0.19
Nodes (30): create_access_token(), client(), db_session_factory(), dev_client(), _make_user(), _other_user_headers(), async_sessionmaker, AsyncSession (+22 more)

### Community 2 - "asyncio"
Cohesion: 0.10
Nodes (39): AsyncClient, asyncio, test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_allocations_batch_rebalance_reorder_and_restore(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown(), test_csv_export_import_roundtrip_unescapes_formula_prefixes_and_ignores_tax_reserve() (+31 more)

### Community 3 - "allocations.py"
Cohesion: 0.08
Nodes (44): AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), _assert_owned_sources(), _assert_scope_caps(), batch_update_allocations() (+36 more)

### Community 4 - "allocate_cents_largest_remainder"
Cohesion: 0.13
Nodes (20): allocate_cents_largest_remainder(), Source-scoped rules replace the global rules for that source when any are…, Fund fixed rules in sort order, then split the rest across percentage rules…, rules_for_source(), export_paycheques_csv(), export_tax_summary_csv(), list_import_pipeline_logs(), alias (+12 more)

### Community 5 - "AllocationsDashboard"
Cohesion: 0.06
Nodes (45): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom (+37 more)

### Community 6 - "import_logs.py"
Cohesion: 0.17
Nodes (30): build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+22 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.27
Nodes (15): importPaychequesAction(), undoImportBatchAction(), ImportDialog(), applySheetOverride(), close(), fillMissingSource(), handleFiles(), handleImport() (+7 more)

### Community 9 - "sources/service.py"
Cohesion: 0.09
Nodes (45): is_fk_violation(), ErrorCode, CurrentUserDep, DBDep, description, ge, Path, valid_source_id() (+37 more)

### Community 10 - "getSystemUsers"
Cohesion: 0.15
Nodes (15): AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), PageProps, SystemBatchLogsPage(), PageProps, SystemImportLogsPage() (+7 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/router.py"
Cohesion: 0.18
Nodes (25): AdminContextDep, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs(), get_config() (+17 more)

### Community 14 - "system/service.py"
Cohesion: 0.12
Nodes (46): UserRole, AuthContext, can_impersonate(), AuthContextDep, require_admin(), require_developer(), DuplicateEmailError, register_user() (+38 more)

### Community 17 - "docs/README.md"
Cohesion: 0.07
Nodes (23): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context (+15 more)

### Community 18 - "parse_upload"
Cohesion: 0.07
Nodes (29): UnsupportedFileType, count_pdf_pages(), pdf_extract(), detect_mime(), parse_upload(), Trust magic bytes, never the client's extension or Content-Type. The extension…, _with_pdf_page_warning(), 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text (+21 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+7 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.09
Nodes (18): prepare_images(), Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 04 — PDF Render Bitmap and Raster Image OOM DoS, Prevention / Guardrail (+10 more)

### Community 24 - "27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`"
Cohesion: 0.33
Nodes (5): 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 25 - "app/layout.tsx"
Cohesion: 0.22
Nodes (5): dmMono, metadata, viewport, frontend_src_styles_globals, frontend_src_styles_layers

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.10
Nodes (45): argparse, main(), Run the labelled benchmark set through the real parse pipeline and save the…, BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs() (+37 more)

### Community 28 - "(dashboard)/layout.tsx"
Cohesion: 0.13
Nodes (22): AdminAuditPage(), DashboardLayout(), dynamic, PageProps, PaychequesPage(), PageProps, SourceDetailPage(), SourcesPage() (+14 more)

### Community 29 - "auth/dependencies.py"
Cohesion: 0.06
Nodes (49): default_runtime_config(), _parse_bool(), Runtime application configuration overrides (app_settings) and audit log…, hash_reset_token(), _over_limit(), _prune_attempts(), AsyncSession, Returns (to_email, link) to send, or None. Callers must respond identically… (+41 more)

### Community 30 - "extractors.py"
Cohesion: 0.09
Nodes (30): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract(), _ocr_engine() (+22 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.12
Nodes (15): Accounts & Tenancy, Concepts, Display Currency, Flagged ambiguities, Import Batch, Import Pipeline Log, Income & Ingestion, Money to Move (+7 more)

### Community 32 - "providers.tsx"
Cohesion: 0.19
Nodes (11): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+3 more)

### Community 33 - "payday.ts"
Cohesion: 0.08
Nodes (46): updateGoalAction(), UpdateGoalInput, updateGoalSchema, bulkCompleteSplitsSchema, positiveIdSchema, toggleSplitSchema, bulkPaychequesSchema, deletePaychequeSchema (+38 more)

### Community 34 - "useDialogs"
Cohesion: 0.09
Nodes (61): "Money to Move" Count Alignment, Local-Timezone Moved Dates, and Reactive Currency Formatting, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Problem / Symptom, Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention (+53 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (35): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+27 more)

### Community 36 - "ParsedPaychequeRow"
Cohesion: 0.12
Nodes (26): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text(), is_deposit_text() (+18 more)

### Community 37 - "clean_date"
Cohesion: 0.15
Nodes (17): clean_date(), parse_written_amount(), Convert legal cheque line ('Six hundred eleven 86/100') into '611.86'., _reconcile_vision_withholdings(), _row_from_vision(), test_cheque_preprocessing_dates_written_amount_and_sanity_guards(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered (+9 more)

### Community 38 - "GoalUpdate"
Cohesion: 0.39
Nodes (5): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator

### Community 39 - "vision_extract"
Cohesion: 0.13
Nodes (23): get_active_parse_config(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _try_vision_parse() (+15 more)

### Community 40 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.10
Nodes (20): 1. Executive Summary & Cost Ledger, 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml` (+12 more)

### Community 41 - "requireDeveloperPage"
Cohesion: 0.11
Nodes (19): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+11 more)

### Community 42 - "_read_sheets"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "system/index.ts"
Cohesion: 0.18
Nodes (19): handleImpersonate(), createSystemUserAction(), deleteSystemUserAction(), idSchema, impersonateUserAction(), revalidateSystemUsers(), revokeUserSessionsAction(), updateSystemUserAction() (+11 more)

### Community 44 - "admin/schemas.py"
Cohesion: 0.10
Nodes (33): AppRuntimeConfig, BaseModel, AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats, AdminSystemHealth, AdminUserWorkspaceResponse (+25 more)

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "db.ts"
Cohesion: 0.12
Nodes (21): dynamic, ForgotPasswordPage(), dynamic, LoginPage(), dynamic, RegisterPage(), dynamic, ResetPasswordPage() (+13 more)

### Community 48 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.40
Nodes (4): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.13
Nodes (14): 1. Codebase Audit — Exact SQLite Coupling Inventory, 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup (+6 more)

### Community 67 - "paycheques/exceptions.py"
Cohesion: 0.20
Nodes (10): ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id() (+2 more)

### Community 68 - "parse_cents"
Cohesion: 0.11
Nodes (22): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), check_row(), cents(), Apply cheque sanity guards and flag review items in exact integer cents., cents(), _sum_money_cells() (+14 more)

### Community 69 - "User"
Cohesion: 0.14
Nodes (27): get_app_setting_rows(), Any, AsyncSession, record_audit_log(), utc_now_iso(), build_audit_csv(), clear_user_logs(), delete_user_allocation_rule() (+19 more)

### Community 70 - "paycheques/service.py"
Cohesion: 0.13
Nodes (44): add_cheque(), list_allocations(), seed_database(), BatchHasCompletedSplitsError, InvalidSourceReference, Paycheque, PaychequeSplit, annotate_duplicate_rows() (+36 more)

### Community 71 - "auth-actions.ts"
Cohesion: 0.22
Nodes (12): currencySchema, deleteAccountSchema, forgotPasswordSchema, LoginInput, loginSchema, RegisterInput, registerSchema, resetPasswordSchema (+4 more)

### Community 72 - "sheet-mapper.ts"
Cohesion: 0.17
Nodes (17): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell() (+9 more)

### Community 73 - "PaychequePayload"
Cohesion: 0.40
Nodes (4): PaychequePayload, Any, field_validator, parse_optional_cents()

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "SourcePayload"
Cohesion: 0.26
Nodes (7): PaySchedule, StrEnum, SourceKind, Any, field_validator, model_validator, SourcePayload

### Community 76 - ".amount_cents"
Cohesion: 0.08
Nodes (29): 4. Invariants (do not break), Paycheque, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 1 — Expand: Dual-Dialect Safe Backend Code, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 21 — `update_paycheque` Leaving Stale `import_hash`, Prevention / Guardrail (+21 more)

### Community 78 - "react"
Cohesion: 0.08
Nodes (42): Solution, PageHeader(), PageHeaderProps, ExportButton(), handleExport(), parseFilename(), SessionErrorBanner(), adminClearUserLogsAction() (+34 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "Any"
Cohesion: 0.19
Nodes (9): Any, field_validator, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password(), Any (+1 more)

### Community 81 - "DialogProvider"
Cohesion: 0.17
Nodes (11): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect, Prevention / Guardrail, Problem / Symptom, Root Cause (+3 more)

### Community 82 - "ChequeMate Design System"
Cohesion: 0.17
Nodes (11): ChequeMate Design System, Colors, Components, Do's and Don'ts, Elevation & Depth, Layout & Spacing, Motion & Micro-interactions, Overview (+3 more)

### Community 83 - "UserMenu"
Cohesion: 0.27
Nodes (11): deleteAccountAction(), saveCurrencyAction(), stopImpersonationAction(), unlinkGoogleAction(), updateProfileAction(), UserMenu(), handleCurrency(), handleDeleteAccount() (+3 more)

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
Cohesion: 0.08
Nodes (27): PaychequeImportResult, UndoImportBatchResult, CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind, formatSize() (+19 more)

### Community 91 - "paycheques/index.ts"
Cohesion: 0.10
Nodes (40): Solution, Why This Works, createImportLogAction(), deleteImportLogAction(), idSchema, pruneImportLogsAction(), revalidateLogPaths(), updateImportLogAction() (+32 more)

### Community 92 - "clean_money"
Cohesion: 0.15
Nodes (13): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' -> '1842.50'. Rejects negative strings unless…, _sanitize_llm_fields(), 33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths, Prevention / Guardrail, Problem / Symptom, Root Cause (+5 more)

### Community 94 - "database.py"
Cohesion: 0.12
Nodes (33): do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online(), Idempotent SQLite -> PostgreSQL data migration CLI with checksum verification. (+25 more)

### Community 95 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, framer-motion, @heroicons/react, next (+4 more)

### Community 96 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 97 - "test_benchmark_batch_scores_files_and_lists_logs_with_their_batch"
Cohesion: 0.25
Nodes (5): BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored., test_benchmark_batch_scores_files_and_lists_logs_with_their_batch()

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "auth/service.py"
Cohesion: 0.07
Nodes (46): InvalidCredentialsError, UserIdentity, OAuthIdentity, ImpersonatorInfo, UserResponse, authenticate_oauth_user(), authenticate_user(), build_user_response() (+38 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "init_db"
Cohesion: 0.12
Nodes (18): AsyncEngine, get_db(), init_db(), async_sessionmaker, AsyncSession, _set_sqlite_pragma(), lifespan(), FastAPI (+10 more)

### Community 105 - "10 — `.dockerignore` Omitted `.env*` and Key Files"
Cohesion: 0.33
Nodes (5): 10 — `.dockerignore` Omitted `.env*` and Key Files, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 106 - "R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`, Root Cause, Solution

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "logoutAction"
Cohesion: 0.29
Nodes (9): Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals, Root Cause, Solution, MaintenanceScreen(), handleLogout(), logoutAction() (+1 more)

### Community 109 - "12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`"
Cohesion: 0.33
Nodes (5): 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 110 - "L01 — Overview "All years" goal compared all-year earnings against goal-years only"
Cohesion: 0.33
Nodes (5): L01 — Overview "All years" goal compared all-year earnings against goal-years only, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 111 - "L03 — Overview "Latest paycheques" ignored the selected year"
Cohesion: 0.33
Nodes (5): L03 — Overview "Latest paycheques" ignored the selected year, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 112 - "AppConfig"
Cohesion: 0.10
Nodes (16): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, Decision, 1.1 Configuration (`backend/src/config.py`), 01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed (+8 more)

### Community 113 - "CustomModel"
Cohesion: 0.11
Nodes (47): use_parse_runtime_config(), CreatedResponse, CustomModel, BaseModel, FileTooLarge, backfill_paycheque_splits(), bulk_complete_paycheque_splits(), bulk_paycheques_action() (+39 more)

### Community 114 - "import-row-reconcile.ts"
Cohesion: 0.22
Nodes (11): L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, updateRow(), flagImportDuplicates(), importRowKey() (+3 more)

### Community 115 - "L04 — Overview "across N income sources" counted archived sources as fallback"
Cohesion: 0.33
Nodes (5): L04 — Overview "across N income sources" counted archived sources as fallback, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 116 - "getUserTodayIso"
Cohesion: 0.19
Nodes (10): L09 — Server-UTC vs browser-local "today" date drift, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, AllocationsPage(), PageProps, getUserTodayIso() (+2 more)

### Community 117 - "U01 — `.env` setup copy exposed on public login/register pages"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U01 — `.env` setup copy exposed on public login/register pages

### Community 118 - "U13 — Delete Source → Confirm → 409 Dead End"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U13 — Delete Source → Confirm → 409 Dead End

### Community 119 - "U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed"
Cohesion: 0.29
Nodes (6): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed, rowStatus()

### Community 120 - "31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)"
Cohesion: 0.33
Nodes (5): 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`), Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 121 - "32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`"
Cohesion: 0.33
Nodes (5): 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 122 - "ledger.settings.ts"
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

### Community 123 - "test_vision_ocr_cheque_cross_check_and_rapidocr_fallback"
Cohesion: 0.47
Nodes (4): test_vision_ocr_cheque_cross_check_and_rapidocr_fallback(), _vision_bank_as_payer(), _vision_date_in_period_end(), _vision_match()

### Community 124 - "test_remember_me_session_persistence_and_logout_all"
Cohesion: 0.09
Nodes (5): _make_rsa_jwk_and_signer(), _sign_id_token(), test_oauth_google_flow(), test_oidc_negative_cases_and_score_row_non_numeric(), test_remember_me_session_persistence_and_logout_all()

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "ADR: Display Currency Preference Without FX"
Cohesion: 0.29
Nodes (6): ADR: Display Currency Preference Without FX, Alternatives considered, Consequences / Trade-offs, Context, Decision, CurrencyProvider()

### Community 128 - "allocations-dashboard.tsx"
Cohesion: 0.07
Nodes (48): Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Solution, L06 — Retention rate showed "100.0% retained" for untaxed contractors (+40 more)

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "auth/router.py"
Cohesion: 0.12
Nodes (48): get_effective_app_config(), ErrorCode, StrEnum, _extract_token(), get_auth_context(), DBDep, Request, password_reset_enabled() (+40 more)

### Community 131 - "R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause

### Community 132 - "auth/index.ts"
Cohesion: 0.44
Nodes (7): demoLoginAction(), loginAction(), registerAction(), AuthCard(), handleDemoLogin(), handleSubmit(), setSessionCookie()

### Community 133 - "L02 — Goal % capped at 100% and December "Needed / mo" spike"
Cohesion: 0.40
Nodes (4): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Solution

### Community 134 - "dialog-provider.tsx"
Cohesion: 0.12
Nodes (27): DialogContext, DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, AllocationsDashboardProps, MoneyToMoveCardProps, ChartThemeTokens, CumulativeChartProps (+19 more)

### Community 135 - "test_app.py"
Cohesion: 0.18
Nodes (19): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot(), normalize_database_url() (+11 more)

### Community 136 - "ensure_schema_migrations"
Cohesion: 0.17
Nodes (19): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Rebuild a SQLite table from its ORM DDL, copying `copy_columns` across. SQLite…, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _rebuild_table_from_orm(), _table_columns() (+11 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "benchmark-run-detail-view.tsx"
Cohesion: 0.08
Nodes (42): updateAdminConfigSchema, createBatchLogAction(), deleteBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog() (+34 more)

### Community 139 - "29 — Unhandled Server Action Transport Rejections in Dialogs"
Cohesion: 0.33
Nodes (5): 29 — Unhandled Server Action Transport Rejections in Dialogs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 140 - "30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses"
Cohesion: 0.33
Nodes (5): 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 141 - "R01 — Backend outage booted signed-in users to `/login`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, R01 — Backend outage booted signed-in users to `/login`, Root Cause, Solution

### Community 142 - "L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions"
Cohesion: 0.33
Nodes (6): L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, AggregateTaxSummary

### Community 143 - "parsers.py"
Cohesion: 0.09
Nodes (39): _clean_day(), clean_hours(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+31 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.33
Nodes (5): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "Alembic Constraint Names Doubled by the Naming Convention"
Cohesion: 0.33
Nodes (5): Alembic Constraint Names Doubled by the Naming Convention, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 146 - "paycheque-ledger.tsx"
Cohesion: 0.11
Nodes (19): Solution, 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, bulkPaychequesAction(), DEFAULT_DIR (+11 more)

### Community 147 - "U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open"
Cohesion: 0.25
Nodes (7): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open, SidebarAccountButton(), userInitials()

### Community 148 - "U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Root Cause, Solution, U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus

### Community 149 - "L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync"
Cohesion: 0.33
Nodes (5): L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 150 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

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

### Community 155 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 156 - "U08 — "Save & add another" lost focus and kept the previous pay date"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U08 — "Save & add another" lost focus and kept the previous pay date

### Community 157 - "ADR: Reimbursements as a Separate Column; Clawbacks Deferred"
Cohesion: 0.33
Nodes (5): ADR: Reimbursements as a Separate Column; Clawbacks Deferred, Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 158 - "import_paycheques_batch"
Cohesion: 0.10
Nodes (20): model_validator, import_paycheques_batch(), _pick_alias(), Any, parse_tax_reserve_bps(), Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, Validates range 0 <= bps <= 6000 (0% to 60%)., Strip a single leading apostrophe added to neutralize CSV formula prefixes. (+12 more)

### Community 159 - "ADR: Source Merge Semantics (Move, Then Delete; No Schema Change)"
Cohesion: 0.33
Nodes (5): ADR: Source Merge Semantics (Move, Then Delete; No Schema Change), Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 160 - "L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported"
Cohesion: 0.33
Nodes (5): L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 161 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 162 - "PaychequeDialog"
Cohesion: 0.11
Nodes (27): L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail, Problem / Symptom (+19 more)

### Community 163 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 164 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 166 - "U09 — Taxes hero "True spendable" violated the plain-copy ADR"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR

### Community 167 - "withYearQuery"
Cohesion: 0.08
Nodes (25): Solution, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, BackToOverviewButton(), BrandLogo() (+17 more)

### Community 168 - "test_paycheque_split_snapshots_immutability_and_stale_recalc"
Cohesion: 0.40
Nodes (4): test_paycheque_split_snapshots_immutability_and_stale_recalc(), L19 — Rule and Tax Reserve Edits Rewriting Historical Paycheque Splits, Prevention / Guardrail, Problem / Symptom

### Community 169 - "logoutAllDevicesAction"
Cohesion: 0.25
Nodes (7): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer, logoutAllDevicesAction(), handleLogoutAll()

### Community 170 - "ADR: Fixed-Dollar Priority Buckets and Per-Source Rule Overrides"
Cohesion: 0.40
Nodes (4): ADR: Fixed-Dollar Priority Buckets and Per-Source Rule Overrides, Alternatives considered, Consequences / Trade-offs, Context

### Community 171 - "L05 — Taxes retention bar hid contractor reserve on partial coverage"
Cohesion: 0.40
Nodes (4): L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 172 - "ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions"
Cohesion: 0.33
Nodes (5): ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 173 - "ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens"
Cohesion: 0.33
Nodes (5): ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens, Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 174 - "Per-Scope Allocation Bucket Names and Lossless Source Merge"
Cohesion: 0.40
Nodes (4): Per-Scope Allocation Bucket Names and Lossless Source Merge, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 175 - "password-reset-card.tsx"
Cohesion: 0.80
Nodes (4): forgotPasswordAction(), resetPasswordAction(), PasswordResetCard(), submit()

### Community 178 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

## Knowledge Gaps
- **485 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+480 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 897 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `allocate_cents_largest_remainder` to `User`, `paycheques/service.py`, `withYearQuery`, `admin/router.py`, `paycheque-ledger.tsx`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Why does `ImportDialog()` connect `ImportDialog` to `useDialogs`, `ParsedPaychequeRow`, `sheet-mapper.ts`, `.amount_cents`, `parsers.py`, `DialogProvider`, `parse_upload`, `import-row-reconcile.ts`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `paycheques/index.ts`, `(dashboard)/layout.tsx`, `Income & Ingestion`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `withYearQuery` to `allocations-dashboard.tsx`, `payday.ts`, `useDialogs`, `utils.ts`, `allocate_cents_largest_remainder`, `dialog-provider.tsx`, `benchmark-run-detail-view.tsx`, `react`, `paycheque-ledger.tsx`, `paycheques/index.ts`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Are the 72 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 72 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _485 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12896405919661733 - nodes in this community are weakly interconnected._
- **Should `asyncio` be split into smaller, more focused modules?**
  _Cohesion score 0.10101010101010101 - nodes in this community are weakly interconnected._