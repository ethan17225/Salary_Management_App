---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 09 — Backend Port `8001` Exposed on `0.0.0.0`

## Problem / Symptom
`docker-compose.yml` published `"${BACKEND_PORT:-8001}:8000"` on all network interfaces, allowing direct LAN/network access to FastAPI (and `/docs` in local mode) bypassing the Next.js proxy.

## Root Cause
The `backend.ports` mapping omitted the `127.0.0.1:` loopback prefix that `postgres` already used.

## Solution
Changed `backend.ports` in `docker-compose.yml` to `"127.0.0.1:${BACKEND_PORT:-8001}:8000"`.

## Prevention / Guardrail
Verified `docker-compose.yml` port binding during `docker compose up -d --build` and `docker compose ps`.
