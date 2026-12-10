---
date: 2026-12-10
category: resilience
severity: high
related_plan: docs/plans/2026-12-product-ux-roadmap/plan.md
related_spec: docs/specs/21-flexible-allocation-rules.md
---

# Alembic Constraint Names Doubled by the Naming Convention

## Problem / Symptom
`docker compose up --build` stopped at the `migrate` service: `constraint "allocation_rules_allocation_rules_weight_bps_check_check" of relation "allocation_rules" does not exist`. Backend and frontend never started because they depend on `migrate`. Tests passed because they run on SQLite through `create_all`, not Alembic.

## Root Cause
`backend/src/models.py` sets a naming convention (`%(table_name)s_%(constraint_name)s_check`). Passing an already-full name such as `"allocation_rules_weight_bps_check"` to `op.drop_constraint` / `op.create_check_constraint` makes Alembic apply the convention again.

## Solution
Wrap full names in `op.f(...)` (as `0001` does), e.g. `op.drop_constraint(op.f("allocation_rules_weight_bps_check"), ...)`. Postgres ran the failed revision in one transaction, so it rolled back cleanly and the fixed `0009` applied on the next start.

## Prevention / Guardrail
Any Alembic revision that names a constraint uses `op.f()`. Run `docker compose up -d --build` (which runs `alembic upgrade head` on Postgres) before calling a schema change done; SQLite tests alone don't exercise Alembic.
