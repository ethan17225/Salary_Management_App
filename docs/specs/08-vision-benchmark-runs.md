---
status: shipped
date: 2026-12-01
---

# Spec: Vision Benchmark Runs

## Objective
Run a labelled set of paystubs and cheques through the real Stage 1 parse pipeline, score the extracted rows against expected values, and save each batch (summary, per-file scores, and full pipeline logs) to the database. A `/benchmark` page lists batches; opening one shows the summary, per-file results, and each file's pipeline log in the same view as `/paycheques/logs/[id]`.

Replaces the throwaway eval scripts used on 2026-12-01 (see `docs/decisions/2026-12-01-local-vision-model-4b.md`), so model and prompt changes can be compared over time.

## Assumptions
1. Batches start from a CLI inside the backend container; no Run button (a batch takes 2–7 min).
2. Sample files are private paystubs: they live in `./benchmarks/` (gitignored), mounted read-only at `/benchmarks`.
3. Runs and their logs belong to one user, like import logs; other users can't see them.
4. Only the first returned row of each file is scored.

## Sample manifest (`benchmarks/labels.json`)
```json
{"samples": [
  {"file": "cheque_1.jpeg",
   "expected": {"source_name": "Kung Fu Tea", "paid_on": "2026-11-20", "amount": "611.86",
                "gross": null, "tax": null, "deductions": null}}
]}
```
Only fields present in `expected` are scored. `null` means "expect empty". Money compares in exact cents, with empty equal to `0.00`; `source_name` ignores case.

## Design
- **Tables:** `benchmark_runs` (user, status `running|ok|error`, label, vision model, OCR runtime, prompt SHA-256, counts, duration, `results_json`). `import_pipeline_logs.benchmark_run_id` (nullable FK → `benchmark_runs`, `ON DELETE CASCADE`) tags each file's parse log.
- **One parse path:** the upload route and the benchmark both call `service.parse_and_log`, so a benchmark measures exactly what an upload does.
- **Import logs show everything:** `GET /api/paycheques/import-logs` lists benchmark logs too, with `benchmark_run_id`; `/paycheques/logs` tags them "Benchmark #N" (linked to the batch) and matches "benchmark" in search.
- **API:** `GET /api/benchmarks`, `GET /api/benchmarks/{id}` (404 when not owned).
- **CLI:** `docker compose exec backend python -m scripts.run_benchmark --user <email> [--model M] [--label L]`.
- **UI:** `/benchmark` (batch list), `/benchmark/[id]` (summary + per-file results), `/benchmark/[id]/logs/[logId]` (the import log detail view with a back link to the batch). Linked from the Import logs page header.

## Boundaries
- **Always:** filter by `user_id`, compare money in integer cents, keep SQLite `ensure_schema_migrations` and the Alembic revision in step, keep `?year=` on links.
- **Never:** commit sample files or change `/import`.

## Success Criteria
1. A CLI batch over `benchmarks/labels.json` saves one `benchmark_runs` row and one parse log per file.
2. `/benchmark` lists batches with model, score, clean files, duration and status; `/benchmark/[id]` shows per-file misses (expected vs. actual), warnings, and a link to each file's pipeline log.
3. `/paycheques/logs` lists benchmark logs alongside uploads, each tagged with and linked to its batch.
4. Backend tests cover scoring, the runner, the API, and benchmark logs in the import-log list; `pytest`, `ruff check`, `npm run typecheck`, `npm run build` pass.
