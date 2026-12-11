# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 371 files · ~556,158 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2823 nodes · 8406 edges · 176 communities (145 shown, 31 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1074 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c88257e4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- test_app.py
- allocations.py
- config.py
- AllocationsDashboard
- import_logs.py
- package.json
- ImportDialog
- src/exceptions.py
- seed_demo_user.py
- Docker Compose backend Service
- compilerOptions
- admin/service.py
- ParsedPaychequeRow
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- test_benchmark_batch_scores_files_and_lists_logs_with_their_batch
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- _llm_fallback_for_text
- sources/router.py
- source-dialog.tsx
- Income & Ingestion
- providers.tsx
- payday.ts
- react
- oauth.py
- system/router.py
- useDialogs
- 26 — `get_admin_overview` Full-Table Python Scans
- extractors.py
- ChequeMate Zero-Cost Production Deployment Plan
- L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs
- _check_zip_bomb
- system/index.ts
- typing
- ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)
- (dashboard)/layout.tsx
- frontend_src_features_allocations_index_allocationsdashboard
- paycheques/exceptions.py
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
- src/themes/ledger/ledger.js
- settings/service.py
- parse_cents
- config_service.py
- paycheques/service.py
- actionError
- sheet-mapper.ts
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- SourcePayload
- .amount_cents
- admin/index.ts
- Plain copy on Taxes and Allocations
- auth/schemas.py
- DialogProvider
- import-log-actions.ts
- L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-dialog.tsx
- paycheques/index.ts
- clean_money
- allocate_cents_largest_remainder
- migrate_sqlite_to_postgres.py
- dependencies
- alias-loader.mjs
- 8. Wave 6 — Nice-to-Have (F21–F26)
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- User
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- ChequeMate Documentation
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- L01 — Overview "All years" goal compared all-year earnings against goal-years only
- L03 — Overview "Latest paycheques" ignored the selected year
- hash_password
- CustomModel
- import-schema.ts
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
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- test_oauth_google_flow
- user-form-dialog.tsx
- Paycheque
- migrate_sqlite_to_postgres
- database.py
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- benchmark-run-detail-view.tsx
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- clean_date
- parsers.py
- L21 — Sheet Mapper Silently Dropped Rows 201+
- Alembic Constraint Names Doubled by the Naming Convention
- paycheque-ledger.tsx
- U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- main.py
- U08 — "Save & add another" lost focus and kept the previous pay date
- ADR: Multi-User Authentication & Tenant Isolation
- import_paycheques_batch
- Any
- 3. Comprehensive Feature Breakdown
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- paycheque-dialog.tsx
- Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- middleware.ts
- U09 — Taxes hero "True spendable" violated the plain-copy ADR
- withYearQuery
- admin-inspector-view.tsx
- U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer
- AppRuntimeConfig
- ADR: Fixed-Dollar Priority Buckets and Per-Source Rule Overrides
- ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions
- ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens
- system/service.py
- route.ts

## God Nodes (most connected - your core abstractions)
1. `User` - 99 edges
2. `CustomModel` - 84 edges
3. `next` - 70 edges
4. `useDialogs()` - 65 edges
5. `react` - 63 edges
6. `UserRole` - 54 edges
7. `@astryxdesign/core` - 53 edges
8. `plural()` - 50 edges
9. `BadRequestError` - 47 edges
10. `Paycheque` - 46 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `Root Cause` --references--> `get_admin_overview()`  [INFERRED]
  docs/solutions/2026-12-09-26-admin-overview-sql-aggregation.md → backend/src/admin/service.py
