---
date: 2026-12-09
category: security
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 01 — Fail-Open Compose Environment and Default `DEVELOPER` Demo Seed

## Problem / Symptom
Setting `ENVIRONMENT=production` in `.env` did not propagate into the `backend` container in `docker-compose.yml`. Because `settings.ENVIRONMENT` stayed `"local"`, `validate_security_config()` was skipped, allowing default `AUTH_SECRET_KEY` and `POSTGRES_PASSWORD=payday`, exposing `/docs` and `/openapi.json`, and seeding `demo@payday.local` (`payday123`) as `UserRole.DEVELOPER` even when `ENABLE_DEMO_LOGIN=false`.

## Root Cause
- `docker-compose.yml` did not forward `ENVIRONMENT` or `ENABLE_DEMO_SEED` to `backend.environment`.
- `AppConfig.should_seed_demo` returned `True` whenever `ENVIRONMENT == "local"`, regardless of `ENABLE_DEMO_LOGIN`.
- `seed_database()` and `ensure_schema_migrations()` created `demo@payday.local` with `UserRole.DEVELOPER.value`.

## Solution
- Forwarded `ENVIRONMENT: ${ENVIRONMENT:-local}` and `ENABLE_DEMO_SEED: ${ENABLE_DEMO_SEED:-}` in `docker-compose.yml`.
- Documented `ENVIRONMENT`, `AUTH_SECRET_KEY`, `AUTH_COOKIE_SECURE`, `ENABLE_DEMO_LOGIN`, and `ENABLE_DEMO_SEED` in `.env.example`.
- Updated `AppConfig.should_seed_demo` in `backend/src/config.py` to require `ENABLE_DEMO_SEED=true` or (`ENVIRONMENT == "local" and ENABLE_DEMO_LOGIN`), and added a validator converting empty-string `ENABLE_DEMO_SEED=""` from Compose to `None`.
- Changed the default seeded demo user role in `backend/src/database.py` (`seed_database` and `ensure_schema_migrations`) to `UserRole.USER.value`, and updated `docs/specs/10-roles-system-and-admin-console.md`.

## Prevention / Guardrail
Added `test_security_config_and_demo_seed_gates` and updated `test_rbac_system_impersonation_and_admin_controls` in `backend/test_app.py` to assert `should_seed_demo` gating and that user #1 defaults to `USER`.
