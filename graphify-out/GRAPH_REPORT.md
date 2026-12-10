# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 368 files · ~550,922 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2775 nodes · 8265 edges · 173 communities (142 shown, 31 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1049 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `63ded1e8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- test_app.py
- allocations.py
- benchmarks/service.py
- actions.ts
- import_logs.py
- package.json
- ImportDialog
- src/exceptions.py
- seed_demo_user.py
- Docker Compose backend Service
- compilerOptions
- admin/service.py
- parsers.py
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- migrate_sqlite_to_postgres
- 2. File-by-File Refactoring Plan
- benchmarks/router.py
- extractors.py
- Source
- SourceDialog
- Income & Ingestion
- providers.tsx
- db.ts
- payday.ts
- oauth.py
- system/router.py
- useDialogs
- 26 — `get_admin_overview` Full-Table Python Scans
- vision_extract
- ChequeMate Zero-Cost Production Deployment Plan
- import-row-reconcile.ts
- _check_zip_bomb
- system/index.ts
- _row_from_vision
- ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)
- login/page.tsx
- frontend_src_features_allocations_index_allocationsdashboard
- L10 — New allocation bucket `sort_order = rules.length + 1` collisions
- frontend_src_features_overview_index_overviewdashboard
- seed_database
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
- password_reset.py
- paycheques/service.py
- auth-actions.ts
- sheet-mapper.ts
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- SourcePayload
- .amount_cents
- admin/index.ts
- Plain copy on Taxes and Allocations
- system/schemas.py
- DialogProvider
- import-log-schema.ts
- L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-dialog.tsx
- paycheques/index.ts
- BenchmarkExpected
- allocate_cents_largest_remainder
- database.py
- dependencies
- alias-loader.mjs
- 2. Master Tracker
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
- AppConfig
- CustomModel
- L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions
- L04 — Overview "across N income sources" counted archived sources as fallback
- L09 — Server-UTC vs browser-local "today" date drift
- U01 — `.env` setup copy exposed on public login/register pages
- U13 — Delete Source → Confirm → 409 Dead End
- U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed
- 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)
- 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`
- ledger.settings.ts
- test_vision_ocr_cheque_cross_check_and_rapidocr_fallback
- test_remember_me_session_persistence_and_logout_all
- Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation
- scripts
- ADR: Display Currency Preference Without FX
- financial-and-mapper.test.ts
- system/service.py
- auth/router.py
- ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)
- ADR: Source Merge Semantics (Move, Then Delete; No Schema Change)
- L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage
- Paycheque
- L02 — Goal % capped at 100% and December "Needed / mo" spike
- ensure_schema_migrations
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- benchmark-run-detail-view.tsx
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- clean_date
- clean_money
- L21 — Sheet Mapper Silently Dropped Rows 201+
- Alembic Constraint Names Doubled by the Naming Convention
- 36 — Cross-Repo Lean Cleanup and Deduplication
- U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- unescape_csv_cell
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- add_no_store_header
- U08 — "Save & add another" lost focus and kept the previous pay date
- skeleton.tsx
- test_import_batch_atomicity_and_update_hash_reset
- Any
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- PaychequeDialog
- (dashboard)/layout.tsx
- middleware.ts
- GoalUpdate
- withYearQuery
- admin-actions.ts
- L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First
- ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens
- auth/dependencies.py
- R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects
- L05 — Taxes retention bar hid contractor reserve on partial coverage
- route.ts

## God Nodes (most connected - your core abstractions)
1. `User` - 96 edges
2. `CustomModel` - 84 edges
3. `next` - 68 edges
4. `useDialogs()` - 65 edges
5. `react` - 63 edges
6. `UserRole` - 53 edges
7. `@astryxdesign/core` - 53 edges
8. `plural()` - 50 edges
9. `BadRequestError` - 46 edges
10. `Source` - 46 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `Root Cause` --references--> `get_admin_overview()`  [INFERRED]
  docs/solutions/2026-12-09-26-admin-overview-sql-aggregation.md → backend/src/admin/service.py
- `F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md`` --references--> `allocate_cents_largest_remainder()`  [INFERRED]
  docs/plans/2026-12-product-ux-roadmap/plan.md → backend/src/allocations.py
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py
- `2. Pre-Flight Code & Repo Preparation (Before First Deploy)` --references--> `AppConfig`  [INFERRED]
  docs/deployment/oci-cloudflare-zero-cost-plan.md → backend/src/config.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (173 total, 31 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.07
Nodes (60): Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), Root Cause, L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Problem / Symptom (+52 more)

