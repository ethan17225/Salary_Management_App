---
date: 2026-12-09
category: supply-chain
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 31 — Pinned Hash-Verified Python Lockfile (`backend/requirements.lock`)

## Problem / Symptom
`backend/pyproject.toml` used open `>=` dependency ranges with no lockfile, and `backend/Dockerfile` ran `pip wheel` live against PyPI without `--require-hashes`, risking non-reproducible builds and supply-chain drift.

## Root Cause
No cross-platform hash-pinned Python lockfile existed in `backend/`.

## Solution
- Generated `backend/requirements.lock` using `uv pip compile pyproject.toml --extra ocr --universal --generate-hashes --python-version 3.13`.
- Updated `backend/Dockerfile` so Stage 1 verifies all PyPI downloads with `pip wheel --require-hashes -r requirements.lock` (including `llama-cpp-python`'s sdist before compiling it), and Stage 2 installs strictly those verified offline `/wheels/*.whl` artifacts with `--no-index --no-deps`.

## Prevention / Guardrail
Verified inside the real Linux `python:3.13-slim` container build via `docker compose up -d --build`.