- `F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md`` --references--> `allocate_cents_largest_remainder()`  [INFERRED]
  docs/plans/2026-12-product-ux-roadmap/plan.md → backend/src/allocations.py
- `2. Pre-Flight Code & Repo Preparation (Before First Deploy)` --references--> `AppConfig`  [INFERRED]
  docs/deployment/oci-cloudflare-zero-cost-plan.md → backend/src/config.py
- `Decision` --references--> `ensure_schema_migrations()`  [INFERRED]
  docs/decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md → backend/src/database.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (176 total, 31 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.10
Nodes (37): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, OverviewPage(), PageProps, PageProps (+29 more)

### Community 1 - "db_session_factory"
Cohesion: 0.21
Nodes (28): create_access_token(), client(), db_session_factory(), dev_client(), _make_user(), _other_user_headers(), async_sessionmaker, AsyncSession (+20 more)

### Community 2 - "test_app.py"
Cohesion: 0.12
Nodes (41): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_allocations_batch_rebalance_reorder_and_restore(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown() (+33 more)

### Community 3 - "allocations.py"
Cohesion: 0.10
Nodes (52): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), _assert_owned_sources(), _assert_scope_caps(), batch_update_allocations(), BatchAllocationPayload (+44 more)

### Community 4 - "config.py"
Cohesion: 0.29
Nodes (6): argparse, main(), Run the labelled benchmark set through the real parse pipeline and save the…, logging, pathlib, pydantic_settings

### Community 5 - "AllocationsDashboard"
Cohesion: 0.06
Nodes (45): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom (+37 more)

### Community 6 - "import_logs.py"
Cohesion: 0.22
Nodes (20): build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+12 more)

### Community 7 - "package.json"
Cohesion: 0.14
Nodes (13): name, private, @astryxdesign/cli, chart.js, @fontsource/inter, postcss, react-dom, tailwindcss (+5 more)

### Community 8 - "ImportDialog"
Cohesion: 0.24
Nodes (16): importPaychequesAction(), undoImportBatchAction(), formatSize(), ImportDialog(), applySheetOverride(), close(), fillMissingSource(), handleFiles() (+8 more)

### Community 9 - "src/exceptions.py"
Cohesion: 0.18
Nodes (7): AppError, Exception, FastAPI, register_exception_handlers(), fastapi_exceptions, fastapi_responses, starlette_exceptions

### Community 10 - "seed_demo_user.py"
Cohesion: 0.18
Nodes (13): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+5 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/service.py"
Cohesion: 0.11
Nodes (41): AdminContextDep, get_app_setting_rows(), AsyncSession, utc_now_iso(), admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source() (+33 more)

### Community 14 - "ParsedPaychequeRow"
Cohesion: 0.11
Nodes (30): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., check_row(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text() (+22 more)

### Community 17 - "docs/README.md"
Cohesion: 0.10
Nodes (13): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context (+5 more)

### Community 18 - "parse_upload"
Cohesion: 0.07
Nodes (29): UnsupportedFileType, count_pdf_pages(), pdf_extract(), detect_mime(), parse_upload(), Trust magic bytes, never the client's extension or Content-Type. The extension…, _with_pdf_page_warning(), 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text (+21 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+8 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.13
Nodes (11): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 24 - "test_benchmark_batch_scores_files_and_lists_logs_with_their_batch"
Cohesion: 0.12
Nodes (12): BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored., Path, test_benchmark_batch_scores_files_and_lists_logs_with_their_batch(), test_migrate_sqlite_to_postgres_and_sequence_sync(), 27 — `migrate_sqlite_to_postgres.py` Drift from Alembic `0002`–`0005` (+4 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.12
Nodes (39): BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep (+31 more)

### Community 28 - "_llm_fallback_for_text"
Cohesion: 0.20
Nodes (12): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), 18 — Uncaught LLM `JSONDecodeError` or Runtime Error Discarding Deterministic PDF Parse (+4 more)

### Community 29 - "sources/router.py"
Cohesion: 0.14
Nodes (23): CreatedResponse, Sources bounded context., create_source(), delete_source(), delete_source_alias(), list_source_aliases(), list_sources(), merge_source() (+15 more)

### Community 30 - "source-dialog.tsx"
Cohesion: 0.15
Nodes (20): SessionErrorBanner(), deleteSourceAction(), deleteSourceAliasAction(), mergeSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceAlias (+12 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.12
Nodes (15): Accounts & Tenancy, Concepts, Display Currency, Flagged ambiguities, Import Batch, Import Pipeline Log, Income & Ingestion, Money to Move (+7 more)

### Community 32 - "providers.tsx"
Cohesion: 0.13
Nodes (15): dmMono, metadata, viewport, Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext (+7 more)

### Community 33 - "payday.ts"
Cohesion: 0.07
Nodes (42): idSchema, batchLogCreateSchema, batchLogUpdateSchema, optionalUserId, pruneBatchLogsSchema, UpdateGoalInput, updateGoalSchema, PaychequeImportResult (+34 more)

### Community 34 - "react"
Cohesion: 0.16
Nodes (16): PageHeader(), PageHeaderProps, DialogContext, ExportButton(), handleExport(), parseFilename(), AdminAuditView(), SimpleUserOption (+8 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (35): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+27 more)

### Community 36 - "system/router.py"
Cohesion: 0.21
Nodes (14): create_user(), delete_user(), impersonate_user(), list_users(), DBDep, delete, DeveloperContextDep, get (+6 more)

### Community 37 - "useDialogs"
Cohesion: 0.09
Nodes (52): Problem / Symptom, Problem / Symptom, Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms (+44 more)

### Community 38 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 39 - "extractors.py"
Cohesion: 0.06
Nodes (50): get_active_parse_config(), _auto_crop_paper(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background() (+42 more)

### Community 40 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.10
Nodes (20): 1. Executive Summary & Cost Ledger, 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml` (+12 more)

