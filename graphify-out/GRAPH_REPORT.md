# Graph Report - Salary_Management_App  (2026-12-10)

## Corpus Check
- 357 files · ~542,902 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 7, .css 5, .example 1)

## Summary
- 2649 nodes · 7804 edges · 162 communities (130 shown, 32 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1006 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8d800658`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- db_session_factory
- test_app.py
- allocations.py
- CustomModel
- AllocationsDashboard
- AllocationRulePayload
- package.json
- ImportDialog
- benchmark-run-detail-view.tsx
- 0. How to Use This Plan (Agent Operating Protocol)
- Docker Compose backend Service
- compilerOptions
- admin/service.py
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
- extractors.py
- Source
- U09 — Taxes hero "True spendable" violated the plain-copy ADR
- Income & Ingestion
- overview-charts.tsx
- next
- auth/dependencies.py
- oauth.py
- useDialogs
- system/router.py
- 26 — `get_admin_overview` Full-Table Python Scans
- PipelineTrace
- config_service.py
- _row_from_vision
- _check_zip_bomb
- payday.ts
- auth-actions.ts
- ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)
- (dashboard)/layout.tsx
- frontend_src_features_allocations_index_allocationsdashboard
- 2. Key Architectural Decisions & Trade-offs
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
- settings/service.py
- parse_cents
- app/layout.tsx
- paycheques/service.py
- _safe_csv_cell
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
- list_import_pipeline_logs
- score_row
- computeAggregateAllocations
- system/service.py
- dependencies
- alias-loader.mjs
- 07 — Unverified OAuth Email Allowed to Create New Accounts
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
- ChequeMate Documentation
- settings/schemas.py
- L04 — Overview "across N income sources" counted archived sources as fallback
- dashboard-shell.tsx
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
- S01 — Shared demo account could have its password/name changed and sessions revoked; demo button ignored backend toggle
- computePaychequeBreakdown
- 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary
- ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls
- 24 — Last-Admin Guard TOCTOU Race on PostgreSQL
- src/themes/ledger/ledger.js
- ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions
- dialog-provider.tsx
- L02 — Goal % capped at 100% and December "Needed / mo" spike
- database.py
- Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router
- react
- 29 — Unhandled Server Action Transport Rejections in Dialogs
- 30 — Next.js Proxy Throws `TypeError` on `204` / `304` Responses
- R01 — Backend outage booted signed-in users to `/login`
- clean_date
- parsers.py
- L21 — Sheet Mapper Silently Dropped Rows 201+
- validate_paystub_breakdown
- L05 — Taxes retention bar hid contractor reserve on partial coverage
- route.ts
- .has_password
- L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync
- unescape_csv_cell
- L17 — Source detail showed `—` cadence despite an explicit `pay_schedule`
- L18 — Ledger search and CSV export missed `$1,500` and breakdown fields
- Scroll Layout Inside Astryx `<Dialog>`
- R04 — `ExportButton` saved 401/500 JSON responses as `.csv`
- 7. Setup & Execution
- U08 — "Save & add another" lost focus and kept the previous pay date
- skeleton.tsx
- import_paycheques_batch
- paycheque-dialog.tsx
- admin/services/guards.ts
- middleware.ts

## God Nodes (most connected - your core abstractions)
1. `User` - 90 edges
2. `CustomModel` - 80 edges
3. `next` - 65 edges
4. `useDialogs()` - 65 edges
5. `react` - 61 edges
6. `@astryxdesign/core` - 52 edges
7. `UserRole` - 50 edges
8. `plural()` - 50 edges
9. `fmt()` - 46 edges
10. `Paycheque` - 44 edges

## Surprising Connections (you probably didn't know these)
- `Solution` --references--> `seed_demo_user()`  [INFERRED]
  docs/solutions/2026-12-09-11-seed-demo-user-remove-hardcoded-password.md → backend/scripts/seed_demo_user.py
- `Root Cause` --references--> `get_admin_overview()`  [INFERRED]
  docs/solutions/2026-12-09-26-admin-overview-sql-aggregation.md → backend/src/admin/service.py
- `F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md`` --references--> `allocate_cents_largest_remainder()`  [INFERRED]
  docs/plans/2026-12-product-ux-roadmap/plan.md → backend/src/allocations.py
- `Problem / Symptom` --references--> `User`  [INFERRED]
  docs/solutions/2026-12-09-07-oauth-unverified-email-new-account.md → backend/src/auth/models.py
- `5. API Reference` --references--> `UserResponse`  [INFERRED]
  PROJECT_OVERVIEW.md → backend/src/auth/schemas.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Docker Compose Multi-Container Stack** — docker_compose_frontend_service, docker_compose_backend_service, docker_compose_payday_data_volume [EXTRACTED 1.00]

## Communities (162 total, 32 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.10
Nodes (43): Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`), Root Cause, L08 — `nextSemimonthly` early payday prediction, 0-day gaps, and overdue cutoff, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, OverviewPage() (+35 more)

### Community 1 - "db_session_factory"
Cohesion: 0.24
Nodes (23): create_access_token(), client(), db_session_factory(), dev_client(), _other_user_headers(), async_sessionmaker, AsyncSession, test_auth_register_login_me_profile_and_logout() (+15 more)

### Community 2 - "test_app.py"
Cohesion: 0.11
Nodes (42): AsyncClient, asyncio, compute_contractor_tax_reserve_cents(), Async integration tests for ChequeMate FastAPI backend., test_allocation_crud_and_100_percent_cap(), test_allocation_presets_endpoint(), test_allocations_batch_rebalance_reorder_and_restore(), test_corrupted_adp_pdf_escalates_to_vision_and_reconciles_withholdings() (+34 more)

### Community 3 - "allocations.py"
Cohesion: 0.15
Nodes (33): AllocationPresetPayload, AllocationRule, AllocationsListResponse, apply_preset(), batch_update_allocations(), BatchAllocationPayload, _build_allocations_response(), create_allocation() (+25 more)

### Community 4 - "CustomModel"
Cohesion: 0.08
Nodes (71): CreatedResponse, CustomModel, BaseModel, FileTooLarge, build_import_log_entry(), compact_parse_response(), compact_submitted_rows(), create_manual_import_log() (+63 more)

### Community 5 - "AllocationsDashboard"
Cohesion: 0.06
Nodes (41): L10 — New allocation bucket `sort_order = rules.length + 1` collisions, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L11 — "Try a split" simulator ignored contractor reserve and asked for net hourly wage, Prevention / Guardrail, Problem / Symptom (+33 more)

### Community 6 - "AllocationRulePayload"
Cohesion: 0.24
Nodes (7): AllocationRulePayload, BatchAllocationItem, parse_weight_bps(), Any, field_validator, model_validator, Extracts integer basis points (1..10000) from `weight_bps` or `percentage`.

### Community 7 - "package.json"
Cohesion: 0.15
Nodes (12): name, private, @astryxdesign/cli, @fontsource/inter, postcss, react-dom, tailwindcss, @tailwindcss/postcss (+4 more)

### Community 8 - "ImportDialog"
Cohesion: 0.18
Nodes (18): L14 — Import review cleared all warnings on any edit and hid partial errors in other tabs, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, formatSize(), ImportDialog(), applySheetOverride() (+10 more)

### Community 9 - "benchmark-run-detail-view.tsx"
Cohesion: 0.12
Nodes (35): createBatchLogAction(), deleteBatchLogAction(), idSchema, pruneBatchLogsAction(), revalidateBatchPaths(), updateBatchLogAction(), BatchLogFormDialog(), handleSubmit() (+27 more)

### Community 10 - "0. How to Use This Plan (Agent Operating Protocol)"
Cohesion: 0.22
Nodes (9): 0.1 Read first (every session), 0.2 Two work-item types, 0.3 Feature loop (spec-driven, mandatory for every `F` item), 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item), 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`), 0.6 Spec template (project flavor of the skill template), 0.7 Verification gates (run the layer you touched; all of them at wave end), 0.8 Commits (+1 more)

