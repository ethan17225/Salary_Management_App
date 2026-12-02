---
status: active
date: 2026-12-01
target: Stage 1 vision path (`OCR_RUNTIME=local`, Ollama `qwen3-vl:2b-instruct`)
---

# Vision Parse Latency Plan

- **Date:** 2026-12-01
- **Status:** `active` (measured; nothing implemented yet)
- **Update 2026-12-01:** the local model is now `qwen3-vl:4b-instruct` with a revised prompt ([decision](../../decisions/2026-12-01-local-vision-model-4b.md)), and `VISION_TIMEOUT_SECONDS` is 120. Warm pages take 7–14 s, so the 2b timings below are out of date; Steps 1–2 still apply.
- **Scope:** Cut wall time of `POST /api/paycheques/parse` when it goes through `_try_vision_parse()` → `extractors.vision_extract()`. No change to `/import`, money handling, the prompt, the model, or the image the model sees.

## 1. Where the time goes (measured)

Host: Apple M1 Pro, 16 GB, Ollama 0.40.16, `qwen3-vl:2b-instruct`. Measured from inside the backend container against Ollama's native `/api/chat` (which reports per-phase timings), using the app's own `prepare_images()`, `VISION_PROMPT` and 1280 px JPEG encoding. Samples: `Statement for Aug 31, 2026.pdf` (Softchoice ADP stub) and `cheque_1.jpeg`.

| Phase | Cheque | Paystub | Notes |
| :--- | ---: | ---: | :--- |
| Model load (cold only) | 6.0 s | 6.0 s | Ollama unloads after 5 min idle by default |
| Read prompt + image | 3.5–4.8 s | 3.7–4.5 s | ~1,600–1,800 tokens; 558 are prompt text (~0.7 s) |
| Write JSON answer | 1.4 s (108 tok) | 2.6–3.2 s (200–240 tok) | ~75 tok/s |
| `prepare_images` | 0.2–0.4 s | 0.1–0.2 s | 1.7 s on the first call in a fresh process |
| **Cold total** | **12.3 s** | **~14 s** | matches logged 9.8–14.8 s parses |
| **Warm total** | **5.1–5.5 s** | **6.4–7.6 s** | |
| Identical request repeated (Ollama prefix cache) | 1.5 s | 3.1 s | only reading is skipped; cache is lost on the next different request |

`import_pipeline_logs` (4 vision parses so far) agrees: `vision_extract` is 96–98 % of parse time, and 2 of the 4 were byte-identical re-uploads (same `file_sha256`) that paid full price again.

**Floor after this plan:** ~5–8 s per page (reading + writing) on this Mac and model. Only a different runtime, model, or hardware moves that.

## 2. Steps

### Step 1 — Keep the model loaded between uploads (recommended)

Removes the 6 s load for any upload within the keep-alive window of the previous one (today: 5 min).

- `backend/src/config.py`: add `VISION_KEEP_ALIVE: str = "30m"` next to the other `VISION_*` settings.
- `backend/src/paycheques/extractors.py` → `vision_extract()`: add `"keep_alive": settings.VISION_KEEP_ALIVE` to the request JSON (omit when empty, for servers that reject unknown fields).
- `docker-compose.yml`: pass `VISION_KEEP_ALIVE=${VISION_KEEP_ALIVE:-30m}`; document it in `.env`.
- Verified: Ollama honours `keep_alive` on the OpenAI-compatible `/v1/chat/completions` route (`/api/ps` `expires_at` moved to +2 h after a `/v1` call with `"keep_alive": "2h"`).
- Trade-off: the 2b model stays resident in unified memory (check `ollama ps` SIZE) for 30 min after the last upload.
- Test: none needed (one request field).

### Step 2 — Preload the model when the import dialog opens (recommended)

Hides the 6 s cold load behind the time the user spends picking a file, for the first upload of a session.