### Community 1 - "db_session_factory"
Cohesion: 0.21
Nodes (28): create_access_token(), client(), db_session_factory(), dev_client(), _make_user(), _other_user_headers(), async_sessionmaker, AsyncSession (+20 more)

### Community 2 - "test_app.py"
Cohesion: 0.12
Nodes (39): AsyncClient, asyncio, BenchmarkSample, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_benchmark_batch_scores_files_and_lists_logs_with_their_batch(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings() (+31 more)

### Community 3 - "allocations.py"
Cohesion: 0.15
Nodes (36): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), _assert_owned_sources(), _assert_scope_caps(), batch_update_allocations(), BatchAllocationItem (+28 more)

### Community 4 - "benchmarks/service.py"
Cohesion: 0.18
Nodes (22): main(), Run the labelled benchmark set through the real parse pipeline and save the…, BenchmarkRun, delete_benchmark_run(), delete, BenchmarkManifest, BenchmarkResult, _apply_results() (+14 more)

### Community 5 - "actions.ts"
Cohesion: 0.16
Nodes (18): applyAllocationPresetAction(), deleteAllocationRuleAction(), idSchema, restoreAllocationRulesAction(), saveAllocationRuleAction(), toAmountFields(), applyPresetConfirmed(), handleApplyPreset() (+10 more)

### Community 6 - "import_logs.py"
Cohesion: 0.14
Nodes (35): build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+27 more)

### Community 7 - "package.json"
Cohesion: 0.14
Nodes (13): name, private, @astryxdesign/cli, chart.js, @fontsource/inter, postcss, react-dom, tailwindcss (+5 more)

### Community 8 - "ImportDialog"
Cohesion: 0.27
Nodes (15): importPaychequesAction(), undoImportBatchAction(), ImportDialog(), applySheetOverride(), close(), fillMissingSource(), handleFiles(), handleImport() (+7 more)

### Community 9 - "src/exceptions.py"
Cohesion: 0.14
Nodes (13): _extract_sqlstate(), is_fk_violation(), FastAPI, register_exception_handlers(), health_check(), get, contextlib, fastapi_exceptions (+5 more)

