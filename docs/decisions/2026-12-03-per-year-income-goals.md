# ADR: Per-Year Income Goals (`goal_cents:<YYYY>`)

- **Date:** 2026-12-03
- **Status:** Accepted

## Context

Payday previously stored a single global `goal_cents` setting per user. Viewing any year showed that same target, `All` mode fell back to the current calendar year's progress instead of summarizing across years, and the `Monthly income by source` chart hid the monthly target line in `All` mode.

## Decision

1. **Key-value storage (`goal_cents:<YYYY>`)**: Store per-year goals in the existing per-user `settings` table under `goal_cents:<YYYY>` (e.g., `goal_cents:2026` -> `"6000000"`).
   - `PUT /api/settings` accepts batch `goals: { [year]: amount }` (used by the multi-year goal dialog), single-year `{ year, goal }`, and legacy `{ goal }` payloads.
   - Legacy `goal_cents` is read on the frontend as a fallback for `curYear` when `goal_cents:<curYear>` is absent, and deleted server-side when saving batch `goals` or modifying `curYear` via `year` so cleared goals never resurrect.
2. **Overview `All` mode**:
   - Sums all positive saved yearly goals (`sum(goalsByYear)`) against total all-time net earnings (`sumY`) and displays a per-year breakdown in the `All-years goal` card.
   - `Monthly income by source` renders stepped horizontal dashed target segments (`yrGoal / 1200`) across each year's months in `All` mode (and a single flat dashed target line in single-year mode), keeping the underlying Chart.js `line` dataset on `stack: 'goal'` so `y.stacked = true` never stacks the goal onto `'income'` bars.

## Alternatives Considered

- **Dedicated `yearly_goals` table + Alembic migration**: Cleaner relational constraints, but duplicates `(user_id, key, value)` already present in `settings` and requires dual-dialect Alembic + SQLite migration plumbing for a single integer per year.

## Consequences / Trade-offs

- Zero schema migration and immediate dual-dialect + multi-tenant compatibility.
- If goal settings grow beyond scalar values (e.g., notes or quarterly milestones), a dedicated table can replace `goal_cents:<YYYY>` keys via a one-time backfill.
