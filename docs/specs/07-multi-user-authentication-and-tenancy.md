---
status: shipped
date: 2026-11-30
---

# Spec: Multi-User Authentication & Tenant Isolation

## Objective
Transition Payday from a single-user local tracker to a multi-user application where each user signs in with their own account and all income sources, paycheques, settings, allocation rules, source aliases, and import pipeline logs are isolated per `user_id`. Existing single-user databases must upgrade idempotently without losing data.

## Tech Stack
- **Backend**: Python 3.11+ (`hashlib.scrypt`, `hmac`, `secrets`), FastAPI, SQLAlchemy 2.0 Async, SQLite WAL mode
- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Zod, HTTP-only `payday_session` cookie

## Commands
- Backend tests & lint: `cd backend && pytest && ruff check .`
- Frontend typecheck & build: `cd frontend && npm run typecheck && npm run build`
- Containers: `docker compose up -d --build && docker compose ps`

## Boundaries
- **Always**: Validate inputs at Pydantic & Zod boundaries, filter every domain query and ID lookup by `user_id == current_user.id`, preserve integer cents and basis points, and keep migrations idempotent.
- **Never**: Expose cross-tenant data or leak whether an ID belongs to another user (return `404` for unowned resource IDs, `409` for unowned `source_id` references), store plaintext passwords, or modify `backend/pyproject.toml` unnecessarily.

## Success Criteria
1. Unauthenticated requests to `/api/state`, `/api/sources`, `/api/paycheques`, `/api/allocations`, `/api/settings`, `/api/export.csv`, `/api/auth/me`, and `/api/auth/profile` return `401`.
2. Users can register (`POST /api/auth/register`), sign in (`POST /api/auth/login`), sign in to the seeded demo account (`POST /api/auth/demo`), update their name/password (`PUT /api/auth/profile`), and sign out (`POST /api/auth/logout`).
3. Two users can simultaneously create sources, allocation rules, source aliases, and settings with identical names/keys (e.g., `"Softchoice"`, `"Essentials"`, `"goal_cents"`).
4. Legacy single-user SQLite databases migrate cleanly on startup via `ensure_schema_migrations`, assigning pre-existing records to the seeded `Demo User` (`id = 1`, `demo@payday.local`).
5. Frontend middleware and Server Component services route unauthenticated visitors to `/login`, provide `/login` and `/register` pages plus a 1-click demo login, and expose an Account modal in the Navbar.
