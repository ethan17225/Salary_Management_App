---
date: 2026-12-09
category: security
severity: high
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 04 — PDF Render Bitmap and Raster Image OOM DoS

## Problem / Symptom
A tiny PDF declaring a huge `/MediaBox` (e.g., `[0 0 20000 20000]`) caused `pdf[i].render(scale=OCR_PDF_SCALE)` in `prepare_images` to allocate multi-gigabyte native RGBA bitmaps before Pillow downscaling or `MAX_IMAGE_PIXELS` ran. Similarly, large solid-color raster images up to Pillow's default 89.5 MP limit could spike peak RAM during `copy()` and numpy/OpenCV preprocessing.

## Root Cause
`prepare_images` in `backend/src/paycheques/extractors.py` used a fixed `OCR_PDF_SCALE = 1.75` regardless of PDF page dimensions and did not enforce an explicit pixel ceiling before `opened.copy()`.

## Solution
- Clamped `scale = min(OCR_PDF_SCALE, float(max_dim) / max(w, h))` before `page.render(scale=scale)` and ensured `bitmap.close()` and `page.close()` run in `finally` blocks.
- Rejected raster images whose `width * height > 25_000_000` (`MAX_IMAGE_PIXELS_GUARD`) before calling `opened.copy()`.

## Prevention / Guardrail
Added both giant-MediaBox scale clamping and >25 MP raster image rejection assertions in `test_parser_security_edge_cases_and_pii_redaction` (`backend/test_app.py`).
