# ADR: Source Merge Semantics (Move, Then Delete; No Schema Change)

- **Date:** 2026-12-10
- **Status:** accepted
- **Spec:** [`docs/specs/17-source-merge-and-alias-manager.md`](../specs/17-source-merge-and-alias-manager.md)

## Context
OCR typos and renamed employers leave users with duplicate sources ("Acme Crop" and "Acme Corp"). A source with paycheques can't be deleted (`paycheques.source_id ON DELETE RESTRICT`), and the dialog's Delete led straight into a 409 (U13). Aliases (`source_aliases`) route imported raw names to a source, but they had no read or delete path.

## Decision
- `POST /api/sources/{id}/merge` runs in one transaction (user row locked on Postgres). It moves paycheques to the target using the same helper as F15 bulk reassign (`reassign_paycheques_to_source`: clear `import_hash`, re-split with the target's reserve, keep completed splits). It moves aliases, optionally adds the merged name as an alias of the target, drops aliases equal to the target's name, deletes the source, and writes an audit row.
- Paycheque counts for the guided danger zone are computed in the dashboard layout from the paycheques it already loads. No new `GET /api/sources/{id}` endpoint.
- The alias manager is remove-only: `GET /api/sources/{id}/aliases` and `DELETE /api/sources/aliases/{alias_id}`, both user-scoped.

## Alternatives considered
- **Soft-merge (keep the source, mark it "merged into").** Rejected: it adds a column and leaves a hidden source that every query must filter out.
- **Relax `ON DELETE RESTRICT` to `SET NULL` or `CASCADE`.** Rejected: an accidental delete could orphan or destroy pay history.
- **Copy the bulk-reassign loop into the sources service.** Rejected: two copies of the split-regeneration rule would drift, so it is extracted once.

## Consequences / Trade-offs
- A merge can't be undone. The confirm dialog names the counts, and the audit log records them.
- Paycheques with completed transfers keep their old split (counted in `splits_stale_count`), matching the F12 edit policy.
- Alias name uniqueness per user (`uq_source_aliases_user_id_lower_raw_name`) means moved aliases can never collide; only the optional name alias needs an upsert.
