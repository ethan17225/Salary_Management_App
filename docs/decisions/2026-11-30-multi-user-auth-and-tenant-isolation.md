# ADR: Multi-User Authentication & Tenant Isolation

- **Date:** 2026-11-30
- **Status:** Accepted

## Context
Payday originally ran as a single-user local app with global uniqueness constraints (`sources.name`, `allocation_rules.name`, `source_aliases.raw_name`, `settings.key`) and no user accounts or session boundary. Turning Payday into a multi-user application required adding authentication, scoping every domain table and API query by `user_id`, upgrading existing `/data/salary.db` SQLite volumes without data loss, and protecting Next.js App Router pages and API proxy calls.

## Decision
1. **Zero-Dependency Stdlib Cryptography (`backend/src/auth/utils.py`):**
   - Hash passwords using `hashlib.scrypt` (`n=16384, r=8, p=1, dklen=32`) via `asyncio.to_thread` with a 16-byte `secrets.token_bytes` salt and constant-time `hmac.compare_digest`.
   - Issue stateless HS256 JWTs signed via `hmac` + `hashlib.sha256` keyed by `settings.AUTH_SECRET_KEY`, accepted via either `Authorization: Bearer <token>` or the HTTP-only `payday_session` cookie. Each token embeds a 16-hex password-hash fingerprint (`pwd`) verified on every request and rotated on `PUT /api/auth/profile` so password changes invalidate prior sessions immediately.
   - Startup enforces a non-default 32+ char `AUTH_SECRET_KEY` outside `ENVIRONMENT=local`, restricts `CORS_ORIGINS` to explicit origins (disabling credentials if `"*"` is set), and disables passwordless `POST /api/auth/demo` unless `ENABLE_DEMO_LOGIN=true` in `local`.
2. **Composite Per-User Constraints & Idempotent Table Rebuild (`backend/src/database.py`):**
   - Added `users` table and `user_id` foreign keys across `sources`, `paycheques`, `settings`, `allocation_rules`, `source_aliases`, and `import_pipeline_logs`.
   - Because SQLite `ALTER TABLE` cannot drop single-column `UNIQUE` / `PRIMARY KEY` constraints, `ensure_schema_migrations` idempotently rebuilds legacy `sources`, `settings`, `allocation_rules`, and `source_aliases` tables (with `PRAGMA foreign_keys = OFF` outside the rebuild transaction) into composite `(user_id, ...)` constraints while attributing pre-existing rows to the existing owner ID (or seeded `Demo User` `id = 1`).
3. **Middleware + Verified Server Redirects (`frontend/src/middleware.ts`, `frontend/src/lib/db.ts`):**
   - Middleware redirects page requests missing the `payday_session` cookie to `/login`.
   - Server-side `db.ts` forwards `payday_session` as `Authorization: Bearer <token>` and redirects to `/login` on `401`.
   - `/login` and `/register` pages verify `getCurrentUser()` against the backend before redirecting to `/` so stale or expired cookies never trigger a redirect loop.

## Alternatives Considered
- **Adding `PyJWT` + `bcrypt`/`passlib` to `backend/pyproject.toml`:** Rejected to avoid altering Docker build wheel layers (`llama-cpp-python` compilation cache) when Python stdlib `hashlib.scrypt` and `hmac` provide standard, audited primitives.
- **Separate SQLite database file per user:** Rejected because SQLite WAL connection pooling, cross-user admin/backups, and schema migrations are simpler and safer in a single database with indexed `user_id` tenant scoping.

## Consequences / Trade-offs
- Stateless HS256 JWTs rotate/invalidate on password change via the `pwd` fingerprint; explicit per-device sign-out revocation (without changing passwords) would still require a server-side token blocklist if needed later.
- Production deployments exposed outside localhost must override `AUTH_SECRET_KEY` (enforced on startup) and set `AUTH_COOKIE_SECURE=true` behind HTTPS.
