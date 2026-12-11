---
date: 2026-12-10
category: logic-errors
severity: high
related_plan: docs/archive/2026-12-roadmap-post-review-fixes/plan.md
---

# Per-Scope Allocation Bucket Names and Lossless Source Merge

## Problem / Symptom
1. Creating a source-specific allocation bucket with the same name as a global bucket (for example, `"Investments"` after applying the `50-30-20` preset) failed with HTTP 409 because uniqueness was enforced across `(user_id, lower(name))` regardless of `source_id`.
2. Merging a source (`POST /api/sources/{id}/merge`) skipped moving source-owned `allocation_rules` whenever the target source already had at least one rule of its own, causing `ON DELETE CASCADE` to silently destroy the merged source's rules when deleting the source.

## Root Cause
- The initial flexible-allocations migration (`0010`) created `uq_allocation_rules_user_lower_name` without scoping on `source_id`.
- `merge_source` gated rule transfer on `target_has_rules == False` rather than merging fixed-dollar rules unconditionally and percentage rules up to the `10000` bps cap.

## Solution
- Replaced `uq_allocation_rules_user_lower_name` with expression unique index `uq_allocation_rules_user_scope_lower_name` on `(user_id, COALESCE(source_id, 0), lower(name))` in Alembic `0011` and SQLite `ensure_schema_migrations`, and scoped `restore_allocations` name checks per `COALESCE(source_id, 0)`.
- Updated `merge_source` (`backend/src/sources/service.py`) to always merge source rules: colliding names are disambiguated (`"<name> (from <source>)"`), fixed-dollar priority rules always transfer, active percentage rules transfer when combined active bps `<= 10000` (with overflowing active rules paused or dropped count returned in `dropped_rules_count`), and `PaychequeSplitBreakdown` / `PaychequeDialog` filter `rulesForSource` consistently.

## Prevention / Guardrail
- Enforced at the database layer via `uq_allocation_rules_user_scope_lower_name`.
- Tested in `test_per_scope_allocation_names_and_reimbursement_db_check` and `test_source_merge_and_alias_management` in `backend/test_app.py`.
