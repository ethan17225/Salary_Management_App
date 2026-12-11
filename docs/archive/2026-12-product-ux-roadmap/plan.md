---
status: shipped
date: 2026-12-10
source: 2026-12-10 Product & UX discovery audit (swarm: auth-onboarding, core-loop-ledger, sources-taxes-alloc; verified by critic)
---

# Product & UX Roadmap — Execution Plan (Audit Items, All Tiers)

This plan implements every Must-Have and Nice-to-Have item from the 2026-12-10 product and UX audit, plus every defect that audit found. An AI agent should be able to execute it top to bottom. The plan is self-contained: every issue lists its verified `file:line` evidence, so the agent does not need the original audit conversation.

> [!IMPORTANT]
> Line numbers were verified against commit `0eb8c11` (branch `chequemate_rebrand`). Code moves, so always re-open the cited file and confirm the symptom before editing. If a cited bug no longer reproduces, record that in the tracker below (`n/a — already fixed`) and skip it. Do not write a solution doc for a bug you did not fix.

---

## 0. How to Use This Plan (Agent Operating Protocol)

### 0.1 Read first (every session)
1. `AGENTS.md`: invariants (integer cents/bps, LRM cent conservation, CSV escaping, `ON DELETE RESTRICT`, Alembic + SQLite dual-dialect, `?year=` preservation, native `<dialog>`, `prefers-reduced-motion`, `tabular-nums`, plain UX copy), Ponytail rules, and the commit policy.
2. `graphify-out/GRAPH_REPORT.md`, then `graphify query "<area>"` for the area you are about to touch.
3. `docs/README.md`, `docs/decisions/`, `docs/solutions/` for prior decisions on the subsystem (especially `2026-12-01-plain-copy-on-taxes-and-allocations.md`, `2026-12-03-per-year-income-goals.md`, `2026-11-23-universal-import-aliases-and-sheet-mapper.md`, solutions `13`, `20`, `21`, `25`, `27`, `29`).
4. Skills to load when relevant: `spec-driven-development` (every feature), `ce-compound` (every solution doc), `nextjs-project-architect`, `fastapi-project-architect`, `design-taste-frontend`, `frontend-design`, `mobile-native`, `break-ui` (new screens), `agent-browser skills get core` (UI verification, per user rule).

### 0.2 Two work-item types

| Type | ID prefix | Pre-coding artifact | Post-coding artifact |
|---|---|---|---|
| **Defect** (a bug: the code does the wrong thing) | `L` logic, `U` UI, `R` resilience/runtime, `S` security | none (the evidence in this plan is the spec) | **Solution doc** in `docs/solutions/…` (§0.4) |
| **Feature** (new or improved capability) | `F` + spec number | **Spec** in `docs/specs/NN-<slug>.md` via `/spec-driven-development` (§0.3) | Spec status → `shipped`; decision note when §0.5 applies |

A defect that is fixed inside a feature wave, because the fix needs that feature's schema or UI, still gets its own solution doc. Feature gaps (something that was never built) do not get solution docs. Their spec is the record.

### 0.3 Feature loop (spec-driven, mandatory for every `F` item)
1. **Specify.** Load `/Users/ethan/.gemini/config/skills/spec-driven-development/SKILL.md`. Write `docs/specs/NN-<slug>.md` using the template in §0.6. Start with an **Assumptions** block. Use the exact spec number and slug from this plan. Seed the spec from the feature brief in this plan, and re-verify every touchpoint in code first.
2. **Approval gate.**
   - The spec **needs explicit human approval before coding** if it adds or changes DB schema or constraints, adds an env var, adds a dependency, changes an auth or security boundary, or has a non-empty **Open Questions** section. Post a summary plus the open questions, then **stop the turn** (skill rule).
   - Otherwise (frontend-only or zero-schema changes with no open questions) the user pre-approved scope through this plan. Self-review the spec against the skill's Verification checklist, set `status: active`, and continue.
3. **Plan and tasks.** Add a `## Tasks` section to the spec itself. Use the skill's task template, keep each task to 5 files or fewer, and give each task an Acceptance line and a Verify line. Do not create `tasks/` folders; this repo keeps plans in `docs/`.
4. **Implement.** One task at a time. Write tests alongside the code (backend `backend/test_app.py`, frontend `frontend/src/lib/__tests__/*.test.ts`). Follow the spec. If reality differs, **update the spec first**, then the code.
5. **Verify** (§0.7). Then set the spec to `status: shipped`, add it to the `docs/README.md` spec table, and tick the tracker.

### 0.4 Defect loop (mandatory for every `L`/`U`/`R`/`S` item)
1. Re-open the cited `file:line` and confirm the symptom. Before editing a shared function, run `graphify query` or grep for every caller (Ponytail bug-fix rule).
2. Write a failing test or assert-based check first when the logic is non-trivial (money, dates, branching).
3. Fix the root cause once, in the shared code. Use the smallest complete diff.
4. Write the solution doc (load the `ce-compound` skill) at the path given in the tracker:
   - `docs/solutions/logic-errors/<YYYY-MM-DD>-<id>-<slug>.md`: wrong math, dates, filtering, parsing, dedup.
   - `docs/solutions/ui-bugs/<YYYY-MM-DD>-<id>-<slug>.md`: wrong rendering, interaction, focus, navigation, copy, or touch behavior.
   - `docs/solutions/<YYYY-MM-DD>-<id>-<slug>.md` (root): resilience, auth/session, or security defects that are neither UI nor pure logic.
   - `<YYYY-MM-DD>` is the date the fix landed. `<id>` is the lowercase tracker ID (e.g. `l01`).
5. Template (matches existing `docs/solutions/2026-12-09-*.md`):
   ```markdown
   ---
   date: YYYY-MM-DD
   category: logic-errors | ui-bugs | resilience | security
   severity: critical | high | medium | low
   issue_id: L01
   related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
   related_spec: docs/specs/NN-<slug>.md   # only if fixed inside a feature wave
   ---

   # L01 — <Plain title>

   ## Problem / Symptom
   <What the user saw, with the screen and the exact numbers or copy.>

   ## Root Cause
   <Why, citing file:function and the faulty expression.>

   ## Solution
   <What changed and where. Name the files and functions.>

   ## Prevention / Guardrail
   <The test name that now covers it (preferred), or the invariant or lint rule.>
   ```

### 0.5 Decision notes (`docs/decisions/YYYY-MM-DD-<slug>.md`)
Write a short ADR (Context / Decision / Alternatives considered / Consequences) whenever a spec makes a schema, API, or trade-off choice. Required at minimum for F12, F15, F17, F19, F20, F21, F26 (listed per wave).

### 0.6 Spec template (project flavor of the skill template)
```markdown
---
status: draft | active | shipped
date: YYYY-MM-DD
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [audit pain-point refs, defect IDs fixed inside this spec]
---

# Spec: <Feature> — V1

## Assumptions
## Objective            (user story + what success looks like)
## Current Behavior     (verified file:line)
## New Behavior / UX    (concrete screens, copy, states: empty, loading, error)
## Data Model & API     (tables, columns, constraints, Alembic rev, endpoints, Pydantic + Zod schemas)
## Tech Stack           (no new deps unless approved)
## Commands             (exact verify commands, §0.7)
## Project Structure    (files touched/created)
## Code Style           (one real snippet in house style)
## Testing Strategy     (named backend + frontend tests)
## Boundaries           (Always / Ask first / Never)
## Success Criteria     (specific, testable; include what must NOT change)
## Out of Scope (Deferred)
## Open Questions
## Tasks                (added after approval)
```

