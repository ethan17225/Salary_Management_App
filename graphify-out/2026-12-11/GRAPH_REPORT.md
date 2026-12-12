# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 376 files · ~554,152 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2830 nodes · 8537 edges · 170 communities (139 shown, 31 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1099 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c220166a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- async_sessionmaker
- test_app.py
- allocations.py
- DBDep
- import-log-actions.ts
- import_logs.py
- package.json
- ImportDialog
- Source
- paycheques/index.ts
- Docker Compose backend Service
- compilerOptions
- admin/router.py
- useMoney
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- _parse_upload_inner
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005`
- app/layout.tsx
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- redirectIfPureAdmin
- auth/dependencies.py
- benchmark-run-detail-view.tsx
- Income & Ingestion
- providers.tsx
- payday.ts
- plural
- oauth.py
- L10 — New allocation bucket `sort_order = rules.length + 1` collisions
- useDialogs
- GoalUpdate
- extractors.py
- ChequeMate Zero-Cost Production Deployment Plan
- batch-logs/[id]/logs/[logId]/page.tsx
- _read_sheets
- admin-inspector-view.tsx
- admin/schemas.py
- ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)
- maintenance-screen.tsx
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
- settings/service.py
- parse_cents
- admin/service.py
- paycheques/service.py
- actionError
- sheet-mapper.ts
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- SourcePayload
- .amount_cents
- admin/index.ts
- Plain copy on Taxes and Allocations
- system/schemas.py
- DialogProvider
- Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation
- L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-dialog.tsx
- import-log-detail-view.tsx
- 33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths
- skeleton.tsx
- database.py
- dependencies
- alias-loader.mjs
- BenchmarkExpected
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- User
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- init_db
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- Single-Use Password Reset Lifecycle, Reverse-Proxy Rate Limiting & Impersonation Audit Attribution
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- L01 — Overview "All years" goal compared all-year earnings against goal-years only
- L03 — Overview "Latest paycheques" ignored the selected year
- AppConfig
- CustomModel
- import-row-reconcile.ts
- L04 — Overview "across N income sources" counted archived sources as fallback
- L09 — Server-UTC vs browser-local "today" date drift
- U01 — `.env` setup copy exposed on public login/register pages
- U13 — Delete Source → Confirm → 409 Dead End
- U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- ledger.settings.ts
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- test_google_link_unlink_register_remember_and_start_flags
- score_row
- scripts
- ADR: Display Currency Preference Without FX
- financial-and-mapper.test.ts
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- auth/router.py
- R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects
- test_oauth_google_flow
- L02 — Goal % capped at 100% and December "Needed / mo" spike
- allocations-dashboard.tsx
- MonkeyPatch
- ensure_schema_migrations
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- benchmark-runs-view.tsx
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- OAuthLinkError
- parsers.py
- L21 — Sheet Mapper Silently Dropped Rows 201+
- Alembic Constraint Names Doubled by the Naming Convention
- paycheque-ledger.tsx
- U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- 36 — Cross-Repo Lean Cleanup and Deduplication
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- add_no_store_header
- U08 — "Save & add another" lost focus and kept the previous pay date
- ADR: Multi-User Authentication & Tenant Isolation
- import_paycheques_batch
- 3. Comprehensive Feature Breakdown
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- middleware.ts
- U09 — Taxes hero "True spendable" violated the plain-copy ADR
- withYearQuery
- U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer
- ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions
- ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens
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
- `Solution` --references--> `get_user_by_email()`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/service.py
- `Root Cause` --references--> `authenticate_oauth_user()`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/service.py
- `2. Pre-Flight Code & Repo Preparation (Before First Deploy)` --references--> `AppConfig`  [INFERRED]
  docs/deployment/oci-cloudflare-zero-cost-plan.md → backend/src/config.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (170 total, 31 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.08
Nodes (55): Root Cause, L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Problem / Symptom, Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label (+47 more)

### Community 1 - "async_sessionmaker"
Cohesion: 0.18
Nodes (31): create_access_token(), client(), db_session_factory(), dev_client(), _make_user(), _other_user_headers(), async_sessionmaker, AsyncSession (+23 more)

### Community 2 - "test_app.py"
Cohesion: 0.11
Nodes (43): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_allocations_batch_rebalance_reorder_and_restore(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown() (+35 more)

### Community 3 - "allocations.py"
Cohesion: 0.08
Nodes (45): AllocationPresetPayload, AllocationRule, AllocationRulePayload, AllocationsListResponse, apply_preset(), _assert_owned_sources(), _assert_scope_caps(), batch_update_allocations() (+37 more)

### Community 4 - "DBDep"
Cohesion: 0.13
Nodes (28): FileTooLarge, backfill_paycheque_splits(), delete_paycheque(), export_paycheques_csv(), export_tax_summary_csv(), list_import_pipeline_logs(), list_paycheques(), parse_paycheque_file() (+20 more)

### Community 5 - "import-log-actions.ts"
Cohesion: 0.08
Nodes (32): applyAllocationPresetAction(), batchUpdateAllocationsAction(), deleteAllocationRuleAction(), idSchema, restoreAllocationRulesAction(), saveAllocationRuleAction(), toAmountFields(), applyPresetConfirmed() (+24 more)

### Community 6 - "import_logs.py"
Cohesion: 0.18
Nodes (27): build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+19 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.19
Nodes (19): Root Cause, importPaychequesAction(), undoImportBatchAction(), formatSize(), ImportDialog(), applySheetOverride(), close(), fillMissingSource() (+11 more)

### Community 9 - "Source"
Cohesion: 0.09
Nodes (39): AppError, ConflictError, _extract_sqlstate(), is_fk_violation(), Exception, FastAPI, register_exception_handlers(), ErrorCode (+31 more)

### Community 10 - "paycheques/index.ts"
Cohesion: 0.16
Nodes (20): PageProps, SystemImportLogDetailPage(), PageProps, SystemImportLogsPage(), createImportLogAction(), pruneImportLogsAction(), revalidateLogPaths(), updateImportLogAction() (+12 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/router.py"
Cohesion: 0.16
Nodes (28): AdminContextDep, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs(), get_config() (+20 more)

### Community 14 - "useMoney"
Cohesion: 0.18
Nodes (21): Root Cause, useThemeMode(), HeroTotalCounter(), ChartThemeTokens, configureChartDefaults(), CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens() (+13 more)

### Community 17 - "docs/README.md"
Cohesion: 0.06
Nodes (22): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context (+14 more)

### Community 18 - "_parse_upload_inner"
Cohesion: 0.07
Nodes (35): UnsupportedFileType, _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, PipelineTrace (+27 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+7 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.13
Nodes (11): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+3 more)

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
Cohesion: 0.11
Nodes (44): main(), Run the labelled benchmark set through the real parse pipeline and save the…, BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs() (+36 more)

### Community 28 - "redirectIfPureAdmin"
Cohesion: 0.19
Nodes (13): AllocationsPage(), PageProps, PageProps, PaychequesPage(), SourcesPage(), PageProps, TaxesPage(), redirectIfPureAdmin() (+5 more)

### Community 29 - "auth/dependencies.py"
Cohesion: 0.06
Nodes (47): decode_access_token(), password_fingerprint(), Any, Stdlib scrypt password hashing and HS256 JWT token helpers., health_check(), get, ErrorResponse, OkResponse (+39 more)

### Community 30 - "benchmark-run-detail-view.tsx"
Cohesion: 0.20
Nodes (15): deleteBatchLogAction(), BenchmarkRunDetailView(), handleDelete(), ResultCell(), runStatusBadge(), BenchmarkRunsView(), confirmDelete(), runStatusBadge() (+7 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.12
Nodes (15): Accounts & Tenancy, Concepts, Display Currency, Flagged ambiguities, Import Batch, Import Pipeline Log, Income & Ingestion, Money to Move (+7 more)

### Community 32 - "providers.tsx"
Cohesion: 0.18
Nodes (11): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+3 more)

### Community 33 - "payday.ts"
Cohesion: 0.08
Nodes (48): Solution, dynamic, LoginPage(), dynamic, RegisterPage(), DashboardLayout(), dynamic, OAUTH_ERROR_MESSAGES (+40 more)

### Community 34 - "plural"
Cohesion: 0.16
Nodes (23): "Money to Move" Count Alignment, Local-Timezone Moved Dates, and Reactive Currency Formatting, Prevention / Guardrail, Problem / Symptom, Solution, AdminAuditView(), MoneyToMoveCard(), copyAmount(), handleMarkGroupMoved() (+15 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (35): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+27 more)

### Community 36 - "L10 — New allocation bucket `sort_order = rules.length + 1` collisions"
Cohesion: 0.15
Nodes (12): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+4 more)

### Community 37 - "useDialogs"
Cohesion: 0.12
Nodes (26): Problem / Symptom, PageHeader(), PageHeaderProps, DialogContext, useDialogs(), ExportButton(), handleExport(), parseFilename() (+18 more)

### Community 38 - "GoalUpdate"
Cohesion: 0.39
Nodes (5): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator

### Community 39 - "extractors.py"
Cohesion: 0.05
Nodes (57): get_active_parse_config(), _auto_crop_paper(), count_pdf_pages(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), _enhance_ink_contrast() (+49 more)

### Community 40 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.11
Nodes (18): 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml`, 6.2 `.env.production` (set `chmod 600 .env.production`, never commit) (+10 more)