### Community 10 - "seed_demo_user.py"
Cohesion: 0.19
Nodes (16): argparse, _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature. (+8 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/service.py"
Cohesion: 0.08
Nodes (65): AdminContextDep, AppRuntimeConfig, default_runtime_config(), get_active_parse_config(), get_app_setting_rows(), get_effective_app_config(), _parse_bool(), Any (+57 more)

### Community 14 - "parsers.py"
Cohesion: 0.09
Nodes (41): UnsupportedFileType, PipelineTrace, In-memory collector of ordered intermediate parser step outputs., check_row(), clean_hours(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables() (+33 more)

### Community 17 - "docs/README.md"
Cohesion: 0.06
Nodes (22): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context (+14 more)

### Community 18 - "parse_upload"
Cohesion: 0.07
Nodes (28): count_pdf_pages(), pdf_extract(), detect_mime(), parse_upload(), Trust magic bytes, never the client's extension or Content-Type. The extension…, _with_pdf_page_warning(), 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text, Prevention / Guardrail (+20 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+7 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.10
Nodes (17): prepare_images(), Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 04 — PDF Render Bitmap and Raster Image OOM DoS, Prevention / Guardrail (+9 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.13
Nodes (21): AsyncEngine, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot() (+13 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/router.py"
Cohesion: 0.17
Nodes (21): create_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep, DeveloperContextDep, ge (+13 more)

### Community 28 - "extractors.py"
Cohesion: 0.08
Nodes (30): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract(), _ocr_engine() (+22 more)

### Community 29 - "Source"
Cohesion: 0.08
Nodes (54): ConflictError, parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep (+46 more)

### Community 30 - "SourceDialog"
Cohesion: 0.19
Nodes (13): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR, deleteSourceAction(), deleteSourceAliasAction(), saveSourceAction() (+5 more)

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "providers.tsx"
Cohesion: 0.13
Nodes (15): dmMono, metadata, viewport, Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext (+7 more)

### Community 33 - "db.ts"
Cohesion: 0.10
Nodes (30): Solution, PaychequeImportResult, UndoImportBatchResult, bulkCompleteSplitsSchema, positiveIdSchema, recalculatePaychequeSplitsAction(), toggleSplitSchema, handleRecalculateSplits() (+22 more)

### Community 34 - "payday.ts"
Cohesion: 0.09
Nodes (34): PageHeader(), PageHeaderProps, DialogContext, DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, ExportButton(), handleExport() (+26 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (37): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+29 more)

### Community 36 - "system/router.py"
Cohesion: 0.22
Nodes (12): create_user(), delete_user(), list_users(), DBDep, delete, DeveloperContextDep, get, post (+4 more)

### Community 37 - "useDialogs"
Cohesion: 0.08
Nodes (50): Solution, 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Problem / Symptom, useDialogs() (+42 more)

### Community 38 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 39 - "vision_extract"
Cohesion: 0.13
Nodes (22): _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), _try_vision_parse(), 1. Where the time goes (measured) (+14 more)

### Community 40 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.11
Nodes (18): 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml`, 6.2 `.env.production` (set `chmod 600 .env.production`, never commit) (+10 more)

### Community 41 - "import-row-reconcile.ts"
Cohesion: 0.20
Nodes (12): Batch 1C — Paycheque dialog, import dialog, shell UI (`features/paycheques`, `components/`), L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, updateRow(), flagImportDuplicates() (+4 more)

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "system/index.ts"
Cohesion: 0.07
Nodes (37): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+29 more)

### Community 44 - "_row_from_vision"
Cohesion: 0.28
Nodes (8): _reconcile_vision_withholdings(), _row_from_vision(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered, Consequences / Trade-offs, Context, Decision, Solution

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "login/page.tsx"
Cohesion: 0.14
Nodes (21): Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), dynamic, ForgotPasswordPage(), dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage() (+13 more)

### Community 48 - "L10 — New allocation bucket `sort_order = rules.length + 1` collisions"
Cohesion: 0.17
Nodes (11): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+3 more)

### Community 50 - "seed_database"
Cohesion: 0.10
Nodes (24): get_db(), init_db(), async_sessionmaker, AsyncSession, seed_database(), _set_sqlite_pragma(), lifespan(), FastAPI (+16 more)

### Community 66 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 67 - "settings/service.py"
Cohesion: 0.16
Nodes (23): OkResponse, Settings and aggregate state bounded context., Setting, export_account_backup(), get_state(), AuthContextDep, CurrentUserDep, DBDep (+15 more)

### Community 68 - "parse_cents"
Cohesion: 0.10
Nodes (23): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), cents(), cents(), parse_cents(), Any, test_parse_cents() (+15 more)

### Community 69 - "password_reset.py"
Cohesion: 0.12
Nodes (21): PasswordResetToken, hash_reset_token(), _over_limit(), AsyncSession, Returns (to_email, link) to send, or None. Callers must respond identically…, request_password_reset(), reset_password(), TooManyResetRequests (+13 more)

### Community 70 - "paycheques/service.py"
Cohesion: 0.09
Nodes (53): CurrentUserDep, DBDep, description, ge, Path, valid_paycheque_id(), InvalidSourceReference, Paycheque (+45 more)

### Community 71 - "auth-actions.ts"
Cohesion: 0.07
Nodes (45): Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+37 more)

### Community 72 - "sheet-mapper.ts"
Cohesion: 0.18
Nodes (16): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell() (+8 more)

### Community 73 - "PaychequePayload"
Cohesion: 0.29
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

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
Cohesion: 0.23
Nodes (15): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), getAdminAuditLogs, getAdminConfig, getAdminOverview (+7 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "system/schemas.py"
Cohesion: 0.17
Nodes (12): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password() (+4 more)

### Community 81 - "DialogProvider"
Cohesion: 0.14
Nodes (13): 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16), F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`, F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect (+5 more)

### Community 82 - "import-log-schema.ts"
Cohesion: 0.29
Nodes (5): importLogCreateSchema, importLogUpdateSchema, optionalParser, optionalUserId, pruneImportLogsSchema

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
Cohesion: 0.09
Nodes (24): CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind, formatSize(), ImportBatch, KIND_HINT (+16 more)

### Community 91 - "paycheques/index.ts"
Cohesion: 0.08
Nodes (46): Solution, Why This Works, PageProps, SystemBatchFileLogPage(), toId(), PageProps, SystemImportLogDetailPage(), createImportLogAction() (+38 more)

### Community 92 - "BenchmarkExpected"
Cohesion: 0.40
Nodes (3): BenchmarkExpected, field_validator, Expected first row of a sample. Only fields present in the manifest are scored.

### Community 93 - "allocate_cents_largest_remainder"
Cohesion: 0.22
Nodes (9): allocate_cents_largest_remainder(), Source-scoped rules replace the global rules for that source when any are…, Fund fixed rules in sort order, then split the rest across percentage rules…, rules_for_source(), test_lrm_parity_vectors(), Decision, L19 — Rule and Tax Reserve Edits Rewriting Historical Paycheque Splits, Prevention / Guardrail (+1 more)

### Community 94 - "database.py"
Cohesion: 0.08
Nodes (24): do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online(), Idempotent SQLite -> PostgreSQL data migration CLI with checksum verification. (+16 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 97 - "2. Master Tracker"
Cohesion: 0.25
Nodes (8): 2. Master Tracker, Wave 1 — Trust & Correctness Hotfix (zero schema), Wave 2 — Payday Execution Loop, Wave 3 — Import Confidence & Batch Recovery, Wave 4 — Source Hygiene, Wave 5 — Account Ownership & Launch Readiness, Wave 6 — Nice-to-Have, Wave 7 — Close-out

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "User"
Cohesion: 0.12
Nodes (31): User, ImpersonatorInfo, authenticate_oauth_user(), authenticate_user(), build_user_response(), get_user_auth_providers(), get_user_by_email(), get_user_by_id() (+23 more)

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
Nodes (30): 0.1 Read first (every session), 0.2 Two work-item types, 0.3 Feature loop (spec-driven, mandatory for every `F` item), 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item), 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`), 0.6 Spec template (project flavor of the skill template), 0.7 Verification gates (run the layer you touched; all of them at wave end), 0.8 Commits (+22 more)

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
Nodes (16): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, 1. Executive Summary & Cost Ledger, Why This Architecture Fits ChequeMate, 01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed (+8 more)

### Community 113 - "CustomModel"
Cohesion: 0.08
Nodes (63): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, CustomModel, ErrorResponse, BaseModel, ErrorCode, StrEnum (+55 more)

### Community 114 - "L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions"
Cohesion: 0.33
Nodes (6): L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, AggregateTaxSummary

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

### Community 124 - "test_remember_me_session_persistence_and_logout_all"
Cohesion: 0.09
Nodes (5): _make_rsa_jwk_and_signer(), _sign_id_token(), test_oauth_google_flow(), test_oidc_negative_cases_and_score_row_non_numeric(), test_remember_me_session_persistence_and_logout_all()

### Community 125 - "Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation"
Cohesion: 0.29
Nodes (7): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Symptoms, What Didn't Work

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "ADR: Display Currency Preference Without FX"
Cohesion: 0.29
Nodes (6): ADR: Display Currency Preference Without FX, Alternatives considered, Consequences / Trade-offs, Context, Decision, CurrencyProvider()

### Community 128 - "financial-and-mapper.test.ts"
Cohesion: 0.07
Nodes (47): F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Solution (+39 more)

### Community 129 - "system/service.py"
Cohesion: 0.15
Nodes (31): UserRole, DuplicateEmailError, is_unique_violation(), SystemUserSummary, count_active_admins(), _count_active_admins(), create_system_user(), delete_system_user() (+23 more)

### Community 130 - "auth/router.py"
Cohesion: 0.13
Nodes (38): password_reset_enabled(), delete_me(), forgot_password(), get_app_status(), get_auth_providers(), get_me(), _issue_session_response(), login() (+30 more)

### Community 131 - "ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)"
Cohesion: 0.33
Nodes (5): ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 132 - "ADR: Source Merge Semantics (Move, Then Delete; No Schema Change)"
Cohesion: 0.33
Nodes (5): ADR: Source Merge Semantics (Move, Then Delete; No Schema Change), Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 133 - "L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage"
Cohesion: 0.33
Nodes (5): L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 134 - "Paycheque"
Cohesion: 0.12
Nodes (36): useThemeMode(), MoneyToMoveCardProps, PaychequeSplitGroup, ChartThemeTokens, configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths() (+28 more)

### Community 135 - "L02 — Goal % capped at 100% and December "Needed / mo" spike"
Cohesion: 0.40
Nodes (4): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Solution

### Community 136 - "ensure_schema_migrations"
Cohesion: 0.15
Nodes (20): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Rebuild allocation_rules from the ORM table (F21: nullable weight_bps, new…, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _rebuild_allocation_rules(), _table_columns() (+12 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "benchmark-run-detail-view.tsx"
Cohesion: 0.10
Nodes (39): PageProps, SystemBatchLogDetailPage(), createBatchLogAction(), deleteBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction() (+31 more)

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

### Community 143 - "clean_money"
Cohesion: 0.08
Nodes (37): _clean_day(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row() (+29 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.33
Nodes (5): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "Alembic Constraint Names Doubled by the Naming Convention"
Cohesion: 0.33
Nodes (5): Alembic Constraint Names Doubled by the Naming Convention, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 146 - "36 — Cross-Repo Lean Cleanup and Deduplication"
Cohesion: 0.50
Nodes (3): 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Root Cause

### Community 147 - "U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open"
Cohesion: 0.25
Nodes (7): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open, SidebarAccountButton(), userInitials()

### Community 148 - "U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Root Cause, Solution, U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus

### Community 149 - "L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync"
Cohesion: 0.33
Nodes (5): L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 150 - "unescape_csv_cell"
Cohesion: 0.25
Nodes (8): Strip a single leading apostrophe added to neutralize CSV formula prefixes., unescape_csv_cell(), test_csv_export_import_roundtrip_unescapes_formula_prefixes_and_ignores_tax_reserve(), L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 151 - "L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`"
Cohesion: 0.33
Nodes (5): L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 152 - "L18 — Ledger search and CSV export missed `$1,500` and breakdown fields"
Cohesion: 0.29
Nodes (6): test_export_csv_money_search_matches_formatted_amounts_and_breakdown(), L18 — Ledger search and CSV export missed `$1,500` and breakdown fields, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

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

### Community 158 - "test_import_batch_atomicity_and_update_hash_reset"
Cohesion: 0.29
Nodes (6): test_import_batch_atomicity_and_update_hash_reset(), 20 — `import_paycheques_batch` Committing Orphaned `Source` and `SourceAlias` Rows, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 159 - "Any"
Cohesion: 0.24
Nodes (6): AllocationRulePayload, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 160 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 162 - "PaychequeDialog"
Cohesion: 0.19
Nodes (13): L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, PaychequePrefill, deletePaychequeAction(), savePaychequeAction() (+5 more)

### Community 164 - "(dashboard)/layout.tsx"
Cohesion: 0.13
Nodes (19): AllocationsPage(), PageProps, DashboardLayout(), dynamic, OverviewPage(), PageProps, PageProps, PaychequesPage() (+11 more)

### Community 166 - "GoalUpdate"
Cohesion: 0.39
Nodes (5): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator

### Community 167 - "withYearQuery"
Cohesion: 0.09
Nodes (24): Solution, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, BackToOverviewButton() (+16 more)

### Community 168 - "admin-actions.ts"
Cohesion: 0.16
Nodes (20): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), idSchema, resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction() (+12 more)

### Community 170 - "L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First"
Cohesion: 0.29
Nodes (6): test_allocations_batch_rebalance_reorder_and_restore(), L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 173 - "ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens"
Cohesion: 0.33
Nodes (5): ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens, Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 174 - "auth/dependencies.py"
Cohesion: 0.13
Nodes (22): ErrorCode, StrEnum, AuthContext, can_impersonate(), _extract_token(), get_auth_context(), get_current_user(), AuthContextDep (+14 more)

### Community 175 - "R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause

### Community 176 - "L05 — Taxes retention bar hid contractor reserve on partial coverage"
Cohesion: 0.40
Nodes (4): L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 178 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

## Knowledge Gaps
- **482 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+477 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 870 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `(dashboard)/layout.tsx`, `useDialogs`, `sheet-mapper.ts`, `import-row-reconcile.ts`, `parsers.py`, `clean_money`, `DialogProvider`, `parse_upload`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `paycheques/index.ts`, `Income & Ingestion`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `withYearQuery` to `financial-and-mapper.test.ts`, `utils.ts`, `payday.ts`, `useDialogs`, `benchmark-run-detail-view.tsx`, `admin/service.py`, `paycheques/index.ts`, `SourceDialog`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Why does `Problem / Symptom` connect `admin/service.py` to `useDialogs`, `paycheques/service.py`, `import_logs.py`, `withYearQuery`, `36 — Cross-Repo Lean Cleanup and Deduplication`, `allocate_cents_largest_remainder`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Are the 67 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 67 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _482 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0727036676403765 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11748381128584644 - nodes in this community are weakly interconnected._