### 0.7 Verification gates (run the layer you touched; all of them at wave end)
```bash
cd backend && pytest && ruff check .
cd frontend && npm test && npm run typecheck && npm run build
graphify update .                      # after code changes (--force after deletions)
docker compose up -d --build && docker compose ps   # wave end: backend healthy, frontend up
```
- **UI changes:** verify with `agent-browser` (`/opt/homebrew/bin/agent-browser`, guide via `agent-browser skills get core`) against `http://localhost:8080`. Check light and dark mode, a 390px mobile width, and keyboard-only navigation. Save screenshots under the conversation's brain folder.
- **Schema changes:** run `alembic upgrade head` on Postgres **and** confirm the SQLite path (`ensure_schema_migrations` in `backend/src/database.py:257`) creates the same columns and constraints (dual-dialect burn-in invariant). Update `backend/scripts/migrate_sqlite_to_postgres.py` (`COPY_ORDER`, column lists, `SERIAL_TABLES`, `TRUNCATE`); see solution `2026-12-09-27`.

### 0.8 Commits
Follow AGENTS.md §8: Conventional Commits, logical chunks per wave (schema + backend + tests → frontend → docs + graphify), intentional staging. **Commit incrementally without asking** at reasonable, self-contained milestones during development—do not hold everything until the entire task or wave is done. Never push unless asked.

---

## 1. Capability Map & Build Order

| Module id | Wave | Spec / scope | Depends on | Schema? |
|---|---|---|---|---|
| `trust-hotfix` | 1 | Defects only (no spec) | — | No |
| `split-snapshots` | 2 | F12 | trust-hotfix | **Yes** (rev `0006`) |
| `money-to-move` | 2 | F13 | split-snapshots | No (uses 0006) |
| `allocation-rebalance` | 2 | F14 | — | No |
| `import-batch-undo` | 3 | F15 | — | **Yes** (rev `0007`) |
| `multi-file-import` | 3 | F16 | import-batch-undo | Maybe (dup override; see spec) |
| `source-hygiene` | 4 | F17 | import-batch-undo (reassign reuse) | No |
| `account-ownership` | 5 | F18 | — | No |
| `display-currency` | 5 | F19 | — | No (settings KV) |
| `password-reset` | 5 | F20 | — | **Yes** (rev `0008`) + env |
| `flexible-allocations` | 6 | F21 | split-snapshots, allocation-rebalance | **Yes** (rev `0009`) |
| `ledger-mobile-drilldowns` | 6 | F22 | money-to-move (split UI), import-batch-undo (selection UI) | No |
| `onboarding-continuity` | 6 | F23 | multi-file-import (global ImportDialog) | No |
| `google-account-linking` | 6 | F24 | — | No (uses `user_oauth_identities`) |
| `tax-summary-export` | 6 | F25 | split-snapshots (reserve snapshots) | No |
| `reimbursement-stubs` | 6 | F26 | tax-summary-export | **Yes** (rev `0010`) |

Build order: `trust-hotfix` → (`split-snapshots` → `money-to-move`), `allocation-rebalance` → `import-batch-undo` → `multi-file-import` → `source-hygiene` → `account-ownership`, `display-currency`, `password-reset` → Nice-to-Have wave.

Alembic revision numbers are **targets**. If another branch lands a revision first, renumber sequentially and keep `down_revision` chained.

---

## 2. Master Tracker

Status legend: `[ ]` todo · `[~]` in progress · `[x]` done · `n/a` already fixed / not reproducible.

### Wave 1 — Trust & Correctness Hotfix (zero schema)
| ✓ | ID | Defect | Solution doc path |
|---|---|---|---|
| [x] | L01 | Overview "All years" goal compares all-year earnings vs goal-years only | `logic-errors/<date>-l01-overview-all-years-goal-scope.md` |
| [x] | L02 | Goal % capped at 100%; December "Needed / mo" spike | `logic-errors/<date>-l02-goal-pct-cap-and-december-runway.md` |
| [x] | L03 | "Latest paycheques" ignores selected year | `logic-errors/<date>-l03-latest-paycheques-ignore-active-year.md` |
| [x] | L04 | "across N income sources" counts archived sources | `logic-errors/<date>-l04-active-sources-count-archived-fallback.md` |
| [x] | L05 | Taxes retention bar hides contractor reserve on partial coverage | `logic-errors/<date>-l05-retention-bar-partial-coverage-reserve.md` |
| [x] | L06 | "100.0% retained" for untaxed contractors | `logic-errors/<date>-l06-retention-rate-ignores-contractor-reserve.md` |
| [x] | L07 | Taxes KPI #2 omits unclassified withholding | `logic-errors/<date>-l07-taxes-kpi-unclassified-withholding.md` |
| [x] | L08 | `nextSemimonthly` early payday → "every 1d" + source dropped | `logic-errors/<date>-l08-semimonthly-early-payday-prediction.md` |
| [x] | L09 | Server-UTC vs browser-local "today" drift | `logic-errors/<date>-l09-server-utc-today-drift.md` |
| [x] | L10 | New bucket `sort_order = rules.length + 1` collisions | `logic-errors/<date>-l10-allocation-sort-order-collision.md` |
| [x] | L11 | "Try a split" ignores contractor reserve; asks for net hourly | `logic-errors/<date>-l11-split-simulator-reserve-and-gross-wage.md` |
| [x] | L12 | "Same as last time" leaks stale fields, breaks net auto-sync | `logic-errors/<date>-l12-same-as-last-time-stale-fields.md` |
| [x] | L13 | Upcoming "Add" drops breakdown, rewrites future date to today | `logic-errors/<date>-l13-upcoming-payday-prefill.md` |
| [x] | L14 | Import review: any edit clears all warnings; error banner in empty tab | `logic-errors/<date>-l14-import-row-edit-clears-warnings.md` |
| [x] | L15 | PDF pages silently truncated (5 OCR / 15 text) | `logic-errors/<date>-l15-pdf-page-cap-silent-truncation.md` |
| [x] | L16 | CSV export → import round trip: `tax_reserve` notice, `'` prefix kept | `logic-errors/<date>-l16-csv-round-trip-reserve-and-quote-prefix.md` |
| [x] | L17 | Source detail shows "—" cadence despite `pay_schedule` | `logic-errors/<date>-l17-source-detail-ignores-pay-schedule.md` |
| [x] | L18 | Ledger search misses `$1,500` and breakdown fields | `logic-errors/<date>-l18-ledger-search-formatted-money.md` |
| [x] | U01 | `.env` setup copy on public login/register | `ui-bugs/<date>-u01-auth-card-env-oauth-copy.md` |
| [x] | U02 | "Inspect log #" shown to `USER` → silent redirect | `ui-bugs/<date>-u02-import-dialog-inspect-log-role-gate.md` |
| [x] | U03 | `N` shortcut hint unreachable; `Shift+N` triggers | `ui-bugs/<date>-u03-new-paycheque-shortcut-discoverability.md` |
| [x] | U04 | Picker accepts binary `.xls`, backend rejects with 415 | `ui-bugs/<date>-u04-xls-picker-accept-mismatch.md` |
| [x] | U05 | `?year=` dropped on `/sources`, brand logo, source cards | `ui-bugs/<date>-u05-year-param-dropped-on-sources-nav.md` |
| [x] | U06 | Duplicate Settings triggers; mobile drawer stays open | `ui-bugs/<date>-u06-duplicate-settings-trigger-mobile-drawer.md` |
| [x] | U07 | Touch targets < 44px; goal dialog autofocus pops keyboard | `ui-bugs/<date>-u07-touch-targets-and-goal-autofocus.md` |
| [x] | U08 | "Save & add another" loses focus | `ui-bugs/<date>-u08-save-and-add-another-focus.md` |
| [x] | U09 | Taxes hero "True spendable" violates plain-copy ADR | `ui-bugs/<date>-u09-taxes-true-spendable-copy.md` |
| [x] | U10 | "Remove all" goals / "Sign out all devices" fire without confirm | `ui-bugs/<date>-u10-destructive-actions-confirmation.md` |
| [x] | U11 | Add bucket at 100% silently saves "Paused" | `ui-bugs/<date>-u11-add-bucket-silently-paused.md` |
| [x] | R01 | Backend outage boots signed-in users to `/login` | `<date>-r01-get-current-user-outage-redirect.md` |
| [x] | R02 | Server Action rejection freezes auth/account spinners (modal un-closable) | `ui-bugs/<date>-r02-auth-server-action-rejection-freeze.md` |
| [x] | R03 | 401 mid-form: raw error, no re-auth, lost `?next=` | `<date>-r03-session-expiry-next-redirect.md` |
| [x] | R04 | ExportButton saves 401/500 JSON as `.csv` | `ui-bugs/<date>-r04-export-button-error-download.md` |
| [x] | R05 | Only `global-error.tsx`: light-mode hex, wrong message, no nav | `ui-bugs/<date>-r05-dashboard-error-boundary.md` |
| [x] | S01 | Shared demo account: visitors can change its password and revoke sessions; demo button shown when backend disables demo | `<date>-s01-demo-account-mutation-guard.md` |

