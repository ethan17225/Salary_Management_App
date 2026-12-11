---
status: shipped
date: 2026-12-09
---

# Whole-Repo Quality & Security Review Fixes (Items 1–36)

Execution plan for all 36 findings from the 2026-12-09 full-repository `/ponytail-review` and `/security-review`.

## Wave 1: Infrastructure, Docker & Supply Chain
- [x] **01.** Forward `ENVIRONMENT` and `ENABLE_DEMO_SEED` in `docker-compose.yml`; document security env vars in `.env.example`; gate `demo_seed_enabled` in `backend/src/config.py`; seed `demo@payday.local` as `USER` instead of `DEVELOPER` in `backend/src/database.py`.
- [x] **09.** Bind backend host port to `127.0.0.1` in `docker-compose.yml`.
- [x] **10.** Exclude `.env*`, `*.pem`, `*.key`, `*.log`, `*.tsbuildinfo`, `Dockerfile`, `.dockerignore` in `frontend/.dockerignore` and `backend/.dockerignore`.
- [x] **11.** Remove hardcoded `DEFAULT_PASSWORD` from `backend/scripts/seed_demo_user.py`; require `--password`/`SEED_DEMO_PASSWORD` or generate via `secrets.token_urlsafe(16)`.
- [x] **31.** Generate `backend/requirements.lock` compatible with `python:3.13-slim` and install from it in `backend/Dockerfile`.
- [x] **32.** Share `image: chequemate-backend:local` between `migrate` and `backend` in `docker-compose.yml`, and add a `HEALTHCHECK` to `frontend/Dockerfile`.
- [x] **35d.** Gate hardcoded personal-email role promotions in `backend/alembic/versions/0005_roles_admin_audit.py` behind `BOOTSTRAP_OWNER_EMAILS=1`.
- [x] **36-compose.** Remove duplicated backend `healthcheck` from `docker-compose.yml` and drop default `./benchmarks` bind mount so fresh clones don't create an empty directory.

## Wave 2: Backend Auth, RBAC, System & Admin
- [x] **02.** Refuse silent OAuth email auto-linking in `backend/src/auth/service.py` when `user.has_password` is true.
- [x] **06.** Restrict `DEVELOPER` mutations in `backend/src/system/service.py` to `USER` targets only (`target_role != USER`), matching the impersonation boundary and updating `docs/specs/10-roles-system-and-admin-console.md`.
- [x] **07.** Move `if not identity.email_verified:` above `get_user_by_email` in `backend/src/auth/service.py` so unverified OAuth logins cannot create new accounts.
- [x] **23.** Move `encoded.encode("ascii")` and `signing_input.encode("ascii")` inside `try:` blocks in `backend/src/auth/oauth.py` so non-ASCII OAuth state/cookies return `OAuthError` redirect instead of 500.
- [x] **24.** Lock active admin rows with `with_for_update()` on non-SQLite dialects in `_count_active_admins` (`backend/src/system/service.py`).
- [x] **26.** Replace full-table Python scans in `get_admin_overview` (`backend/src/admin/service.py`) with SQL `COUNT`/`SUM`/`CASE` aggregations.
- [x] **35b.** Mitigate login timing side-channel in `backend/src/auth/service.py` with a precomputed dummy `scrypt` verification when user/password is absent.
- [x] **35c.** Reject `AUTH_COOKIE_SECURE=False` when `public_app_origin` starts with `https://` in non-local environments (`backend/src/config.py`).
- [x] **36-admin.** Remove unused `APP_SETTING_KEYS` in `backend/src/admin/config_service.py`, pass pre-fetched `rows` to avoid duplicate `app_settings` query in `get_admin_config`, and drop unused `key` parameter in `_serialize_setting_value`.

## Wave 3: Backend Financial Domains, DB & Benchmarks
- [x] **19.** Quantize `Decimal` before bounds validation in `parse_cents` (`backend/src/paycheques/utils.py`) so `"0.001"` and `"9999999.999"` cannot slip past.
- [x] **20.** Validate all CSV row fields and duplicate status before flushing `Source` or mutating `SourceAlias` in `import_paycheques_batch` (`backend/src/paycheques/service.py`).
- [x] **21.** Clear `paycheque.import_hash = None` in `update_paycheque` (`backend/src/paycheques/service.py`) when `source_id`, `paid_on`, or `amount_cents` changes.
- [x] **25.** Lock the user row (`FOR UPDATE` on PostgreSQL) at the start of `import_paycheques_batch` (`backend/src/paycheques/service.py`) to serialize concurrent CSV imports.
- [x] **27.** Update `backend/scripts/migrate_sqlite_to_postgres.py` (`COPY_ORDER`, column lists, `SERIAL_TABLES`, `TRUNCATE`) to match Alembic revision `0005`.
- [x] **28.** Catch `ValueError` in `score_row` (`backend/src/benchmarks/service.py`) when extractors output non-numeric money strings.
- [x] **36-backend.** Deduplicate year/month regex validation in CSV export (`paycheques/router.py` / `service.py`) and remove unused `allocate_cents_largest_remainder` (`backend/src/allocations.py`).

