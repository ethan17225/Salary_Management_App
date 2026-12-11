"""Labelled benchmark batches: run samples through the real parse pipeline and score the rows."""

import hashlib
import json
import logging
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.auth.models import User
from src.benchmarks.models import BenchmarkRun
from src.benchmarks.schemas import (
    BenchmarkManifest,
    BenchmarkResult,
    BenchmarkRunCreate,
    BenchmarkRunSummary,
    BenchmarkRunUpdate,
)
from src.config import settings
from src.exceptions import BadRequestError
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
            try:
                got_cents = parse_cents(got, field, required=False, allow_zero=True) or 0
                want_cents = parse_cents(want, field, required=False, allow_zero=True) or 0
                ok = got_cents == want_cents
            except ValueError:
                ok = False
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


def serialize_run_summary(
    run: BenchmarkRun,
    *,
    user_email: str | None = None,
    user_name: str | None = None,
) -> BenchmarkRunSummary:
    return BenchmarkRunSummary(
        id=run.id,
        user_id=run.user_id,
        user_email=user_email,
        user_name=user_name,
        created_at=run.created_at,
        finished_at=run.finished_at,
        status=run.status,  # type: ignore[arg-type]
        label=run.label,
        ocr_runtime=run.ocr_runtime,
        vision_model=run.vision_model,
        prompt_sha256=run.prompt_sha256,
        sample_count=run.sample_count,
        docs_clean=run.docs_clean,
        field_total=run.field_total,
        field_correct=run.field_correct,
        duration_ms=run.duration_ms,
        error_message=run.error_message,
    )


async def list_runs(
    db: AsyncSession,
    user_id: int | None = None,
    limit: int = 100,
    status_filter: str | None = None,
) -> list[tuple[BenchmarkRun, str | None, str | None]]:
    stmt = select(BenchmarkRun, User.email, User.name).outerjoin(
        User, User.id == BenchmarkRun.user_id
    )
    if user_id is not None:
        stmt = stmt.where(BenchmarkRun.user_id == user_id)
    if status_filter is not None:
        stmt = stmt.where(BenchmarkRun.status == status_filter)
    stmt = stmt.order_by(BenchmarkRun.id.desc()).limit(limit)
    res = await db.execute(stmt)
    return [(row[0], row[1], row[2]) for row in res.all()]


async def get_run(
    db: AsyncSession, run_id: int, user_id: int | None = None
) -> tuple[BenchmarkRun, str | None, str | None] | None:
    stmt = (
        select(BenchmarkRun, User.email, User.name)
        .outerjoin(User, User.id == BenchmarkRun.user_id)
        .where(BenchmarkRun.id == run_id)
    )
    if user_id is not None:
        stmt = stmt.where(BenchmarkRun.user_id == user_id)
    res = await db.execute(stmt)
    row = res.first()
    if row is None:
        return None
    return (row[0], row[1], row[2])


async def create_manual_run(
    db: AsyncSession,
    *,
    owner_user_id: int,
    payload: BenchmarkRunCreate,
) -> tuple[BenchmarkRun, str | None, str | None]:
    target_user = await db.get(User, owner_user_id)
    if target_user is None:
        raise BadRequestError("Target user does not exist.")
    now = _now()
    run = BenchmarkRun(
        user_id=owner_user_id,
        created_at=now,
        finished_at=None if payload.status == "running" else now,
        status=payload.status,
        label=(payload.label or "").strip() or None,
        ocr_runtime=(payload.ocr_runtime or "").strip() or None,
        vision_model=(payload.vision_model or "").strip() or None,
        sample_count=payload.sample_count,
        docs_clean=payload.docs_clean,
        field_total=payload.field_total,
        field_correct=payload.field_correct,
        duration_ms=payload.duration_ms,
        error_message=(payload.error_message or "").strip() or None,
        results_json="[]",
    )
    db.add(run)
    await db.flush()
    return (run, target_user.email, target_user.name)


async def update_run(
    db: AsyncSession,
    run: BenchmarkRun,
    payload: BenchmarkRunUpdate,
) -> tuple[BenchmarkRun, str | None, str | None]:
    fields = payload.model_fields_set
    new_sample_count = (
        payload.sample_count if payload.sample_count is not None else run.sample_count
    )
    new_docs_clean = payload.docs_clean if payload.docs_clean is not None else run.docs_clean
    new_field_total = payload.field_total if payload.field_total is not None else run.field_total
    new_field_correct = (
        payload.field_correct if payload.field_correct is not None else run.field_correct
    )
    if new_docs_clean > new_sample_count:
        raise BadRequestError("Clean files cannot exceed sample count.")
    if new_field_correct > new_field_total:
        raise BadRequestError("Correct fields cannot exceed total fields.")

    if "status" in fields and payload.status is not None:
        run.status = payload.status
        if payload.status != "running" and run.finished_at is None:
            run.finished_at = _now()
    if "label" in fields:
        run.label = (payload.label or "").strip() or None
    if "ocr_runtime" in fields:
        run.ocr_runtime = (payload.ocr_runtime or "").strip() or None
    if "vision_model" in fields:
        run.vision_model = (payload.vision_model or "").strip() or None
    if "duration_ms" in fields and payload.duration_ms is not None:
        run.duration_ms = payload.duration_ms
    if "error_message" in fields:
        run.error_message = (payload.error_message or "").strip() or None

    run.sample_count = new_sample_count
    run.docs_clean = new_docs_clean
    run.field_total = new_field_total
    run.field_correct = new_field_correct

    await db.flush()
    owner = await db.get(User, run.user_id)
    return (run, owner.email if owner else None, owner.name if owner else None)


async def delete_run(db: AsyncSession, run: BenchmarkRun) -> None:
    await db.delete(run)
    await db.flush()


async def prune_runs(
    db: AsyncSession,
    *,
    older_than_days: int,
    status_filter: str | None = None,
    user_id: int | None = None,
) -> int:
    stmt = delete(BenchmarkRun)
    if older_than_days > 0:
        cutoff = (datetime.now(UTC) - timedelta(days=older_than_days)).isoformat(
            timespec="milliseconds"
        )
        stmt = stmt.where(BenchmarkRun.created_at < cutoff)
    if status_filter is not None:
        stmt = stmt.where(BenchmarkRun.status == status_filter)
    if user_id is not None:
        stmt = stmt.where(BenchmarkRun.user_id == user_id)
    res = await db.execute(stmt)
    return int(res.rowcount or 0)