### Wave 2 — Payday Execution Loop
| ✓ | ID | Item | Artifact |
|---|---|---|---|
| [x] | F12 | Immutable paycheque split snapshots | `docs/specs/12-paycheque-split-snapshots.md` + ADR |
| [x] | F13 | "Money to move" checklist (buckets + tax reserve) | `docs/specs/13-money-to-move-checklist.md` |
| [x] | F14 | Allocation batch rebalance & reorder | `docs/specs/14-allocation-rebalance-and-reorder.md` |
| [x] | L19 | Rule/reserve edits rewrite past years (fixed by F12) | `logic-errors/<date>-l19-retroactive-split-and-reserve-mutation.md` |
| [x] | L20 | Raising a bucket at 100% fails with 400 unless another is lowered first (fixed by F14) | `logic-errors/<date>-l20-rebalance-at-full-allocation.md` |

### Wave 3 — Import Confidence & Batch Recovery
| ✓ | ID | Item | Artifact |
|---|---|---|---|
| [x] | F15 | Import batch undo + ledger multi-select bulk actions | `docs/specs/15-import-batch-undo-and-bulk-actions.md` + ADR |
| [x] | F16 | Multi-file import, complete review table, duplicate preview | `docs/specs/16-multi-file-import-and-review.md` |
| [x] | L21 | Sheet mapper silently drops rows 201+ (fixed by F16) | `logic-errors/<date>-l21-sheet-mapper-200-row-truncation.md` |
| [x] | L22 | Same-day identical deposits silently skipped; edited rows re-import (fixed by F16) | `logic-errors/<date>-l22-import-hash-dedup-collisions.md` |
| [x] | U12 | Review table hides `hours`/`note`, so a row can be blocked with no way to fix it (fixed by F16) | `ui-bugs/<date>-u12-import-review-hidden-hours-note.md` |

### Wave 4 — Source Hygiene
| ✓ | ID | Item | Artifact |
|---|---|---|---|
| [x] | F17 | Source merge, guided archive, alias manager | `docs/specs/17-source-merge-and-alias-manager.md` + ADR |
| [x] | U13 | Delete source → Confirm → 409 dead end (fixed by F17) | `ui-bugs/<date>-u13-source-delete-dead-end.md` |

### Wave 5 — Account Ownership & Launch Readiness
| ✓ | ID | Item | Artifact |
|---|---|---|---|
| [x] | F18 | Full JSON account backup + self-service deletion | `docs/specs/18-account-backup-and-deletion.md` |
| [x] | F19 | Display currency preference (no FX) | `docs/specs/19-display-currency-preference.md` + ADR |
| [x] | F20 | Forgot / reset password (SMTP-gated) | `docs/specs/20-password-reset.md` + ADR |

### Wave 6 — Nice-to-Have
| ✓ | ID | Item | Artifact |
|---|---|---|---|
| [x] | F21 | Fixed-dollar priority buckets + per-source overrides | `docs/specs/21-flexible-allocation-rules.md` + ADR |
| [x] | F22 | Mobile ledger cards, sorting, drill-downs, YoY deltas | `docs/specs/22-ledger-mobile-and-drilldowns.md` |
| [x] | F23 | Smart year landing, one-click import, onboarding polish | `docs/specs/23-first-run-onboarding-polish.md` |
| [x] | F24 | Google link/unlink + "Remember me" on register | `docs/specs/24-google-linking-and-register-remember-me.md` |
| [x] | F25 | Tax-year summary CSV export | `docs/specs/25-tax-year-summary-export.md` |
| [x] | F26 | Reimbursement (net > gross) and clawback stubs | `docs/specs/26-reimbursement-and-adjustment-stubs.md` + ADR |

### Wave 7 — Close-out
| ✓ | Item |
|---|---|
| [x] | `PROJECT_OVERVIEW.md` (features, API table, business rules), `CONCEPTS.md` (new terms: split snapshot, money to move, import batch, alias, display currency), `README.md` env vars |
| [x] | `docs/README.md`: spec table rows 12–26, solutions index section for this plan, decisions list, plan status |
| [x] | `graphify update .` (and `/graphify . --update` for docs) |
| [x] | Full gate (§0.7) + container rebuild + `agent-browser` smoke of every main route |
| [x] | Set this plan `status: shipped`, then `git mv docs/plans/2026-12-product-ux-roadmap docs/archive/` |

---

## 3. Wave 1 — Trust & Correctness Hotfix

**Goal:** remove every verified wrong number, broken link, and frozen state, with no schema changes. Work in four batches; run the frontend gate after each.

### Batch 1A — Overview & goal math (`frontend/src/features/overview/`)
- **L01** `lib/compute-overview.ts:111-114` (`computeOverviewYearSlice`). In "All years" mode, `goalSum = sumY` sums every year, but `goal` sums only years that have a goal. **Fix:** compute the all-years progress numerator from only the years in `goalYears`, so it is like-for-like. When no year has a goal, keep today's "no goal" state. **Test:** 2024 = $50k (no goal), 2025 = $30k (goal $60k) gives 50%, not reached.
- **L02** `compute-overview.ts:116`: `Math.min(100, …)` hides over-achievement. Keep the progress *bar* clamped, but show the true % in text (e.g. `130%`). `compute-overview.ts:120` + `components/overview-dashboard.tsx:455-463`: `goalLeft / monthsLeft` explodes when `monthsLeft < 1`. **Fix:** when fewer than 1 month remains, show "Needed by Dec 31: $X" (the remaining amount, no `/mo`). **Test:** Dec 25 with a $1,000 shortfall shows `$1,000` remaining, not `$5,073 / mo`.
- **L03** `overview-dashboard.tsx:702`: pass `inY.slice(0, 5)` (the year-filtered list) instead of `paycheques.slice(0, 5)`. Keep the "See all paycheques" link and its `?year=` as they are.
- **L04** `overview-dashboard.tsx:110`: when the active-source count is 0, don't fall back to `sources.length`. Count the distinct sources in `inY` instead.

