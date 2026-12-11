# ChequeMate Documentation

Root documents hold high-level project context: [README.md](../README.md) (setup & API), [PROJECT_OVERVIEW.md](../PROJECT_OVERVIEW.md) (architecture & features), [CONCEPTS.md](../CONCEPTS.md) (domain vocabulary), and [AGENTS.md](../AGENTS.md) (agent workflow & invariants).

## Folder Layout & Lifecycle

| Folder | Purpose | Naming & Status |
| :--- | :--- | :--- |
| [`specs/`](./specs/) | Feature specs (what to build & why) | `NN-<kebab-slug>.md` (`draft` \| `active` \| `shipped` \| `superseded`) |
| `plans/` | Active multi-step plans, audits & refactors *(created on first use)* | `YYYY-MM-<initiative>/` (`active`) |
| [`solutions/`](./solutions/) | Solved dev bugs & prevention notes (`ce-compound`) | `<category>/<slug>.md` |
| [`decisions/`](./decisions/) | Short ADRs for non-obvious trade-offs | `YYYY-MM-DD-<slug>.md` |
| [`deployment/`](./deployment/) | Production deployment runbooks & architecture plans | `<target>-plan.md` |
| [`archive/`](./archive/) | Completed initiatives moved from `plans/` via `git mv` | `YYYY-MM-<initiative>/` (`shipped` \| `superseded`) |

## Feature Specs (`specs/`)

| Spec | Status | Date |
| :--- | :--- | :--- |
| [01 — Gross-to-Net & Tax Intelligence](./specs/01-gross-to-net-tax-intelligence.md) | `shipped` | 2026-11-08 |
| [02 — Pay-Yourself-First Allocations](./specs/02-pay-yourself-first-allocations.md) | `shipped` | 2026-11-08 |
| [03 — Bulk CSV Paystub Importer](./specs/03-bulk-csv-paystub-importer.md) | `shipped` | 2026-11-08 |
| [04 — Goal Pace Chart Overlays](./specs/04-goal-pace-chart-overlays.md) | `shipped` | 2026-11-19 |
| [05 — Filtered CSV Export & Import UI](./specs/05-filtered-csv-export-and-import-ui.md) | `shipped` | 2026-11-19 |
| [06 — Multi-Format Paycheque Ingestion (v1)](./specs/06-multi-format-paycheque-ingestion.md) | `superseded` | 2026-11-20 |
| [06 — Multi-Format Paycheque Ingestion (v2)](./specs/06-multi-format-paycheque-ingestion-v2.md) | `shipped` | 2026-11-20 |
| [07 — Multi-User Authentication & Tenant Isolation](./specs/07-multi-user-authentication-and-tenancy.md) | `shipped` | 2026-11-30 |
| [08 — Vision Benchmark Runs](./specs/08-vision-benchmark-runs.md) | `shipped` | 2026-12-01 |
| [09 — Sign in with Google](./specs/09-google-oauth-signin.md) | `shipped` | 2026-12-03 |
| [10 — Roles, System Dropdown & Admin Console](./specs/10-roles-system-and-admin-console.md) | `active` | 2026-12-03 |
| [11 — Remember Me & Session Persistence](./specs/11-remember-me-login.md) | `shipped` | 2026-12-09 |
| [12 — Immutable Paycheque Split Snapshots](./specs/12-paycheque-split-snapshots.md) | `shipped` | 2026-12-10 |
| [13 — "Money to Move" Checklist](./specs/13-money-to-move-checklist.md) | `shipped` | 2026-12-10 |
| [14 — Allocation Batch Rebalance & Reorder](./specs/14-allocation-rebalance-and-reorder.md) | `shipped` | 2026-12-10 |
| [15 — Import Batch Undo & Ledger Bulk Actions](./specs/15-import-batch-undo-and-bulk-actions.md) | `shipped` | 2026-12-10 |
| [16 — Multi-File Import, Complete Review & Duplicate Preview](./specs/16-multi-file-import-and-review.md) | `shipped` | 2026-12-10 |
| [17 — Source Merge, Guided Archive & Alias Manager](./specs/17-source-merge-and-alias-manager.md) | `shipped` | 2026-12-10 |
| [18 — Full JSON Account Backup + Self-Service Deletion](./specs/18-account-backup-and-deletion.md) | `shipped` | 2026-12-10 |
| [19 — Display Currency Preference (No FX)](./specs/19-display-currency-preference.md) | `shipped` | 2026-12-10 |
| [20 — Forgot / Reset Password (SMTP-Gated)](./specs/20-password-reset.md) | `shipped` | 2026-12-10 |
| [21 — Fixed-Dollar Priority Buckets + Per-Source Overrides](./specs/21-flexible-allocation-rules.md) | `shipped` | 2026-12-10 |
| [22 — Mobile Ledger Cards, Sorting, Drill-Downs & YoY Deltas](./specs/22-ledger-mobile-and-drilldowns.md) | `shipped` | 2026-12-10 |
| [23 — First-Run Onboarding Polish](./specs/23-first-run-onboarding-polish.md) | `shipped` | 2026-12-10 |
| [24 — Google Link/Unlink + Register "Remember Me"](./specs/24-google-linking-and-register-remember-me.md) | `shipped` | 2026-12-10 |
| [25 — Tax-Year Summary CSV Export](./specs/25-tax-year-summary-export.md) | `shipped` | 2026-12-10 |
| [26 — Reimbursement (Net > Gross) Stubs](./specs/26-reimbursement-and-adjustment-stubs.md) | `shipped` | 2026-12-10 |
| [27 — Payroll Adjustments & Clawbacks (V2)](./specs/27-payroll-adjustments-and-clawbacks.md) | `draft` | 2026-12-10 |

