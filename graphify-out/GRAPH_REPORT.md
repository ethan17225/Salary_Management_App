# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 359 files · ~544,300 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2678 nodes · 7921 edges · 164 communities (132 shown, 32 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1010 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3a8a6329`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- test_app.py
- create_allocation
- CustomModel
- allocations-dashboard.tsx
- import_logs.py
- package.json
- ImportDialog
- benchmark-run-detail-view.tsx
- 0. How to Use This Plan (Agent Operating Protocol)
- Docker Compose backend Service
- compilerOptions
- admin/router.py
- ParsedPaychequeRow
- 0005_roles_admin_audit.py
- frontend_src_features_overview_index_getoverviewdata
- docs/README.md
- parse_upload
- ChequeMate — Strategic Salary, Tax & Income Management
- src/__init__.py
- next-env.d.ts
- test_parser_security_edge_cases_and_pii_redaction
- migrate_sqlite_to_postgres
- 2. File-by-File Refactoring Plan
- benchmarks/service.py
- _llm_fallback_for_text
- Source
- U09 — Taxes hero "True spendable" violated the plain-copy ADR
- Income & Ingestion
- overview-charts.tsx
- db.ts
- source-dialog.tsx
- oauth.py
- useDialogs
- PaychequeLedger
- 26 — `get_admin_overview` Full-Table Python Scans
- extractors.py
- ChequeMate Zero-Cost Production Deployment Plan
- import-row-reconcile.ts
- _check_zip_bomb
- system/index.ts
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
- providers.tsx
- settings/service.py
- parse_cents
- app/layout.tsx
- paycheques/service.py
- logoutAction
- sheet-mapper.ts
- PaychequePayload
- AGENTS.md — ChequeMate (Strategic Salary, Tax & Income Management)
- SourcePayload
- .amount_cents
- admin-inspector-view.tsx
- Plain copy on Taxes and Allocations
- auth/router.py
- DialogProvider
- paycheques/index.ts
- L22 — Same-Day Identical Deposits Silently Skipped; Edited Rows Re-Imported
- src/themes/ledger/ledger.variants.d.ts
- frontend/themes/ledger/ledger.variants.d.ts
- ledger.palette.ts
- import-dialog.tsx
- roleBadge
- score_row
- allocate_cents_largest_remainder
- database.py
- dependencies
- alias-loader.mjs
- test_oauth_google_flow
- 05 — Next.js `/api/[...path]` Proxy Prefix Traversal
- User
- devDependencies
- cryptography_hazmat_primitives_asymmetric_utils
- 09 — Backend Port `8001` Exposed on `0.0.0.0`
- chequemate-backend
- batch-logs/[id]/logs/[logId]/page.tsx
- 10 — `.dockerignore` Omitted `.env*` and Key Files
- R05 — Missing dashboard error boundary and hardcoded light-mode hex in `global-error.tsx`
- 11 — Hardcoded Plaintext Password in `seed_demo_user.py`
- Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)
- 12 — Upgrade `zod` to Resolve `GHSA-mrhx-c7xc-m3w5`
- L01 — Overview "All years" goal compared all-year earnings against goal-years only
- L03 — Overview "Latest paycheques" ignored the selected year
- AppConfig
- ChequeMate Documentation
- admin/service.py
- L04 — Overview "across N income sources" counted archived sources as fallback
- L09 — Server-UTC vs browser-local "today" date drift
- auth-card.tsx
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
- L05 — Taxes retention bar hid contractor reserve on partial coverage
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- ADR: Source Merge Semantics (Move, Then Delete; No Schema Change)
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- src/themes/ledger/ledger.js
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
- U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer
- U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open
- U07 — Coarse-pointer touch targets below 44px and Goal dialog mobile keyboard autofocus
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- ExportButton
- add_no_store_header
- U08 — "Save & add another" lost focus and kept the previous pay date
- skeleton.tsx
- test_import_batch_atomicity_and_update_hash_reset
- L06 — Retention rate showed "100.0% retained" for untaxed contractors
- paycheque-dialog.tsx
- (dashboard)/layout.tsx
- middleware.ts

## God Nodes (most connected - your core abstractions)
1. `User` - 90 edges
2. `CustomModel` - 81 edges
3. `next` - 65 edges
4. `useDialogs()` - 65 edges
5. `react` - 62 edges
6. `@astryxdesign/core` - 52 edges
7. `UserRole` - 50 edges
8. `plural()` - 50 edges
9. `Paycheque` - 44 edges
10. `useMoney()` - 44 edges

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