### Community 11 - "Docker Compose backend Service"
Cohesion: 0.67
Nodes (3): Docker Compose backend Service, Docker Compose frontend Service, payday-data Persistent Docker Volume

### Community 12 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "admin/service.py"
Cohesion: 0.10
Nodes (52): AdminContextDep, Any, record_audit_log(), utc_now_iso(), admin_clear_user_logs(), admin_delete_allocation_rule(), admin_delete_paycheque(), admin_delete_source() (+44 more)

### Community 14 - "ParsedPaychequeRow"
Cohesion: 0.11
Nodes (30): check_row(), cents(), clean_hours(), _deterministic_text_row(), _fields_from_summary_lines(), _fields_from_tables(), _infer_source_name(), is_cheque_text() (+22 more)

### Community 17 - "docs/README.md"
Cohesion: 0.08
Nodes (18): ADR: Universal Import Pipeline Extensions (Source Aliases, Deposit Mode, Multi-Row & Interactive Sheet Mapper), Alternatives Considered, Consequences / Trade-offs, Context, ADR: Sign in with Google (Backend OIDC + Zero New Dependencies), Alternatives Considered, Consequences / Trade-offs, Context (+10 more)

### Community 18 - "_parse_upload_inner"
Cohesion: 0.15
Nodes (15): UnsupportedFileType, detect_mime(), parse_upload(), _parse_upload_inner(), Trust magic bytes, never the client's extension or Content-Type. The extension…, 17 — Multi-Page PDF LLM Fallback Zipped Rows with Wrong Page Text, Prevention / Guardrail, Problem / Symptom (+7 more)

