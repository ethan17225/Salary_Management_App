---
name: run-benchmark
description: Runs Payday parse tests and benchmark batches so every result is saved to the database instead of a throwaway script. Use when parsing a paystub, cheque, or spreadsheet to test the import pipeline, comparing vision models or prompt changes, measuring parse accuracy or speed, or when the user says /run-benchmark, benchmark, eval, or "assess the pipeline".
---

# Run benchmark

Every parse you run to test Payday's import pipeline must be saved. Single files go to `import_pipeline_logs`. Batches go to `benchmark_runs` plus one `import_pipeline_logs` row per file, tagged with `benchmark_run_id`. Both paths call `service.parse_and_log`, the same code a real upload uses.

## Never

- Call `parse_upload`, `_try_vision_parse`, `vision_extract`, or Ollama directly to judge results. Those calls save nothing.
- Keep scores only in `/tmp` scripts, terminal output, or chat.
- Commit anything in `./benchmarks/`. It holds the user's real paystubs and is gitignored.

## Single file: upload through the API

Each call writes one import log and returns its `parse_log_id`.

```bash
TOKEN=$(curl -s localhost:8001/api/auth/login -H 'content-type: application/json' \
  -d '{"email":"demo@payday.local","password":"payday123"}' \
  | python3 -c 'import sys,json; print(json.load(sys.stdin)["token"])')
curl -s -H "Authorization: Bearer $TOKEN" -F "file=@benchmarks/cheque_1.jpeg" \
  localhost:8001/api/paycheques/parse
```

Show the user `http://localhost:8080/paycheques/logs/<parse_log_id>`. Use their account if it isn't the local demo user.

## Batch: save to the benchmark and log tables

```
Task Progress:
- [ ] 1. Make the change (prompt, model, parser code), or none for a baseline
- [ ] 2. Rebuild the backend so the container runs it
- [ ] 3. Run the batch with a label saying what changed
- [ ] 4. Confirm it saved
- [ ] 5. Compare with the previous batch and report
```

**2. Rebuild.** `src/` is baked into the image, so run `docker compose up -d --build backend`. A rebuild kills any batch that is still running, so wait for it to finish first. Skip the rebuild when only `--model` changes.

**3. Run.** This takes about 15 s per file on 4b and about 30 s on 8b.

```bash
docker compose exec -T backend python -m scripts.run_benchmark \
  --user demo@payday.local --label "4b, pay-end slot removed" [--model qwen3-vl:8b-instruct]
```

The label is what the user sees on `/benchmark`. Name the one thing that changed. For long runs, start the command in the background and wait for the `Batch #N ok: ...` line.

**4. Confirm.** One run row, and as many tagged logs as `sample_count`:

```bash
docker compose exec -T postgres psql -U payday -d payday -c \
  "SELECT id, status, field_correct, field_total, docs_clean, sample_count FROM benchmark_runs ORDER BY id DESC LIMIT 1;
   SELECT count(*) FROM import_pipeline_logs WHERE benchmark_run_id = (SELECT max(id) FROM benchmark_runs);"
```

**5. Report.** Compare with the last batch that used the same model or the same `prompt_sha256` (`GET /api/benchmarks`, `GET /api/benchmarks/{id}`). Give fields right, clean files, and time per file. Name every miss as field: got vs. expected. Link `http://localhost:8080/benchmark/<id>`. If a prompt change scores lower, say so and offer to revert it.

## Sample set (`./benchmarks/`)

The batch reads `labels.json` from this folder, which the container sees read-only at `/benchmarks`:

```json
{"samples": [{"file": "cheque_1.jpeg",
  "expected": {"source_name": "Kung Fu Tea", "paid_on": "2026-11-20", "amount": "611.86", "gross": null}}]}
```

- Only fields listed in `expected` are scored. `null` means the field should come back empty. Money compares in exact cents.
- Add a sample by putting the file in the folder and adding its entry. Read the true values off the document yourself; never copy them from a model's output.
- The format is in `docs/specs/08-vision-benchmark-runs.md`.
