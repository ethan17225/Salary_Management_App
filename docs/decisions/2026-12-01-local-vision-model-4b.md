# ADR: Local vision model 4b, made accurate with prompt fixes and reconciliation guards

- **Date:** 2026-12-01
- **Status:** Accepted (supersedes the same-day choice of 8b)

## Context
The local `.env` had `VISION_MODEL_NAME=qwen3-vl:2b-instruct`, overriding the documented 4b minimum (see `docs/solutions/logic-errors/corrupted-payroll-pdf-and-vlm-withholding-reconciliation.md`). The Softchoice ADP stub came back with year-to-date tax and deductions. 8b fixed accuracy but took 18–42 s a page; we want 4b's speed (7–14 s).

**Eval set (13 docs, 81 fields):** Softchoice ADP PDF, handwritten Kung Fu Tea cheque photo, 5 Sheridan PeopleSoft PDFs forced through the vision path (truth = their deterministic `pdf_text` parse), plus a simulated phone photo of each PDF (1.5° tilt, blur, JPEG q70). Run through the real `_try_vision_parse` → `_rows_from_vision` path. Scored: source, pay date, net, gross, tax, deductions, and hours on non-Sheridan docs. M1 Pro 16 GB, Ollama 0.40.16.

| Setup | Fields correct | Silent errors |
| :--- | ---: | :--- |
| 2b, old prompt, no guards | 28 / 44 (first 7 docs) | YTD amounts, wrong payer, nulls |
| 4b, old prompt, no guards | 37 / 44 (first 7 docs) | Pay End Date as pay date, month/day swap, YTD deductions, bank as payer |
| 4b, old prompt, with guards | 72 / 81 | 8 pay dates (all 5 Sheridan photos took the Pay End Date) |
| **4b, new prompt, with guards** | **81 / 81** | none |
| 8b, new prompt, with guards | 81 / 81 | none (18–42 s a page) |

## Decision
1. Use `qwen3-vl:4b-instruct` locally. `VISION_TIMEOUT_SECONDS` is 120 (was 45) so 8b stays usable; a timeout silently falls back to RapidOCR.
2. `VISION_PROMPT` (`extractors.py`):
   - Add a `period_end` field before `paid_on`. It is a decoy slot: with nowhere else to put the Pay End Date, 4b returned it as `paid_on`.
   - Paystub dates are copied exactly as printed and parsed by `clean_date` (US order first, as elsewhere). 4b swapped month/day when converting `10/02/2026` or `09/05/2026` to ISO itself. Cheque and deposit dates stay ISO, since cheques use DDMMYY boxes the model can see.
   - Cheque payer is "printed top-left, never the bank the cheque is drawn on".
3. `parsers.py`:
   - Cheques/deposits fall back to `period_end` when `paid_on` is empty (4b sometimes puts the one date in the first date field).
   - `_IGNORED_WITHHOLDING_RE` skips employer-paid workplace insurance (WSIB / WCB / WorkSafe).
   - `_reconcile_vision_withholdings`: when the tax total matches its own tax lines but deductions are missing or larger than `gross - net - tax`, use `gross - net - tax` and warn "Check them" (a misread gross or net looks the same).
   - `_row_from_vision`: a cheque payer matching a Canadian bank name is blanked with "Payer not found. Pick the source." unless it's one of the user's sources, so a bank name can't be learned as a `source_aliases` entry.

## Alternatives Considered
- **8b:** equally accurate here, about 3× slower per page.
- **Pay-end slot or payer line alone, or also nulling `period_end` on cheques in the prompt:** 78/81 each. Small wording changes flipped unrelated fields (the Oct 02 stub switched to YTD gross), so 4b is prompt-sensitive.
- **Smaller images or system-prompt caching for speed:** both hurt accuracy (`docs/plans/2026-12-vision-latency/plan.md`).

## Consequences / Trade-offs
- 4b is sensitive to prompt wording. Re-run the benchmark (`python -m scripts.run_benchmark`, results on `/benchmark`, spec 08) after any `VISION_PROMPT` change, model change, or new payroll template.
- Ambiguous day/month dates on DD/MM documents (e.g. `03/04/2026`) are read US-first, same as the text parsers; the review table shows the date.
- The eval set is small: two stub layouts and one cheque, with no deposits or e-Transfers.
