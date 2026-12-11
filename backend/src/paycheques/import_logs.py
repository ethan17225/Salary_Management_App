"""Structured trace collector and persistence for import pipeline telemetry."""

import json
import logging
import re
from collections.abc import Sequence
from datetime import UTC, datetime, timedelta
from typing import Any, Literal

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.auth.models import User
from src.exceptions import BadRequestError
from src.paycheques.models import ImportPipelineLog
from src.paycheques.schemas import (
    ImportLogCreate,
    ImportLogUpdate,
    ImportPipelineLogDetail,
    ImportPipelineLogSummary,
    ParseResponse,
)

log = logging.getLogger(__name__)

# ponytail: unbounded table with capped step payloads; add retention pruning if >5k logs
MAX_TEXT_PREVIEW_CHARS = 4000
MAX_STORED_ROWS = 50
MAX_STORED_TABLES = 3


_SIN_SSN_RE = re.compile(r"\b\d{3}[-\s]?\d{3}[-\s]?\d{3}\b")
_LONG_DIGITS_RE = re.compile(r"\b\d{7,16}\b")


def redact_pii(text: str) -> str:
    """Mask 9-digit SIN/SSN and long bank/MICR account digit runs before log persistence."""
    masked = _SIN_SSN_RE.sub("[REDACTED-ID]", text)
    return _LONG_DIGITS_RE.sub("[REDACTED-ACCT]", masked)


def redact_tables(
    tables: Sequence[Sequence[Sequence[str | None]]],
) -> list[list[list[str | None]]]:
    return [
        [[redact_pii(cell) if cell is not None else None for cell in row] for row in tbl]
        for tbl in tables
    ]


def truncate_text(text: str, limit: int = MAX_TEXT_PREVIEW_CHARS) -> str:
    safe = redact_pii(text)
    if len(safe) <= limit:
        return safe
    return f"{safe[:limit]}... [truncated {len(safe) - limit} chars]"


class PipelineTrace:
    """In-memory collector of ordered intermediate parser step outputs."""

    def __init__(self) -> None:
        self.steps: list[dict[str, Any]] = []

    def record(
        self,
        step: str,
        output: dict[str, Any],
        *,
        status: Literal["ok", "error", "skipped"] = "ok",
        duration_ms: int | None = None,
    ) -> None:
        self.steps.append(
            {
                "step": step,
                "status": status,
                "duration_ms": duration_ms,
                "output": output,
            }
        )


def _redact_row_dict(row: dict[str, Any]) -> dict[str, Any]:
    out = dict(row)
    for key in ("note", "source_name", "raw_source_name"):
        val = out.get(key)
        if isinstance(val, str):
            out[key] = redact_pii(val)
    return out


def compact_parse_response(resp: ParseResponse) -> dict[str, Any]:
    data = resp.model_dump(mode="json")
    rows = data.get("rows")
    if isinstance(rows, list):
        if len(rows) > MAX_STORED_ROWS:
            data["rows_total"] = len(rows)
            data["rows_truncated"] = True
            rows = rows[:MAX_STORED_ROWS]
        data["rows"] = [_redact_row_dict(r) if isinstance(r, dict) else r for r in rows]
    if isinstance(data.get("sheets"), list):
        data["sheets"] = [
            {k: v for k, v in s.items() if k != "raw_rows"}
            for s in data["sheets"]
            if isinstance(s, dict)
        ]
    return data


def compact_submitted_rows(rows: Sequence[dict[str, Any]]) -> dict[str, Any]:
    return {
        "total_rows": len(rows),
        "truncated": len(rows) > MAX_STORED_ROWS,
        "rows": [_redact_row_dict(r) for r in rows[:MAX_STORED_ROWS]],
    }


