"""Labelled benchmark batches: run samples through the real parse pipeline and score the rows."""

import hashlib
import json
import logging
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.benchmarks.models import BenchmarkRun
from src.benchmarks.schemas import BenchmarkManifest, BenchmarkResult
from src.config import settings
from src.paycheques import extractors
from src.paycheques.schemas import ParsedPaychequeRow
from src.paycheques.service import parse_and_log
from src.paycheques.utils import parse_cents

log = logging.getLogger(__name__)

MANIFEST_NAME = "labels.json"
_MONEY_FIELDS = {"amount", "gross", "tax", "deductions"}


def _now() -> str:
    return datetime.now(UTC).isoformat(timespec="milliseconds")


def score_row(row: ParsedPaychequeRow | None, expected: dict[str, Any]) -> dict[str, dict]:
    """Misses {field: {expected, actual}} over the fields listed in `expected`."""
    misses: dict[str, dict] = {}
    for field, want in expected.items():
        got = getattr(row, field, None) if row else None
        if field in _MONEY_FIELDS:
            ok = (parse_cents(got, field, required=False, allow_zero=True) or 0) == (
                parse_cents(want, field, required=False, allow_zero=True) or 0
            )
        elif field == "hours":
            ok = (got is None and want is None) or (
                got is not None and want is not None and round(got, 2) == round(want, 2)
            )
        elif field == "source_name":
            ok = (got or "").strip().lower() == (want or "").strip().lower()
        else:
            ok = got == want
        if not ok:
            misses[field] = {"expected": want, "actual": got}
    return misses


def _apply_results(run: BenchmarkRun, results: list[BenchmarkResult], t0: float) -> None:
    run.duration_ms = int((time.monotonic() - t0) * 1000)
    run.docs_clean = sum(1 for r in results if not r.misses and not r.error)
    run.field_total = sum(r.field_total for r in results)
    run.field_correct = sum(r.field_correct for r in results)
    run.results_json = json.dumps([r.model_dump() for r in results], ensure_ascii=False)


def load_manifest(sample_dir: Path) -> BenchmarkManifest:
    manifest = BenchmarkManifest.model_validate_json(
        (sample_dir / MANIFEST_NAME).read_text(encoding="utf-8")
    )
    missing = [s.file for s in manifest.samples if not (sample_dir / s.file).is_file()]
    if missing:
        raise FileNotFoundError(f"Missing benchmark files in {sample_dir}: {', '.join(missing)}")
    return manifest


async def run_benchmark(
    db: AsyncSession, user_id: int, sample_dir: Path, label: str | None = None
) -> BenchmarkRun:
    manifest = load_manifest(sample_dir)
    run = BenchmarkRun(
        user_id=user_id,
        created_at=_now(),
        status="running",
        label=label,
        ocr_runtime=settings.OCR_RUNTIME,
        vision_model=settings.VISION_MODEL_NAME if settings.effective_vision_base_url else None,
        prompt_sha256=hashlib.sha256(extractors.VISION_PROMPT.encode()).hexdigest(),
        sample_count=len(manifest.samples),
    )
    db.add(run)
    await db.commit()
    run_id = run.id  # a failed parse rolls the session back and expires `run`

    t0 = time.monotonic()
    results: list[BenchmarkResult] = []
    try:
        for sample in manifest.samples:
            expected = sample.expected.model_dump(exclude_unset=True)
            t_file = time.monotonic()
            result, log_id, exc = await parse_and_log(
                db,
                user_id,
                (sample_dir / sample.file).read_bytes(),
                sample.file,
                benchmark_run_id=run_id,
            )
            row = result.rows[0] if result and result.rows else None
            misses = score_row(row, expected)
            results.append(
                BenchmarkResult(
                    file=sample.file,
                    log_id=log_id,
                    parser_used=result.parser_used if result else None,
                    duration_ms=int((time.monotonic() - t_file) * 1000),
                    field_total=len(expected),
                    field_correct=len(expected) - len(misses),
                    misses=misses,
                    warnings=list(row.warnings) if row else [],
                    error=(getattr(exc, "detail", None) or str(exc)) if exc else None,
                    expected=expected,
                    actual={f: getattr(row, f, None) for f in expected} if row else {},
                )
            )
            log.info(
                "benchmark #%s %s: %s/%s fields in %s ms",
                run_id,
                sample.file,
                results[-1].field_correct,
                results[-1].field_total,
                results[-1].duration_ms,
            )
            _apply_results(run, results, t0)  # save progress so /benchmark shows it live
            db.add(run)
            await db.commit()
        run.status = "ok"
    except Exception as exc:
        await db.rollback()
        run.status = "error"
        run.error_message = str(exc)
        raise
    finally:
        run.finished_at = _now()
        _apply_results(run, results, t0)
        db.add(run)
        await db.commit()
        await db.refresh(run)
    return run


async def list_runs(db: AsyncSession, user_id: int, limit: int = 100) -> list[BenchmarkRun]:
    res = await db.execute(
        select(BenchmarkRun)
        .where(BenchmarkRun.user_id == user_id)
        .order_by(BenchmarkRun.id.desc())
        .limit(limit)
    )
    return list(res.scalars().all())


async def get_run(db: AsyncSession, run_id: int, user_id: int) -> BenchmarkRun | None:
    res = await db.execute(
        select(BenchmarkRun).where(BenchmarkRun.id == run_id, BenchmarkRun.user_id == user_id)
    )
    return res.scalar_one_or_none()
