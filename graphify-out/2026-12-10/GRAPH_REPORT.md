# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 365 files · ~548,392 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2744 nodes · 8179 edges · 179 communities (148 shown, 31 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1037 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aee7ab08`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- test_app.py
- allocations.py
- DBDep
- actions.ts
- import_logs.py
- package.json
- ImportDialog
- benchmark/index.ts
- 0. How to Use This Plan (Agent Operating Protocol)
- Docker Compose backend Service
- compilerOptions
- admin/router.py
- ParsedPaychequeRow
- collections_abc
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- _parse_upload_inner
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- migrate_sqlite_to_postgres
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- _llm_fallback_for_text
- BadRequestError
- U09 — Taxes hero "True spendable" violated the plain-copy ADR
- Income & Ingestion
- overview-charts.tsx
- actionError
- source-dialog.tsx
- oauth.py
- useMoney
- plural
- admin/schemas.py
- extractors.py
- ChequeMate Zero-Cost Production Deployment Plan
- L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs
- _check_zip_bomb
- admin-inspector-view.tsx
- auth-actions.ts
- ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)
- login/page.tsx
- frontend_src_features_allocations_index_allocationsdashboard
- L10 — New allocation bucket `sort_order = rules.length + 1` collisions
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
- astryx-themes.ts
- settings/service.py
- parse_cents
- seed_demo_user.py
- paycheques/service.py
- UserMenu
- sheet-mapper.ts
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- SourcePayload
- .amount_cents
- admin/index.ts
- Plain copy on Taxes and Allocations
- auth/schemas.py
- DialogProvider
- paycheques/index.ts
- L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-dialog.tsx
- import-log-detail-view.tsx
- test_benchmark_batch_scores_files_and_lists_logs_with_their_batch
- allocate_cents_largest_remainder
- admin/service.py
- dependencies
- alias-loader.mjs
- test_oauth_google_flow
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- User
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- requireDeveloperPage
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- L01 — Overview "All years" goal compared all-year earnings against goal-years only
- L03 — Overview "Latest paycheques" ignored the selected year
- AppConfig
- CustomModel
- get_effective_app_config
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
- ADR: Multi-User Authentication & Tenant Isolation
- scripts
- ADR: Display Currency Preference Without FX
- financial-and-mapper.test.ts
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- auth/router.py
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- 8. Wave 6 — Nice-to-Have (F21–F26)
- L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage
- payday.ts
- L02 — Goal % capped at 100% and December "Needed / mo" spike
- ensure_schema_migrations
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- next
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- clean_date
- parsers.py
- L21 — Sheet Mapper Silently Dropped Rows 201+
- validate_paystub_breakdown
- db.ts
- U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- add_no_store_header
- U08 — "Save & add another" lost focus and kept the previous pay date
- skeleton.tsx
- test_import_batch_atomicity_and_update_hash_reset
- AllocationRulePayload
- ChequeMate: Strategic Salary, Tax & Income Management — Project Overview
- .validate_security_config
- paycheque-dialog.tsx
- clean_money
- (dashboard)/layout.tsx
- middleware.ts
- GoalUpdate
- DashboardShell
- AdminControlsView
- password-reset-card.tsx
- L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions
- ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens
- ErrorCode
- R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects
- L05 — Taxes retention bar hid contractor reserve on partial coverage
- 23 — Unhandled 500 on Non-ASCII OAuth `state` or Cookie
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
9. `BadRequestError` - 45 edges
10. `Paycheque` - 45 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md`` --references--> `allocate_cents_largest_remainder()`  [INFERRED]
  docs/plans/2026-12-product-ux-roadmap/plan.md → backend/src/allocations.py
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

## Communities (179 total, 31 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.10
Nodes (37): Root Cause, Problem / Symptom, Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms (+29 more)

### Community 1 - "db_session_factory"
Cohesion: 0.21
Nodes (27): create_access_token(), client(), db_session_factory(), dev_client(), _make_user(), _other_user_headers(), async_sessionmaker, AsyncSession (+19 more)

### Community 2 - "test_app.py"
Cohesion: 0.13
Nodes (38): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown(), test_csv_export_import_roundtrip_unescapes_formula_prefixes_and_ignores_tax_reserve() (+30 more)