async def build_import_log_entry(
    db: AsyncSession,
    *,
    user_id: int,
    stage: Literal["parse", "import"],
    status: Literal["ok", "error"],
    duration_ms: int,
    steps: list[dict[str, Any]] | None = None,
    response_data: dict[str, Any] | None = None,
    parse_log_id: int | None = None,
    filename: str | None = None,
    file_size_bytes: int | None = None,
    file_sha256: str | None = None,
    detected_mime: str | None = None,
    ocr_runtime: str | None = None,
    vision_model: str | None = None,
    parser_used: str | None = None,
    used_llm_fallback: bool = False,
    row_count: int = 0,
    warning_count: int = 0,
    error_message: str | None = None,
    benchmark_run_id: int | None = None,
) -> ImportPipelineLog:
    resolved_parse_log_id: int | None = None
    if parse_log_id is not None and parse_log_id > 0:
        existing = await db.execute(
            select(ImportPipelineLog.id).where(
                ImportPipelineLog.id == parse_log_id,
                ImportPipelineLog.user_id == user_id,
            )
        )
        if existing.scalar_one_or_none() is not None:
            resolved_parse_log_id = parse_log_id

    return ImportPipelineLog(
        user_id=user_id,
        created_at=datetime.now(UTC).isoformat(timespec="milliseconds"),
        stage=stage,
        status=status,
        parse_log_id=resolved_parse_log_id,
        filename=filename,
        file_size_bytes=file_size_bytes,
        file_sha256=file_sha256,
        detected_mime=detected_mime,
        ocr_runtime=ocr_runtime,
        vision_model=vision_model,
        parser_used=parser_used,
        used_llm_fallback=1 if used_llm_fallback else 0,
        duration_ms=max(0, duration_ms),
        row_count=max(0, row_count),
        warning_count=max(0, warning_count),
        error_message=error_message,
        steps_json=json.dumps(steps or [], default=str, ensure_ascii=False),
        response_json=(
            json.dumps(response_data, default=str, ensure_ascii=False)
            if response_data is not None
            else None
        ),
        benchmark_run_id=benchmark_run_id,
    )


async def save_import_log(
    db: AsyncSession,
    *,
    user_id: int,
    stage: Literal["parse", "import"],
    status: Literal["ok", "error"],
    duration_ms: int,
    steps: list[dict[str, Any]] | None = None,
    response_data: dict[str, Any] | None = None,
    parse_log_id: int | None = None,
    filename: str | None = None,
    file_size_bytes: int | None = None,
    file_sha256: str | None = None,
    detected_mime: str | None = None,
    ocr_runtime: str | None = None,
    vision_model: str | None = None,
    parser_used: str | None = None,
    used_llm_fallback: bool = False,
    row_count: int = 0,
    warning_count: int = 0,
    error_message: str | None = None,
    benchmark_run_id: int | None = None,
) -> int | None:
    """Persist a pipeline log row on the injected session; never raises to callers."""
    try:
        entry = await build_import_log_entry(
            db,
            user_id=user_id,
            stage=stage,
            status=status,
            duration_ms=duration_ms,
            steps=steps,
            response_data=response_data,
            parse_log_id=parse_log_id,
            filename=filename,
            file_size_bytes=file_size_bytes,
            file_sha256=file_sha256,
            detected_mime=detected_mime,
            ocr_runtime=ocr_runtime,
            vision_model=vision_model,
            parser_used=parser_used,
            used_llm_fallback=used_llm_fallback,
            row_count=row_count,
            warning_count=warning_count,
            error_message=error_message,
            benchmark_run_id=benchmark_run_id,
        )
        db.add(entry)
        await db.commit()
        return entry.id
    except Exception:
        log.warning("Failed to save import pipeline log", exc_info=True)
        try:
            await db.rollback()
        except Exception:
            pass
        return None