- `extractors.py`: `async def vision_warmup()` that posts a 1-token chat (`"messages": [{"role": "user", "content": "ok"}], "max_tokens": 1`, same URL/headers/`keep_alive` as `vision_extract`; share a small `_vision_post()` helper rather than copying it). Best-effort: log and swallow errors.
- `backend/src/paycheques/router.py`: `POST /paycheques/vision/warmup`, authenticated like the other routes (`CurrentUserDep`), schedules `vision_warmup()` with FastAPI `BackgroundTasks` when `extractors.vision_available()`, returns `202` immediately either way.
- `frontend/src/features/paycheques/components/import-dialog.tsx`: in the "Import paycheques" button `onClick` (next to `showModal()`), fire-and-forget `void fetch('/api/paycheques/vision/warmup', { method: 'POST' }).catch(() => {})`. The `/api/[...path]` proxy already forwards body-less POSTs.
- Test (`backend/test_app.py`): warm-up returns 202 and calls `vision_warmup` when vision is available; does not call it when unavailable; 401 without a session.

### Step 3 — Reuse the answer for an identical re-upload (optional)

Turns a re-upload of the same file into well under a second. Worth it only if re-uploads happen in real use (2 of 4 logged parses so far, but those were testing).

- `extractors.vision_extract()`: in-process dict keyed by SHA-256 of `(model, prompt incl. known sources, image base64s)`, capped at 64 entries, storing only successful parsed dicts. Comment: `# shortcut: per-process cache, lost on restart and not shared across replicas; move to Postgres keyed by file_sha256 if multi-replica`.
- A restart (every deploy) clears it, so prompt or model changes can never serve stale answers. A hit requires the exact same image bytes and source list, so it exposes nothing the uploader doesn't already have.
- Record `"cache": "hit"` in the `vision_extract` trace step so `/paycheques/logs/[id]` shows it.
- Test: two identical `vision_extract` calls with `httpx.AsyncClient.post` monkeypatched → one HTTP call, equal results; a changed source list → two calls.

### Step 4 — Parallel pages for multi-page scans (deferred)

Pages are sent one at a time (`_try_vision_parse`, multi-page branch). Running them concurrently needs `OLLAMA_NUM_PARALLEL>=2` on the host plus `asyncio.gather` with a semaphore. On one Metal GPU the reading phase is compute-bound and won't overlap much, so the gain is unknown. No multi-page vision upload exists in the logs yet. Measure one real multi-page scan before building this.

## 3. Tried and rejected (measured 2026-12-01)

| Idea | Result | Verdict |
| :--- | :--- | :--- |
| Smaller images (1024 / 768 px instead of 1280) | Ollama still sends ~the same tokens (cheque: 1,594 at every size; paystub 1,800 → 1,633). Saved ≤ 0.7 s. At 768 px the cheque payer became "5024721 ONTARIO LIMITED". | Rejected |
| Move instructions to a system message so Ollama caches them across uploads | Saved ~0.6 s on the cheque. Paystub misclassified as `deposit`; cheque payer "TD Canada Trust", date 2026-11-26. | Rejected |
| JSON schema in `format` instead of `json` | Identical token counts (212 / 108) and identical output. | Rejected |
| Shorter prompt text | Whole 558-token prompt reads in ~0.7 s; halving it saves ~0.35 s and risks accuracy. | Not worth it |
| Larger models (4b / 8b) | Slower by design; current default is already 2b. | Out of scope |

Untested, cheap to try on the host: `OLLAMA_FLASH_ATTENTION=1` (needs an Ollama restart; may speed the reading phase on Metal).

## 4. Expected result

| Scenario | Today | After Steps 1–2 | After Step 3 |
| :--- | ---: | ---: | ---: |
| First upload of a session | 12–15 s | 5–8 s (if picking the file takes ≥ 6 s) | same |
| Upload 5–30 min after the last | 12–15 s | 5–8 s | same |
| Upload < 5 min after the last | 5–8 s | 5–8 s | same |
| Same file uploaded again | 5–15 s | 5–8 s | < 1 s |

## 5. Verification

- Steps 1–3 don't change the prompt, model, image, or temperature, so `vision_extract` `raw_output` for the two sample files must stay identical to the 2026-12-01 baseline (log ids 3 and 7). Compare after each step.
- Upload both samples after each step and read `vision_extract.duration_ms` in `/paycheques/logs`.
- Open question: logged parse id 3 (warm, 77 s after id 2) took 10.9 s versus 7.6 s in the benchmark. Check whether the app's `/v1` call or the known-sources suffix accounts for the gap once Step 1 lands.
- Checks: `cd backend && pytest && ruff check .`; Step 2 also `cd frontend && npm run typecheck && npm run build`; then `docker compose up -d --build` and `graphify update .`.