### Community 41 - "batch-logs/[id]/logs/[logId]/page.tsx"
Cohesion: 0.36
Nodes (6): PageProps, SystemBatchFileLogPage(), toId(), PageProps, SystemBatchLogDetailPage(), getBenchmarkRunById

### Community 42 - "_read_sheets"
Cohesion: 0.10
Nodes (16): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 1: Infrastructure, Docker & Supply Chain, Wave 3: Backend Financial Domains, DB & Benchmarks, Wave 4: Import Pipeline & File Upload Security, Wave 6: Solution Docs, Verification & Container Rebuild (+8 more)

### Community 43 - "admin-inspector-view.tsx"
Cohesion: 0.09
Nodes (39): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+31 more)

### Community 44 - "admin/schemas.py"
Cohesion: 0.15
Nodes (14): AppRuntimeConfig, BaseModel, use_parse_runtime_config(), AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats, AdminSystemHealth (+6 more)

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "maintenance-screen.tsx"
Cohesion: 0.17
Nodes (11): dynamic, ForgotPasswordPage(), dynamic, ResetPasswordPage(), BrandLogo(), BrandLogoProps, BackendUnavailableScreen(), forgotPasswordAction() (+3 more)

### Community 48 - "ADR: Sign in with Google (Backend OIDC + Zero New Dependencies)"
Cohesion: 0.29
Nodes (5): ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.13
Nodes (14): 1. Codebase Audit — Exact SQLite Coupling Inventory, 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup (+6 more)