### Community 41 - "L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs"
Cohesion: 0.25
Nodes (7): Batch 1C — Paycheque dialog, import dialog, shell UI (`features/paycheques`, `components/`), L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, updateRow()

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "system/index.ts"
Cohesion: 0.10
Nodes (27): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+19 more)

### Community 44 - "typing"
Cohesion: 0.11
Nodes (24): AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats, AdminSystemHealth, get_admin_overview(), parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%). (+16 more)

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "(dashboard)/layout.tsx"
Cohesion: 0.10
Nodes (29): dynamic, ForgotPasswordPage(), dynamic, LoginPage(), dynamic, RegisterPage(), dynamic, ResetPasswordPage() (+21 more)

### Community 48 - "paycheques/exceptions.py"
Cohesion: 0.17
Nodes (12): ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id() (+4 more)

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.13
Nodes (14): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 1 — Expand: Dual-Dialect Safe Backend Code (+6 more)

### Community 66 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 67 - "settings/service.py"
Cohesion: 0.16
Nodes (29): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, PaychequeResponse, export_account_backup(), get_state(), AuthContextDep, CurrentUserDep (+21 more)

### Community 68 - "parse_cents"
Cohesion: 0.14
Nodes (15): cents(), _reconcile_vision_withholdings(), cents(), parse_cents(), Any, _parse_goal_year(), Any, field_validator (+7 more)

### Community 69 - "config_service.py"
Cohesion: 0.12
Nodes (21): _parse_bool(), Runtime application configuration overrides (app_settings) and audit log…, hash_reset_token(), _over_limit(), AsyncSession, Returns (to_email, link) to send, or None. Callers must respond identically…, request_password_reset(), reset_password() (+13 more)

### Community 70 - "paycheques/service.py"
Cohesion: 0.13
Nodes (43): add_cheque(), BatchHasCompletedSplitsError, InvalidSourceReference, Paycheque, PaychequeSplit, annotate_duplicate_rows(), _assert_owned_source(), backfill_missing_splits() (+35 more)

### Community 71 - "actionError"
Cohesion: 0.07
Nodes (54): Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause, Solution, Solution, Prevention / Guardrail (+46 more)

