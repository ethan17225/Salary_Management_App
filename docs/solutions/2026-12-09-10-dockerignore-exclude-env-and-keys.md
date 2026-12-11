---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 10 — `.dockerignore` Omitted `.env*` and Key Files

## Problem / Symptom
`frontend/Dockerfile` ran `COPY . .` while `frontend/.dockerignore` only excluded `node_modules` and `.next`, allowing local `.env*` or private key files to enter the build context and potentially inline `NEXT_PUBLIC_*` secrets into build artifacts. `backend/.dockerignore` also omitted `.env*` and key files.

## Root Cause
Incomplete ignore rules in `frontend/.dockerignore` and `backend/.dockerignore`.

## Solution
Added `.env`, `.env.*`, `!.env.example`, `*.pem`, `*.key`, `*.log`, plus `*.tsbuildinfo`, `Dockerfile`, `.dockerignore` (frontend) to `frontend/.dockerignore` and `backend/.dockerignore`.

## Prevention / Guardrail
Verified clean container rebuilds via `docker compose up -d --build`.