### Community 67 - "settings/service.py"
Cohesion: 0.12
Nodes (31): AllocationRuleResponse, Paycheques bounded context., Settings and aggregate state bounded context., export_account_backup(), get_state(), AuthContextDep, CurrentUserDep, DBDep (+23 more)

### Community 68 - "parse_cents"
Cohesion: 0.11
Nodes (19): Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, _reconcile_vision_withholdings(), cents(), _sanitize_llm_fields(), _sum_money_cells(), parse_cents(), Any, test_parse_cents() (+11 more)

### Community 69 - "admin/service.py"
Cohesion: 0.16
Nodes (26): default_runtime_config(), get_app_setting_rows(), _parse_bool(), Any, AsyncSession, Runtime application configuration overrides (app_settings) and audit log…, record_audit_log(), utc_now_iso() (+18 more)

### Community 70 - "paycheques/service.py"
Cohesion: 0.09
Nodes (55): allocate_cents_largest_remainder(), Source-scoped rules replace the global rules for that source when any are…, Fund fixed rules in sort order, then split the rest across percentage rules…, rules_for_source(), ErrorCode, StrEnum, CurrentUserDep, DBDep (+47 more)

### Community 71 - "actionError"
Cohesion: 0.09
Nodes (47): Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals, Root Cause, Solution, MaintenanceScreen(), handleLogout(), deleteAccountAction() (+39 more)

### Community 72 - "sheet-mapper.ts"
Cohesion: 0.18
Nodes (16): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell() (+8 more)

### Community 73 - "PaychequePayload"
Cohesion: 0.28
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "SourcePayload"
Cohesion: 0.27
Nodes (6): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., Any, field_validator, model_validator, SourcePayload

### Community 76 - ".amount_cents"
Cohesion: 0.11
Nodes (21): 4. Invariants (do not break), Paycheque, Decision, ADR: Reimbursements as a Separate Column; Clawbacks Deferred, Alternatives considered, Consequences / Trade-offs, Context, Decision (+13 more)