### Community 72 - "sheet-mapper.ts"
Cohesion: 0.15
Nodes (18): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell() (+10 more)

### Community 73 - "PaychequePayload"
Cohesion: 0.40
Nodes (4): PaychequePayload, Any, field_validator, parse_optional_cents()

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "SourcePayload"
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 76 - ".amount_cents"
Cohesion: 0.26
Nodes (12): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 21 — `update_paycheque` Leaving Stale `import_hash`, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 78 - "admin/index.ts"
Cohesion: 0.13
Nodes (25): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), AllocationsPage(), PageProps, PageProps (+17 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/schemas.py"
Cohesion: 0.16
Nodes (14): ForgotPasswordPayload, Any, field_validator, ResetPasswordPayload, UserLogin, UserRegister, UserUpdate, _validate_email() (+6 more)

### Community 81 - "DialogProvider"
Cohesion: 0.14
Nodes (13): 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16), F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`, F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect (+5 more)

### Community 82 - "import-log-actions.ts"
Cohesion: 0.31
Nodes (6): idSchema, importLogCreateSchema, importLogUpdateSchema, optionalParser, optionalUserId, pruneImportLogsSchema

### Community 83 - "L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported"
Cohesion: 0.33
Nodes (5): L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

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
Cohesion: 0.11
Nodes (15): Skeleton(), CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind, ImportBatch, KIND_HINT (+7 more)

### Community 91 - "paycheques/index.ts"
Cohesion: 0.08
Nodes (45): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+37 more)

### Community 92 - "clean_money"
Cohesion: 0.15
Nodes (13): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' -> '1842.50'. Rejects negative strings unless…, _sanitize_llm_fields(), 33 — Regression Suites for Frontend Pure Logic and High-Risk Backend Paths, Prevention / Guardrail, Problem / Symptom, Root Cause (+5 more)

### Community 93 - "allocate_cents_largest_remainder"
Cohesion: 0.33
Nodes (7): allocate_cents_largest_remainder(), Source-scoped rules replace the global rules for that source when any are…, Fund fixed rules in sort order, then split the rest across percentage rules…, rules_for_source(), test_lrm_parity_vectors(), Decision, Prevention / Guardrail

### Community 94 - "migrate_sqlite_to_postgres.py"
Cohesion: 0.18
Nodes (20): do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online(), Idempotent SQLite -> PostgreSQL data migration CLI with checksum verification. (+12 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 97 - "8. Wave 6 — Nice-to-Have (F21–F26)"
Cohesion: 0.13
Nodes (13): Paycheque, ADR: Reimbursements as a Separate Column; Clawbacks Deferred, Alternatives considered, Consequences / Trade-offs, Context, Decision, 8. Wave 6 — Nice-to-Have (F21–F26), F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md` (+5 more)

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "User"
Cohesion: 0.08
Nodes (50): Any, record_audit_log(), clear_user_logs(), delete_user_allocation_rule(), delete_user_paycheque(), delete_user_source(), AsyncSession, revoke_all_non_admin_sessions() (+42 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "ChequeMate Documentation"
Cohesion: 0.25
Nodes (8): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Deployment (`deployment/`), Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 105 - "10 — `.dockerignore` Omitted `.env*` and Key Files"
Cohesion: 0.33
Nodes (5): 10 — `.dockerignore` Omitted `.env*` and Key Files, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 106 - "R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`, Root Cause, Solution

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)"
Cohesion: 0.06
Nodes (32): 0.1 Read first (every session), 0.2 Two work-item types, 0.3 Feature loop (spec-driven, mandatory for every `F` item), 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item), 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`), 0.6 Spec template (project flavor of the skill template), 0.7 Verification gates (run the layer you touched; all of them at wave end), 0.8 Commits (+24 more)

### Community 109 - "12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`"
Cohesion: 0.33
Nodes (5): 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 110 - "L01 — Overview "All years" goal compared all-year earnings against goal-years only"
Cohesion: 0.33
Nodes (5): L01 — Overview "All years" goal compared all-year earnings against goal-years only, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 111 - "L03 — Overview "Latest paycheques" ignored the selected year"
Cohesion: 0.33
Nodes (5): L03 — Overview "Latest paycheques" ignored the selected year, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 112 - "hash_password"
Cohesion: 0.09
Nodes (20): hash_password(), AppConfig, field_validator, get_db(), AsyncSession, seed_database(), test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates() (+12 more)

