---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F17, U13]
---

# Spec: Source Merge, Guided Archive & Alias Manager — V1

## Assumptions
1. **No schema change.** `sources`, `source_aliases`, and `paycheques.source_id ON DELETE RESTRICT` stay as they are. Merge moves paycheques and aliases first, then deletes the merged source inside one transaction.
2. **Paycheque counts come from data the layout already loads.** `app/(dashboard)/layout.tsx` already fetches every paycheque for the workspace (`getPaychequesData`), so it passes a `paychequeCounts` map to `SourceDialog`. There is no `GET /api/sources/{id}` endpoint today, so the plan's "`GET /api/sources/{id}` adds `paycheque_count`" is replaced by this. The backend still enforces `RESTRICT` on delete.
3. **Reassignment reuses F15.** Merge uses the same per-paycheque rule as `POST /api/paycheques/bulk` `reassign`: set `source_id`, clear `import_hash`, regenerate non-completed splits with the target source's reserve, and keep completed splits (counted as stale). The bulk loop is extracted into one shared helper rather than copied.
4. **Alias conflicts can't collide.** `uq_source_aliases_user_id_lower_raw_name` makes an alias name unique per user, so moving the merged source's aliases to the target can never produce two rows with the same name. "Target wins" only applies to the optional name alias: if an alias with the merged source's name already exists, it is pointed at the target.

## Objective
As a user with an OCR typo source ("Acme Crop") or an old job, I can clean up my sources without a dead end. Instead of Delete → Confirm → "Source has paycheques" (U13), the source dialog tells me how many paycheques use the source and offers **Archive** or **Merge into…**. I can also see and remove the import names that route imported rows to a source, so one bad alias can't misroute imports forever.

## Current Behavior
- `features/sources/components/source-dialog.tsx:303-318`: "Delete source" → "Confirm delete?" → `DELETE /api/sources/{id}` → `409` (`backend/src/sources/service.py:65-73`, `SourceHasPaycheques`) shown as an error banner (U13).
- `backend/src/sources/router.py` is CRUD only. There is no merge.
- `SourceAlias` (`backend/src/sources/models.py:38-59`) is written only during import (`paycheques/service.py` `import_paycheques_batch`). There is no read or delete path.
- Client sheet-mapper rebuilds (`features/paycheques/lib/sheet-mapper.ts` `buildRowsFromSheetOverride`) set `source_name` and `raw_source_name` to the raw cell, so a server alias or fuzzy match from the first parse is lost after any mapping edit.

## New Behavior / UX
**Source dialog (edit mode only)**
- **Import names** section: chips for each alias (`raw_name`) with a remove (×) button labelled "Remove import name <name>". Empty state: "None yet. ChequeMate learns these when you correct a source name during import." Loading shows "Loading import names…". A failed load shows an inline error and does not block saving.
- **When `paychequeCounts[id] > 0`:** a muted panel reads "<N> paycheques use this source, so it can't be deleted. Archive it to hide it from quick add, or merge it into another source." Buttons:
  - **Archive** (hidden when already archived): saves the source with `archived: true`, closes, and shows the toast "Archived <name>".
  - **Merge into…** opens an inline picker (other sources, archived included, sorted by name), a checkbox "Keep “<name>” as an import name" (default on), and a **Merge** button. Merge opens an `AlertDialog`: "Merge <name> into <target>?" / "Moves <N> paycheques and <M> import names to <target>, then deletes <name>. This can't be undone." On success: toast "Merged <name> into <target>". If any paycheques kept completed transfers, it adds "<K> kept their split because transfers were already marked moved." If the user is on `/sources/<merged id>`, they are sent to `/sources/<target id>`, keeping `?year=`.
- **When the count is 0:** the existing Delete → Confirm flow stays.

**Import review alias consistency:** client rebuilds keep the server's resolved source name for any raw cell value the first parse already resolved. `raw_source_name` stays the raw cell, so alias learning still applies.

## Data Model & API
- No migration.
- **`POST /api/sources/{id}/merge`** `{ target_source_id: int ≥ 1, keep_name_as_alias: bool = true }` → `200 { ok, moved_count, alias_count, splits_stale_count }`.
  - `400` if `target_source_id == id` ("Pick a different source to merge into."). `404` if either source isn't the current user's.
  - One transaction. On Postgres it locks the user row (`SELECT … FOR UPDATE`, same as import). It reassigns paycheques through the shared helper, sets `source_aliases.source_id = target` for the merged source's aliases, drops any alias whose name equals the target's name, and optionally upserts the merged name as an alias of the target (skipped when it equals the target name case-insensitively). Then it deletes the source and writes an `audit_logs` row (`sources.merge`).