### Batch 1B — Taxes, schedules, dates, allocations (`frontend/src/lib/`, `features/taxes`, `features/allocations`)
- **L05** `features/taxes/components/taxes-dashboard.tsx:54-70, 265-272`. `partialCoverage` forces `barResCents = 0` and hides the "Tax to set aside" legend. **Fix:** in partial-coverage mode, still render the reserve segment, computed only from the paycheques in the bar's denominator. Keep the existing coverage note (L219). The bar, the Hero (L119), and KPI #4 (L197) must agree on the reserve for the same subset, or label clearly which subset each uses. **Test:** add `computeAggregateTaxSummary` vectors for a mixed T4 + untaxed contractor user in `financial-and-mapper.test.ts`.
- **L06** `lib/tax-intelligence.ts:162-167` (`netRetentionRateBps`) ignores `contractorTaxReserveCents`. **Fix:** define the displayed retention as `(net − contractor reserve) / gross-equivalent`. For untaxed sources, the gross-equivalent is the net amount. Rename the badge copy to plain language (see U09). **Test:** an untaxed contractor with a 30% reserve shows `70.0%`.
- **L07** `taxes-dashboard.tsx:167-172` vs `:460-462`: the KPI #2 subtitle omits `unclassifiedWithheldCents`, but the table folds it into Deductions. **Fix:** show `Tax $X · Deductions $Y · Other $Z` in the KPI (hide Other when it is 0), and add an "Other withheld" column or footnote to the table instead of folding it silently.
- **L08** `lib/utils.ts:132-143` (`nextSemimonthly`), `:161-166`, `:185-186` (`computeUpcomingPaydays`). **Fix:** (a) treat a payday within 3 days *before* the 15th or month-end as that anchor (early holiday pay), so the next prediction is the following anchor; (b) ignore 0-day gaps (same-day bonus cheques) in `auto` median detection; (c) stop hiding a source after 2 missed cycles. Instead keep it listed with `N days late` up to a cap (e.g. 3 cycles), and only then hide it. **Test:** last pay Fri 2026-11-13 (15th falls on a Sunday) predicts 2026-11-30, not 2026-11-15.
- **L09** `features/overview/services/get-overview-data.ts:10`, `app/(dashboard)/taxes/page.tsx:21`, `app/(dashboard)/allocations/page.tsx:22` compute `iso(new Date())` in container UTC; `features/paycheques/components/paycheque-dialog.tsx:61,71` use browser local time. **Fix (no deps):** set a `tz` cookie from `Intl.DateTimeFormat().resolvedOptions().timeZone` in the client shell (`dashboard-shell.tsx`). Add `todayIso(tz?)` to `lib/utils.ts` using `Intl.DateTimeFormat('en-CA', { timeZone })`, and use it in all three server call sites, falling back to UTC. Validate the cookie value against `Intl.supportedValuesOf('timeZone')`, or catch the `RangeError`. **Test:** `todayIso('America/Toronto')` at 2026-12-11T03:00Z returns `2026-12-10`.
- **L10** `features/allocations/components/allocations-dashboard.tsx:197`: use `max(sort_order) + 1`, not `rules.length + 1`.
- **L11** `allocations-dashboard.tsx:137-164, 568-583` ("Try a split"). **Fix:** add a source selector (default: most recent source). In direct mode, subtract that source's `tax_reserve_bps` reserve before calling `allocateCentsLargestRemainder`, and show the reserve as its own row. Relabel the hourly field to "Hourly wage (gross)" with an optional "Withholding %" (default: that source's historical effective rate when stubs exist, else 0). The simulator never persists anything.
- **U11** `allocations-dashboard.tsx:189-199, 707-712`: when `availBps === 0`, the Add Bucket dialog shows an inline note ("You're at 100%. This bucket will be paused until you free up room.") and offers a "Rebalance" link (F14 later turns this into a real rebalance UI; in Wave 1, link to the bucket list).
- **U09** `taxes-dashboard.tsx:115-116`: replace "True spendable" with the plain-copy wording from `docs/decisions/2026-12-01-plain-copy-on-taxes-and-allocations.md` (e.g. "Yours to spend").

### Batch 1C — Paycheque dialog, import dialog, shell UI (`features/paycheques`, `components/`)
- **L12** `paycheque-dialog.tsx:439-456` ("Same as last time"): copy *all* breakdown fields from `lastForSrc`, setting them to empty when the last cheque was net-only, so nothing leaks from another source. Re-enable net auto-sync whenever the copied cheque had a full breakdown.
- **L13** `features/overview/components/upcoming-paydays-list.tsx:84-90`: prefill gross/tax/deductions/hours from that source's last paycheque. Use `u.next` as `paidOn` when it is today or earlier; when the prediction is in the future, keep `u.next` too, so the user logs ahead on purpose and is never silently given today's date. The date input stays editable.
- **L14** `features/paycheques/components/import-dialog.tsx:289-293` (`updateRow`): re-run the client row validator (`importRowSchema`, plus the gross − tax − deductions ≈ net check) after an edit. Keep parser warnings that still apply, and drop only the warnings tied to the edited field. Do not reset `confidence` to 1 unless every warning has cleared. `:350-356`: on a partial import error, switch `activeSheet` to the first tab that has failing rows.
- **U02** `import-dialog.tsx:513-526`: render the "Inspect log #" link only for `DEVELOPER`/`ADMIN`. Pass the role down from the dashboard layout (it already fetches `getCurrentUser()`) through `DialogProvider` context.
- **U03** `components/ui/dialog-provider.tsx:115-132`: ignore the shortcut when `e.shiftKey || e.metaKey || e.ctrlKey || e.altKey`. Show a discoverable hint: a `<kbd>N</kbd>` badge inside the "Add paycheque" button (hidden on `pointer: coarse`). Remove the unreachable hint in `latest-paycheques-list.tsx:20-27`.
- **U04** `import-dialog.tsx:41`: drop binary `.xls` from `accept` (keep `.xlsx`, `.xlsm`, `.ods`, `.csv`, `.tsv`). Make the backend 415 for OLE2 (`backend/src/paycheques/parsers.py:64-66`) return the plain message "Old .xls files aren't supported. Save as .xlsx or .csv and try again."
- **U05** `components/layout/dashboard-shell.tsx:48-53` (set `keepYear: true` for `/sources`), `:386` (brand logo uses `withYearQuery('/')`), `features/sources/components/source-card.tsx:19` (append the current `?year=`). `/sources` may ignore the year for its all-time cards, but it must carry the param through.
- **U06** `dashboard-shell.tsx:391-422`: keep one trigger, the profile button, labelled for screen readers as "Account & settings". Make it call Astryx `closeMobileNav()` before `openAccountDialog()`.
- **U07** `components/ui/year-dropdown.tsx:140` and `paycheque-dialog.tsx:323`: add the `pointer: coarse` 44px minimum. `features/overview/components/goal-dialog.tsx:199`: drop `hasAutoFocus` on coarse pointers (`matchMedia('(pointer: coarse)')`).
- **U08** `paycheque-dialog.tsx:211-223`: after "Save & add another", focus the Take-home input with a ref. Keep `paid_on`, and nudge it by the source's cadence when `pay_schedule` is known.
- **U10** `goal-dialog.tsx:259-273` ("Remove all") and `features/auth/components/user-menu.tsx:283-292` ("Sign out all devices"): require an Astryx `AlertDialog` confirmation, matching the existing preset-confirm pattern in `allocations-dashboard.tsx:739-755`. In `user-menu.tsx:301-328`, move destructive "Sign out" out of the Save/Close row into the danger section.