### Community 19 - "ChequeMate — Strategic Salary, Tax & Income Management"
Cohesion: 0.12
Nodes (16): 1. Start the Backend, 2. Start the Frontend, API Overview, Backend, Backend (`backend/src/config.py`), ChequeMate — Strategic Salary, Tax & Income Management, Environment Variables, Frontend (+8 more)

### Community 23 - "test_parser_security_edge_cases_and_pii_redaction"
Cohesion: 0.09
Nodes (18): prepare_images(), Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log…, redact_pii(), redact_tables(), truncate_text(), test_parser_security_edge_cases_and_pii_redaction(), 1. Where the time goes (measured), 04 — PDF Render Bitmap and Raster Image OOM DoS (+10 more)

### Community 24 - "migrate_sqlite_to_postgres"
Cohesion: 0.19
Nodes (13): main(), migrate_sqlite_to_postgres(), _open_sqlite_readonly(), Any, Connection, Path, _read_sqlite_snapshot(), test_migrate_sqlite_to_postgres_and_sequence_sync() (+5 more)

### Community 26 - "2. File-by-File Refactoring Plan"
Cohesion: 0.13
Nodes (14): 1. Brand Identity & Design System, 2. File-by-File Refactoring Plan, 3. Agent Execution Checklist & Invariants, A. Frontend (`frontend/`), B. Backend (`backend/`), C. Docker & Environment (`docker-compose.yml`, `.env*`), Color Palette (Tailwind CSS v4 Tokens), D. Documentation (+6 more)

### Community 27 - "benchmarks/service.py"
Cohesion: 0.09
Nodes (47): main(), Run the labelled benchmark set through the real parse pipeline and save the…, create_benchmark_run(), delete_benchmark_run(), get_benchmark_run(), list_benchmark_runs(), prune_benchmark_runs(), alias (+39 more)

### Community 28 - "extractors.py"
Cohesion: 0.09
Nodes (27): _auto_crop_paper(), _compact_for_llm(), _enhance_ink_contrast(), _is_dark_background(), _llm(), llm_available(), llm_extract(), _parse_json_object() (+19 more)

### Community 29 - "Source"
Cohesion: 0.09
Nodes (46): ErrorCode, CurrentUserDep, DBDep, description, ge, Path, valid_source_id(), DuplicateSourceName (+38 more)

### Community 30 - "U09 — Taxes hero "True spendable" violated the plain-copy ADR"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U09 — Taxes hero "True spendable" violated the plain-copy ADR

### Community 31 - "Income & Ingestion"
Cohesion: 0.15
Nodes (12): Accounts & Tenancy, Concepts, Flagged ambiguities, Import Pipeline Log, Income & Ingestion, Paycheque, Sheet Preview & Interactive Mapping, Source (+4 more)

### Community 32 - "overview-charts.tsx"
Cohesion: 0.25
Nodes (18): useThemeMode(), ChartThemeTokens, configureChartDefaults(), CumulativeChartProps, CumulativeIncomeChart(), getChartMonths(), getChartThemeTokens(), MonthlyIncomeChart() (+10 more)