### Community 113 - "CustomModel"
Cohesion: 0.09
Nodes (64): use_parse_runtime_config(), CustomModel, ErrorResponse, BaseModel, FileTooLarge, backfill_paycheque_splits(), bulk_complete_paycheque_splits(), bulk_paycheques_action() (+56 more)

### Community 114 - "import-schema.ts"
Cohesion: 0.20
Nodes (12): flagImportDuplicates(), importRowKey(), parseMoneyCents(), reconcileEditedImportRow(), warningBelongsToPatchedField(), importRowSchema, importRowsSchema, Nullable (+4 more)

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
Cohesion: 0.47
Nodes (3): ledgerSettings, ledgerTheme, ledgerPaletteRefs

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
Nodes (56): F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail (+48 more)

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "auth/router.py"
Cohesion: 0.14
Nodes (41): get_effective_app_config(), password_reset_enabled(), delete_me(), forgot_password(), get_app_status(), get_auth_providers(), get_me(), google_oauth_callback() (+33 more)

### Community 131 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 133 - "user-form-dialog.tsx"
Cohesion: 0.54
Nodes (7): createSystemUserAction(), revalidateSystemUsers(), revokeUserSessionsAction(), updateSystemUserAction(), UserFormDialog(), handleRevokeSessions(), handleSubmit()

### Community 134 - "Paycheque"
Cohesion: 0.12
Nodes (35): useThemeMode(), DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, AllocationsDashboardProps, MoneyToMoveCardProps, ChartThemeTokens, configureChartDefaults() (+27 more)

### Community 135 - "migrate_sqlite_to_postgres"
Cohesion: 0.43
Nodes (7): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot()