### Community 78 - "admin/index.ts"
Cohesion: 0.13
Nodes (28): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), idSchema, resetAdminConfigAction(), revalidateAdminAll() (+20 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "system/schemas.py"
Cohesion: 0.18
Nodes (11): Any, field_validator, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password(), Any (+3 more)

### Community 81 - "DialogProvider"
Cohesion: 0.18
Nodes (10): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect, Prevention / Guardrail, Root Cause, Solution (+2 more)

### Community 82 - "Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation"
Cohesion: 0.29
Nodes (7): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Symptoms, What Didn't Work

### Community 83 - "L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage"
Cohesion: 0.33
Nodes (5): L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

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
Nodes (23): CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind, ImportBatch, KIND_HINT, MONEY_FIELDS (+15 more)

### Community 91 - "import-log-detail-view.tsx"
Cohesion: 0.12
Nodes (28): Solution, Why This Works, AdminOverviewView(), deleteImportLogAction(), asNumber(), asString(), DEFAULT_OPEN_STEPS, ImportLogDetailView() (+20 more)

### Community 92 - "33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths"
Cohesion: 0.33
Nodes (5): 33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 94 - "database.py"
Cohesion: 0.12
Nodes (36): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+28 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 97 - "BenchmarkExpected"
Cohesion: 0.40
Nodes (3): BenchmarkExpected, field_validator, Expected first row of a sample. Only fields present in the manifest are scored.

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "User"
Cohesion: 0.08
Nodes (80): UserRole, AuthContext, can_impersonate(), get_current_user(), AuthContextDep, require_admin(), require_developer(), DuplicateEmailError (+72 more)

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

### Community 108 - "Single-Use Password Reset Lifecycle, Reverse-Proxy Rate Limiting & Impersonation Audit Attribution"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Root Cause, Single-Use Password Reset Lifecycle, Reverse-Proxy Rate Limiting & Impersonation Audit Attribution, Solution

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
Cohesion: 0.09
Nodes (18): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, 1. Executive Summary & Cost Ledger, Why This Architecture Fits ChequeMate, 1.1 Configuration (`backend/src/config.py`) (+10 more)

### Community 113 - "CustomModel"
Cohesion: 0.16
Nodes (31): CreatedResponse, CustomModel, BaseModel, bulk_complete_paycheque_splits(), bulk_paycheques_action(), create_paycheque(), import_paycheques(), prune_import_pipeline_logs() (+23 more)

### Community 114 - "import-row-reconcile.ts"
Cohesion: 0.25
Nodes (9): L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Solution, flagImportDuplicates(), importRowKey(), parseMoneyCents(), reconcileEditedImportRow() (+1 more)

### Community 115 - "L04 — Overview "across N income sources" counted archived sources as fallback"
Cohesion: 0.33
Nodes (5): L04 — Overview "across N income sources" counted archived sources as fallback, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 116 - "L09 — Server-UTC vs browser-local "today" date drift"
Cohesion: 0.40
Nodes (4): L09 — Server-UTC vs browser-local "today" date drift, Prevention / Guardrail, Problem / Symptom, Root Cause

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
Cohesion: 0.28
Nodes (5): ledgerTheme, ledgerSettings, ledgerTheme, ledgerPaletteRefs, @astryxdesign/theme-neutral

### Community 123 - "test_vision_ocr_cheque_cross_check_and_rapidocr_fallback"
Cohesion: 0.47
Nodes (4): test_vision_ocr_cheque_cross_check_and_rapidocr_fallback(), _vision_bank_as_payer(), _vision_date_in_period_end(), _vision_match()

### Community 124 - "test_google_link_unlink_register_remember_and_start_flags"
Cohesion: 0.09
Nodes (4): _make_rsa_jwk_and_signer(), _sign_id_token(), test_google_link_unlink_register_remember_and_start_flags(), test_remember_me_session_persistence_and_logout_all()

### Community 125 - "score_row"
Cohesion: 0.29
Nodes (9): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), test_oidc_negative_cases_and_score_row_non_numeric(), 28 — `score_row` Crash on Non-Numeric Extractor Money Strings, Prevention / Guardrail, Problem / Symptom, Root Cause (+1 more)

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "ADR: Display Currency Preference Without FX"
Cohesion: 0.29
Nodes (6): ADR: Display Currency Preference Without FX, Alternatives considered, Consequences / Trade-offs, Context, Decision, CurrencyProvider()

### Community 128 - "financial-and-mapper.test.ts"
Cohesion: 0.06
Nodes (56): Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, Solution, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L05 — Taxes retention bar hid contractor reserve on partial coverage (+48 more)

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "auth/router.py"
Cohesion: 0.12
Nodes (49): get_effective_app_config(), ErrorCode, StrEnum, _extract_token(), get_auth_context(), DBDep, Request, password_reset_enabled() (+41 more)

### Community 131 - "R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause

### Community 132 - "test_oauth_google_flow"
Cohesion: 0.14
Nodes (6): test_oauth_google_flow(), 07 — Unverified OAuth Email Allowed to Create New Accounts, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 133 - "L02 — Goal % capped at 100% and December "Needed / mo" spike"
Cohesion: 0.40
Nodes (4): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Solution

### Community 134 - "allocations-dashboard.tsx"
Cohesion: 0.09
Nodes (40): Solution, DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, SessionErrorBanner(), AllocationsDashboardProps, CATEGORY_LABELS, CATEGORY_OPTIONS (+32 more)

