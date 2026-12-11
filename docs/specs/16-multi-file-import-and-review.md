---
status: shipped
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F16, L21, L22, U12]
---

# Spec: Multi-File Import, Complete Review & Duplicate Preview — V1

## Assumptions
1. **Global dialog control:** `ImportDialog` moves to `DialogProvider` (`openImportDialog` / `closeImportDialog`) and mounts in `app/(dashboard)/layout.tsx` alongside `PaychequeDialog` and `SourceDialog`, enabling future quick-launch triggers (`F23`).
2. **Forced-duplicate hashing (no schema change):** `idx_paycheques_import_hash` remains globally unique when non-null. Default deduplication hashes `sha256(f"{source_id}:{paid_on}:{amount_cents}")`. Rows explicitly opted into **"Import anyway"** (`allow_duplicate: true`) receive `sha256(f"{source_id}:{paid_on}:{amount_cents}:{n}")` for the lowest unused `n >= 2` so genuine second same-day identical deposits import cleanly while repeated uploads of the same file still deduplicate (`L22`).
3. **Server-side remap for >200-row sheets:** Preview payloads stay capped at 200 rows (`_MAX_PREVIEW_ROWS = 200`), expose `total_rows`, and delegate mapper rebuilds on truncated sheets to `POST /api/paycheques/parse/remap` (up to `_MAX_SPREADSHEET_ROWS = 10_000`) (`L21`).

## Objective
Eliminate import friction and data-loss hazards: support uploading multiple files at once with real per-file status, expose editable Hours and Note columns in the review table (`U12`), prevent silent truncation when remapping sheets >200 rows (`L21`), and surface likely duplicates before import with an "Import anyway" override (`L22`).

## Current Behavior
- `<input type="file">` and drag-drop accept only `files?.[0]`; parse progress is an elapsed-time mock timer.
- Review table hides `hours` and `note` even though `importRowSchema` validates them (`U12`).
- `ParsedSheetPreview` silently clips `raw_rows` at 200 rows; editing any mapper option drops rows 201+ (`L21`).
- Duplicate detection runs only inside `POST /api/paycheques/import` with no preview and no way to force through a second identical same-day deposit; edited/manual rows can lose matches or collide unexpectedly (`L22`).

## New Behavior / UX
- **Multi-file sequential parsing:** Drop or pick multiple files; show a real per-file status list (`queued` -> `reading` -> `done` / `failed`), merge parsed rows into one review table with a `File` badge/column when multiple files are present, and let failed files error independently without discarding successful files.
- **Complete review table (`U12`):** Add editable `Hours` and `Note` columns in the review table alongside `Source`, `Pay date`, `Take-home`, `Gross`, `Tax`, `Deductions`, `Status`, and `Remove`.
- **Large sheet remap (`L21`):** Qualified sheet keys prevent `Sheet1` collisions across files. When `(sheet.total_rows ?? sheet.raw_rows.length) > sheet.raw_rows.length`, display `"Showing first 200 of <total_rows> rows"` and run remapping through `POST /api/paycheques/parse/remap` using the original `File` so all rows up to 10,000 are rebuilt.
- **Duplicate preview & override (`L22`):** Stage-1 parse (`/parse` and `/parse/remap`) annotates `duplicate_of` against both stored `import_hash` and `(source_id, paid_on, amount_cents)` for manual/edited rows. Client also flags duplicate `(source, paid_on, amount)` within the uploaded batch. Duplicates default to **Skip** (`"Duplicate — skipping"` badge) with an **"Import anyway"** checkbox toggle (`allow_duplicate: true`). Submitted partial errors re-index against the non-skipped rows sent to the server.

## Data Model & API
- No schema migration required (`idx_paycheques_import_hash` preserved).
- **`ParsedPaychequeRow`:** adds `duplicate_of: int | None = None`.
- **`ParsedSheetPreview`:** adds `total_rows: int = 0`.
- **`POST /api/paycheques/parse/remap`:** multipart `file`, `sheet_name`, `override_json` -> re-parses specified sheet up to 10,000 rows with user mapping/defaults, annotates `duplicate_of`, returns `{ rows: list[ParsedPaychequeRow], total_rows: int }`.
- **`POST /api/paycheques/import`:** optional `allow_duplicate: bool` per row uses suffixed SHA-256 (`:2`, `:3`, ...) when `base_hash` already exists.

