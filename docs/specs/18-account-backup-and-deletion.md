---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F18]
---

# Spec: Full JSON Account Backup + Self-Service Deletion — V1

## Assumptions
1. Deletion reuses the FK-safe delete in `backend/src/system/service.py:delete_system_user` (lines ~339-352: children first, because `paycheques.source_id` is `ON DELETE RESTRICT`). The loop is extracted into `delete_user_data(db, user_id)` and shared, not copied.
2. Hard delete, no grace period. The user is nudged to download a backup first.
3. The backup is versioned JSON with integer cents only. It contains no password hash, token, OAuth subject, or `token_version`.
4. No schema change, no env var, no dependency. It needs approval because it crosses the auth boundary (deleting the signed-in account).

## Objective
As a user, I can take all my data with me (one JSON file) and delete my account myself, without asking an admin.

## Current Behavior
- `backend/src/auth/router.py` has no `DELETE /api/auth/me`. Only `DELETE /api/system/users/{id}` (DEVELOPER/ADMIN) deletes users.
- `/api/export.csv` exports paycheques only. Sources, aliases, rules, splits, and goals can't be exported.

## New Behavior / UX
- **Account & settings → "Your data"**: **Download full backup (JSON)** uses the existing `ExportButton` (fetch + blob; a 401 shows the sign-in-again toast). The file is `chequemate-backup-<YYYY-MM-DD>.json`.
- **Danger section → Delete account** opens a confirm dialog: "Delete your account and all your data? This can't be undone. Download a backup first." It links the backup button. Password accounts enter their current password. OAuth-only accounts type `DELETE`. On success the cookie is cleared and the user lands on `/login` with the toast "Your account was deleted."
- Hidden or disabled with a reason for the demo account ("The demo account can't be deleted."), while impersonating, and for the last active ADMIN.

## Data Model & API
- **`GET /api/export/account.json`** → `{ format: "chequemate-backup", version: 1, exported_at, profile: { name, email, created_at }, settings: {…}, sources: [...], aliases: [{ raw_name, source_id }], allocation_rules: [...], paycheques: [{ …, splits: [...] }] }`. It is sent as an attachment and writes an audit row `account.export`.
- **`DELETE /api/auth/me`** `{ password?: str, confirm?: "DELETE" }` → `204` and clears the session cookie.
  - `400` on a wrong password or missing confirm. `403` for the demo account, while impersonating, or for the last active ADMIN ("At least one active administrator account must remain.").
  - It writes an audit row (`account.delete`, actor kept as `SET NULL` per the `audit_logs` FK) before deleting.
- Zod: `deleteAccountSchema`.

## Tech Stack / Commands
Existing stack. `cd backend && .venv/bin/python -m pytest && ruff check .`; `cd frontend && npm test && npm run typecheck && npm run build`.

## Project Structure
`backend/src/auth/{router,service,schemas}.py`, `backend/src/system/service.py` (extract `delete_user_data`), `backend/src/paycheques/router.py` (backup route on `export_router`), `backend/test_app.py`, `frontend/src/features/auth/{actions/auth-actions.ts,schemas/auth-schema.ts,components/user-menu.tsx}`.

## Testing Strategy
- `test_account_backup_json_contents_and_secrets_excluded`: every section is present, cents are ints, and no `password_hash` or token keys exist.
- `test_delete_me_password_confirm_demo_impersonation_and_last_admin_guards`: a wrong password gives 400; demo, impersonation, and last admin give 403; success gives 204, all rows are gone, and the cookie is cleared.
- Frontend: `deleteAccountSchema` requires a password or `DELETE`.

## Boundaries
- **Always:** delete in one transaction; reuse the shared delete helper; audit-log.
- **Ask first:** soft delete or a grace period; backup restore (deferred).
- **Never:** include secrets in the backup; delete another user.

## Success Criteria
1. The backup round-trips every user-owned table (verified by counts).
2. After deletion, the user's rows are absent from every table and the old session gets 401.
3. Admin delete (`/api/system/users/{id}`) behaves exactly as before.

## Out of Scope (Deferred)
JSON backup restore/import; scheduled backups.

## Open Questions
Resolved:
1. Hard delete immediately (approved 2026-12-10).
2. OAuth-only accounts confirm by typing `DELETE`; no Google re-auth (approved).

## Tasks
- [x] Task: Extract `delete_user_data`, add `GET /api/export/account.json` and `DELETE /api/auth/me` with guards + tests.
  - Acceptance: Both new backend tests pass; admin delete test unchanged.
  - Verify: `cd backend && .venv/bin/python -m pytest && ruff check .`
  - Files: `backend/src/{auth/router.py,auth/schemas.py,system/service.py,paycheques/router.py,paycheques/service.py}`, `backend/test_app.py`
- [x] Task: "Your data" backup button + Delete account dialog in Account & settings.
  - Acceptance: Tests, typecheck, build pass; browser QA deletes a throwaway account.
  - Verify: `cd frontend && npm test && npm run typecheck && npm run build`
  - Files: `frontend/src/features/auth/{actions/auth-actions.ts,schemas/auth-schema.ts,components/user-menu.tsx}`