## Communities (164 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.08
Nodes (49): L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Root Cause, AllocationsPage(), PageProps (+41 more)

### Community 1 - "db_session_factory"
Cohesion: 0.24
Nodes (23): create_access_token(), client(), db_session_factory(), dev_client(), _other_user_headers(), async_sessionmaker, AsyncSession, test_auth_register_login_me_profile_and_logout() (+15 more)

### Community 2 - "test_app.py"
Cohesion: 0.12
Nodes (39): AsyncClient, asyncio, Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_allocations_batch_rebalance_reorder_and_restore(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings(), test_create_paycheque_with_paystub_breakdown() (+31 more)

### Community 3 - "create_allocation"
Cohesion: 0.06
Nodes (45): AllocationPresetPayload, AllocationRulePayload, AllocationsListResponse, apply_preset(), batch_update_allocations(), BatchAllocationItem, BatchAllocationPayload, _build_allocations_response() (+37 more)

### Community 4 - "CustomModel"
Cohesion: 0.08
Nodes (69): use_parse_runtime_config(), AdminUserWorkspaceResponse, AllocationRuleResponse, CreatedResponse, CustomModel, ErrorResponse, BaseModel, FileTooLarge (+61 more)

### Community 5 - "allocations-dashboard.tsx"
Cohesion: 0.13
Nodes (25): applyAllocationPresetAction(), batchUpdateAllocationsAction(), deleteAllocationRuleAction(), idSchema, restoreAllocationRulesAction(), saveAllocationRuleAction(), AllocationsDashboard(), applyPresetConfirmed() (+17 more)

### Community 6 - "import_logs.py"
Cohesion: 0.18
Nodes (23): build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log(), delete_import_log(), get_import_log(), list_import_logs(), list_linked_import_ids() (+15 more)

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.27
Nodes (14): Solution, ImportDialog(), applySheetOverride(), close(), fillMissingSource(), handleFiles(), handleImport(), remapOnServer() (+6 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.11
Nodes (39): AdminOverviewView(), createBatchLogAction(), deleteBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog() (+31 more)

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
Cohesion: 0.05
Nodes (64): AdminContextDep, AppRuntimeConfig, default_runtime_config(), BaseModel, admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source() (+56 more)

### Community 14 - "ParsedPaychequeRow"
Cohesion: 0.14
Nodes (26): PipelineTrace, In-memory collector of ordered intermediate parser step outputs., check_row(), cents(), _deterministic_text_row(), _fields_from_summary_lines(), is_cheque_text(), is_deposit_text() (+18 more)

### Community 17 - "docs/README.md"
Cohesion: 0.07
Nodes (22): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Per-Year Income Goals (`goal_cents:<YYYY>`), Alternatives Considered, Consequences / Trade-offs, Context (+14 more)

### Community 18 - "parse_upload"
Cohesion: 0.11
Nodes (18): AppError, Exception, UnsupportedFileType, count_pdf_pages(), detect_mime(), parse_upload(), Trust magic bytes, never the client's extension or Content-Type. The extension…, _with_pdf_page_warning() (+10 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+8 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.10
Nodes (15): Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 04 — PDF Render Bitmap and Raster Image OOM DoS, Prevention / Guardrail, Root Cause (+7 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.13
Nodes (20): AsyncEngine, main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot() (+12 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.11
Nodes (41): main(), BenchmarkRun, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias (+33 more)

### Community 28 - "_llm_fallback_for_text"
Cohesion: 0.12
Nodes (18): _compact_for_llm(), _llm(), llm_available(), llm_extract(), _parse_json_object(), Keep header lines (employer + dates) and numeric/summary lines inside a small…, _llm_fallback_for_text(), 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text (+10 more)

### Community 29 - "Source"
Cohesion: 0.11
Nodes (36): ConflictError, parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., ErrorCode, PaySchedule, StrEnum, SourceKind, CurrentUserDep (+28 more)

### Community 30 - "U09 — Taxes hero "True spendable" violated the plain-copy ADR"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.25
Nodes (16): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart() (+8 more)

### Community 33 - "db.ts"
Cohesion: 0.07
Nodes (36): dynamic, proxy(), RouteContext, DEFAULT_STATUS, UpdateGoalInput, updateGoalSchema, importPaychequesAction(), PaychequeImportResult (+28 more)

### Community 34 - "source-dialog.tsx"
Cohesion: 0.12
Nodes (23): deleteSourceAction(), deleteSourceAliasAction(), mergeSourceAction(), saveSourceAction(), KIND_OPTIONS, SCHEDULE_OPTIONS, SourceAlias, SourceDialog() (+15 more)

### Community 35 - "oauth.py"
Cohesion: 0.11
Nodes (36): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+28 more)

### Community 36 - "useDialogs"
Cohesion: 0.10
Nodes (52): Root Cause, Root Cause, Solution, Problem / Symptom, Problem / Symptom, Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem (+44 more)

### Community 37 - "PaychequeLedger"
Cohesion: 0.12
Nodes (19): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, copyAmount(), bulkPaychequesAction(), CopyJsonButton() (+11 more)

### Community 38 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 39 - "extractors.py"
Cohesion: 0.07
Nodes (47): get_active_parse_config(), _auto_crop_paper(), _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), _enhance_ink_contrast(), _is_dark_background() (+39 more)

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
Cohesion: 0.09
Nodes (35): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+27 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.18
Nodes (22): loginAction(), logoutAllDevicesAction(), registerAction(), saveCurrencyAction(), setSessionCookie(), stopImpersonationAction(), updateProfileAction(), handleSubmit() (+14 more)

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "login/page.tsx"
Cohesion: 0.28
Nodes (11): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), DEFAULT_AUTH_PROVIDERS, getAuthProviders, getCurrentUser (+3 more)

### Community 48 - "L10 — New allocation bucket `sort_order = rules.length + 1` collisions"
Cohesion: 0.17
Nodes (11): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+3 more)