### Community 136 - "database.py"
Cohesion: 0.12
Nodes (28): AsyncEngine, normalize_database_url(), build_async_engine(), ensure_schema_migrations(), _exec_sql(), init_db(), _is_in_transaction(), Any (+20 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "benchmark-run-detail-view.tsx"
Cohesion: 0.11
Nodes (33): PageProps, SystemBatchLogsPage(), createBatchLogAction(), deleteBatchLogAction(), pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog() (+25 more)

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
Cohesion: 0.21
Nodes (11): clean_date(), _is_row_data_like(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered, Consequences / Trade-offs, Decision, 16 — `clean_date` `IndexError` on ISO Time Strings and `datetime.time` Misparsing, Prevention / Guardrail (+3 more)

### Community 143 - "parsers.py"
Cohesion: 0.10
Nodes (38): _clean_day(), clean_hours(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+30 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.33
Nodes (5): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "Alembic Constraint Names Doubled by the Naming Convention"
Cohesion: 0.33
Nodes (5): Alembic Constraint Names Doubled by the Naming Convention, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 146 - "paycheque-ledger.tsx"
Cohesion: 0.10
Nodes (20): 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Root Cause, Solution, 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause (+12 more)

### Community 147 - "U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open"
Cohesion: 0.25
Nodes (7): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open, SidebarAccountButton(), userInitials()

### Community 148 - "U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Root Cause, Solution, U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus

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

### Community 155 - "main.py"
Cohesion: 0.20
Nodes (10): add_no_store_header(), health_check(), lifespan(), FastAPI, get, Request, Response, contextlib (+2 more)

### Community 156 - "U08 — "Save & add another" lost focus and kept the previous pay date"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U08 — "Save & add another" lost focus and kept the previous pay date

### Community 157 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 158 - "import_paycheques_batch"
Cohesion: 0.10
Nodes (19): model_validator, import_paycheques_batch(), _pick_alias(), Any, Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, Strip a single leading apostrophe added to neutralize CSV formula prefixes., unescape_csv_cell(), validate_paystub_breakdown() (+11 more)

### Community 159 - "Any"
Cohesion: 0.23
Nodes (7): AllocationRulePayload, BatchAllocationItem, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 160 - "3. Comprehensive Feature Breakdown"
Cohesion: 0.13
Nodes (14): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3.6. Account Ownership, Auth & Accessibility, 3.6. Interactive Dialogs & Accessibility, 3. Comprehensive Feature Breakdown, 5. API Reference (+6 more)

### Community 161 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 162 - "paycheque-dialog.tsx"
Cohesion: 0.12
Nodes (28): Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail (+20 more)

### Community 163 - "Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean"
Cohesion: 0.33
Nodes (5): Wave 1: Infrastructure, Docker & Supply Chain, Wave 3: Backend Financial Domains, DB & Benchmarks, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, Wave 6: Solution Docs, Verification & Container Rebuild, Whole-Repo Quality & Security Review Fixes (Items 1–36)

### Community 164 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 166 - "U09 — Taxes hero "True spendable" violated the plain-copy ADR"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR

### Community 167 - "withYearQuery"
Cohesion: 0.10
Nodes (21): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, BackToOverviewButton(), ADMIN_NAV_ITEMS, BrandHeading() (+13 more)

### Community 168 - "admin-inspector-view.tsx"
Cohesion: 0.16
Nodes (22): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), idSchema, resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction() (+14 more)

### Community 169 - "U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer

### Community 170 - "AppRuntimeConfig"
Cohesion: 0.40
Nodes (3): AppRuntimeConfig, default_runtime_config(), BaseModel

### Community 171 - "ADR: Fixed-Dollar Priority Buckets and Per-Source Rule Overrides"
Cohesion: 0.40
Nodes (4): ADR: Fixed-Dollar Priority Buckets and Per-Source Rule Overrides, Alternatives considered, Consequences / Trade-offs, Context

### Community 172 - "ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions"
Cohesion: 0.40
Nodes (4): ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions, Alternatives Considered, Consequences / Trade-offs, Context

### Community 173 - "ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens"
Cohesion: 0.33
Nodes (5): ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens, Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 174 - "system/service.py"
Cohesion: 0.16
Nodes (35): ErrorCode, StrEnum, UserRole, AuthContext, can_impersonate(), _extract_token(), get_auth_context(), get_current_user() (+27 more)

### Community 178 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

## Knowledge Gaps
- **489 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+484 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 892 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `admin/service.py` to `paycheques/service.py`, `actionError`, `withYearQuery`, `CustomModel`, `paycheque-ledger.tsx`, `allocate_cents_largest_remainder`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `withYearQuery` to `financial-and-mapper.test.ts`, `utils.ts`, `react`, `Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean`, `useDialogs`, `Paycheque`, `benchmark-run-detail-view.tsx`, `admin/service.py`, `paycheque-ledger.tsx`, `paycheques/index.ts`, `source-dialog.tsx`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Why does `ImportDialog()` connect `ImportDialog` to `3. Comprehensive Feature Breakdown`, `react`, `useDialogs`, `sheet-mapper.ts`, `L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs`, `ParsedPaychequeRow`, `parsers.py`, `(dashboard)/layout.tsx`, `DialogProvider`, `parse_upload`, `import-schema.ts`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `paycheques/index.ts`, `Income & Ingestion`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Are the 70 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 70 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _489 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09506531204644413 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12234042553191489 - nodes in this community are weakly interconnected._