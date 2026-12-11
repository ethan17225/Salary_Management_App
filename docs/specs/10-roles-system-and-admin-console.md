---
status: active
date: 2026-12-03
---

# Spec: Role-Based Access Control (`USER` / `DEVELOPER` / `ADMIN`), System Dropdown & Admin Control Center

## Objective
Divide ChequeMate user accounts into three explicit roles (`USER`, `DEVELOPER`, `ADMIN`) with strict backend and UI access boundaries:
- **`USER`**: Standard personal workspace (`Overview`, `Paycheques`, `Income sources`, `Tax intelligence`, `Allocations`). Remove the `Import logs` button from `Paycheques`. All telemetry and admin routes/APIs are forbidden (`403`).
- **`DEVELOPER`**: Personal workspace plus one collapsible **`System`** dropdown tab in the sidebar containing **`Import Logs`**, **`Batch Logs`**, and **`Users`**. Sees system-wide logs and users, can create/update/delete/prune Import Logs and Batch Logs, can create `USER`/`DEVELOPER` accounts and update/suspend/reset/revoke/delete `USER` accounts (never `DEVELOPER` or `ADMIN` targets), and can impersonate active `USER` accounts.
- **`ADMIN`**: Dedicated platform control console (no personal `USER` workspace tabs unless impersonating). Sees **`ADMIN`** (`Control center`, `App controls`, `Data inspector`, `Audit log`) plus **`SYSTEM`** (`System` dropdown: `Import Logs`, `Batch Logs`, `Users`). Manages all users (including `ADMIN` role promotion/demotion with last-admin protection), impersonates active `USER` or `DEVELOPER` accounts (never other `ADMIN`s), toggles live app/feature/pipeline controls (`app_settings`), inspects/clears cross-tenant user data, revokes non-admin sessions, and exports the immutable audit log.

## Role & Account Migration
- `thehai.nguyen.dev@gmail.com` → `ADMIN`
- `demo@payday.local` → email updated to `ethannguyen17225@gmail.com` (when absent), role `DEVELOPER`
- `alex@payday.local` → `USER`
- New email/Google OAuth signups → `USER`
- Fresh empty DB seed (`seed_database`) → user #1 (`demo@payday.local`) created as `USER` when `ENABLE_DEMO_SEED=true` (or local `ENABLE_DEMO_LOGIN=true`).

## API Surface
- `GET /api/app-status` — public maintenance & announcement status
- `POST /api/auth/impersonation/stop` — end active impersonation and restore original actor session
- `GET|POST /api/paycheques/import-logs`, `GET|PUT|DELETE /api/paycheques/import-logs/{log_id}`, `POST /api/paycheques/import-logs/prune` — `DEVELOPER` / `ADMIN`
- `GET|POST /api/benchmarks`, `GET|PUT|DELETE /api/benchmarks/{run_id}`, `POST /api/benchmarks/prune` — `DEVELOPER` / `ADMIN`
- `GET|POST /api/system/users`, `PUT|DELETE /api/system/users/{user_id}`, `POST /api/system/users/{user_id}/revoke-sessions`, `POST /api/system/users/{user_id}/impersonate` — `DEVELOPER` / `ADMIN` (with role guards)
- `GET /api/admin/overview`, `GET|PUT /api/admin/config`, `POST /api/admin/config/reset`, `GET /api/admin/users/{user_id}/workspace`, `DELETE /api/admin/users/{user_id}/{paycheques|sources|allocation-rules}/{id}`, `POST /api/admin/users/{user_id}/clear-logs`, `GET /api/admin/audit-logs`, `GET /api/admin/audit-logs/export.csv`, `POST /api/admin/sessions/revoke-all` — `ADMIN` only (blocked while impersonating)

## Boundaries
- **Always**: Verify role, `is_active`, and `token_version` from the database on every request; delete user records in FK-safe order (`Paycheque` before `Source`); escape CSV audit exports (`_safe_csv_cell`); prevent self-delete, self-suspend, self-demotion, or removing the last active `ADMIN`.
- **Never**: Allow impersonation chaining, credential changes while impersonating, `ADMIN` impersonation of another `ADMIN`, `DEVELOPER` mutations on `ADMIN` accounts, or global mutation of Pydantic `settings` singleton from HTTP requests.

## Success Criteria
1. `USER` cannot view `Import logs` button, `System` tab, or `/admin*` / `/system/*` routes (`403` on API, redirected to `/` in UI).
2. `DEVELOPER` has the `System` dropdown (`Import Logs`, `Batch Logs`, `Users`) with full log/batch CRUD/prune, non-admin user CRUD, and `USER` impersonation.
3. `ADMIN` lands on `/admin` without personal `USER` tabs, accesses full platform statistics, live app/pipeline controls, cross-tenant Data Inspector, `USER`/`DEVELOPER` impersonation, `System` dropdown, and CSV-exportable Audit Log.
4. `pytest`, `ruff check .`, `npm run typecheck`, `npm run build`, Alembic `0005`, and live browser checks pass.
