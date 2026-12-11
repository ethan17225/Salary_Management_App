# ADR: Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls

- **Date:** 2026-12-03
- **Status:** Accepted

## Context
ChequeMate previously treated every authenticated account identically, exposing developer telemetry (`Import logs` and `Benchmark` batches) in the personal `Paycheques` workspace and providing no platform administration console or multi-role isolation.

## Decision
1. **DB-backed roles, activation & `token_version` (`users` table)**:
   Store `role` (`USER` | `DEVELOPER` | `ADMIN`), `is_active`, `token_version`, and `last_login_at` directly on `users`, and re-verify them from the database on every request in `get_auth_context`.
2. **Signed dual-actor impersonation JWT**:
   When a `DEVELOPER` or `ADMIN` starts impersonating a permitted target account, mint a short-lived (2h) HS256 JWT carrying both the target's `sub`/`tv`/`pwd` and the actor's `imp_by`/`imp_tv`/`imp_pwd`. On every request, `get_auth_context` verifies both users, enforces `ADMIN -> {USER, DEVELOPER}` and `DEVELOPER -> {USER}` dynamically, blocks nested impersonation, blocks `/api/auth/profile` and `/api/admin/*`, and allows clean exit via `POST /api/auth/impersonation/stop`.
3. **Request-scoped `ContextVar` runtime config (`app_settings`)**:
   Instead of mutating the process-wide `settings` singleton, persist live overrides in `app_settings` and inject `AppRuntimeConfig` per parse request via a `ContextVar` (`use_parse_runtime_config`). Defaults fall back to `settings`, preserving unit test monkeypatches and test isolation.
4. **Pure-Admin non-workspace shell**:
   When signed in as `ADMIN` (and not impersonating), ChequeMate omits the personal `USER` workspace tabs and routes `/` and workspace paths to `/admin`, while keeping the `System` dropdown accessible under a dedicated `SYSTEM` section.

## Alternatives Considered
- **Separate impersonation header or localStorage flag**: Rejected because Next.js Server Components read HTTP-only cookies and would not see client-side headers reliably.
- **Mutating `settings` in-memory**: Rejected because multi-worker deployments and concurrent pytest runs would leak state across requests/tests.

## Consequences / Trade-offs
- Every authenticated API request performs one extra lightweight `app_settings` lookup (tiny key-value table) in addition to the existing user lookup, ensuring immediate maintenance-mode and session-revocation enforcement across all workers.
- `Admin` users who want to manage personal finances do so via a `USER` account (or by impersonating one), keeping the Admin console cleanly focused on operations, governance, and support.