### Community 50 - "3. Phased Implementation Plan"
Cohesion: 0.25
Nodes (8): 3. Phased Implementation Plan, Cutover Sequence, Phase 0 — Pre-Migration Audit & Backup, Phase 3 — Idempotent SQLite -> PostgreSQL Data Migration Script, Phase 4 — Test Suite & End-to-End Verification, Phase 5 — Production Cutover & Rollback Runbook, Phase 6 — Contract (Explicitly Gated Post-Burn-in Cleanup), Rollback Plan

### Community 66 - "providers.tsx"
Cohesion: 0.21
Nodes (10): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+2 more)

### Community 67 - "settings/service.py"
Cohesion: 0.50
Nodes (7): get_full_state(), get_settings_dict(), goal_key_for_year(), AsyncSession, _set_or_clear_setting(), update_currency(), update_goal()

### Community 68 - "parse_cents"
Cohesion: 0.14
Nodes (15): _reconcile_vision_withholdings(), cents(), parse_cents(), Any, test_parse_cents(), ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards, Alternatives Considered, Consequences / Trade-offs (+7 more)

### Community 69 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, viewport, frontend_src_styles_globals, frontend_src_styles_layers

### Community 70 - "paycheques/service.py"
Cohesion: 0.09
Nodes (53): add_cheque(), list_allocations(), ErrorCode, StrEnum, CurrentUserDep, DBDep, description, ge (+45 more)

### Community 71 - "logoutAction"
Cohesion: 0.21
Nodes (12): 3. Wave 1 — Trust & Correctness Hotfix, Batch 1A — Overview & goal math (`frontend/src/features/overview/`), Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals, Root Cause, Solution (+4 more)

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
Cohesion: 0.35
Nodes (4): Any, field_validator, model_validator, SourcePayload

### Community 76 - ".amount_cents"
Cohesion: 0.08
Nodes (30): 4. Invariants (do not break), _safe_csv_cell(), Decision, 1.1 Configuration (`backend/src/config.py`), 1.3 Dialect-Safe SQLAlchemy Models, 1. Codebase Audit — Exact SQLite Coupling Inventory, 2. Key Architectural Decisions & Trade-offs, 4. Public-Release Operational Hardening Checklist (+22 more)