### Community 33 - "next"
Cohesion: 0.07
Nodes (47): SessionErrorBanner(), UpdateGoalInput, updateGoalSchema, importPaychequesAction(), PaychequeImportResult, undoImportBatchAction(), UndoImportBatchResult, bulkCompleteSplitsSchema (+39 more)

### Community 34 - "auth/dependencies.py"
Cohesion: 0.11
Nodes (26): ErrorCode, StrEnum, AuthContext, can_impersonate(), _extract_token(), get_auth_context(), get_current_user(), AuthContextDep (+18 more)

### Community 35 - "oauth.py"
Cohesion: 0.10
Nodes (41): build_google_authorize_url(), create_oauth_state_token(), decode_oauth_cookie(), encode_oauth_cookie(), exchange_google_code(), fetch_jwks(), _find_rsa_jwk(), generate_pkce_pair() (+33 more)

### Community 36 - "useDialogs"
Cohesion: 0.10
Nodes (51): Problem / Symptom, Hero YearDropdown multi-click navigation stall, popover sizing mismatch, and missing Net label, Prevention, Problem, Related Issues, Solution, Symptoms, What Didn't Work (+43 more)

### Community 37 - "system/router.py"
Cohesion: 0.22
Nodes (13): create_user(), delete_user(), list_users(), DBDep, delete, DeveloperContextDep, get, post (+5 more)

### Community 38 - "26 — `get_admin_overview` Full-Table Python Scans"
Cohesion: 0.33
Nodes (5): 26 — `get_admin_overview` Full-Table Python Scans, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 39 - "PipelineTrace"
Cohesion: 0.11
Nodes (25): _effective_vision_base_url(), _effective_vision_model_name(), _effective_vision_timeout_seconds(), _encode_vision_jpeg_b64(), vision_available(), vision_extract(), PipelineTrace, In-memory collector of ordered intermediate parser step outputs. (+17 more)

### Community 40 - "config_service.py"
Cohesion: 0.21
Nodes (13): AppRuntimeConfig, default_runtime_config(), get_active_parse_config(), get_app_setting_rows(), get_effective_app_config(), _parse_bool(), AsyncSession, BaseModel (+5 more)

### Community 41 - "_row_from_vision"
Cohesion: 0.16
Nodes (13): _ocr_engine(), ocr_text(), Group OCR boxes into visual rows (top-to-bottom, then left-to-right) so a line…, Returns (text, mean OCR score)., _visual_lines(), _reconcile_vision_withholdings(), cents(), _row_from_vision() (+5 more)

### Community 42 - "_check_zip_bomb"
Cohesion: 0.15
Nodes (11): _check_zip_bomb(), _HtmlTableParser, _read_ods_sheets(), _read_sheets(), 03 — ZIP/XLSX/ODS Decompression Bomb and Unbounded Row Materialization, Prevention / Guardrail, Problem / Symptom, Root Cause (+3 more)

### Community 43 - "payday.ts"
Cohesion: 0.12
Nodes (28): createSystemUserAction(), deleteSystemUserAction(), idSchema, impersonateUserAction(), revalidateSystemUsers(), revokeUserSessionsAction(), updateSystemUserAction(), SystemUsersView() (+20 more)

### Community 44 - "auth-actions.ts"
Cohesion: 0.08
Nodes (42): Prevention / Guardrail, Problem / Symptom, R03 — 401 mid-form showed raw errors without re-auth and dropped `?next=` on redirects, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, R02 — Server Action transport rejections froze auth/account spinners and un-closable modals (+34 more)

