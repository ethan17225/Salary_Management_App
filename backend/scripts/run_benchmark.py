"""Run the labelled benchmark set through the real parse pipeline and save the batch.

Inside the backend container:
    python -m scripts.run_benchmark --user demo@payday.local \
        [--model qwen3-vl:8b-instruct] [--label "new prompt"] [--dir /benchmarks]

The folder holds the sample files plus labels.json (see docs/specs/08-vision-benchmark-runs.md).
Results show up on /benchmark.
"""

import argparse
import asyncio
import logging
from pathlib import Path

from sqlalchemy import func, select

from src.auth.models import User
from src.benchmarks.service import run_benchmark
from src.config import settings
from src.database import SessionFactory, engine


async def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--user", required=True, help="email of the account that owns the batch")
    parser.add_argument("--model", help="vision model (default: VISION_MODEL_NAME)")
    parser.add_argument("--label", help="short note shown on /benchmark")
    parser.add_argument("--dir", type=Path, default=Path("/benchmarks"))
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(message)s")
    if args.model:
        settings.VISION_MODEL_NAME = args.model
    try:
        async with SessionFactory() as db:
            user_id = await db.scalar(
                select(User.id).where(func.lower(User.email) == args.user.strip().lower())
            )
            if user_id is None:
                raise SystemExit(f"No user with email {args.user}")
            run = await run_benchmark(db, user_id, args.dir, label=args.label)
    finally:
        await engine.dispose()
    print(
        f"Batch #{run.id} {run.status}: {run.field_correct}/{run.field_total} fields, "
        f"{run.docs_clean}/{run.sample_count} files clean, {run.duration_ms / 1000:.1f} s"
    )


if __name__ == "__main__":
    asyncio.run(main())
