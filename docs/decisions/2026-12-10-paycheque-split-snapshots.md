# ADR: Immutable Paycheque Split Snapshots (`paycheque_splits`)

- **Date:** 2026-12-10
- **Status:** Accepted

## Context

Previously, `allocation-engine.ts` and `tax-intelligence.ts` recomputed every historical paycheque's bucket splits and contractor tax reserve from today's `allocation_rules` and `sources.tax_reserve_bps`. Raising a reserve from 20% to 30% or changing bucket percentages rewrote prior years across `/allocations`, `/taxes`, `/sources`, and `/api/export.csv` (`L19`).

## Decision

1. **Normalized child table (`paycheque_splits`) over JSON column:** Store one row per split line (`tax_reserve` or `bucket`) with `rule_id ON DELETE SET NULL`, copied `label`, `category`, `color`, `weight_bps`, `amount_cents`, `sort_order`, and `completed_at`. This allows indexed checklist queries (`(user_id, completed_at)`), per-row completion updates (`F13`), and clean `ON DELETE CASCADE` on paycheque deletion.
2. **Backend as the single source of truth for persisted splits:** Port `allocate_cents_largest_remainder` to `backend/src/allocations.py` and keep `shared/lrm-parity-vectors.json` asserted in both backend (`pytest`) and frontend (`node:test`) suites. Frontend LRM stays for live previews ("Try a split", live dialog toast) and legacy fallback only.
3. **Forward-only semantics + explicit backfill:** Existing legacy paycheques are not mutated automatically during schema migration; users freeze legacy rows explicitly via **"Freeze past splits"** (`POST /api/paycheques/splits/backfill`), while unsnapshotted legacy rows remain clearly labeled `"Estimated with current rules"`.

## Alternatives Considered

- **JSON blob on `paycheques`:** Simpler migration, but awkward for partial per-split `completed_at` toggles, bulk checklist queries, and SQL integrity checks on `amount_cents >= 0` and `rule_id ON DELETE SET NULL`.
- **Automatic backfill in Alembic `0006`:** Risks locking large tables or freezing historical rows against current rules without user awareness.

## Consequences / Trade-offs

- Historical reports, CSV exports, and transfer checklists stay immutable when rules or tax reserves change.
- Adds Alembic `0006`, mirrored SQLite DDL in `ensure_schema_migrations`, and `COPY_ORDER`/`TRUNCATE` updates in `migrate_sqlite_to_postgres.py`.