### Community 45 - "ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)"
Cohesion: 0.33
Nodes (5): ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`), Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 46 - "(dashboard)/layout.tsx"
Cohesion: 0.16
Nodes (18): dynamic, LoginPage(), OAUTH_ERROR_MESSAGES, dynamic, RegisterPage(), DashboardLayout(), dynamic, BackendUnavailableScreen() (+10 more)

### Community 48 - "2. Key Architectural Decisions & Trade-offs"
Cohesion: 0.29
Nodes (6): 2. Key Architectural Decisions & Trade-offs, 4. Public-Release Operational Hardening Checklist, 5. Recommended Git Commit Breakdown, Executive Summary, Goals & Non-Goals, PostgreSQL Migration Implementation Plan

### Community 50 - "auth/schemas.py"
Cohesion: 0.19
Nodes (12): Any, field_validator, UserLogin, UserRegister, UserUpdate, _validate_email(), _validate_name(), _validate_password() (+4 more)

### Community 66 - "providers.tsx"
Cohesion: 0.21
Nodes (10): Providers(), readStoredThemeMode(), ResolvedThemeMode, ThemeMode, ThemeModeContext, ThemeModeContextValue, defaultThemeSlug, themes (+2 more)

### Community 67 - "settings/service.py"
Cohesion: 0.46
Nodes (7): get_full_state(), get_settings_dict(), goal_key_for_year(), AsyncSession, _set_or_clear_setting(), update_goal(), sqlalchemy_ext_asyncio

### Community 68 - "parse_cents"
Cohesion: 0.14
Nodes (17): clean_money(), Drop tax/deductions if a tiny LLM copied net pay into them and broke gross -…, $1,842.5 CAD' -> '1842.50'. Rejects negative strings unless…, _sanitize_llm_fields(), _sum_money_cells(), parse_cents(), Any, test_parse_cents() (+9 more)

### Community 69 - "app/layout.tsx"
Cohesion: 0.29
Nodes (5): dmMono, metadata, viewport, frontend_src_styles_globals, frontend_src_styles_layers

### Community 70 - "paycheques/service.py"
Cohesion: 0.11
Nodes (45): _extract_sqlstate(), is_fk_violation(), NotFoundError, ErrorCode, StrEnum, CurrentUserDep, DBDep, description (+37 more)

### Community 71 - "_safe_csv_cell"
Cohesion: 0.17
Nodes (12): _safe_csv_cell(), 3. Wave 1 — Trust & Correctness Hotfix, 8. Wave 6 — Nice-to-Have (F21–F26), Batch 1A — Overview & goal math (`frontend/src/features/overview/`), Batch 1C — Paycheque dialog, import dialog, shell UI (`features/paycheques`, `components/`), Batch 1E — Import/export backend correctness (`backend/src/paycheques/`), F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md`, F22 — Mobile Ledger Cards, Sorting, Drill-Downs, YoY → `docs/specs/22-ledger-mobile-and-drilldowns.md` (+4 more)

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
Cohesion: 0.23
Nodes (9): parse_tax_reserve_bps(), Validates range 0 <= bps <= 6000 (0% to 60%)., PaySchedule, StrEnum, SourceKind, Any, field_validator, model_validator (+1 more)

### Community 76 - ".amount_cents"
Cohesion: 0.09
Nodes (25): 4. Invariants (do not break), ADR: PostgreSQL + asyncpg + Alembic Migration, Alternatives Considered, Consequences / Trade-offs, Context, Decision, 1.3 Dialect-Safe SQLAlchemy Models, Phase 2 — Alembic Baseline & Docker Compose Postgres Stack (+17 more)

### Community 78 - "admin-inspector-view.tsx"
Cohesion: 0.11
Nodes (35): AdminAuditPage(), AdminControlsPage(), AdminInspectorPage(), PageProps, AdminPage(), adminClearUserLogsAction(), adminDeleteAllocationAction(), adminDeletePaychequeAction() (+27 more)

### Community 79 - "Plain copy on Taxes and Allocations"
Cohesion: 0.33
Nodes (5): Alternatives considered, Consequences, Context, Decision, Plain copy on Taxes and Allocations

### Community 80 - "auth/router.py"
Cohesion: 0.17
Nodes (30): get_app_status(), get_auth_providers(), get_me(), google_oauth_callback(), _issue_session_response(), login(), login_demo(), logout() (+22 more)

