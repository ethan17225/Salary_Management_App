---
date: 2026-12-09
category: security
severity: medium
related_plan: docs/plans/2026-12-whole-repo-review/plan.md
---

# 11 — Hardcoded Plaintext Password in `seed_demo_user.py`

## Problem / Symptom
`backend/scripts/seed_demo_user.py` committed `DEFAULT_PASSWORD = "doimklamchosuagaugau"` and was copied into `/app/scripts` in the runtime Docker image. Running the script without `--password` created `alex@payday.local` with a repo-known password.

## Root Cause
A hardcoded password literal was used as the CLI default and function parameter default.

## Solution
Removed `DEFAULT_PASSWORD` from `backend/scripts/seed_demo_user.py`. Updated `seed_demo_user` and `main()` to accept `--password` or `SEED_DEMO_PASSWORD`, or generate a one-time random password via `secrets.token_urlsafe(16)` and print it once to stdout.

## Prevention / Guardrail
Updated `test_seed_demo_user_script` in `backend/test_app.py` to pass an explicit test password instead of importing a hardcoded constant.