### Batch 1D — Auth, session & resilience (`features/auth`, `lib/db.ts`, `middleware.ts`, `app/`)
- **U01** `features/auth/components/auth-card.tsx:182-203`: when `!providers.google`, render nothing (no disabled button, no `.env` copy).
- **R01** `features/auth/services/get-current-user.ts:6-14`: return `null` **only** on 401/403. On network errors or 5xx, throw a typed `BackendUnavailableError` so the dashboard error boundary (R05) shows "ChequeMate can't reach its server. Try again." with a Retry button. `get-auth-providers.ts:14-28` gets the same treatment on the login page (show a banner, don't silently use defaults).
- **R02** `auth-card.tsx:95-117,125`, `user-menu.tsx:71,91,106,116,132`, `components/layout/dashboard-shell.tsx:300`, `components/ui/maintenance-screen.tsx:27`: wrap every Server Action call in `try/catch/finally`. Always clear `pending`. Show the error banner or toast already used by the dialogs (follow solution `2026-12-09-29`). Check the `logoutAction()` result (`user-menu.tsx:106`).
- **R03** `lib/db.ts:93-108`: on 401, throw a typed `SessionExpiredError`. Dialog callers catch it and show "Your session ended. Sign in again" with a link to `/login?next=<current path+query>`. `middleware.ts:21-24` and `db.ts:55,66,80` append `?next=` (encoded path + query). On successful login, redirect to `next` only when it is a same-origin relative path (`startsWith('/') && !startsWith('//')`), otherwise to `/`. **Test:** a unit test for the `next` sanitizer.
- **R04** `components/ui/export-button.tsx:7-27`: replace the raw `<a download>` with a `fetch`. On `!ok`, show an error toast (401 uses the R03 copy). On ok, download through a `blob` + object URL, keeping the filename from `Content-Disposition`.
- **R05** Add `app/(dashboard)/error.tsx`, a client boundary that renders *inside* `DashboardShell` with theme tokens (no hex). Show the real category (server unreachable vs. something broke), a "Try again" button (`reset()`), and a "Back to Overview" link that keeps `?year=`. Fix `app/global-error.tsx:11-29` to use token-based classes and accurate generic copy.
- **S01** `app/(auth)/login/page.tsx:36`: show the demo button only when `getAuthProviders()`/`app-status` reports demo enabled by the backend (`backend/src/auth/router.py:187`), not just when the frontend env flag is set. `backend/src/auth/service.py:239-254` (`update_user_profile`) and `auth/router.py:206` (`logout-all`): reject changes to password, name, and sessions for the seeded demo account (`403`, "The demo account can't be changed."). Hide those controls in `UserMenu` for the demo user. **Test:** a backend test that the demo profile update returns 403.

### Batch 1E — Import/export backend correctness (`backend/src/paycheques/`)
- **L15** `extractors.py:24-25, 37, 136` (`MAX_PDF_TEXT_PAGES = 15`, `MAX_OCR_PAGES = 5`): when pages are skipped, append a `ParseResponse` warning ("Only the first N of M pages were read. Split the PDF to import the rest."). Show it in the ImportDialog meta banner. **Test:** a backend test with a 6-page PDF fixture (or a mocked page count).
- **L16** `service.py:286-298, 323, 330`: (a) the importer recognises `tax_reserve` as a known export-only column and ignores it silently (no "Ignored columns" notice); (b) on import, strip one leading `'` when the remaining value starts with `= + - @` (the exact inverse of `_safe_csv_cell`). Never strip from other values. **Test:** export → import round trip of a source named `=Acme` yields the same source name and 0 duplicates.
- **L17** `frontend/src/features/sources/services/get-source-by-id.ts:29-44` + `source-detail-view.tsx:142-146, 216-225`: when `source.pay_schedule` is not `auto`/`irregular`, show it as the cadence (e.g. "Biweekly (set)"), and fall back to median-gap detection otherwise.
- **L18** `paycheque-ledger.tsx:118-122` + `backend/src/paycheques/service.py:312` (export `q`): normalise the money query (strip `$`, `,`, spaces, then match `amount/gross/tax/deductions` formatted as `0.00`). Keep the client filter and the server export filter identical (shared rule, or one documented in both places with the same test vectors). **Test:** `"$1,500"` matches `150000` cents.

**Wave 1 exit:** all of §0.7 is green. Every Wave 1 tracker row is `[x]` or `n/a`, with one solution doc per fixed row. Containers are rebuilt. An `agent-browser` pass covers Overview (current year, prior year, and All years), Taxes (mixed user), Allocations (at 100%), the import dialog as a USER, and login with OAuth off.

---

## 4. Wave 2 — Payday Execution Loop (F12, F13, F14)

### F12 — Immutable Paycheque Split Snapshots → `docs/specs/12-paycheque-split-snapshots.md`
**Pain:** `frontend/src/lib/allocation-engine.ts:176-207` and `lib/tax-intelligence.ts:69-78` recompute every historical paycheque from the *current* `allocation_rules` and `sources.tax_reserve_bps`. Editing a rule or raising a reserve from 20% to 30% rewrites 2024–2025 on `/taxes`, `/allocations`, `/sources`, and in CSV export (L19).
**Brief for the spec:**
- **Table `paycheque_splits`** (Alembic `0006` + SQLite `ensure_schema_migrations`): `id`, `user_id` FK CASCADE, `paycheque_id` FK CASCADE, `kind` CHECK IN (`'tax_reserve'`,`'bucket'`), `rule_id` FK → `allocation_rules` `ON DELETE SET NULL`, `label` (1–50), `category` (nullable, same CHECK set as rules), `color` (#RRGGBB), `weight_bps` (nullable, 1..10000), `amount_cents` BIGINT ≥ 0, `sort_order` INT, `completed_at` TEXT nullable (ISO-8601 UTC; used by F13). Index `(user_id, completed_at)`, `(paycheque_id)`. Store the reserve *rate* used as `weight_bps` on the `tax_reserve` row.
- **Single source of truth for math:** port Largest Remainder back into the backend (`backend/src/allocations.py`, `allocate_cents_largest_remainder`, removed as unused in solution 36). Keep the frontend `allocateCentsLargestRemainder` for previews only. Add **shared parity vectors**: the same input/expected JSON cases asserted in `backend/test_app.py` and `frontend/src/lib/__tests__/financial-and-mapper.test.ts`.
- **Write path:** in `paycheques/service.py`, on create and on import commit (`import_paycheques_batch`), compute reserve = `amount_cents × source.tax_reserve_bps / 10000` (same rounding as today; see solution 13 for the double-reserve trap), then split `amount − reserve` across *active* rules with LRM, and insert rows in the same transaction.
- **Edit policy:** on `update_paycheque`, when `amount_cents` or `source_id` changes, regenerate splits **only if none are completed**. If any are completed, keep them and return a `splits_stale: true` flag; the UI offers "Recalculate split" (which resets completion after a confirm). Note/hours/date edits never touch splits.
- **Read path:** `GET /api/state` and `GET /api/paycheques` include `splits` per paycheque. `computeAggregateAllocations` and `computeAggregateTaxSummary` use snapshots when present and fall back to live calculation for legacy rows. Legacy rows are labelled "Estimated with current rules" in the UI.
- **Backfill:** a one-click "Freeze past splits" action on `/allocations` (POST `/api/paycheques/splits/backfill`), with the decision in Open Questions. The default proposal is to backfill legacy paycheques using current rules on explicit user action only, never automatically in a migration. Backfilled rows are marked `completed_at = NULL`, and the F13 checklist excludes rows older than N days unless the user opts in (see F13).
- **Export:** `/api/export.csv` `tax_reserve` uses the snapshot when present.
- **ADR:** `docs/decisions/<date>-paycheque-split-snapshots.md` (why a child table rather than JSON columns, why compute in the backend, the forward-only rule semantics).
- **Approval gate:** schema change → **stop for approval**.
- **Success criteria (seed):** changing a rule weight leaves every snapshotted paycheque's split unchanged; snapshot amounts sum exactly to `amount_cents`; LRM parity vectors pass in both languages; deleting a rule keeps historical splits (`rule_id` → NULL, label kept); a SQLite in-memory test run passes.

### F13 — "Money to Move" Checklist → `docs/specs/13-money-to-move-checklist.md`
**Pain:** after logging a paycheque, the loop ends at a toast (`paycheque-dialog.tsx:163-199`) or a hidden amount click (`paycheque-ledger.tsx:392-453`). Nothing tracks whether a transfer or reserve was moved. `/sources/[id]` (`source-paycheque-ledger.tsx:182-198`) has no split/Copy at all.
**Brief:**
- **API:** `PATCH /api/paycheques/{id}/splits/{split_id}` `{ completed: bool }`; `POST /api/paycheques/splits/complete` `{ split_ids: int[], completed: bool }` (bulk, all-or-nothing, scoped to `current_user`). Set `completed_at` server-side.
- **UI:** a "Money to move" card at the top of `/allocations` grouping incomplete bucket splits by paycheque (newest first), with a Copy amount button (reuse the ledger's copy button), a per-row "Mark moved", a per-paycheque "Mark all moved", and Undo through a toast. A matching "Tax to set aside" card on `/taxes` lists incomplete `tax_reserve` rows plus the year-to-date reserved-vs-planned total. A compact badge on the Overview header ("3 transfers to move") links to `/allocations`. `/sources/[id]` gets the same expandable split + Copy as `/paycheques`.
- **Scope rules:** only snapshotted splits appear. Default window: paycheques from the last 60 days, with a "Show older" link. Completed rows collapse with a "Moved on <date>" note.
- **States:** empty ("All caught up"), loading skeleton, error (R03/R02 patterns). Honor `prefers-reduced-motion` on check animations.
- **Approval gate:** no schema change (uses 0006), so self-approve unless there are open questions.

### F14 — Allocation Batch Rebalance & Reorder → `docs/specs/14-allocation-rebalance-and-reorder.md`
**Pain:** `backend/src/allocations.py:374-378` rejects any single edit that pushes the total over 10000 bps, so moving 5% from Lifestyle to Investments at 100% takes 2 ordered edits (L20). `sort_order` (`allocations.py:157, 276`) is never editable, though it drives display order and LRM tie-break pennies. Preset apply (`allocations.py:412`) has no undo.
**Brief:**
- `PUT /api/allocations/batch` `{ rules: [{ id, weight_bps, active, sort_order }] }`: validate the final state (sum of active ≤ 10000, ids belong to the user), apply atomically under the existing `_lock_user_allocations` (`allocations.py:328-343`), and return the new list.
- UI: an "Edit split" mode on `/allocations` where all weights are editable together, with a live total, a "Fill remaining X%" helper per bucket, and Save disabled when the total is over 100%. Up/down reorder buttons (keyboard accessible, no drag dependency) write `sort_order`.
- Preset undo: before `apply_preset`, the frontend keeps the previous rules. The Undo toast restores them through `PUT /api/allocations/batch` plus re-creating deleted rules (or a `POST /api/allocations/restore` that takes a full rule list; decide in the spec).
- Client Zod (`features/allocations/schemas.ts:11-14`) pre-validates the total.
- Replace the Wave 1 U11 link with the real rebalance entry point.

---

## 5. Wave 3 — Import Confidence & Batch Recovery (F15, F16)

### F15 — Import Batch Undo + Ledger Bulk Actions → `docs/specs/15-import-batch-undo-and-bulk-actions.md`
**Pain:** `backend/src/paycheques/models.py:35-49` stores no batch link; `service.py:505-520` has no undo; `paycheque-ledger.tsx:284-466` has no selection. A bad 50-row import takes 50 delete cycles.
**Brief:**
- Alembic `0007`: `paycheques.import_log_id` nullable FK → `import_pipeline_logs.id` `ON DELETE SET NULL`, indexed. Set it in `import_paycheques_batch` to the Stage-2 `import` log id. SQLite path and migration script are updated too.
- `DELETE /api/paycheques/import-batches/{log_id}`: deletes only the `current_user`'s paycheques with that `import_log_id` (and their splits through CASCADE), returns `{ deleted_count }`, and writes an audit log entry. Refuse (409, with a count) if any split in the batch is completed, unless `?force=true` is sent after a UI confirmation.
- `POST /api/paycheques/bulk` `{ action: 'delete' | 'reassign', ids: int[], source_id? }`: all-or-nothing and user-scoped. Reassign regenerates splits under F12's edit policy and clears `import_hash` (same rule as solution 21).
- UI: after import, the success toast and the import result panel offer "Undo this import (N rows)". The ledger gets row checkboxes, a select-all-in-view checkbox, and a sticky bulk bar (Delete selected with an AlertDialog, Reassign source with a picker). The bar is keyboard and screen-reader accessible.
- ADR: `docs/decisions/<date>-import-batch-link-and-bulk-actions.md`.
- Approval gate: schema change → **stop**.

### F16 — Multi-File Import, Complete Review & Duplicate Preview → `docs/specs/16-multi-file-import-and-review.md`
**Pain:** `import-dialog.tsx:470,481-488` reads only `files?.[0]`. The review table (`:882-968`) hides `hours`/`note` even though `import-schema.ts:32-33` validates them (U12). `parsers.py:535,1153-1155` caps the mapper preview at `_MAX_PREVIEW_ROWS = 200`, and `sheet-mapper.ts:188-275` rebuilds rows only from the preview (L21). Dedup on `source_id:paid_on:amount_cents` (`service.py:140-142, 461-465`) silently drops legitimate same-day identical deposits, and edited rows lose their hash and re-import (`service.py:210-215`) (L22). Parse progress is a fake timer (`import-dialog.tsx:106-116`).
**Brief:**
- **Multiple files:** `<input multiple>` plus drop of many files. Parse sequentially through the existing `POST /api/paycheques/parse` with per-file status ("Reading 2 of 5: stub-oct.pdf"), merge the rows into one review table with a "File" column, and let a failure on one file not block the others.
- **Complete review:** editable Hours and Note (an expandable row detail on mobile), and per-field error display.
- **Large sheets:** when `raw_rows` is truncated, send the user's column mapping to a new `POST /api/paycheques/parse/remap` (or extend parse with a `mapping` field) so the server applies it to *all* rows (cap 10,000, per solution 03). Always show "Showing first 200 of N rows" in the preview.
- **Duplicate preview:** Stage-1 parse response adds `duplicate_of: paycheque_id | null` per row (lookup of the existing `import_hash` for `current_user`, plus a same source/date/amount match when the existing row has no hash because it was edited or entered manually). Rows marked duplicate default to "Skip", with an "Import anyway" toggle.
- **Forced duplicates:** decide in the spec (Open Question). Default proposal: hash = `sha256(base + ":" + n)` with n = 2, 3, … so the partial unique index stays valid and re-uploading the same file stays idempotent. No schema change.
- **Edited-row re-import (L22b):** the same-tuple match above catches it.
- **Progress:** replace the elapsed-time label with real per-file states (queued → reading → done/failed). No streaming needed.
- Global `ImportDialog` mount through `DialogProvider` (needed by F23) is done here: add `openImport()` to `useDialogs()`.
- Approval gate: Open Questions (forced-duplicate hashing) → **stop**.

---

## 6. Wave 4 — Source Hygiene (F17)

### F17 — Source Merge, Guided Archive & Alias Manager → `docs/specs/17-source-merge-and-alias-manager.md`
**Pain:** `features/sources/components/source-dialog.tsx:296-311` offers Delete → Confirm, then fails with 409 (`backend/src/sources/service.py:65-73`) (U13). There is no merge for OCR/typo duplicates (`backend/src/sources/router.py:16-98` is CRUD only). `SourceAlias` (`backend/src/sources/models.py:38-59`) is written only during import (`paycheques/service.py:484-504`) and has no read or delete path, so one bad alias misroutes future imports forever. The sheet mapper overwrites `raw_source_name` (`sheet-mapper.ts:259`), which bypasses alias learning.
**Brief:**
- `GET /api/sources/{id}` adds `paycheque_count`.
- `POST /api/sources/{id}/merge` `{ target_source_id, keep_name_as_alias: bool = true }`, in one transaction under a user row lock: reassign paycheques (clear `import_hash`, regenerate non-completed splits per F12), move aliases (on a case-insensitive conflict, the target's alias wins), optionally insert the merged source's name as an alias, then delete the source. Reject self-merge and cross-user ids.
- `GET /api/sources/{id}/aliases`, `DELETE /api/sources/aliases/{alias_id}` (user-scoped).
- `SourceDialog` danger zone: when `paycheque_count > 0`, show "N paycheques use this source" and offer **Archive** (one click) and **Merge into…** (source picker plus a confirm summarising the counts). Delete only appears when the count is 0. Add an "Import names" chip list with remove (×) per alias.
- Sheet-mapper alias consistency: keep the original parsed name in a hidden `raw_source_name` so alias learning still applies.
- ADR: `docs/decisions/<date>-source-merge-semantics.md`.
- Approval gate: auth/data-mutating boundary, but no schema change. Self-approve if there are no open questions.

---

## 7. Wave 5 — Account Ownership & Launch Readiness (F18, F19, F20)

### F18 — Full Account Backup + Self-Service Deletion → `docs/specs/18-account-backup-and-deletion.md`
**Pain:** `backend/src/auth/router.py` has no `DELETE /api/auth/me`, although `backend/src/system/router.py:88-100` already has an FK-safe user delete. `auth/schemas.py:85-89` edits only name and password. `/api/export.csv` (`paycheques/service.py:249-333`) exports paycheques only.
**Brief:**
- `GET /api/export/account.json`: versioned (`"format": "chequemate-backup", "version": 1`) snapshot of the profile (name, email, created_at), sources (all config), aliases, paycheques (including splits once F12 lands), allocation rules, and settings (goals, currency). Integer cents only. Streamed with a `Content-Disposition` filename. No password hashes or tokens. Audit-logged.
- `DELETE /api/auth/me` `{ password? , confirm: "DELETE" }`: password required when `has_password`, and typed confirm for OAuth-only accounts. Blocked while impersonating, for the demo account (S01), and for the last active ADMIN (reuse the solution 24 guard). Reuse the system-router deletion helper, extracting it into a shared service function rather than copying it. Clear the cookie and return 204.
- UI (`features/auth/components/user-menu.tsx`): a "Your data" section with "Download full backup (JSON)" (fetch + blob, as in R04), and a danger section "Delete account" with a confirm dialog that suggests downloading a backup first.
- Restore/import of the JSON backup is **out of scope** (deferred; note it in the spec).
- Approval gate: auth boundary → **stop**.

### F19 — Display Currency Preference → `docs/specs/19-display-currency-preference.md`
**Pain:** `frontend/src/lib/utils.ts:7-11` hardcodes `Intl.NumberFormat('en-CA', { currency: 'CAD' })`, while `source-dialog.tsx:48-49` advertises `W-2`/`1099`. `parsers.py:215,225` (`clean_money`) silently strips `USD|EUR|…` markers.
**Brief:**
- Settings KV key `currency` ∈ {`CAD`,`USD`,`EUR`,`GBP`,`AUD`}, default `CAD`, validated in `backend/src/settings/schemas` (Pydantic) and Zod. Expose it in `GET /api/state`.
- `fmt()`/`CAD` in `lib/utils.ts` take the currency from a React context fed by the dashboard layout (one place). Locale follows the currency (`en-CA`, `en-US`, `en-IE`→EUR, `en-GB`, `en-AU`). Chart.js tick formatters and CSV export headers use it too. Display only: **no FX conversion, and stored cents are never touched.**
- Parser: when `clean_money` strips a currency code that differs from the user's currency, add a row warning ("Amount was in USD; ChequeMate doesn't convert currencies").
- UI: a currency `<select>` in Account & settings.
- ADR: `docs/decisions/<date>-display-currency-no-fx.md`.
- Approval gate: no schema change. Self-approve unless there are open questions.

### F20 — Forgot / Reset Password (SMTP-gated) → `docs/specs/20-password-reset.md`
**Pain:** `backend/src/auth/router.py` and `auth-card.tsx:247-290` have no recovery path; only an admin can reset passwords through `/api/system/users/{id}`. There is no email stack in `backend/src/`.
**Brief:**
- Env (documented in `.env.example`, `README.md`, `docker-compose.yml` passthrough): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_STARTTLS=true`. The feature is **off** when `SMTP_HOST` is unset; `/api/auth/providers` reports `password_reset: bool` and the UI hides the link. Send with stdlib `smtplib` + `email.message` (no new dependency), off the event loop through `asyncio.to_thread`.
- Alembic `0008`: `password_reset_tokens` (`id`, `user_id` FK CASCADE, `token_hash` (sha256, unique), `expires_at`, `used_at` nullable, `created_at`). The raw token appears only in the email link. TTL is 30 min, single use.
- `POST /api/auth/forgot-password` `{ email }` → always returns 200 with the same body and timing pad (no account enumeration; reuse the login dummy-hash pattern from solution 35). Rate-limit per email and IP (in-memory, documented as a single-instance shortcut with a `shortcut:` comment).
- `POST /api/auth/reset-password` `{ token, new_password }` → validates, sets the password (same validator as profile), marks the token used, increments `token_version` (revokes all sessions), and audit-logs.
- Frontend: `/forgot-password` and `/reset-password?token=` pages (public in `middleware.ts`), plain copy, `AuthCard` styling.
- ADR: `docs/decisions/<date>-password-reset-stdlib-smtp.md`.
- Approval gate: schema + env + auth → **stop**.

---

## 8. Wave 6 — Nice-to-Have (F21–F26)

### F21 — Fixed-Dollar Priority Buckets + Per-Source Overrides → `docs/specs/21-flexible-allocation-rules.md`
**Pain:** `AllocationRule` (`backend/src/allocations.py:146-178`) is a global percentage only. "$1,500 rent first" or "100% of freelance to Investments" can't be expressed.
**Brief:** Alembic `0009`: `allocation_rules.fixed_cents` BIGINT nullable (>0) and `allocation_rules.source_id` nullable FK → `sources` `ON DELETE CASCADE`. Add a CHECK so exactly one of (`weight_bps`, `fixed_cents`) is set (relax the `weight_bps` NOT NULL with care on both dialects). Algorithm (backend `allocate_cents_largest_remainder` plus frontend parity vectors): select the rules that apply to the paycheque's source (source-scoped rules replace global rules for that source when any exist), fund fixed rules in `sort_order` up to the spendable amount, then LRM the remainder across the percentage rules. Validate the 10000 bps cap per scope (global, and each source). The UI adds an amount/percent toggle in the bucket dialog and an "Applies to" source selector. F12 snapshots record the result, and the simulator (L11) uses the same engine. ADR required. Schema → **stop**.

### F22 — Mobile Ledger Cards, Sorting, Drill-Downs, YoY → `docs/specs/22-ledger-mobile-and-drilldowns.md`
**Pain:** `paycheque-ledger.tsx:294-353`: only the un-underlined date opens edit; there is no `md:hidden` card view (unlike `import-logs-view.tsx:542`), no column sort, and no source link. Overview charts and KPIs (`overview-charts.tsx`, `overview-dashboard.tsx:344-357, 637-677`) are dead ends. `/taxes` and `/allocations` have no year-over-year comparison.
**Brief:** mobile card list with explicit Edit and Split buttons (44px targets, `mobile-native` skill); sortable headers (date, amount, source) synced to `?sort=`; the Source cell links to `/sources/[id]?year=`; doughnut slice → `/sources/[id]`, monthly bar → `/paycheques?year=&month=`, "By year" row → `?year=` (keyboard-accessible equivalents, not canvas-only); YoY delta badges for effective tax rate (`/taxes`) and the allocated/saved share (`/allocations`), same-date comparison as the Overview delta. No schema change.

### F23 — First-Run Onboarding Polish → `docs/specs/23-first-run-onboarding-polish.md`
**Pain:** `compute-overview.ts:63-64` + `lib/utils.ts:232` default to the current year even when all data is from a prior year (a $0.00 dashboard after importing last year). Onboarding (`overview-dashboard.tsx:218-293`) disappears after cheque #1, never marks Step 3 done, and Step 2 "Import paycheques" (`:268`) only navigates. An empty workspace shows a $0 hero, a "Nothing recorded in <year−1>" message, and an empty-CSV Export (`:126, 138-216`).
**Brief:** when no `?year=` is set and the current year has 0 paycheques, land on the latest year with data and show a pill ("Showing 2025, your latest year with pay. Switch to 2026"). The checklist stays until all 3 steps are done (or it is dismissed, persisted in `localStorage`), with a ✓ per step (goal or allocation rule counts for Step 3). Step 2 and an Overview header "Import" button call `openImport()` (from F16), and `/paycheques?import=1` also opens it. An empty workspace hides the hero comparison line and the Export button. No schema change.

### F24 — Google Link/Unlink + Register "Remember me" → `docs/specs/24-google-linking-and-register-remember-me.md`
**Pain:** `backend/src/auth/service.py:169-172` rejects Google sign-in for an existing password account and offers no way to link it. `user-menu.tsx:209-218` shows providers read-only. Registration never persists the session (`auth-card.tsx:83,280-288`, `auth-actions.ts:64`, `auth/router.py:147`). OAuth errors from `/register` bounce to `/login`, and `oauth_start` skips the maintenance/registration checks (`auth/router.py:93-100, 328-352`).
**Brief:** `GET /api/auth/oauth/google/start?intent=link` (requires a session, not impersonating) carries a `link_user_id` in the signed state cookie. The callback attaches the identity only when the verified Google email belongs to the same user *or* the user confirms, and never merges two existing accounts (keep the security posture of solutions 02 and 07). `DELETE /api/auth/oauth/google` unlinks only when `has_password`. Register gets a "Remember me for 30 days" checkbox (reuses spec 11 plumbing). `oauth_start` checks `maintenance_mode`/`allow_registration` first, and error redirects keep the originating page (`/register` vs `/login`). Auth boundary → **stop**.

### F25 — Tax-Year Summary Export → `docs/specs/25-tax-year-summary-export.md`
**Pain:** `/taxes` (`taxes-dashboard.tsx`) has no export. Users rebuild per-source totals by hand at filing time.
**Brief:** `GET /api/export/tax-summary.csv?year=YYYY`: one row per source (kind, treatment, gross, tax, deductions, other withheld, net, contractor reserve planned (snapshot) / set aside (completed, from F13), paycheque count, coverage count) plus a totals row. Formula-escaped through `_safe_csv_cell`, integer cents formatted `0.00`, currency code in the header (F19). An "Export tax summary" button on `/taxes` uses the R04 fetch pattern. No schema change.

### F26 — Reimbursement (Net > Gross) & Clawback Stubs → `docs/specs/26-reimbursement-and-adjustment-stubs.md`
**Pain:** `paycheques/models.py:16-17` (`amount_cents > 0`, `gross_cents >= amount_cents`), enforced again in `utils.py:33,56`, Zod `paycheque-schema.ts:24,58`, `import-schema.ts:26,47`, `parsers.py:218-229`, and `sheet-mapper.ts:88`, reject stubs where non-taxable reimbursements push net above gross, and reject payroll reversals.
**Brief (two parts; the spec decides each):**
- **Reimbursements:** Alembic `0010` adds `paycheques.reimbursement_cents` BIGINT nullable ≥ 0. Replace the CHECK with `gross_cents IS NULL OR gross_cents + COALESCE(reimbursement_cents,0) >= amount_cents`. Tax math excludes reimbursement from retention (it isn't income), allocations include it in the deposit split by default (Open Question), and the dialog adds an optional "Reimbursements" field in the breakdown drawer.
- **Clawbacks/adjustments:** proposal: model them as a separate `kind` (`'adjustment'`), with a negative amount allowed only for that kind and excluded from LRM splits and pace charts, but included in year totals. This touches the core `amount_cents > 0` invariant used across allocations, charts, and dedup, so it is **Ask first**. The spec must list every consumer (graphify query `amount_cents`) and get explicit approval. It may be deferred if the blast radius is too large.
- ADR required. Schema + invariant change → **stop**.

---

## 9. Out of Scope (Explicitly Skipped — do not build)
1. **Live bank sync (Plaid/Flinks/Open Banking):** breaks the self-hosted privacy model, adds fees and flaky OAuth, and yields net deposits only (no gross/tax/deductions).
2. **Expense tracking / envelope budgeting:** ChequeMate owns the income and payday-routing moment, and expense categories would bloat every screen.
3. **Jurisdiction tax-bracket engine and multi-currency FX accounting:** permanent compliance drift and false precision. Use real stub figures, a user-set reserve %, and one display currency (F19).

Also deferred (not part of the audit's recommendations): JSON backup *restore*, per-era hourly-rate/raise tracking on sources, statutory sub-lines (Fed/Prov/CPP/EI/FICA), persisted admin-announcement dismissal.

---

## 10. Risk Register
| Risk | Where | Mitigation |
|---|---|---|
| Frontend/backend LRM drift after porting to the backend | F12, F21 | Shared JSON parity vectors asserted in both test suites |
| Snapshot vs live fallback confusion on legacy data | F12, F13 | Explicit "Estimated with current rules" label; backfill only on user action |
| SQLite/Postgres schema divergence during burn-in | 0006–0010 | Every revision is mirrored in `ensure_schema_migrations` + `migrate_sqlite_to_postgres.py`; tests run on SQLite |
| Duplicate-force hashing breaks idempotency | F16 | Deterministic `:n` suffix; round-trip test re-uploads the same file twice |
| Account deletion / merge data loss | F17, F18 | Single transaction, user row lock, typed confirm, audit log, backup CTA |
| Password reset enumeration / abuse | F20 | Constant response + timing pad, hashed single-use tokens, rate limit, `token_version` bump |
| Invariant change (`amount_cents > 0`) | F26 | Ask-first gate, consumer inventory, can be deferred |
| Timezone cookie spoofing | L09 | Validate against `Intl.supportedValuesOf`; affects display only |
