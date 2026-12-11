---
date: 2026-12-09
category: lean-cleanup
severity: low
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 36 — Cross-Repo Lean Cleanup and Deduplication

## Problem / Symptom
Small duplications and dead wrappers accumulated across the repo:
- Frontend: `withYearParam` duplicated `withYearQuery`; `roleBadge` was duplicated in 3 components; `PaychequesView` was a pass-through wrapper around `PaychequeLedger`.
- Backend: `APP_SETTING_KEYS` duplicated `AdminAppConfigUpdate`; `get_admin_config` queried `app_settings` twice; `_serialize_setting_value` took an unused `key` arg; `export_paycheques_csv` and `build_export_csv` duplicated year/month regex validation; `allocate_cents_largest_remainder` in `allocations.py` had zero production callers.
- Infra: `docker-compose.yml` duplicated the Dockerfile backend `healthcheck` and bind-mounted gitignored `./benchmarks`.

## Root Cause
Incremental feature additions left local helpers and thin wrappers behind.

## Solution
- Centralized `roleBadge` and reused `withYearQuery` in `frontend/src/lib/utils.ts`; rendered `PaychequeLedger` directly from `paycheques/page.tsx` and deleted `paycheques-view.tsx`.
- Removed `APP_SETTING_KEYS`, unused `key` param, duplicate `app_settings` query, duplicate export period regex (`normalize_export_period`), and dead `allocate_cents_largest_remainder` (keeping frontend `allocateCentsLargestRemainder` as the single source of truth).
- Removed duplicated `healthcheck` and default `./benchmarks` mount from `docker-compose.yml`.

## Prevention / Guardrail
Verified with `pytest`, `ruff check .`, `npm test`, `npm run typecheck`, `npm run build`, and `docker compose up -d --build`.