async def list_import_logs(
    db: AsyncSession,
    *,
    user_id: int | None = None,
    limit: int = 50,
    stage: str | None = None,
    status_filter: str | None = None,
    parser_used: str | None = None,
    has_warnings: bool | None = None,
) -> list[tuple[ImportPipelineLog, str | None, str | None]]:
    stmt = select(ImportPipelineLog, User.email, User.name).outerjoin(
        User, User.id == ImportPipelineLog.user_id
    )
    if user_id is not None:
        stmt = stmt.where(ImportPipelineLog.user_id == user_id)
    if stage is not None:
        stmt = stmt.where(ImportPipelineLog.stage == stage)
    if status_filter is not None:
        stmt = stmt.where(ImportPipelineLog.status == status_filter)
    if parser_used is not None:
        stmt = stmt.where(ImportPipelineLog.parser_used == parser_used)
    if has_warnings is True:
        stmt = stmt.where(ImportPipelineLog.warning_count > 0)
    elif has_warnings is False:
        stmt = stmt.where(ImportPipelineLog.warning_count == 0)
    stmt = stmt.order_by(ImportPipelineLog.id.desc()).limit(limit)
    res = await db.execute(stmt)
    return [(row[0], row[1], row[2]) for row in res.all()]


async def get_import_log(
    db: AsyncSession, log_id: int, user_id: int | None = None
) -> tuple[ImportPipelineLog, str | None, str | None] | None:
    stmt = (
        select(ImportPipelineLog, User.email, User.name)
        .outerjoin(User, User.id == ImportPipelineLog.user_id)
        .where(ImportPipelineLog.id == log_id)
    )
    if user_id is not None:
        stmt = stmt.where(ImportPipelineLog.user_id == user_id)
    res = await db.execute(stmt)
    row = res.first()
    if row is None:
        return None
    return (row[0], row[1], row[2])


async def list_linked_import_ids(
    db: AsyncSession, parse_log_id: int, user_id: int | None = None
) -> list[int]:
    stmt = select(ImportPipelineLog.id).where(ImportPipelineLog.parse_log_id == parse_log_id)
    if user_id is not None:
        stmt = stmt.where(ImportPipelineLog.user_id == user_id)
    stmt = stmt.order_by(ImportPipelineLog.id.desc())
    res = await db.execute(stmt)
    return [row_id for (row_id,) in res.all()]


async def create_manual_import_log(
    db: AsyncSession,
    *,
    owner_user_id: int,
    payload: ImportLogCreate,
) -> tuple[ImportPipelineLog, str | None, str | None]:
    target_user = await db.get(User, owner_user_id)
    if target_user is None:
        raise BadRequestError("Target user does not exist.")
    entry = ImportPipelineLog(
        user_id=owner_user_id,
        created_at=datetime.now(UTC).isoformat(timespec="milliseconds"),
        stage=payload.stage,
        status=payload.status,
        filename=(payload.filename or "").strip() or None,
        parser_used=payload.parser_used,
        ocr_runtime=(payload.ocr_runtime or "").strip() or None,
        vision_model=(payload.vision_model or "").strip() or None,
        used_llm_fallback=1 if payload.used_llm_fallback else 0,
        duration_ms=payload.duration_ms,
        row_count=payload.row_count,
        warning_count=payload.warning_count,
        error_message=(payload.error_message or "").strip() or None,
        steps_json=json.dumps(
            [
                {
                    "step": "manual_entry",
                    "status": payload.status,
                    "duration_ms": payload.duration_ms,
                    "output": {"source": "system_console"},
                }
            ]
        ),
    )
    db.add(entry)
    await db.flush()
    return (entry, target_user.email, target_user.name)