### Community 3 - "allocations.py"
Cohesion: 0.08
Nodes (45): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), batch_update_allocations(), BatchAllocationPayload, _build_allocations_response(), create_allocation() (+37 more)

### Community 4 - "DBDep"
Cohesion: 0.13
Nodes (31): FileTooLarge, backfill_paycheque_splits(), bulk_complete_paycheque_splits(), bulk_paycheques_action(), create_paycheque(), delete_paycheque(), export_paycheques_csv(), export_tax_summary_csv() (+23 more)

### Community 5 - "actions.ts"
Cohesion: 0.24
Nodes (12): applyAllocationPresetAction(), deleteAllocationRuleAction(), idSchema, saveAllocationRuleAction(), handleDeleteRule(), handleSaveRule(), handleToggleActive(), allocationPresetSchema (+4 more)

### Community 6 - "import_logs.py"
Cohesion: 0.18
Nodes (28): build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+20 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.24
Nodes (16): Solution, importPaychequesAction(), undoImportBatchAction(), ImportDialog(), applySheetOverride(), close(), fillMissingSource(), handleFiles() (+8 more)

### Community 9 - "benchmark/index.ts"
Cohesion: 0.33
Nodes (8): PageProps, SystemBatchLogsPage(), getBenchmarkRuns, BenchmarkMiss, BenchmarkResult, BenchmarkRunDetail, BenchmarkRunSummary, ImportLogParser