### Community 81 - "DialogProvider"
Cohesion: 0.14
Nodes (13): 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16), F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`, F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U02 — "Inspect log #" link shown to `USER` role causing silent redirect (+5 more)

### Community 82 - "paycheques/index.ts"
Cohesion: 0.07
Nodes (55): Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation, Prevention, Problem, Related Issues, Root Cause, Solution, Symptoms, What Didn't Work (+47 more)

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
Nodes (26): CORE_MAPPING_FIELDS, DOT_CLASS, FILE_STATUS_LABEL, FileEntry, FileKind, ImportBatch, KIND_HINT, MONEY_FIELDS (+18 more)

### Community 91 - "list_import_pipeline_logs"
Cohesion: 0.13
Nodes (16): list_import_logs(), export_paycheques_csv(), list_import_pipeline_logs(), alias, delete, ge, get, le (+8 more)

### Community 92 - "score_row"
Cohesion: 0.15
Nodes (13): BenchmarkSample, field_validator, Any, Misses {field: {expected, actual}} over the fields listed in `expected`., score_row(), Path, test_benchmark_batch_scores_files_and_lists_logs_with_their_batch(), test_oidc_negative_cases_and_score_row_non_numeric() (+5 more)

### Community 93 - "computeAggregateAllocations"
Cohesion: 0.16
Nodes (15): Wave 1: Infrastructure, Docker & Supply Chain, Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean, Wave 6: Solution Docs, Verification & Container Rebuild, Whole-Repo Quality & Security Review Fixes (Items 1–36), 13 — Double Tax-Reserve Deduction in Allocations and Save Toast, Prevention / Guardrail, Problem / Symptom, Root Cause (+7 more)

### Community 94 - "system/service.py"
Cohesion: 0.12
Nodes (40): argparse, do_run_migrations(), include_object(), Any, Connection, run_async_migrations(), run_migrations_offline(), run_migrations_online() (+32 more)

### Community 95 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, @astryxdesign/core, @astryxdesign/theme-neutral, chart.js, @fontsource/inter, @heroicons/react, next, react (+3 more)

### Community 96 - "alias-loader.mjs"
Cohesion: 0.29
Nodes (5): srcRoot, ref_node_fs, ref_node_module, ref_node_path, ref_node_url

### Community 97 - "07 — Unverified OAuth Email Allowed to Create New Accounts"
Cohesion: 0.33
Nodes (5): 07 — Unverified OAuth Email Allowed to Create New Accounts, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 98 - "05 — Next.js `/api/[...path]` Proxy Prefix Traversal"
Cohesion: 0.33
Nodes (5): 05 — Next.js `/api/[...path]` Proxy Prefix Traversal, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 99 - "User"
Cohesion: 0.15
Nodes (39): UserRole, DuplicateEmailError, User, ImpersonatorInfo, UserResponse, authenticate_oauth_user(), authenticate_user(), build_user_response() (+31 more)

### Community 100 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @astryxdesign/cli, postcss, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+1 more)

### Community 102 - "09 — Backend Port `8001` Exposed on `0.0.0.0`"
Cohesion: 0.33
Nodes (5): 09 — Backend Port `8001` Exposed on `0.0.0.0`, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 104 - "requireDeveloperPage"
Cohesion: 0.09
Nodes (27): LegacyBenchmarkLogPage(), PageProps, LegacyBenchmarkRunPage(), PageProps, LegacyBenchmarkPage(), LegacyImportLogDetailPage(), PageProps, LegacyImportLogsPage() (+19 more)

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
Cohesion: 0.11
Nodes (18): 10. Risk Register, 1. Capability Map & Build Order, 2. Master Tracker, 6. Wave 4 — Source Hygiene (F17), 7. Wave 5 — Account Ownership & Launch Readiness (F18, F19, F20), 9. Out of Scope (Explicitly Skipped — do not build), F17 — Source Merge, Guided Archive & Alias Manager → `docs/specs/17-source-merge-and-alias-manager.md`, F18 — Full Account Backup + Self-Service Deletion → `docs/specs/18-account-backup-and-deletion.md` (+10 more)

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
Cohesion: 0.05
Nodes (34): AppConfig, field_validator, test_ocr_runtime_switch(), test_security_config_and_demo_seed_gates(), BaseSettings, 1. Executive Summary & Cost Ledger, 2. Pre-Flight Code & Repo Preparation (Before First Deploy), 3.1 Create the OCI Instance (+26 more)

### Community 113 - "ChequeMate Documentation"
Cohesion: 0.25
Nodes (8): Active Plans (`plans/`), Architecture Decisions (`decisions/`), Archived Initiatives (`archive/`), Captured Solutions (`solutions/`), ChequeMate Documentation, Deployment (`deployment/`), Feature Specs (`specs/`), Folder Layout & Lifecycle

### Community 114 - "settings/schemas.py"
Cohesion: 0.13
Nodes (20): AdminUserWorkspaceResponse, get_user_workspace(), AllocationRuleResponse, ErrorResponse, PaychequeResponse, Settings and aggregate state bounded context., get_state(), AuthContextDep (+12 more)

### Community 115 - "L04 — Overview "across N income sources" counted archived sources as fallback"
Cohesion: 0.33
Nodes (5): L04 — Overview "across N income sources" counted archived sources as fallback, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 116 - "dashboard-shell.tsx"
Cohesion: 0.08
Nodes (23): Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`), L09 — Server-UTC vs browser-local "today" date drift, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Solution, Prevention / Guardrail (+15 more)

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
Nodes (4): _make_rsa_jwk_and_signer(), _sign_id_token(), test_oauth_google_flow(), test_remember_me_session_persistence_and_logout_all()