### Community 135 - "MonkeyPatch"
Cohesion: 0.16
Nodes (19): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot(), BenchmarkSample (+11 more)

### Community 136 - "ensure_schema_migrations"
Cohesion: 0.17
Nodes (19): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Rebuild a SQLite table from its ORM DDL, copying `copy_columns` across. SQLite…, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _rebuild_table_from_orm(), _table_columns() (+11 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "benchmark-runs-view.tsx"
Cohesion: 0.15
Nodes (23): PageProps, SystemBatchLogsPage(), createBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog() (+15 more)

### Community 139 - "29 — Unhandled Server Action Transport Rejections in Dialogs"
Cohesion: 0.33
Nodes (5): 29 — Unhandled Server Action Transport Rejections in Dialogs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 140 - "30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses"
Cohesion: 0.33
Nodes (5): 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 141 - "R01 — Backend outage booted signed-in users to `/login`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, R01 — Backend outage booted signed-in users to `/login`, Root Cause, Solution

### Community 142 - "OAuthLinkError"
Cohesion: 0.50
Nodes (3): OAuthLinkError, Exception, Link refused; `reason` becomes the `oauth_error` query value.

### Community 143 - "parsers.py"
Cohesion: 0.06
Nodes (76): check_row(), cents(), clean_date(), _clean_day(), clean_hours(), clean_money(), _clean_month(), _clean_text() (+68 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.40
Nodes (4): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 145 - "Alembic Constraint Names Doubled by the Naming Convention"
Cohesion: 0.33
Nodes (5): Alembic Constraint Names Doubled by the Naming Convention, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 146 - "paycheque-ledger.tsx"
Cohesion: 0.12
Nodes (17): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, bulkPaychequesAction(), DEFAULT_DIR, LedgerSort (+9 more)

### Community 147 - "U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open"
Cohesion: 0.25
Nodes (7): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open, SidebarAccountButton(), userInitials()

### Community 148 - "U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Root Cause, Solution, U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus

### Community 149 - "L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync"
Cohesion: 0.33
Nodes (5): L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 150 - "36 — Cross-Repo Lean Cleanup and Deduplication"
Cohesion: 0.50
Nodes (3): 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Root Cause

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

### Community 157 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 158 - "import_paycheques_batch"
Cohesion: 0.06
Nodes (33): import_paycheques_batch(), _pick_alias(), Any, Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, Strip a single leading apostrophe added to neutralize CSV formula prefixes., unescape_csv_cell(), validate_paystub_breakdown(), 20 — `import_paycheques_batch` Committing Orphaned `Source` and `SourceAlias` Rows (+25 more)

### Community 160 - "3. Comprehensive Feature Breakdown"
Cohesion: 0.13
Nodes (14): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3.6. Account Ownership, Auth & Accessibility, 3. Comprehensive Feature Breakdown, 5. API Reference (+6 more)

### Community 161 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 162 - "L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today"
Cohesion: 0.33
Nodes (6): L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, PaychequePrefill

### Community 164 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 166 - "U09 — Taxes hero "True spendable" violated the plain-copy ADR"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR

### Community 167 - "withYearQuery"
Cohesion: 0.07
Nodes (38): Solution, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, BackToOverviewButton(), ADMIN_NAV_ITEMS (+30 more)

### Community 169 - "U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer

### Community 172 - "ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions"
Cohesion: 0.33
Nodes (5): ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 173 - "ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens"
Cohesion: 0.33
Nodes (5): ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens, Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 178 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

## Knowledge Gaps
- **474 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+469 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 885 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `paycheques/service.py` to `financial-and-mapper.test.ts`, `DBDep`, `admin/service.py`, `withYearQuery`, `admin/router.py`, `paycheque-ledger.tsx`, `36 — Cross-Repo Lean Cleanup and Deduplication`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Why does `ImportDialog()` connect `ImportDialog` to `3. Comprehensive Feature Breakdown`, `payday.ts`, `plural`, `useDialogs`, `sheet-mapper.ts`, `paycheques/index.ts`, `useMoney`, `parsers.py`, `DialogProvider`, `_parse_upload_inner`, `import-row-reconcile.ts`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `Income & Ingestion`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `withYearQuery` to `financial-and-mapper.test.ts`, `utils.ts`, `useDialogs`, `paycheques/service.py`, `benchmark-runs-view.tsx`, `useMoney`, `paycheque-ledger.tsx`, `import-log-detail-view.tsx`, `benchmark-run-detail-view.tsx`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 72 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 72 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _474 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08157349896480331 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10857142857142857 - nodes in this community are weakly interconnected._