async def update_import_log(
    db: AsyncSession,
    entry: ImportPipelineLog,
    payload: ImportLogUpdate,
) -> tuple[ImportPipelineLog, str | None, str | None]:
    fields = payload.model_fields_set
    if "stage" in fields and payload.stage is not None:
        entry.stage = payload.stage
    if "status" in fields and payload.status is not None:
        entry.status = payload.status
    if "filename" in fields:
        entry.filename = (payload.filename or "").strip() or None
    if "parser_used" in fields:
        entry.parser_used = payload.parser_used
    if "ocr_runtime" in fields:
        entry.ocr_runtime = (payload.ocr_runtime or "").strip() or None
    if "vision_model" in fields:
        entry.vision_model = (payload.vision_model or "").strip() or None
    if "used_llm_fallback" in fields and payload.used_llm_fallback is not None:
        entry.used_llm_fallback = 1 if payload.used_llm_fallback else 0
    if "duration_ms" in fields and payload.duration_ms is not None:
        entry.duration_ms = payload.duration_ms
    if "row_count" in fields and payload.row_count is not None:
        entry.row_count = payload.row_count
    if "warning_count" in fields and payload.warning_count is not None:
        entry.warning_count = payload.warning_count
    if "error_message" in fields:
        entry.error_message = (payload.error_message or "").strip() or None

    await db.flush()
    owner = await db.get(User, entry.user_id)
    return (entry, owner.email if owner else None, owner.name if owner else None)


async def delete_import_log(db: AsyncSession, entry: ImportPipelineLog) -> None:
    await db.delete(entry)
    await db.flush()


async def prune_import_logs(
    db: AsyncSession,
    *,
    older_than_days: int,
    status_filter: str | None = None,
    user_id: int | None = None,
) -> int:
    stmt = delete(ImportPipelineLog)
    if older_than_days > 0:
        cutoff = (datetime.now(UTC) - timedelta(days=older_than_days)).isoformat(
            timespec="milliseconds"
        )
        stmt = stmt.where(ImportPipelineLog.created_at < cutoff)
    if status_filter is not None:
        stmt = stmt.where(ImportPipelineLog.status == status_filter)
    if user_id is not None:
        stmt = stmt.where(ImportPipelineLog.user_id == user_id)
    res = await db.execute(stmt)
    return int(res.rowcount or 0)


def _safe_json_loads(raw: str | None, fallback: Any) -> Any:
    if not raw:
        return fallback
    try:
        return json.loads(raw)
    except Exception:
        return fallback


def serialize_log_summary(
    entry: ImportPipelineLog,
    *,
    user_email: str | None = None,
    user_name: str | None = None,
) -> ImportPipelineLogSummary:
    steps = _safe_json_loads(entry.steps_json, [])
    step_names = (
        [str(s.get("step")) for s in steps if isinstance(s, dict) and s.get("step")]
        if isinstance(steps, list)
        else []
    )
    return ImportPipelineLogSummary(
        id=entry.id,
        user_id=entry.user_id,
        user_email=user_email,
        user_name=user_name,
        created_at=entry.created_at,
        stage=entry.stage,  # type: ignore[arg-type]
        status=entry.status,  # type: ignore[arg-type]
        parse_log_id=entry.parse_log_id,
        benchmark_run_id=entry.benchmark_run_id,
        filename=entry.filename,
        file_size_bytes=entry.file_size_bytes,
        file_sha256=entry.file_sha256,
        detected_mime=entry.detected_mime,
        ocr_runtime=entry.ocr_runtime,
        vision_model=entry.vision_model,
        parser_used=entry.parser_used,  # type: ignore[arg-type]
        used_llm_fallback=bool(entry.used_llm_fallback),
        duration_ms=entry.duration_ms,
        row_count=entry.row_count,
        warning_count=entry.warning_count,
        error_message=entry.error_message,
        step_names=step_names,
    )


def serialize_log_detail(
    entry: ImportPipelineLog,
    linked_import_ids: list[int] | None = None,
    *,
    user_email: str | None = None,
    user_name: str | None = None,
) -> ImportPipelineLogDetail:
    summary = serialize_log_summary(entry, user_email=user_email, user_name=user_name)
    steps = _safe_json_loads(entry.steps_json, [])
    response = _safe_json_loads(entry.response_json, None)
    return ImportPipelineLogDetail(
        **summary.model_dump(),
        steps=steps if isinstance(steps, list) else [],
        response=response if isinstance(response, dict) else None,
        linked_import_ids=linked_import_ids or [],
    )