## Wave 4: Import Pipeline & File Upload Security
- [x] **03.** Guard `.ods`/`.xlsx` zip reading with uncompressed size & ratio limits (`_check_zip_bomb`) and cap worksheet/ODS rows at 10,000 in `backend/src/paycheques/parsers.py`.
- [x] **04.** Clamp PDF render scale against page dimensions before `page.render` and reject raster images exceeding 25 MP before `opened.copy()` in `backend/src/paycheques/extractors.py`.
- [x] **08.** Redact 9-digit SIN/SSN and long bank/MICR digit runs in `text_preview` and `tables_preview` before persisting `import_pipeline_logs`.
- [x] **15.** Reject negative/parenthesized amounts and internal hyphens by default in `clean_money` (`backend/src/paycheques/parsers.py`), opting into `allow_negative_abs=True` only for tax/deduction columns.
- [x] **16.** Fix `clean_date` (`backend/src/paycheques/parsers.py`) to check `isinstance(value, dt_date)` (not `datetime.time`) and return `None` when stripped string is empty.
- [x] **17.** Pair `(res, p_text)` before filtering `valid_results` in multi-page PDF LLM fallback (`backend/src/paycheques/parsers.py`).
- [x] **18.** Catch `json.JSONDecodeError` in `extractors.py` and `Exception` in `_llm_fallback_for_text` (`parsers.py`) so flaky LLM output does not discard deterministic parses.
- [x] **34.** Delete unused `parse_table()` and `_match_known_source()` and deduplicate vision `model_name` lookup in `backend/src/paycheques/parsers.py`.

## Wave 5: Frontend Security, Bugs, Dependencies, Unit Tests & Lean
- [x] **05.** Reject `.` / `..` / `/` / `\` path segments with 400 and URI-encode segments in `frontend/src/app/api/[...path]/route.ts`.
- [x] **12.** Upgrade `zod` to `^4.6.6` in `frontend/package.json` and verify `npm audit`, `npm run typecheck`, and `npm run build`.
- [x] **13.** Pass `gross_cents` into `computeAggregateAllocations` (`frontend/src/lib/allocation-engine.ts`) and `buildSavedToast` (`paycheque-dialog.tsx`) to prevent double tax-reserve deduction.
- [x] **14.** Fix local-timezone date formatting (`iso(new Date(parsed))`) and reject negative/parenthesized amounts in `frontend/src/features/paycheques/lib/sheet-mapper.ts`.
- [x] **22.** Preserve `?year=all` on mount in `PaychequeLedger` (`frontend/src/features/paycheques/components/paycheque-ledger.tsx`).
- [x] **29.** Add `catch` error handling around Server Action calls in `paycheque-dialog.tsx`, `import-dialog.tsx`, `source-dialog.tsx`, `allocations-dashboard.tsx`, and `goal-dialog.tsx`.
- [x] **30.** Pass `null` body for `204`/`304` responses in `frontend/src/app/api/[...path]/route.ts`.
- [x] **33.** Add backend regression tests in `backend/test_app.py` and a zero-dependency `node --test` suite for frontend pure financial/date/mapper modules.
- [x] **35a.** Validate numeric IDs with `z.coerce.number().int().positive()` in Server Actions (`allocations`, `admin`, `system`, `import-log`, `benchmark`).
- [x] **36-frontend.** Replace `withYearParam` with `withYearQuery`, centralize `roleBadge` in `frontend/src/lib/utils.ts`, and inline `PaychequeLedger` in `paycheques/page.tsx` (removing `paycheques-view.tsx`).

## Wave 6: Solution Docs, Verification & Container Rebuild
- [x] Write 36 solution docs under `docs/solutions/2026-12-09-NN-<slug>.md` (`01`..`36`) and link the plan in `docs/README.md`.
- [ ] Run `cd backend && pytest && ruff check .`, `cd frontend && npm test && npm run typecheck && npm run build && npm audit`, and `graphify update . --force`.
- [ ] Run `docker compose up -d --build` and verify `docker compose ps` shows all services running and healthy.