### Community 125 - "ADR: Multi-User Authentication & Tenant Isolation"
Cohesion: 0.33
Nodes (5): ADR: Multi-User Authentication & Tenant Isolation, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 126 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 127 - "S01 — Shared demo account could have its password/name changed and sessions revoked; demo button ignored backend toggle"
Cohesion: 0.40
Nodes (4): Prevention / Guardrail, Problem / Symptom, Root Cause, S01 — Shared demo account could have its password/name changed and sessions revoked; demo button ignored backend toggle

### Community 128 - "computePaychequeBreakdown"
Cohesion: 0.16
Nodes (16): Solution, L06 — Retention rate showed "100.0% retained" for untaxed contractors, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, L07 — Taxes KPI #2 omitted unclassified withholding while the table folded it into Deductions, Prevention / Guardrail (+8 more)

### Community 129 - "06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary"
Cohesion: 0.29
Nodes (7): 06 — `DEVELOPER` Peer-Account Takeover Bypassing Impersonation Boundary, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, canDelete(), canEdit()

### Community 130 - "ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls"
Cohesion: 0.33
Nodes (5): ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls, Alternatives Considered, Consequences / Trade-offs, Context, Decision

### Community 131 - "24 — Last-Admin Guard TOCTOU Race on PostgreSQL"
Cohesion: 0.33
Nodes (5): 24 — Last-Admin Guard TOCTOU Race on PostgreSQL, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 132 - "src/themes/ledger/ledger.js"
Cohesion: 0.40
Nodes (3): ledgerTheme, ledgerTheme, @astryxdesign/theme-neutral

### Community 133 - "ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions"
Cohesion: 0.40
Nodes (4): ADR: Import Batch Link (`paycheques.import_log_id`) and All-or-Nothing Bulk Actions, Alternatives Considered, Consequences / Trade-offs, Context

### Community 134 - "dialog-provider.tsx"
Cohesion: 0.08
Nodes (46): 22 — `PaychequeLedger` Stripping `?year=all` on Mount, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, DialogContext, DialogContextValue, PaychequeDialogRequest (+38 more)

### Community 135 - "L02 — Goal % capped at 100% and December "Needed / mo" spike"
Cohesion: 0.40
Nodes (4): L02 — Goal % capped at 100% and December "Needed / mo" spike, Prevention / Guardrail, Problem / Symptom, Solution

### Community 136 - "database.py"
Cohesion: 0.07
Nodes (47): AsyncEngine, hash_password(), normalize_database_url(), build_async_engine(), ensure_schema_migrations(), _exec_sql(), get_db(), init_db() (+39 more)

### Community 137 - "Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router"
Cohesion: 0.33
Nodes (5): Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 138 - "react"
Cohesion: 0.09
Nodes (22): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U05 — `?year=` dropped on `/sources`, brand logo, and source cards, BackToOverviewButton(), BrandHeading(), HashAndYearSync() (+14 more)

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
Cohesion: 0.12
Nodes (32): _clean_day(), _clean_month(), _clean_text(), _clean_year(), _header_match(), _infer_headerless_columns(), _is_banner_row(), _is_row_data_like() (+24 more)