## Active Plans (`plans/`)

- [2026-12 PostgreSQL Migration Plan](./plans/2026-12-postgresql-migration/plan.md) (`active`, 2026-12-01)
- [2026-12 Vision Parse Latency Plan](./plans/2026-12-vision-latency/plan.md) (`active`, 2026-12-01)
- [2026-12 Whole-Repo Quality & Security Review Plan](./plans/2026-12-whole-repo-review/plan.md) (`shipped`, 2026-12-09)

## Archived Initiatives (`archive/`)

- [2026-12 Roadmap Post-Review Fixes & Security Hardening](./archive/2026-12-roadmap-post-review-fixes/plan.md) (`shipped`, 2026-12-10)
- [2026-12 Product & UX Roadmap — Execution Plan](./archive/2026-12-product-ux-roadmap/plan.md) (`shipped`, 2026-12-10)
- [2026-11 UI/UX Overhaul — Master Plan](./archive/2026-11-ui-ux-overhaul/master-plan.md) (`shipped`, includes `refactor/01..07` and `ui-audit/01..10`)

## Captured Solutions (`solutions/`)

- [Post-Review Reimbursement Tax Retention & Earned Net](./solutions/logic-errors/2026-12-10-reimbursement-tax-retention-and-earned-net.md) (`2026-12-10`)
- [Per-Scope Allocation Names & Lossless Source Merge](./solutions/logic-errors/2026-12-10-source-merge-and-per-scope-allocation-names.md) (`2026-12-10`)
- [Single-Use Password Reset Tokens & Impersonation Audit Attribution](./solutions/2026-12-10-password-reset-token-revocation-and-impersonation-audit.md) (`2026-12-10`)
- [SQLite `init_db()` Transaction Wrapper Detection](./solutions/logic-errors/2026-12-10-sqlite-init-db-in-transaction-detection.md) (`2026-12-10`)
- ["Money to Move" Filter, Local Dates & Reactive Display Currency](./solutions/ui-bugs/2026-12-10-transfers-to-move-filter-currency-and-local-dates.md) (`2026-12-10`)