## Tech Stack
- Existing FastAPI + openpyxl + Pydantic v2 + Next.js 15 + Zod. Zero new dependencies.

## Commands
- `cd backend && pytest && ruff check .`
- `cd frontend && npm test && npm run typecheck && npm run build`

## Project Structure
- `backend/src/paycheques/{schemas,parsers,service,router}.py`, `backend/test_app.py`
- `frontend/src/components/ui/dialog-provider.tsx`, `frontend/src/app/(dashboard)/layout.tsx`
- `frontend/src/features/paycheques/{index.ts,schemas/import-schema.ts,components/import-dialog.tsx,components/paycheque-ledger.tsx}`
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`

## Code Style
```python
def compute_paycheque_import_hash(
    source_id: int, paid_on: str, amount_cents: int, occurrence: int = 1
) -> str:
    suffix = f":{occurrence}" if occurrence > 1 else ""
    payload = f"{source_id}:{paid_on.strip()}:{int(amount_cents)}{suffix}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()
```

## Testing Strategy
- `backend/test_app.py`: duplicate annotation (`import_hash` & manual/edited rows `L22b`), `allow_duplicate=True` suffixed hash insertion vs default skip (`L22`), and `POST /api/paycheques/parse/remap` on a 250-row CSV (`L21`).
- `frontend/src/lib/__tests__/financial-and-mapper.test.ts`: `importRowSchema` with `hours`, `note`, and `allow_duplicate`.
- `agent-browser` QA: multi-file CSV upload, editable Hours/Note, Undo batch, re-upload duplicate preview + "Import anyway".

## Boundaries
- **Always:** Preserve `raw_source_name` across multi-file merges so alias learning continues to work; re-index partial `errors` against submitted non-skipped rows only.
- **Ask first:** Raising `_MAX_SPREADSHEET_ROWS` above 10,000.
- **Never:** Drop rows 201+ silently when remapping columns on large spreadsheets.

## Success Criteria
1. Selecting/dropping multiple files parses sequentially with real per-file status and merges rows into one review table.
2. Users can inspect and edit `hours` and `note` directly in the review table before importing (`U12`).
3. Remapping columns on a 250-row spreadsheet preserves and updates all 250 rows (`L21`).
4. Duplicate rows show as skipped by default (including manual/edited matches `L22b`) and import cleanly when toggled to **"Import anyway"** (`L22`).

## Out of Scope (Deferred)
- ZIP archive upload or background async job queue.

## Open Questions
None (forced-duplicate `:n` hashing default accepted via roadmap plan).

## Implementation Notes
- Import triggers call `openImportDialog()` from `useDialogs()`; the dialog no longer renders its own button.
- The truncation notice counts sheet rows including the header (`total_rows`), e.g. "Showing first 200 of 251 rows" for 250 data rows.
- The mobile "expandable row detail" from the plan brief was not built; the review table keeps its horizontal scroll with Left/Right buttons, and Hours/Note are reachable there.

## Tasks
- [x] Task: Add `duplicate_of` annotation, `allow_duplicate` suffixed hashing, `total_rows` preview metadata, and `POST /api/paycheques/parse/remap` + backend tests.
  - Acceptance: Remap handles >200 rows cleanly, duplicate annotation catches both hashed and manual/edited rows, forced duplicates persist with unique hashes.
  - Verify: `cd backend && pytest && ruff check .`
  - Files: `backend/src/paycheques/{schemas,parsers,service,router}.py`, `backend/test_app.py`
- [x] Task: Move `ImportDialog` to `DialogProvider`, add multi-file queue UI, Hours/Note columns, large sheet server remap, duplicate Skip/Override toggle, and post-import Undo CTA.
  - Acceptance: Frontend tests, typecheck, production build, and live browser QA pass end-to-end.
  - Verify: `cd frontend && npm test && npm run typecheck`
  - Files: `frontend/src/components/ui/dialog-provider.tsx`, `frontend/src/app/(dashboard)/layout.tsx`, `frontend/src/features/paycheques/...`