### Community 78 - "admin-inspector-view.tsx"
Cohesion: 0.10
Nodes (35): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction() (+27 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/router.py"
Cohesion: 0.05
Nodes (79): get_effective_app_config(), _parse_bool(), ErrorCode, StrEnum, get_current_user(), AuthContextDep, require_admin(), require_developer() (+71 more)

### Community 81 - "DialogProvider"
Cohesion: 0.14
Nodes (13): 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16), F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`, F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect (+5 more)

### Community 82 - "paycheques/index.ts"
Cohesion: 0.06
Nodes (58): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+50 more)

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
Nodes (21): CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind, formatSize(), ImportBatch, KIND_HINT (+13 more)

### Community 91 - "roleBadge"
Cohesion: 0.33
Nodes (6): 36 — Cross-Repo Lean Cleanup and Deduplication, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, roleBadge()

### Community 92 - "score_row"
Cohesion: 0.13
Nodes (15): BenchmarkExpected, BenchmarkSample, field_validator, Expected first row of a sample. Only fields present in the manifest are scored., Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), Path (+7 more)

### Community 93 - "allocate_cents_largest_remainder"
Cohesion: 0.40
Nodes (5): allocate_cents_largest_remainder(), Split distributable cents across active rules using the Largest Remainder…, compute_contractor_tax_reserve_cents(), test_lrm_parity_vectors(), Prevention / Guardrail

### Community 94 - "database.py"
Cohesion: 0.06
Nodes (58): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+50 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 97 - "test_oauth_google_flow"
Cohesion: 0.11
Nodes (9): test_oauth_google_flow(), 02 — OAuth Pre-Account Takeover via Silent Email Auto-Linking, Prevention / Guardrail, Root Cause, 07 — Unverified OAuth Email Allowed to Create New Accounts, Prevention / Guardrail, Problem / Symptom, Root Cause (+1 more)

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "User"
Cohesion: 0.09
Nodes (55): UserRole, AuthContext, can_impersonate(), _extract_token(), get_auth_context(), DBDep, Request, DuplicateEmailError (+47 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "batch-logs/[id]/logs/[logId]/page.tsx"
Cohesion: 0.36
Nodes (6): PageProps, SystemBatchFileLogPage(), toId(), PageProps, SystemBatchLogDetailPage(), getBenchmarkRunById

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
Cohesion: 0.07
Nodes (26): 10. Risk Register, 1. Capability Map & Build Order, 2. Master Tracker, 4. Wave 2 — Payday Execution Loop (F12, F13, F14), 6. Wave 4 — Source Hygiene (F17), 7. Wave 5 — Account Ownership & Launch Readiness (F18, F19, F20), 8. Wave 6 — Nice-to-Have (F21–F26), 9. Out of Scope (Explicitly Skipped — do not build) (+18 more)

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

### Community 113 - "ChequeMate Documentation"
Cohesion: 0.25
Nodes (8): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Deployment (`deployment/`), Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 114 - "admin/service.py"
Cohesion: 0.15
Nodes (29): get_app_setting_rows(), Any, AsyncSession, record_audit_log(), utc_now_iso(), AdminOverviewFinanceStats, AdminOverviewPipelineStats, AdminOverviewUsersStats (+21 more)

### Community 115 - "L04 — Overview "across N income sources" counted archived sources as fallback"
Cohesion: 0.33
Nodes (5): L04 — Overview "across N income sources" counted archived sources as fallback, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 116 - "L09 — Server-UTC vs browser-local "today" date drift"
Cohesion: 0.33
Nodes (5): L09 — Server-UTC vs browser-local "today" date drift, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 117 - "auth-card.tsx"
Cohesion: 0.12
Nodes (14): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+6 more)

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
Cohesion: 0.14
Nodes (3): _make_rsa_jwk_and_signer(), _sign_id_token(), test_remember_me_session_persistence_and_logout_all()

### Community 125 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "ADR: Display Currency Preference Without FX"
Cohesion: 0.29
Nodes (6): ADR: Display Currency Preference Without FX, Alternatives considered, Consequences / Trade-offs, Context, Decision, CurrencyProvider()

### Community 128 - "L05 — Taxes retention bar hid contractor reserve on partial coverage"
Cohesion: 0.17
Nodes (11): L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions, Prevention / Guardrail, Problem / Symptom (+3 more)

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "ADR: Source Merge Semantics (Move, Then Delete; No Schema Change)"
Cohesion: 0.33
Nodes (5): ADR: Source Merge Semantics (Move, Then Delete; No Schema Change), Alternatives considered, Consequences / Trade-offs, Context, Decision

### Community 131 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 132 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 133 - "L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage"
Cohesion: 0.33
Nodes (5): L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 134 - "payday.ts"
Cohesion: 0.13
Nodes (32): AllocationsDashboardProps, MoneyToMoveCardProps, PaychequeSplitGroup, MonthlyChartProps, MONTH_OPTIONS, PaychequeLedgerProps, PaychequeSplitBreakdown(), PaychequeSplitBreakdownProps (+24 more)

### Community 135 - "L02 — Goal % capped at 100% and December "Needed / mo" spike"
Cohesion: 0.40
Nodes (4): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Solution

### Community 136 - "ensure_schema_migrations"
Cohesion: 0.14
Nodes (18): ensure_schema_migrations(), _exec_sql(), _is_in_transaction(), Any, Idempotently upgrades single-user or older schemas to multi-user Payday schema., _table_columns(), _table_exists(), test_idempotent_schema_migration() (+10 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "next"
Cohesion: 0.08
Nodes (31): Prevention / Guardrail, Problem / Symptom, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, Solution, BackToOverviewButton(), BrandLogo(), BrandLogoProps (+23 more)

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
Cohesion: 0.08
Nodes (51): _clean_day(), clean_hours(), clean_money(), _clean_month(), _clean_text(), _clean_year(), _fields_from_tables(), _header_match() (+43 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.33
Nodes (5): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "validate_paystub_breakdown"
Cohesion: 0.22
Nodes (8): Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), Corrupted-font payroll PDFs bypassing vision escalation and VLM withholding misreads, Problem, Related Issues, Symptoms, What Didn't Work, Why This Works

### Community 146 - "U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U10 — Destructive actions fired without confirmation and "Sign out" sat in Save/Close footer

### Community 147 - "U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, Root Cause, U06 — Duplicate Settings triggers in sidebar footer and mobile drawer stayed open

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

### Community 154 - "ExportButton"
Cohesion: 0.25
Nodes (8): Prevention / Guardrail, Problem / Symptom, R04 — `ExportButton` saved 401/500 JSON responses as `.csv`, Root Cause, Solution, ExportButton(), handleExport(), parseFilename()

### Community 155 - "add_no_store_header"
Cohesion: 0.50
Nodes (4): add_no_store_header(), Request, Response, middleware

### Community 156 - "U08 — "Save & add another" lost focus and kept the previous pay date"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U08 — "Save & add another" lost focus and kept the previous pay date

### Community 158 - "test_import_batch_atomicity_and_update_hash_reset"
Cohesion: 0.29
Nodes (6): test_import_batch_atomicity_and_update_hash_reset(), 20 — `import_paycheques_batch` Committing Orphaned `Source` and `SourceAlias` Rows, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 159 - "L06 — Retention rate showed "100.0% retained" for untaxed contractors"
Cohesion: 0.50
Nodes (3): L06 — Retention rate showed "100.0% retained" for untaxed contractors, Prevention / Guardrail, Problem / Symptom

### Community 162 - "paycheque-dialog.tsx"
Cohesion: 0.10
Nodes (31): Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`, 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today (+23 more)

### Community 164 - "(dashboard)/layout.tsx"
Cohesion: 0.16
Nodes (18): DashboardLayout(), dynamic, OverviewPage(), PageProps, PageProps, PaychequesPage(), SourcesPage(), BackendUnavailableScreen() (+10 more)

## Knowledge Gaps
- **470 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+465 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 843 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `db.ts`, `(dashboard)/layout.tsx`, `useDialogs`, `sheet-mapper.ts`, `import-row-reconcile.ts`, `.amount_cents`, `ParsedPaychequeRow`, `parsers.py`, `DialogProvider`, `parse_upload`, `paycheques/index.ts`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `Income & Ingestion`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Why does `Problem / Symptom` connect `roleBadge` to `CustomModel`, `PaychequeLedger`, `paycheques/service.py`, `next`, `admin/router.py`, `admin/service.py`, `allocate_cents_largest_remainder`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `next` to `utils.ts`, `db.ts`, `source-dialog.tsx`, `useDialogs`, `benchmark-run-detail-view.tsx`, `.amount_cents`, `paycheques/index.ts`, `roleBadge`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Are the 63 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 63 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _470 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07594381035996488 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1178743961352657 - nodes in this community are weakly interconnected._