- [Product & UX Roadmap Audit Solutions (`2026-12-10`, `L01`–`L22`, `U01`–`U13`, `R01`–`R05`, `S01`, plus Alembic `op.f` naming fix)](./solutions/) (`2026-12-10`, 42 fixes documented individually across `logic-errors/`, `ui-bugs/`, and root)
- [Whole-Repo Quality & Security Review Solutions (`2026-12-09-01` .. `2026-12-09-36`)](./solutions/) (`2026-12-09`, 36 fixes documented individually)

- [Excel split-date (Month/Date) parsing, forward-fill & banner year money collision](./solutions/logic-errors/excel-split-dates-forward-fill-and-banner-year-money-collision.md) (`2026-11-23`)
- [Corrupted-font payroll PDFs & VLM withholding reconciliation](./solutions/logic-errors/corrupted-payroll-pdf-and-vlm-withholding-reconciliation.md) (`2026-11-21`)
- [Hero YearDropdown multi-click navigation stall, popover sizing & Net label](./solutions/ui-bugs/year-dropdown-multi-click-stall-and-popover-sizing.md) (`2026-11-21`)
- [Next.js 15 RSC multi-chunk synchronous ping deadlock on Link navigation](./solutions/ui-bugs/nextjs-15-rsc-multi-chunk-sync-ping-deadlock.md) (`2026-11-23`)

## Architecture Decisions (`decisions/`)

- [Universal import extensions: `source_aliases`, `"deposit"` mode, multi-row PDFs & interactive sheet mapper](./decisions/2026-11-23-universal-import-aliases-and-sheet-mapper.md) (`2026-11-23`)
- [Multi-user authentication & per-user tenant isolation](./decisions/2026-11-30-multi-user-auth-and-tenant-isolation.md) (`2026-11-30`)
- [PostgreSQL + asyncpg + Alembic migration](./decisions/2026-12-01-postgresql-and-alembic-migration.md) (`2026-12-01`)
- [Local vision model 4b, made accurate with prompt fixes and reconciliation guards](./decisions/2026-12-01-local-vision-model-4b.md) (`2026-12-01`)
- [Per-year income goals (`goal_cents:<YYYY>`)](./decisions/2026-12-03-per-year-income-goals.md) (`2026-12-03`)
- [Sign in with Google (backend OIDC, zero new dependencies)](./decisions/2026-12-03-google-oauth-signin.md) (`2026-12-03`)
- [Role-Based Access Control, Dual-Actor Impersonation & Runtime App Controls](./decisions/2026-12-03-rbac-system-and-admin-console.md) (`2026-12-03`)
- [Immutable paycheque split snapshots (`paycheque_splits`)](./decisions/2026-12-10-paycheque-split-snapshots.md) (`2026-12-10`)
- [Import batch link (`paycheques.import_log_id`) and all-or-nothing bulk actions](./decisions/2026-12-10-import-batch-link-and-bulk-actions.md) (`2026-12-10`)
- [Source merge semantics (move, then delete; no schema change)](./decisions/2026-12-10-source-merge-semantics.md) (`2026-12-10`)
- [Display currency preference without FX](./decisions/2026-12-10-display-currency-no-fx.md) (`2026-12-10`)
- [Password reset over stdlib SMTP with hashed single-use tokens](./decisions/2026-12-10-password-reset-stdlib-smtp.md) (`2026-12-10`)
- [Fixed-dollar priority buckets and per-source rule overrides](./decisions/2026-12-10-flexible-allocation-rules.md) (`2026-12-10`)
- [Reimbursements as a separate column; clawbacks deferred](./decisions/2026-12-10-reimbursement-cents.md) (`2026-12-10`)

## Deployment (`deployment/`)

- [OCI Always Free + Cloudflare Zero-Cost Deployment Plan](./deployment/oci-cloudflare-zero-cost-plan.md) (`chequemate.online`, OCI ARM VM + Cloudflare Tunnel + Workers AI + R2 backups)