### Community 144 - "L21 — Sheet Mapper Silently Dropped Rows 201+"
Cohesion: 0.33
Nodes (5): L21 — Sheet Mapper Silently Dropped Rows 201+, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 145 - "validate_paystub_breakdown"
Cohesion: 0.11
Nodes (17): count_pdf_pages(), pdf_extract(), _with_pdf_page_warning(), Validates cross-field invariants for a paycheque breakdown. If tax_cents or…, validate_paystub_breakdown(), L15 — PDF pages silently truncated at 5 OCR / 15 text pages, Prevention / Guardrail, Problem / Symptom (+9 more)

### Community 146 - "L05 — Taxes retention bar hid contractor reserve on partial coverage"
Cohesion: 0.40
Nodes (4): L05 — Taxes retention bar hid contractor reserve on partial coverage, Prevention / Guardrail, Problem / Symptom, Root Cause

### Community 147 - "route.ts"
Cohesion: 0.50
Nodes (3): dynamic, proxy(), RouteContext

### Community 149 - "L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync"
Cohesion: 0.33
Nodes (5): L12 — "Same as last time" leaked stale breakdown fields and disabled net auto-sync, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

### Community 150 - "unescape_csv_cell"
Cohesion: 0.25
Nodes (7): Strip a single leading apostrophe added to neutralize CSV formula prefixes., unescape_csv_cell(), L16 — CSV export-to-import round trip flagged `tax_reserve` and kept `'` escape prefix, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution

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

### Community 155 - "7. Setup & Execution"
Cohesion: 0.67
Nodes (3): 7. Setup & Execution, Option A: Running with Docker Compose (Recommended), Option B: Running Locally

### Community 156 - "U08 — "Save & add another" lost focus and kept the previous pay date"
Cohesion: 0.33
Nodes (5): Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, U08 — "Save & add another" lost focus and kept the previous pay date

### Community 158 - "import_paycheques_batch"
Cohesion: 0.11
Nodes (20): allocate_cents_largest_remainder(), Split distributable cents across active rules using the Largest Remainder…, import_paycheques_batch(), _pick_alias(), Any, 4. Wave 2 — Payday Execution Loop (F12, F13, F14), F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`, F13 — "Money to Move" Checklist → `docs/specs/13-money-to-move-checklist.md` (+12 more)

### Community 162 - "paycheque-dialog.tsx"
Cohesion: 0.12
Nodes (21): L13 — Upcoming "Add" dropped stub breakdown and rewrote future dates to today, Prevention / Guardrail, Problem / Symptom, Root Cause, Solution, Prevention / Guardrail, Problem / Symptom, Root Cause (+13 more)

### Community 164 - "admin/services/guards.ts"
Cohesion: 0.21
Nodes (13): AllocationsPage(), PageProps, PageProps, PaychequesPage(), PageProps, SourceDetailPage(), PageProps, TaxesPage() (+5 more)

## Knowledge Gaps
- **464 isolated node(s):** `chequemate-backend`, `name`, `private`, `dev`, `build` (+459 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 837 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ImportDialog()` connect `ImportDialog` to `next`, `useDialogs`, `_safe_csv_cell`, `sheet-mapper.ts`, `ParsedPaychequeRow`, `parsers.py`, `(dashboard)/layout.tsx`, `DialogProvider`, `_parse_upload_inner`, `paycheques/index.ts`, `dashboard-shell.tsx`, `U12 — Import Review Hid Hours and Note, So Some Rows Couldn't Be Fixed`, `Scroll Layout Inside Astryx `<Dialog>``, `import-dialog.tsx`, `Income & Ingestion`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `Problem / Symptom` connect `list_import_pipeline_logs` to `paycheques/service.py`, `dialog-provider.tsx`, `react`, `payday.ts`, `admin/service.py`, `import_paycheques_batch`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Why does `withYearQuery()` connect `react` to `utils.ts`, `next`, `useDialogs`, `benchmark-run-detail-view.tsx`, `paycheques/index.ts`, `dashboard-shell.tsx`, `list_import_pipeline_logs`, `computeAggregateAllocations`, `import_paycheques_batch`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 63 inferred relationships involving `User` (e.g. with `main()` and `_delete_user_data()`) actually correct?**
  _`User` has 63 INFERRED edges - model-reasoned connections that need verification._
- **What connects `chequemate-backend`, `name`, `private` to the rest of the system?**
  _464 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09649122807017543 - nodes in this community are weakly interconnected._
- **Should `test_app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10884353741496598 - nodes in this community are weakly interconnected._