### Community 10 - "0. How to Use This Plan (Agent Operating Protocol)"
Cohesion: 0.22
Nodes (9): 0.1 Read first (every session), 0.2 Two work-item types, 0.3 Feature loop (spec-driven, mandatory for every `F` item), 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item), 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`), 0.6 Spec template (project flavor of the skill template), 0.7 Verification gates (run the layer you touched; all of them at wave end), 0.8 Commits (+1 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/router.py"
Cohesion: 0.11
Nodes (40): AdminContextDep, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source(), export_audit_logs_csv(), get_audit_logs(), get_config() (+32 more)

### Community 14 - "ParsedPaychequeRow"
Cohesion: 0.10
Nodes (31): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., check_row(), clean_hours(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), is_cheque_text() (+23 more)

### Community 17 - "docs/README.md"
Cohesion: 0.07
Nodes (22): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context (+14 more)

### Community 18 - "_parse_upload_inner"
Cohesion: 0.10
Nodes (20): UnsupportedFileType, count_pdf_pages(), detect_mime(), parse_upload(), _parse_upload_inner(), Trust magic bytes, never the client's extension or Content-Type. The extension…, _with_pdf_page_warning(), 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text (+12 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (15): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+7 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.13
Nodes (11): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 08 — Unredacted Financial PII Persisted in `import_pipeline_logs`, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.19
Nodes (13): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot(), test_migrate_sqlite_to_postgres_and_sequence_sync() (+5 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.12
Nodes (39): BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias, DBDep (+31 more)

### Community 28 - "_llm_fallback_for_text"
Cohesion: 0.17
Nodes (14): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), Prevention / Guardrail (+6 more)

### Community 29 - "BadRequestError"
Cohesion: 0.08
Nodes (48): BadRequestError, ConflictError, ErrorResponse, ErrorCode, PaySchedule, StrEnum, CurrentUserDep, DBDep (+40 more)

### Community 30 - "U09 — Taxes hero "True spendable" violated the plain-copy ADR"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.12
Nodes (27): dmMono, metadata, viewport, Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext (+19 more)

### Community 33 - "actionError"
Cohesion: 0.14
Nodes (19): idSchema, updateAdminConfigSchema, UpdateGoalInput, updateGoalSchema, bulkPaychequesSchema, deletePaychequeSchema, optionalMoneySchema, SavePaychequeInput (+11 more)

### Community 34 - "source-dialog.tsx"
Cohesion: 0.16
Nodes (19): deleteSourceAction(), deleteSourceAliasAction(), mergeSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceAlias, SourceDialog() (+11 more)

### Community 35 - "oauth.py"
Cohesion: 0.13
Nodes (32): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+24 more)

### Community 36 - "useMoney"
Cohesion: 0.13
Nodes (30): Problem / Symptom, YearDropdown(), YearDropdownProps, updateGoalAction(), formatGoalInput(), GoalDialogTrigger(), GoalDialogTriggerProps, parseDraftCents() (+22 more)

### Community 37 - "plural"
Cohesion: 0.10
Nodes (30): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, AdminAuditView(), MoneyToMoveCard(), copyAmount() (+22 more)

### Community 38 - "admin/schemas.py"
Cohesion: 0.14
Nodes (15): AppRuntimeConfig, default_runtime_config(), BaseModel, use_parse_runtime_config(), AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewResponse, AdminOverviewUsersStats (+7 more)

### Community 39 - "extractors.py"
Cohesion: 0.05
Nodes (54): _auto_crop_paper(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background(), _ocr_engine() (+46 more)

### Community 40 - "ChequeMate Zero-Cost Production Deployment Plan"
Cohesion: 0.11
Nodes (18): 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance, 3.2 Lock Down Network Ingress (OCI + Host Firewall), 3. Phase 1: Provision & Harden the OCI Always Free ARM VM, 4. Phase 2: Cloudflare Tunnel & DNS (`chequemate.online`), 5. Phase 3: Cloudflare Workers AI (11B+ Vision, `\$0/mo` up to 10k Neurons/day), 6.1 `docker-compose.prod.yml`, 6.2 `.env.production` (set `chmod 600 .env.production`, never commit) (+10 more)

### Community 41 - "L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs"
Cohesion: 0.25
Nodes (7): Batch 1C — Paycheque dialog, import dialog, shell UI (`features/paycheques`, `components/`), L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, updateRow()

### Community 42 - "_check_zip_bomb"
Cohesion: 0.14
Nodes (12): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), Wave 4: Import Pipeline & File Upload Security, 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 43 - "admin-inspector-view.tsx"
Cohesion: 0.14
Nodes (27): adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction(), adminDeleteSourceAction(), AdminInspectorView(), confirmSupportAction(), handleImpersonate(), InspectorTab (+19 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.16
Nodes (21): demoLoginAction(), loginAction(), logoutAllDevicesAction(), registerAction(), setSessionCookie(), AuthCard(), handleDemoLogin(), handleSubmit() (+13 more)

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "login/page.tsx"
Cohesion: 0.22
Nodes (14): dynamic, ForgotPasswordPage(), dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), DEFAULT_AUTH_PROVIDERS (+6 more)

### Community 48 - "L10 — New allocation bucket `sort_order = rules.length + 1` collisions"
Cohesion: 0.17
Nodes (11): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+3 more)

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.14
Nodes (13): 3. Phased Implementation Plan, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Cutover Sequence, Executive Summary, Goals & Non-Goals, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script (+5 more)

### Community 66 - "astryx-themes.ts"
Cohesion: 0.32
Nodes (5): defaultThemeSlug, themes, ThemeSlug, frontend_src_themes_ledger_ledger_fonts, ledgerTheme

### Community 67 - "settings/service.py"
Cohesion: 0.14
Nodes (31): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, OkResponse, PaychequeResponse, Settings and aggregate state bounded context., Setting, export_account_backup() (+23 more)

### Community 68 - "parse_cents"
Cohesion: 0.10
Nodes (24): Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), cents(), _reconcile_vision_withholdings(), cents(), parse_cents(), Any (+16 more)

### Community 69 - "seed_demo_user.py"
Cohesion: 0.09
Nodes (33): _biweekly_dates(), _delete_user_data(), main(), AsyncSession, Create and populate a showcase demo account separate from the primary user.…, Delete a user's rows in FK-safe order (paycheques.source_id uses ON DELETE…, Create a showcase user with rich sample data covering every Payday feature., seed_demo_user() (+25 more)

### Community 70 - "paycheques/service.py"
Cohesion: 0.08
Nodes (61): add_cheque(), get_active_parse_config(), ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge (+53 more)

### Community 71 - "UserMenu"
Cohesion: 0.11
Nodes (25): Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom (+17 more)

### Community 72 - "sheet-mapper.ts"
Cohesion: 0.15
Nodes (18): 14 — Timezone Off-by-One Dates and Sign-Stripping in Sheet Mapper, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, buildRowsFromSheetOverride(), cleanDayCell(), cleanFullDateCell() (+10 more)

### Community 73 - "PaychequePayload"
Cohesion: 0.29
Nodes (5): PaychequePayload, Any, field_validator, model_validator, parse_optional_cents()

### Community 74 - "AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)"
Cohesion: 0.20
Nodes (9): 1. Knowledge base first: graphify, 2. Ponytail mode (always on, level: full), 3. Project map, 5. Skills (load when relevant), 6. Capture problems, decisions, and feature specs, 7. Verify before you say "done", 8. Git commits, AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management) (+1 more)

### Community 75 - "SourcePayload"
Cohesion: 0.27
Nodes (6): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., Any, field_validator, model_validator, SourcePayload

### Community 76 - ".amount_cents"
Cohesion: 0.26
Nodes (12): 4. Invariants (do not break), Decision, 1.3 Dialect-Safe SQLAlchemy Models, 2. Key Architectural Decisions & Trade-offs, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack, 21 — `update_paycheque` Leaving Stale `import_hash`, Prevention / Guardrail, Problem / Symptom (+4 more)

### Community 78 - "admin/index.ts"
Cohesion: 0.20
Nodes (17): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), SystemUsersPage(), getAdminAuditLogs, getAdminConfig (+9 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/schemas.py"
Cohesion: 0.15
Nodes (14): AuthProvidersResponse, ForgotPasswordPayload, PublicAppStatus, Any, field_validator, ResetPasswordPayload, UserLogin, UserRegister (+6 more)

### Community 81 - "DialogProvider"
Cohesion: 0.14
Nodes (13): 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16), F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`, F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect (+5 more)

