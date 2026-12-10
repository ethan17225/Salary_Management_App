---
status: shipped
date: 2026-12-10
source: 2026-12-10 Post-Roadmap Comprehensive Code & Security Review (`0eb8c11..826580d`)
---

# 2026-12 Roadmap Post-Review Fixes & Security Hardening

Tracks all 34 findings from the post-roadmap code and security review (Waves A–F).

## Decisions Confirmed
1. **Impersonated backup (`VULN-005`):** Keep `GET /api/export/account.json` available while impersonating; record `ctx.effective_actor` in `audit_logs` with `impersonated_user_id` + `impersonated_email` in `details`.
2. **Password reset rate limit (`VULN-004`):** Keep per-email limit (`3/hour`) in FastAPI with bounded key pruning; remove shared-container `request.client.host` IP bucket with a `shortcut:` comment pointing IP throttling to the reverse proxy / edge WAF.

## Tracker

### Wave A — Security & Auth Hardening
- [x] #1 `getAuthProviders()` preserves `password_reset` (`get-auth-providers.ts`, `payday.ts`)
- [x] #2 `VULN-001` Fix `%09` / control-char open redirect in `sanitizeNextPath` (`auth-redirect.ts`)
- [x] #3 `VULN-002` Pass `ssl.create_default_context()` to `smtp.starttls()` (`password_reset.py`)
- [x] #4 `VULN-003` Atomic token claim + revoke unused reset tokens on password/email change or session revoke (`password_reset.py`, `auth/service.py`, `system/service.py`)
- [x] #5 `VULN-004` Remove shared-IP lockout bucket and prune `_attempts` (`password_reset.py`, `auth/router.py`)
- [x] #7 `VULN-005` Attribute impersonated `account.export`, `sources.merge`, and `import_batch_undo` to `ctx.effective_actor`
- [x] #18 `VULN-006` Block demo account on OAuth link/unlink, only audit deleted unlinks, catch `IntegrityError`
- [x] #19 `VULN-007` Enforce `maintenance_mode` before creating/mutating users in OAuth & login; redirect maintenance errors in `oauth_start`
- [x] #21 Offload scrypt to `asyncio.to_thread` in `password_reset.py` and `delete_me`; verify password before `count_active_admins` locks
- [x] #29c Merge `OAUTH_ERROR_MESSAGES` into `LINK_ERRORS`, reset `sessionExpired` on unlink, preserve `/admin` return path for pure ADMINs

### Wave B — Database Schema (`0011`), SQLite `init_db()` Fix & Migration Parity
- [x] #6 Fix `_is_in_transaction` in `database.py` so `init_db()` doesn't crash upgrading SQLite
- [x] #17 `0011` Per-scope unique index `(user_id, COALESCE(source_id, 0), lower(name))` + `restore_allocations` scope check
- [x] #25 `0011` DB `CHECK` `reimbursement_cents < amount_cents` + `PaychequeSplit.sort_order` `server_default="0"` + sign-safe CSV `money()`
- [x] #16 & #34b Update `migrate_sqlite_to_postgres.py` checksums & `test_migrate_sqlite_to_postgres_and_sequence_sync`, plus `init_db()` SQLite upgrade test

### Wave C — Backend Concurrency, Source Merge, Reassign, Search & Parser Hardening
- [x] #12 `merge_source` preserves fitting fixed/percentage rules under 10000 bps cap and fixes `alias_count`
- [x] #13 Lock `User`/`Paycheque` in `backfill_missing_splits`, `recalculate_paycheque_splits`, `update_paycheque`
- [x] #20 & #34c `VULN-008` Cap CSV/TSV/HTML rows & cols, validate `/parse/remap` mapping & parse errors, `redact_pii` on logged notes
- [x] #23 Search includes `reimbursement_cents` and `[$€£,\s]` in `_matches_paycheque_search`
- [x] #28 & #31 `reassign_paycheques_to_source` skips unchanged rows & batch-deletes splits; reuse `_commit_paycheque` & `compute_contractor_tax_reserve_cents`

### Wave D — Frontend Financial Math, Allocations (F14 + F21) & Checklists
- [x] #8 Fix `computeAggregateTaxSummary` & `TaxesDashboard` bar for reimbursements (`coveredEarnedSpendableCents`, `totalUntaxedNetCents`) + `computeAggregateAllocations` legacy reimbursements
- [x] #9 Filter `rulesForSource` in `PaychequeSplitBreakdown` & `PaychequeDialog.buildSavedToast` (+ `reimbursement_cents`)
- [x] #10 Fix F14+F21 `AllocationsDashboard` (scope switcher for bar & batch edit including `fixed_cents`, simulator %, Add-bucket modal room check)
- [x] #11 Filter `kind === 'bucket' && amount_cents > 0` in Overview & `MoneyToMoveCard`
- [x] #14 & #30f Fix `importRowSchema` earned-net check, integer-cent `savePaychequeSchema`, "Same as last time" earned amount, drawer/auto-sync/hourly with reimbursements
- [x] #22, #29a–b, #32 Local-tz `localDateLabel` for `completed_at`, `completed_at DESC` sort + truncation indicator, `TaxReserveChecklistCard` scope copy, YoY delta `coveredPaychequeCount > 0` guard

### Wave E — Display Currency, Import Review, Resilience, Navigation & Lean Cleanup
- [x] #15, #30a, #34a Chart.js currency `useEffect` deps + `HeroTotalCounter` `fmt` dep, `SourceSplitChart` `activeYear`, empty-month click guard, `sr-only` focus classes
- [x] #23 & #24 Currency `symbol` in labels, `[$€£,\s]` stripping in money parsers/search, `SourcePaychequeLedger` search parity, `shortCurrency` negatives
- [x] #26 `sheet-mapper.ts` 60-char `raw_source_name` truncation & CSV unescape & numeric check; `reconcileEditedImportRow` warning matching & gross-only fix; `fillMissingSource` & `allow_duplicate` fixes
- [x] #27 & #31 Proxy 503 catch, `DashboardLayout` `getPaychequesData` guard, `global-error.tsx` CSS, `actionError()` in 20 admin/system/benchmark/import-log actions, shared login redirect & cookie helpers
- [x] #30b–e & #33 User-scoped onboarding `localStorage` + `withYearQuery`, `/paycheques?import=1` & `sort` sync, `SourceDialog` `?year=` & clean archive, `irregular` cadence label, `tz` cookie `; secure` + first-visit refresh

### Wave F — Documentation, Knowledge Graph & Verification
- [x] Solution docs in `docs/solutions/` (`ce-compound`)
- [x] Update `docs/README.md` & `PROJECT_OVERVIEW.md`, archive plan, refresh `graphify update .`
- [x] Full backend + frontend + Postgres + Docker + `agent-browser` verification
