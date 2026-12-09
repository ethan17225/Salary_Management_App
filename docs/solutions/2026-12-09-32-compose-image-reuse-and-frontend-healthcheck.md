---
date: 2026-12-09
category: infra
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 32 — Shared `migrate`/`backend` Compose Image and Frontend `HEALTHCHECK`

## Problem / Symptom
`docker-compose.yml` declared `build: ./backend` on both `migrate` and `backend` without a shared `image:` tag (building/tagging the ~1.5 GB OCR image twice), and `frontend/Dockerfile` lacked a `HEALTHCHECK` so `docker compose ps` could not report unhealthy Node servers.

## Root Cause
Missing `image:` reuse in `docker-compose.yml` and missing `HEALTHCHECK` in `frontend/Dockerfile`.

## Solution
- Added `image: chequemate-backend:local` to both `migrate` and `backend` in `docker-compose.yml`.
- Added a Node `fetch('http://127.0.0.1:3000/login')` `HEALTHCHECK` instruction in `frontend/Dockerfile`.

## Prevention / Guardrail
Verified image reuse and `healthy` status for both `backend` and `frontend` via `docker compose up -d --build` and `docker compose ps`.