### Community 82 - "paycheques/index.ts"
Cohesion: 0.13
Nodes (26): PageProps, SystemImportLogsPage(), createImportLogAction(), idSchema, pruneImportLogsAction(), revalidateLogPaths(), updateImportLogAction(), ImportLogFormDialog() (+18 more)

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
Cohesion: 0.10
Nodes (26): CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind, formatSize(), ImportBatch, KIND_HINT (+18 more)

### Community 91 - "import-log-detail-view.tsx"
Cohesion: 0.10
Nodes (32): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+24 more)

### Community 92 - "test_benchmark_batch_scores_files_and_lists_logs_with_their_batch"
Cohesion: 0.22
Nodes (6): BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored., Path, test_benchmark_batch_scores_files_and_lists_logs_with_their_batch()

### Community 93 - "allocate_cents_largest_remainder"
Cohesion: 0.29
Nodes (6): allocate_cents_largest_remainder(), Split distributable cents across active rules using the Largest Remainder…, test_lrm_parity_vectors(), L19 — Rule and Tax Reserve Edits Rewriting Historical Paycheque Splits, Prevention / Guardrail, Problem / Symptom

### Community 94 - "admin/service.py"
Cohesion: 0.08
Nodes (54): argparse, AsyncEngine, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline() (+46 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 97 - "test_oauth_google_flow"
Cohesion: 0.14
Nodes (6): test_oauth_google_flow(), 07 — Unverified OAuth Email Allowed to Create New Accounts, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "User"
Cohesion: 0.07
Nodes (81): Any, record_audit_log(), clear_user_logs(), delete_user_allocation_rule(), delete_user_paycheque(), delete_user_source(), revoke_all_non_admin_sessions(), UserRole (+73 more)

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

### Community 106 - "R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`, Root Cause

### Community 107 - "11 — Hardcoded Plaintext Password in `seed_demo_user.py`"
Cohesion: 0.33
Nodes (5): 11 — Hardcoded Plaintext Password in `seed_demo_user.py`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 108 - "Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)"
Cohesion: 0.10
Nodes (19): 10. Risk Register, 1. Capability Map & Build Order, 2. Master Tracker, 3. Wave 1 — Trust & Correctness Hotfix, 4. Wave 2 — Payday Execution Loop (F12, F13, F14), 6. Wave 4 — Source Hygiene (F17), 9. Out of Scope (Explicitly Skipped — do not build), Batch 1A — Overview & goal math (`frontend/src/features/overview/`) (+11 more)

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
Cohesion: 0.17
Nodes (7): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, Prevention / Guardrail, Prevention / Guardrail

### Community 113 - "CustomModel"
Cohesion: 0.17
Nodes (27): CreatedResponse, CustomModel, BaseModel, prune_import_pipeline_logs(), toggle_paycheque_split(), BackfillSplitsResponse, BulkPaychequeActionPayload, BulkPaychequeActionResponse (+19 more)

### Community 114 - "get_effective_app_config"
Cohesion: 0.17
Nodes (16): get_app_setting_rows(), get_effective_app_config(), _parse_bool(), AsyncSession, password_reset_enabled(), forgot_password(), get_app_status(), get_auth_providers() (+8 more)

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

### Community 124 - "test_remember_me_session_persistence_and_logout_all"
Cohesion: 0.13
Nodes (4): _make_rsa_jwk_and_signer(), _sign_id_token(), test_oidc_negative_cases_and_score_row_non_numeric(), test_remember_me_session_persistence_and_logout_all()

### Community 125 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "ADR: Display Currency Preference Without FX"
Cohesion: 0.29
Nodes (6): ADR: Display Currency Preference Without FX, Alternatives considered, Consequences / Trade-offs, Context, Decision, CurrencyProvider()

### Community 128 - "financial-and-mapper.test.ts"
Cohesion: 0.07
Nodes (41): Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, Solution, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause (+33 more)

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.33
Nodes (6): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canEdit()

### Community 130 - "auth/router.py"
Cohesion: 0.26
Nodes (23): delete_me(), get_me(), _issue_session_response(), login(), login_demo(), logout(), logout_all(), AuthContextDep (+15 more)

### Community 131 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 132 - "8. Wave 6 — Nice-to-Have (F21–F26)"
Cohesion: 0.11
Nodes (17): get_current_user(), ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context, Decision, 7. Wave 5 — Account Ownership & Launch Readiness (F18, F19, F20), 8. Wave 6 — Nice-to-Have (F21–F26) (+9 more)

### Community 133 - "L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage"
Cohesion: 0.33
Nodes (5): L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 134 - "payday.ts"
Cohesion: 0.10
Nodes (43): DialogContextValue, PaychequeDialogRequest, SourceDialogRequest, YearOption, AllocationsDashboardProps, CATEGORY_LABELS, CATEGORY_OPTIONS, PRESET_CARDS (+35 more)

### Community 135 - "L02 — Goal % capped at 100% and December "Needed / mo" spike"
Cohesion: 0.40
Nodes (4): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Solution

### Community 136 - "ensure_schema_migrations"
Cohesion: 0.14
Nodes (18): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _set_sqlite_pragma(), _table_columns(), _table_exists() (+10 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "next"
Cohesion: 0.06
Nodes (59): Solution, BackToOverviewButton(), BrandLogo(), BrandLogoProps, ADMIN_NAV_ITEMS, BrandHeading(), HASH_ROUTES, HashAndYearSync() (+51 more)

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
Cohesion: 0.10
Nodes (37): _clean_day(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _infer_source_name(), _is_banner_row() (+29 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.33
Nodes (5): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "validate_paystub_breakdown"
Cohesion: 0.22
Nodes (8): Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 146 - "db.ts"
Cohesion: 0.16
Nodes (13): Solution, PaychequeImportResult, UndoImportBatchResult, importRowsSchema, loginHrefWithNext(), sanitizeNextPath(), SESSION_EXPIRED_MESSAGE, FALLBACK_URLS (+5 more)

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

### Community 159 - "AllocationRulePayload"
Cohesion: 0.24
Nodes (7): AllocationRulePayload, BatchAllocationItem, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 160 - "ChequeMate: Strategic Salary, Tax & Income Management — Project Overview"
Cohesion: 0.14
Nodes (13): 2. System Architecture & Tech Stack, 3.2. Paycheques Ledger (`/paycheques`), 3.3. Gross-to-Net & Tax Intelligence (`/taxes`), 3.4. Pay-Yourself-First Allocations (`/allocations`), 3.5. Income Sources (`/sources` & `/sources/[id]`), 3. Comprehensive Feature Breakdown, 5. API Reference, 6. Directory Structure (+5 more)

### Community 161 - ".validate_security_config"
Cohesion: 0.22
Nodes (7): 1. Executive Summary & Cost Ledger, Why This Architecture Fits ChequeMate, 1.1 Configuration (`backend/src/config.py`), Phase 1 — Expand: Dual-Dialect Safe Backend Code, 35 — Defense-in-Depth Hardening (Action IDs, Login Timing, HTTPS Cookies, Migration `0005`), Problem / Symptom, Root Cause

### Community 162 - "paycheque-dialog.tsx"
Cohesion: 0.09
Nodes (29): L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail, Problem / Symptom (+21 more)

### Community 163 - "clean_money"
Cohesion: 0.28
Nodes (8): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' -> '1842.50'. Rejects negative strings unless…, _sanitize_llm_fields(), 15 — Backend `clean_money` Turning Negative Amounts into Positive Income, Problem / Symptom, Root Cause, Solution

### Community 164 - "(dashboard)/layout.tsx"
Cohesion: 0.15
Nodes (17): AllocationsPage(), PageProps, DashboardLayout(), dynamic, OverviewPage(), PageProps, PageProps, PaychequesPage() (+9 more)

### Community 166 - "GoalUpdate"
Cohesion: 0.39
Nodes (5): GoalUpdate, _parse_goal_year(), Any, field_validator, model_validator

### Community 167 - "DashboardShell"
Cohesion: 0.22
Nodes (7): Solution, Prevention / Guardrail, Problem / Symptom, Root Cause, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, DashboardShell(), SourceSparkline()

### Community 168 - "AdminControlsView"
Cohesion: 0.42
Nodes (9): resetAdminConfigAction(), revalidateAdminAll(), revokeAllNonAdminSessionsAction(), updateAdminConfigAction(), AdminControlsView(), handleReset(), handleRevokeAll(), handleSave() (+1 more)

### Community 169 - "password-reset-card.tsx"
Cohesion: 0.43
Nodes (6): dynamic, ResetPasswordPage(), forgotPasswordAction(), resetPasswordAction(), PasswordResetCard(), submit()

### Community 170 - "L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First"
Cohesion: 0.29
Nodes (6): test_allocations_batch_rebalance_reorder_and_restore(), L20 — Raising an Allocation Bucket at 100% Fails Unless Another Is Lowered First, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 171 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 172 - "ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions"
Cohesion: 0.33
Nodes (5): ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 173 - "ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens"
Cohesion: 0.33
Nodes (5): ADR: Password Reset Over Stdlib SMTP With Hashed Single-Use Tokens, Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 174 - "ErrorCode"
Cohesion: 0.50
Nodes (5): ErrorCode, StrEnum, AuthContextDep, require_admin(), require_developer()

### Community 175 - "R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause

### Community 176 - "L05 — Taxes retention bar hid contractor reserve on partial coverage"
Cohesion: 0.40
Nodes (4): L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 177 - "23 — Unhandled 500 on Non-ASCII OAuth `state` or Cookie"
Cohesion: 0.50
Nodes (3): 23 — Unhandled 500 on Non-ASCII OAuth `state` or Cookie, Prevention / Guardrail, Problem / Symptom

### Community 178 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

## Knowledge Gaps
- **475 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+470 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 858 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Problem / Symptom` connect `admin/router.py` to `financial-and-mapper.test.ts`, `DBDep`, `plural`, `paycheques/service.py`, `next`, `allocate_cents_largest_remainder`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `next` to `financial-and-mapper.test.ts`, `utils.ts`, `source-dialog.tsx`, `useMoney`, `admin/router.py`, `paycheques/index.ts`, `import-log-detail-view.tsx`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Why does `ImportDialog()` connect `ImportDialog` to `ChequeMate: Strategic Salary, Tax & Income Management — Project Overview`, `(dashboard)/layout.tsx`, `plural`, `sheet-mapper.ts`, `L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs`, `next`, `ParsedPaychequeRow`, `parsers.py`, `DialogProvider`, `_parse_upload_inner`, `paycheques/index.ts`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `Income & Ingestion`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Are the 67 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 67 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _475 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10034013605442177 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12525252525252525 - nodes in this community are weakly interconnected._