- **`GET /api/sources/{id}/aliases`** → `200 [{ id, raw_name }]`, ordered by `lower(raw_name)`; `404` if the source isn't the user's.
- **`DELETE /api/sources/aliases/{alias_id}`** → `200 { ok: true }`; `404` unless the alias belongs to the current user.
- Pydantic: `SourceMergePayload`, `SourceMergeResponse`, `SourceAliasResponse`. Zod: `mergeSourceSchema` (`id`, `target_source_id` distinct positive ints, `keep_name_as_alias` boolean) and `deleteAliasSchema`.

## Tech Stack
Existing FastAPI + SQLAlchemy 2.0 async + Next.js 15 + Astryx. No new dependencies.

## Commands
- `cd backend && .venv/bin/python -m pytest && ruff check .`
- `cd frontend && npm test && npm run typecheck && npm run build`
- `docker compose up -d --build && docker compose ps`

## Project Structure
- `backend/src/sources/{router,service,schemas}.py`, `backend/src/paycheques/service.py` (extract `reassign_paycheques_to_source`), `backend/test_app.py`
- `frontend/src/features/sources/{actions/merge-source.ts (merge + alias delete),schemas/source-schema.ts,components/source-dialog.tsx}`
- `frontend/src/app/(dashboard)/layout.tsx`, `frontend/src/features/paycheques/components/import-dialog.tsx`
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`

## Code Style
```python
@router.post("/{source_id}/merge", status_code=status.HTTP_200_OK)
async def merge_source(
    source: ValidSourceDep,
    payload: SourceMergePayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> SourceMergeResponse:
    return await service.merge_source(db, current_user, source, payload)
```

## Testing Strategy
- `backend/test_app.py::test_source_merge_moves_paycheques_aliases_and_deletes_source`: merges a source with 2 paycheques (one with a completed split) and 1 alias. It asserts the counts, `import_hash` cleared, the target's reserve on regenerated splits, the completed split kept, aliases moved, the name alias added, the source gone, and the audit row. It also covers self-merge `400` and a cross-user target `404`.
- `backend/test_app.py::test_source_alias_list_and_delete_are_user_scoped`: lists in name order, the other user's list/delete returns `404`, and own delete removes the alias.
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`: `mergeSourceSchema` rejects self-merge and accepts a valid payload.

## Boundaries
- **Always:** scope every query by `user_id == current_user.id`; do merge in one transaction; reuse the F15 reassign helper; keep completed splits untouched.
- **Ask first:** merging more than two sources at once; changing `ON DELETE RESTRICT`.
- **Never:** delete paycheques during a merge; merge across users; touch another user's aliases.

## Success Criteria
1. A source with paycheques never shows Delete. It shows the count with Archive and Merge, so the 409 dead end (U13) can't be reached from the UI.
2. Merge moves every paycheque and alias to the target and deletes the source in one request. Totals on `/sources`, `/paycheques`, and `/taxes` stay the same apart from the source label.
3. Paycheques with completed transfers keep their splits; the others are re-split with the target's reserve.
4. Removing an import name stops it from routing future imports (the next import of that raw name no longer resolves to the old source).
5. Unchanged: delete of an unused source, source create/edit, and import dedup.

## Out of Scope (Deferred)
- Merging three or more sources in one step; undo for a merge.
- Adding or renaming aliases by hand (remove-only manager in V1).

## Open Questions
None.

## Tasks
- [x] Task: Extract `reassign_paycheques_to_source`, add merge + alias list/delete endpoints with tests, and write the ADR.
  - Acceptance: Both new backend tests pass; the bulk reassign test still passes unchanged.
  - Verify: `cd backend && .venv/bin/python -m pytest && ruff check .`
  - Files: `backend/src/sources/{router,service,schemas}.py`, `backend/src/paycheques/service.py`, `backend/test_app.py`
- [x] Task: Add merge/alias actions and schemas, the guided danger zone and Import names chips in `SourceDialog`, layout `paychequeCounts`, and import-review name carry-over.
  - Acceptance: Tests, typecheck, and build pass. Browser QA: archive, merge (with redirect), remove alias, and delete of an unused source.
  - Verify: `cd frontend && npm test && npm run typecheck && npm run build`
  - Files: `frontend/src/features/sources/{actions/merge-source.ts (merge + alias delete),schemas/source-schema.ts,components/source-dialog.tsx}`, `frontend/src/app/(dashboard)/layout.tsx`, `frontend/src/features/paycheques/components/import-dialog.tsx`
