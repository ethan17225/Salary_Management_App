import asyncio
import csv
import hashlib
import io
import json
import math
import re
import time
from collections.abc import Sequence
from datetime import UTC, date, datetime
from types import SimpleNamespace
from typing import Any

from sqlalchemy import delete, exists, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.config_service import get_active_parse_config, record_audit_log
from src.allocations import (
    AllocationRule,
    allocate_cents_largest_remainder,
    list_allocations,
    rules_for_source,
)
from src.auth.models import User
from src.config import settings
from src.exceptions import BadRequestError, NotFoundError, is_fk_violation
from src.paycheques import import_logs
from src.paycheques.constants import MAX_HOURS, MAX_NOTE_LENGTH, ErrorCode
from src.paycheques.exceptions import BatchHasCompletedSplitsError, InvalidSourceReference
from src.paycheques.import_logs import PipelineTrace
from src.paycheques.models import ImportPipelineLog, Paycheque, PaychequeSplit
from src.paycheques.parsers import detect_mime, parse_upload, remap_sheet_rows
from src.paycheques.schemas import (
    BulkPaychequeActionPayload,
    ParsedPaychequeRow,
    ParseResponse,
    PaychequeCreate,
    PaychequeImportPayload,
    PaychequeImportResponse,
    PaychequeResponse,
    PaychequeSplitResponse,
    PaychequeUpdate,
)
from src.paycheques.utils import (
    parse_cents,
    parse_optional_cents,
    unescape_csv_cell,
    validate_paystub_breakdown,
)
from src.sources.constants import MAX_SOURCE_NAME_LENGTH, SourceKind
from src.sources.models import Source, SourceAlias

_CSV_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")
_MAX_IMPORT_CHARS = 5_000_000
_MAX_IMPORT_ROWS = 5_000
_IMPORT_COLORS = (
    "#E85D3F",
    "#2B343B",
    "#2563eb",
    "#16a34a",
    "#d97706",
    "#0d9488",
    "#be123c",
    "#64748b",
)


_MONEY_QUERY_RE = re.compile(r"^\d+(?:\.\d{0,2})?$")


def _matches_paycheque_search(
    q_lower: str,
    source_name: str,
    note: str,
    paid_on: str,
    amount_cents: int,
    gross_cents: int | None,
    tax_cents: int | None,
    deductions_cents: int | None,
    reimbursement_cents: int | None = None,
) -> bool:
    if not q_lower:
        return True
    money_strings = [
        f"{c / 100:.2f}"
        for c in (amount_cents, gross_cents, tax_cents, deductions_cents, reimbursement_cents)
        if c is not None
    ]
    haystack = f"{source_name} {note} {paid_on} {' '.join(money_strings)}".lower()
    if q_lower in haystack:
        return True
    num_q = re.sub(r"[$€£,\s]", "", q_lower)
    if _MONEY_QUERY_RE.fullmatch(num_q):
        return any(num_q in m for m in money_strings)
    return False


def _safe_csv_cell(text: str) -> str:
    return f"'{text}" if text.startswith(_CSV_FORMULA_PREFIXES) else text


async def parse_and_log(
    db: AsyncSession,
    user_id: int,
    content: bytes,
    filename: str,
    *,
    benchmark_run_id: int | None = None,
) -> tuple[ParseResponse | None, int | None, Exception | None]:
    """Parse a file with the user's sources and save its step trace.

    Returns (result, log_id, error); exactly one of result/error is set."""
    t0 = time.monotonic()
    trace = PipelineTrace()
    file_sha256 = hashlib.sha256(content).hexdigest()
    active_cfg = get_active_parse_config()
    effective_ocr = active_cfg.ocr_runtime if active_cfg is not None else settings.OCR_RUNTIME
    effective_vision = (
        active_cfg.vision_model_name
        if active_cfg is not None and active_cfg.effective_vision_base_url
        else (
            settings.VISION_MODEL_NAME
            if active_cfg is None and settings.effective_vision_base_url
            else None
        )
    )
    log_meta: dict[str, Any] = {
        "user_id": user_id,
        "stage": "parse",
        "filename": filename,
        "file_size_bytes": len(content),
        "file_sha256": file_sha256,
        "ocr_runtime": effective_ocr,
        "vision_model": effective_vision,
        "benchmark_run_id": benchmark_run_id,
    }
    try:
        res = await db.execute(select(Source.id, Source.name).where(Source.user_id == user_id))
        source_rows = res.all()
        sources_by_id = {sid: name for sid, name in source_rows}
        alias_res = await db.execute(
            select(SourceAlias.raw_name, SourceAlias.source_id).where(
                SourceAlias.user_id == user_id
            )
        )
        source_aliases = {
            raw.strip().lower(): sources_by_id[sid]
            for raw, sid in alias_res.all()
            if raw and raw.strip() and sid in sources_by_id
        }
        result = await parse_upload(
            content,
            filename,
            known_sources=[name for _, name in source_rows],
            source_aliases=source_aliases,
            trace=trace,
        )
        await annotate_duplicate_rows(db, user_id, result.rows)
        await warn_foreign_currency(db, user_id, result.rows)
        log_id = await import_logs.save_import_log(
            db,
            **log_meta,
            status="ok",
            duration_ms=int((time.monotonic() - t0) * 1000),
            detected_mime=result.detected_mime,
            parser_used=result.parser_used,
            used_llm_fallback=result.used_llm_fallback,
            row_count=len(result.rows),
            warning_count=sum(len(r.warnings) for r in result.rows),
            steps=trace.steps,
            response_data=import_logs.compact_parse_response(result),
        )
        result.parse_log_id = log_id
        return result, log_id, None
    except Exception as exc:
        await db.rollback()
        log_id = await import_logs.save_import_log(
            db,
            **log_meta,
            status="error",
            duration_ms=int((time.monotonic() - t0) * 1000),
            detected_mime=detect_mime(content, filename),
            error_message=getattr(exc, "detail", None) or str(exc),
            steps=trace.steps,
        )
        return None, log_id, exc


def compute_paycheque_import_hash(
    source_id: int, paid_on: str, amount_cents: int, occurrence: int = 1
) -> str:
    suffix = f":{occurrence}" if occurrence > 1 else ""
    payload = f"{source_id}:{paid_on.strip()}:{int(amount_cents)}{suffix}".encode()
    return hashlib.sha256(payload).hexdigest()


async def warn_foreign_currency(
    db: AsyncSession, user_id: int, rows: Sequence[ParsedPaychequeRow]
) -> None:
    # Lazy import: settings.service imports this module.
    from src.settings.service import get_user_currency

    if not any(row.detected_currency for row in rows):
        return
    currency = await get_user_currency(db, user_id)
    for row in rows:
        if row.detected_currency and row.detected_currency != currency:
            msg = f"Amount was in {row.detected_currency}; ChequeMate doesn't convert currencies."
            if msg not in row.warnings:
                row.warnings.append(msg)


async def annotate_duplicate_rows(
    db: AsyncSession,
    user_id: int,
    rows: Sequence[ParsedPaychequeRow],
) -> None:
    if not rows:
        return
    src_rows = (
        await db.execute(select(Source.id, Source.name).where(Source.user_id == user_id))
    ).all()
    src_map = {name.strip().lower(): sid for sid, name in src_rows}
    alias_rows = (
        await db.execute(
            select(SourceAlias.raw_name, SourceAlias.source_id).where(
                SourceAlias.user_id == user_id
            )
        )
    ).all()
    alias_map = {raw.strip().lower(): sid for raw, sid in alias_rows if raw and raw.strip()}

    pay_rows = (
        await db.execute(
            select(
                Paycheque.id,
                Paycheque.source_id,
                Paycheque.paid_on,
                Paycheque.amount_cents,
                Paycheque.import_hash,
            ).where(Paycheque.user_id == user_id)
        )
    ).all()
    hash_to_id: dict[str, int] = {}
    for pid, sid, paid_on, amount_cents, imp_hash in pay_rows:
        if imp_hash:
            hash_to_id.setdefault(imp_hash, pid)
        hash_to_id.setdefault(compute_paycheque_import_hash(sid, paid_on, amount_cents), pid)

    for row in rows:
        row.duplicate_of = None
        if not row.source_name or not row.paid_on or not row.amount:
            continue
        key = row.source_name.strip().lower()
        sid = src_map.get(key) or alias_map.get(key)
        if sid is None:
            continue
        try:
            paid_on = date.fromisoformat(row.paid_on.strip()).isoformat()
            amount_cents = parse_cents(row.amount, "Amount", required=True)
        except ValueError:
            continue
        row_hash = compute_paycheque_import_hash(sid, paid_on, amount_cents)
        row.duplicate_of = hash_to_id.get(row_hash)


async def remap_sheet_and_annotate(
    db: AsyncSession,
    user_id: int,
    content: bytes,
    filename: str,
    sheet_name: str,
    override: dict[str, Any],
) -> tuple[list[ParsedPaychequeRow], int]:
    source_rows = (
        await db.execute(select(Source.id, Source.name).where(Source.user_id == user_id))
    ).all()
    sources_by_id = {sid: name for sid, name in source_rows}
    alias_rows = (
        await db.execute(
            select(SourceAlias.raw_name, SourceAlias.source_id).where(
                SourceAlias.user_id == user_id
            )
        )
    ).all()
    source_aliases = {
        raw.strip().lower(): sources_by_id[sid]
        for raw, sid in alias_rows
        if raw and raw.strip() and sid in sources_by_id
    }
    rows, total_rows = await asyncio.to_thread(
        remap_sheet_rows,
        content,
        filename,
        sheet_name,
        override,
        [name for _, name in source_rows],
        source_aliases,
    )
    await annotate_duplicate_rows(db, user_id, rows)
    await warn_foreign_currency(db, user_id, rows)
    return rows, total_rows


def _pick_alias(row: dict[str, Any], *aliases: str) -> Any:
    for key in aliases:
        if key in row and row[key] is not None and str(row[key]).strip() != "":
            return row[key]
    return None


async def list_paycheques(db: AsyncSession, user_id: int) -> list[Paycheque]:
    stmt = (
        select(Paycheque)
        .where(Paycheque.user_id == user_id)
        .order_by(Paycheque.paid_on.desc(), Paycheque.id.desc())
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_by_id(db: AsyncSession, paycheque_id: int, user_id: int) -> Paycheque | None:
    stmt = select(Paycheque).where(Paycheque.id == paycheque_id, Paycheque.user_id == user_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def _assert_owned_source(db: AsyncSession, source_id: int, user_id: int) -> Source:
    stmt = select(Source).where(Source.id == source_id, Source.user_id == user_id)
    res = await db.execute(stmt)
    source = res.scalar_one_or_none()
    if source is None:
        raise InvalidSourceReference()
    return source


def compute_contractor_tax_reserve_cents(
    amount_cents: int, source: Source, tax_cents: int | None, reimbursement_cents: int | None = 0
) -> int:
    if not source.is_tax_withheld and source.tax_reserve_bps > 0 and not tax_cents:
        earned = amount_cents - (reimbursement_cents or 0)
        return (earned * source.tax_reserve_bps + 5000) // 10000
    return 0


def build_paycheque_splits(
    paycheque: Paycheque,
    source: Source,
    rules: Sequence[AllocationRule],
) -> list[PaychequeSplit]:
    reserve_cents = compute_contractor_tax_reserve_cents(
        paycheque.amount_cents, source, paycheque.tax_cents, paycheque.reimbursement_cents
    )
    splits: list[PaychequeSplit] = []
    if reserve_cents > 0:
        splits.append(
            PaychequeSplit(
                user_id=paycheque.user_id,
                paycheque_id=paycheque.id,
                kind="tax_reserve",
                rule_id=None,
                label="Tax reserve",
                category=None,
                color="#d97706",
                weight_bps=source.tax_reserve_bps,
                amount_cents=reserve_cents,
                sort_order=0,
                completed_at=None,
            )
        )
    distributable = max(0, paycheque.amount_cents - reserve_cents)
    alloc_res = allocate_cents_largest_remainder(
        distributable, rules_for_source(rules, source.id), reserve_cents
    )
    for idx, bucket in enumerate(alloc_res["buckets"], start=1):
        splits.append(
            PaychequeSplit(
                user_id=paycheque.user_id,
                paycheque_id=paycheque.id,
                kind="bucket",
                rule_id=bucket["rule_id"],
                label=bucket["name"][:50],
                category=bucket["category"],
                color=bucket["color"],
                weight_bps=bucket["weight_bps"],
                amount_cents=bucket["allocated_cents"],
                sort_order=idx,
                completed_at=None,
            )
        )
    return splits


async def load_splits_by_paycheque_ids(
    db: AsyncSession, user_id: int, paycheque_ids: Sequence[int] | None = None
) -> dict[int, list[PaychequeSplit]]:
    stmt = (
        select(PaychequeSplit)
        .where(PaychequeSplit.user_id == user_id)
        .order_by(PaychequeSplit.sort_order.asc(), PaychequeSplit.id.asc())
    )
    if paycheque_ids is not None:
        if not paycheque_ids:
            return {}
        stmt = stmt.where(PaychequeSplit.paycheque_id.in_(paycheque_ids))
    rows = (await db.execute(stmt)).scalars().all()
    grouped: dict[int, list[PaychequeSplit]] = {}
    for row in rows:
        grouped.setdefault(row.paycheque_id, []).append(row)
    return grouped


async def serialize_paycheques(
    db: AsyncSession, user_id: int, paycheques: Sequence[Paycheque]
) -> list[PaychequeResponse]:
    if not paycheques:
        return []
    splits_map = await load_splits_by_paycheque_ids(
        db, user_id, [p.id for p in paycheques]
    )
    out: list[PaychequeResponse] = []
    for p in paycheques:
        base = PaychequeResponse.model_validate(p)
        base.splits = [
            PaychequeSplitResponse.model_validate(s) for s in splits_map.get(p.id, [])
        ]
        out.append(base)
    return out


async def _commit_paycheque(db: AsyncSession, paycheque: Paycheque) -> Paycheque:
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        if is_fk_violation(exc):
            raise InvalidSourceReference() from exc
        raise BadRequestError("Invalid paycheque data.") from exc
    await db.refresh(paycheque)
    return paycheque


async def create_paycheque(
    db: AsyncSession, payload: PaychequeCreate, user_id: int
) -> Paycheque:
    source = await _assert_owned_source(db, payload.source_id, user_id)
    rules = await list_allocations(db, user_id)
    paycheque = Paycheque(
        user_id=user_id,
        source_id=payload.source_id,
        paid_on=payload.paid_on,
        amount_cents=payload.amount_cents,
        gross_cents=payload.gross_cents,
        tax_cents=payload.tax_cents,
        deductions_cents=payload.deductions_cents,
        reimbursement_cents=payload.reimbursement_cents,
        hours=payload.hours,
        note=payload.note,
    )
    db.add(paycheque)
    await db.flush()
    splits = build_paycheque_splits(paycheque, source, rules)
    if splits:
        db.add_all(splits)
    return await _commit_paycheque(db, paycheque)


async def update_paycheque(
    db: AsyncSession, paycheque: Paycheque, payload: PaychequeUpdate, user_id: int
) -> bool:
    bind = db.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        await db.execute(select(Paycheque.id).where(Paycheque.id == paycheque.id).with_for_update())
    source = await _assert_owned_source(db, payload.source_id, user_id)
    split_inputs_changed = (
        paycheque.source_id != payload.source_id
        or paycheque.amount_cents != payload.amount_cents
        or paycheque.tax_cents != payload.tax_cents
        or paycheque.reimbursement_cents != payload.reimbursement_cents
    )
    if (
        paycheque.source_id != payload.source_id
        or paycheque.paid_on != payload.paid_on
        or paycheque.amount_cents != payload.amount_cents
    ):
        paycheque.import_hash = None
    paycheque.source_id = payload.source_id
    paycheque.paid_on = payload.paid_on
    paycheque.amount_cents = payload.amount_cents
    paycheque.gross_cents = payload.gross_cents
    paycheque.tax_cents = payload.tax_cents
    paycheque.deductions_cents = payload.deductions_cents
    paycheque.reimbursement_cents = payload.reimbursement_cents
    paycheque.hours = payload.hours
    paycheque.note = payload.note

    splits_stale = False
    if split_inputs_changed:
        existing_splits = (
            await db.execute(
                select(PaychequeSplit).where(
                    PaychequeSplit.paycheque_id == paycheque.id,
                    PaychequeSplit.user_id == user_id,
                )
            )
        ).scalars().all()
        if any(s.completed_at is not None for s in existing_splits):
            splits_stale = True
        else:
            if existing_splits:
                await db.execute(
                    delete(PaychequeSplit).where(
                        PaychequeSplit.paycheque_id == paycheque.id,
                        PaychequeSplit.user_id == user_id,
                    )
                )
            rules = await list_allocations(db, user_id)
            new_splits = build_paycheque_splits(paycheque, source, rules)
            if new_splits:
                db.add_all(new_splits)

    await _commit_paycheque(db, paycheque)
    return splits_stale


async def recalculate_paycheque_splits(
    db: AsyncSession, paycheque: Paycheque, user_id: int
) -> list[PaychequeSplit]:
    bind = db.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        await db.execute(select(Paycheque.id).where(Paycheque.id == paycheque.id).with_for_update())
    source = await _assert_owned_source(db, paycheque.source_id, user_id)
    rules = await list_allocations(db, user_id)
    await db.execute(
        delete(PaychequeSplit).where(
            PaychequeSplit.paycheque_id == paycheque.id,
            PaychequeSplit.user_id == user_id,
        )
    )
    splits = build_paycheque_splits(paycheque, source, rules)
    if splits:
        db.add_all(splits)
        await db.flush()
    await db.commit()
    return splits


async def backfill_missing_splits(db: AsyncSession, user_id: int) -> int:
    bind = db.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        await db.execute(select(User.id).where(User.id == user_id).with_for_update())
    has_split = exists().where(PaychequeSplit.paycheque_id == Paycheque.id)
    legacy_paycheques = (
        await db.execute(
            select(Paycheque).where(Paycheque.user_id == user_id, ~has_split)
        )
    ).scalars().all()
    if not legacy_paycheques:
        return 0
    sources_by_id = {
        s.id: s
        for s in (
            await db.execute(select(Source).where(Source.user_id == user_id))
        ).scalars().all()
    }
    rules = await list_allocations(db, user_id)
    count = 0
    for paycheque in legacy_paycheques:
        source = sources_by_id.get(paycheque.source_id)
        if source is None:
            continue
        splits = build_paycheque_splits(paycheque, source, rules)
        if splits:
            db.add_all(splits)
            count += 1
    await db.commit()
    return count


async def delete_paycheque(db: AsyncSession, paycheque: Paycheque) -> None:
    await db.delete(paycheque)
    await db.commit()


async def toggle_split_completed(
    db: AsyncSession,
    user_id: int,
    paycheque_id: int,
    split_id: int,
    completed: bool,
) -> PaychequeSplit:
    split = (
        await db.execute(
            select(PaychequeSplit).where(
                PaychequeSplit.id == split_id,
                PaychequeSplit.paycheque_id == paycheque_id,
                PaychequeSplit.user_id == user_id,
            )
        )
    ).scalar_one_or_none()
    if split is None:
        raise NotFoundError("Split not found.")
    split.completed_at = datetime.now(UTC).isoformat() if completed else None
    await db.commit()
    await db.refresh(split)
    return split


async def bulk_complete_splits(
    db: AsyncSession,
    user_id: int,
    split_ids: Sequence[int],
    completed: bool,
) -> list[PaychequeSplit]:
    unique_ids = list(dict.fromkeys(split_ids))
    if not unique_ids:
        raise BadRequestError("Select at least one split.")
    rows = (
        await db.execute(
            select(PaychequeSplit)
            .where(PaychequeSplit.user_id == user_id, PaychequeSplit.id.in_(unique_ids))
            .order_by(PaychequeSplit.sort_order.asc(), PaychequeSplit.id.asc())
        )
    ).scalars().all()
    if len(rows) != len(unique_ids):
        raise NotFoundError("One or more splits were not found.")
    stamp = datetime.now(UTC).isoformat() if completed else None
    for row in rows:
        row.completed_at = stamp
    await db.commit()
    return list(rows)


def normalize_export_period(year: str | None, month: str | None) -> tuple[str, str]:
    clean_year = year.strip() if year else ""
    if clean_year == "all":
        clean_year = ""
    elif clean_year and not re.fullmatch(r"\d{4}", clean_year):
        raise BadRequestError("Year must be a 4-digit year.")

    clean_month = month.strip() if month else ""
    if clean_month == "all":
        clean_month = ""
    elif clean_month:
        if not re.fullmatch(r"(0?[1-9]|1[0-2])", clean_month):
            raise BadRequestError("Month must be between 01 and 12.")
        clean_month = clean_month.zfill(2)
    return clean_year, clean_month


async def build_export_csv(
    db: AsyncSession,
    user_id: int,
    year: str | None = None,
    month: str | None = None,
    source_id: int | None = None,
    q: str | None = None,
) -> bytes:
    stmt = (
        select(
            Paycheque.id,
            Paycheque.paid_on,
            Source.name,
            Paycheque.amount_cents,
            Paycheque.gross_cents,
            Paycheque.tax_cents,
            Paycheque.deductions_cents,
            Paycheque.reimbursement_cents,
            Source.is_tax_withheld,
            Source.tax_reserve_bps,
            Paycheque.hours,
            Paycheque.note,
        )
        .join(Source, Source.id == Paycheque.source_id)
        .where(Paycheque.user_id == user_id, Source.user_id == user_id)
        .order_by(Paycheque.paid_on.asc(), Paycheque.id.asc())
    )
    clean_year, clean_month = normalize_export_period(year, month)
    if clean_year:
        stmt = stmt.where(Paycheque.paid_on.like(f"{clean_year}-%"))
    if clean_month:
        stmt = stmt.where(Paycheque.paid_on.like(f"%-{clean_month}-%"))
    if source_id is not None:
        stmt = stmt.where(Paycheque.source_id == source_id)

    q_lower = (q or "").strip().lower()
    result = await db.execute(stmt)
    rows = result.all()
    splits_map = await load_splits_by_paycheque_ids(db, user_id, [r[0] for r in rows])
    from src.settings.service import get_user_currency  # lazy: settings.service imports us

    currency = await get_user_currency(db, user_id)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "date",
            "source",
            "amount",
            "gross",
            "tax",
            "deductions",
            "reimbursement",
            "tax_reserve",
            "hours",
            "note",
            "currency",
        ]
    )
    for (
        paycheque_id,
        paid_on,
        source_name,
        amount_cents,
        gross_cents,
        tax_cents,
        deductions_cents,
        reimbursement_cents,
        is_tax_withheld,
        tax_reserve_bps,
        hours,
        note,
    ) in rows:
        if q_lower and not _matches_paycheque_search(
            q_lower,
            source_name,
            note,
            paid_on,
            amount_cents,
            gross_cents,
            tax_cents,
            deductions_cents,
            reimbursement_cents,
        ):
            continue
        row_splits = splits_map.get(paycheque_id)
        if row_splits:
            reserve_cents = sum(s.amount_cents for s in row_splits if s.kind == "tax_reserve")
        else:
            reserve_cents = compute_contractor_tax_reserve_cents(
                amount_cents,
                SimpleNamespace(is_tax_withheld=is_tax_withheld, tax_reserve_bps=tax_reserve_bps),
                tax_cents,
                reimbursement_cents,
            )
        writer.writerow(
            [
                paid_on,
                _safe_csv_cell(source_name),
                f"{amount_cents / 100:.2f}",
                "" if gross_cents is None else f"{gross_cents / 100:.2f}",
                "" if tax_cents is None else f"{tax_cents / 100:.2f}",
                "" if deductions_cents is None else f"{deductions_cents / 100:.2f}",
                "" if reimbursement_cents is None else f"{reimbursement_cents / 100:.2f}",
                f"{reserve_cents / 100:.2f}",
                "" if hours is None else hours,
                _safe_csv_cell(note),
                currency,
            ]
        )
    return buf.getvalue().encode("utf-8")


async def build_tax_summary_csv(db: AsyncSession, user_id: int, year: int) -> bytes:
    """Per-source tax-year totals; mirrors frontend `computePaychequeBreakdown`."""
    from src.settings.service import get_user_currency  # lazy: settings.service imports us

    currency = await get_user_currency(db, user_id)
    rows = (
        await db.execute(
            select(Paycheque, Source)
            .join(Source, Source.id == Paycheque.source_id)
            .where(
                Paycheque.user_id == user_id,
                Source.user_id == user_id,
                Paycheque.paid_on.like(f"{year:04d}-%"),
            )
            .order_by(func.lower(Source.name).asc(), Paycheque.paid_on.asc())
        )
    ).all()
    splits_map = await load_splits_by_paycheque_ids(db, user_id, [p.id for p, _ in rows])

    # [count, covered, gross, tax, deductions, other, net, reimb, reserve_planned, set_aside]
    by_source: dict[int, list[int]] = {}
    meta: dict[int, Source] = {}
    for p, src in rows:
        reimb = p.reimbursement_cents or 0
        earned = p.amount_cents - reimb
        has_gross = p.gross_cents is not None and p.gross_cents >= earned
        gross = p.gross_cents if has_gross else earned
        tax = (p.tax_cents or 0) if has_gross else 0
        ded = (p.deductions_cents or 0) if has_gross else 0
        other = max(0, gross - earned - tax - ded) if has_gross else 0
        reserve_splits = [s for s in splits_map.get(p.id, []) if s.kind == "tax_reserve"]
        if splits_map.get(p.id):
            planned = sum(s.amount_cents for s in reserve_splits)
        else:
            planned = compute_contractor_tax_reserve_cents(
                p.amount_cents, src, p.tax_cents, p.reimbursement_cents
            )
        set_aside = sum(s.amount_cents for s in reserve_splits if s.completed_at is not None)
        acc = by_source.setdefault(src.id, [0] * 10)
        meta[src.id] = src
        for i, v in enumerate(
            (1, int(has_gross), gross, tax, ded, other, p.amount_cents, reimb, planned, set_aside)
        ):
            acc[i] += v

    def money(cents: int) -> str:
        return f"{cents / 100:.2f}"

    buf = io.StringIO()
    writer = csv.writer(buf)
    money_cols = [
        "Gross",
        "Tax",
        "Deductions",
        "Other withheld",
        "Take-home",
        "Reimbursements",
        "Reserve planned",
        "Reserve set aside",
    ]
    writer.writerow(
        ["Source", "Kind", "Tax treatment", "Paycheques", "With paystub breakdown"]
        + [f"{c} ({currency})" for c in money_cols]
    )
    totals = [0] * 10
    for sid, acc in by_source.items():
        src = meta[sid]
        treatment = "Withheld at source" if src.is_tax_withheld else "Untaxed (set aside yourself)"
        writer.writerow(
            [_safe_csv_cell(src.name), src.kind, treatment, acc[0], acc[1]]
            + [money(v) for v in acc[2:]]
        )
        totals = [t + v for t, v in zip(totals, acc, strict=True)]
    writer.writerow(["Total", "", "", totals[0], totals[1]] + [money(v) for v in totals[2:]])
    return buf.getvalue().encode("utf-8")


async def import_paycheques_batch(
    db: AsyncSession,
    payload: PaychequeImportPayload,
    user_id: int,
    *,
    step_output: dict[str, Any] | None = None,
    started_at: float | None = None,
) -> PaychequeImportResponse:
    raw_rows: list[dict[str, Any]]
    if payload.csv_text is not None:
        if len(payload.csv_text) > _MAX_IMPORT_CHARS:
            raise BadRequestError("CSV payload exceeds 5MB limit.")
        clean_csv = payload.csv_text.lstrip("\ufeff")
        reader = csv.DictReader(io.StringIO(clean_csv))
        if not reader.fieldnames:
            raise BadRequestError("CSV header row is required.")
        raw_rows = list(reader)
    elif payload.rows is not None:
        raw_rows = payload.rows
    else:
        raise BadRequestError("Provide csv_text or rows.")

    if len(raw_rows) > _MAX_IMPORT_ROWS:
        raise BadRequestError(f"Import batch cannot exceed {_MAX_IMPORT_ROWS} rows.")

    bind = db.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        await db.execute(select(User.id).where(User.id == user_id).with_for_update())

    sources_res = await db.execute(select(Source).where(Source.user_id == user_id))
    sources_list = list(sources_res.scalars().all())
    sources_by_id = {s.id: s for s in sources_list}
    source_map = {s.name.strip().lower(): s.id for s in sources_list}
    rules = await list_allocations(db, user_id)
    aliases_res = await db.execute(select(SourceAlias).where(SourceAlias.user_id == user_id))
    aliases_by_key = {a.raw_name.strip().lower(): a for a in aliases_res.scalars().all()}

    parse_log_rows: list[dict[str, Any]] = []
    if payload.parse_log_id is not None and payload.parse_log_id > 0:
        log_res = await db.execute(
            select(ImportPipelineLog.response_json).where(
                ImportPipelineLog.id == payload.parse_log_id,
                ImportPipelineLog.user_id == user_id,
            )
        )
        resp_json = log_res.scalar_one_or_none()
        if resp_json:
            try:
                parsed_resp = json.loads(resp_json)
                if isinstance(parsed_resp, dict) and isinstance(parsed_resp.get("rows"), list):
                    parse_log_rows = [r for r in parsed_resp["rows"] if isinstance(r, dict)]
            except Exception:
                pass

    existing_res = await db.execute(
        select(
            Paycheque.import_hash,
            Paycheque.source_id,
            Paycheque.paid_on,
            Paycheque.amount_cents,
        ).where(Paycheque.user_id == user_id)
    )
    seen_hashes: set[str] = set()
    for imp_hash, sid, paid_on, amount_cents in existing_res.all():
        if imp_hash:
            seen_hashes.add(imp_hash)
        seen_hashes.add(compute_paycheque_import_hash(sid, paid_on, amount_cents))

    imported_pairs: list[tuple[Paycheque, Source]] = []
    imported_count = 0
    skipped_duplicates = 0
    created_sources = 0
    errors: list[dict[str, Any]] = []

    for row_num, raw in enumerate(raw_rows, start=1):
        norm = {str(k or "").strip().lower(): v for k, v in raw.items() if k is not None}
        if not any(v is not None and str(v).strip() != "" for v in norm.values()):
            continue

        try:
            source_name = unescape_csv_cell(
                str(_pick_alias(norm, "source_name", "source", "employer") or "").strip()
            )
            if not source_name:
                raise ValueError("Source name is required")
            if len(source_name) > MAX_SOURCE_NAME_LENGTH:
                raise ValueError(
                    f"Source name must be {MAX_SOURCE_NAME_LENGTH} characters or fewer"
                )

            raw_date = _pick_alias(norm, "paid_on", "date")
            if raw_date is None:
                raise ValueError(ErrorCode.INVALID_DATE)
            try:
                paid_on = date.fromisoformat(str(raw_date).strip()).isoformat()
            except ValueError:
                raise ValueError(ErrorCode.INVALID_DATE) from None

            amount_cents = parse_cents(
                _pick_alias(norm, "amount", "net", "net_pay"), "Amount", required=True
            )
            gross_cents = parse_optional_cents(
                _pick_alias(norm, "gross", "gross_pay"), "Gross", allow_zero=False
            )
            tax_cents = parse_optional_cents(
                _pick_alias(norm, "tax", "income_tax"), "Tax", allow_zero=True
            )
            deductions_cents = parse_optional_cents(
                _pick_alias(norm, "deductions"), "Deductions", allow_zero=True
            )
            reimbursement_cents = (
                parse_optional_cents(
                    _pick_alias(norm, "reimbursement", "reimbursements"),
                    "Reimbursements",
                    allow_zero=True,
                )
                or None
            )
            gross_cents, tax_cents, deductions_cents = validate_paystub_breakdown(
                amount_cents, gross_cents, tax_cents, deductions_cents, reimbursement_cents
            )

            raw_hours = _pick_alias(norm, "hours")
            hours: float | None = None
            if raw_hours is not None:
                try:
                    hours = float(str(raw_hours).strip())
                except ValueError:
                    raise ValueError(ErrorCode.HOURS_NOT_NUMBER) from None
                if not math.isfinite(hours) or not (0 < hours < MAX_HOURS):
                    raise ValueError(ErrorCode.HOURS_OUT_OF_RANGE)

            note = unescape_csv_cell(str(_pick_alias(norm, "note", "notes") or "").strip())
            if len(note) > MAX_NOTE_LENGTH:
                raise ValueError(ErrorCode.NOTE_TOO_LONG)

            source_id = source_map.get(source_name.lower())
            if not source_id and source_name.lower() in aliases_by_key:
                source_id = aliases_by_key[source_name.lower()].source_id
            if not source_id and not payload.auto_create_sources:
                raise ValueError(f"Unknown source '{source_name}'.")

            allow_duplicate = str(norm.get("allow_duplicate") or "").strip().lower() in {
                "1",
                "true",
                "yes",
            }
            if source_id is not None:
                import_hash = compute_paycheque_import_hash(source_id, paid_on, amount_cents)
                if import_hash in seen_hashes:
                    if not allow_duplicate:
                        skipped_duplicates += 1
                        continue
                    occ = 2
                    while (
                        candidate := compute_paycheque_import_hash(
                            source_id, paid_on, amount_cents, occ
                        )
                    ) in seen_hashes:
                        occ += 1
                    import_hash = candidate
            else:
                raw_kind = str(_pick_alias(norm, "source_kind", "kind") or "job").strip().lower()
                kind = (
                    raw_kind
                    if raw_kind in {k.value for k in SourceKind}
                    else SourceKind.JOB.value
                )
                color = _IMPORT_COLORS[len(source_map) % len(_IMPORT_COLORS)]
                new_source = Source(
                    user_id=user_id, name=source_name, kind=kind, color=color, archived=0
                )
                db.add(new_source)
                await db.flush()
                source_id = new_source.id
                sources_by_id[source_id] = new_source
                source_map[source_name.lower()] = source_id
                created_sources += 1
                import_hash = compute_paycheque_import_hash(source_id, paid_on, amount_cents)

            raw_source_val = _pick_alias(norm, "raw_source_name", "original_source_name")
            if raw_source_val is None and len(raw_rows) == len(parse_log_rows):
                log_row = parse_log_rows[row_num - 1]
                raw_source_val = log_row.get("raw_source_name") or log_row.get("source_name")
            raw_source_name = unescape_csv_cell(str(raw_source_val or "").strip())
            raw_key = raw_source_name.lower()
            if (
                raw_source_name
                and len(raw_source_name) <= MAX_SOURCE_NAME_LENGTH
                and raw_key != source_name.lower()
                and raw_key not in source_map
            ):
                if raw_key in aliases_by_key:
                    aliases_by_key[raw_key].source_id = source_id
                else:
                    alias = SourceAlias(
                        user_id=user_id, raw_name=raw_source_name, source_id=source_id
                    )
                    db.add(alias)
                    aliases_by_key[raw_key] = alias

            new_paycheque = Paycheque(
                user_id=user_id,
                source_id=source_id,
                paid_on=paid_on,
                amount_cents=amount_cents,
                gross_cents=gross_cents,
                tax_cents=tax_cents,
                deductions_cents=deductions_cents,
                reimbursement_cents=reimbursement_cents,
                hours=hours,
                note=note,
                import_hash=import_hash,
            )
            db.add(new_paycheque)
            imported_pairs.append((new_paycheque, sources_by_id[source_id]))
            seen_hashes.add(import_hash)
            imported_count += 1
        except ValueError as exc:
            errors.append({"row": row_num, "error": str(exc)})

    t0 = started_at if started_at is not None else time.monotonic()
    try:
        elapsed_ms = int((time.monotonic() - t0) * 1000)
        log_entry = await import_logs.build_import_log_entry(
            db,
            user_id=user_id,
            stage="import",
            status="ok",
            duration_ms=elapsed_ms,
            parse_log_id=payload.parse_log_id,
            row_count=imported_count + skipped_duplicates + len(errors),
            warning_count=len(errors),
            steps=[
                {
                    "step": "import_commit",
                    "status": "ok",
                    "duration_ms": elapsed_ms,
                    "output": step_output or {},
                }
            ],
        )
        db.add(log_entry)
        await db.flush()

        if imported_pairs:
            for new_paycheque, _ in imported_pairs:
                new_paycheque.import_log_id = log_entry.id
            await db.flush()
            for new_paycheque, src in imported_pairs:
                splits = build_paycheque_splits(new_paycheque, src, rules)
                if splits:
                    db.add_all(splits)

        response = PaychequeImportResponse(
            ok=True,
            imported_count=imported_count,
            skipped_duplicates=skipped_duplicates,
            created_sources=created_sources,
            error_count=len(errors),
            errors=errors,
            import_log_id=log_entry.id,
        )
        final_elapsed_ms = int((time.monotonic() - t0) * 1000)
        log_entry.duration_ms = max(0, final_elapsed_ms)
        log_entry.steps_json = json.dumps(
            [
                {
                    "step": "import_commit",
                    "status": "ok",
                    "duration_ms": max(0, final_elapsed_ms),
                    "output": step_output or {},
                }
            ],
            default=str,
            ensure_ascii=False,
        )
        log_entry.response_json = json.dumps(
            response.model_dump(mode="json"), default=str, ensure_ascii=False
        )
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise BadRequestError("Failed to commit CSV import batch.") from exc

    return response


async def undo_import_batch(
    db: AsyncSession,
    current_user: User,
    log_id: int,
    *,
    force: bool = False,
    actor: User | None = None,
) -> int:
    batch_rows = (
        await db.execute(
            select(Paycheque).where(
                Paycheque.user_id == current_user.id,
                Paycheque.import_log_id == log_id,
            )
        )
    ).scalars().all()
    if not batch_rows:
        raise NotFoundError("Import batch not found or already undone.")

    paycheque_ids = [row.id for row in batch_rows]
    completed_count = int(
        (
            await db.execute(
                select(func.count())
                .select_from(PaychequeSplit)
                .where(
                    PaychequeSplit.user_id == current_user.id,
                    PaychequeSplit.paycheque_id.in_(paycheque_ids),
                    PaychequeSplit.completed_at.is_not(None),
                )
            )
        ).scalar_one()
        or 0
    )
    if completed_count > 0 and not force:
        raise BatchHasCompletedSplitsError(completed_count)

    await db.execute(
        delete(Paycheque).where(
            Paycheque.user_id == current_user.id,
            Paycheque.id.in_(paycheque_ids),
        )
    )
    audit_actor = actor or current_user
    details: dict[str, object] = {"deleted_count": len(paycheque_ids), "forced": force}
    if audit_actor.id != current_user.id:
        details["impersonated_user_id"] = current_user.id
        details["impersonated_email"] = current_user.email
    await record_audit_log(
        db,
        actor=audit_actor,
        action="paycheques.import_batch_undo",
        target_type="import_log",
        target_id=log_id,
        summary=f"Undid import batch #{log_id} ({len(paycheque_ids)} paycheques)",
        details=details,
    )
    await db.commit()
    return len(paycheque_ids)


async def bulk_paycheques_action(
    db: AsyncSession,
    user_id: int,
    payload: BulkPaychequeActionPayload,
) -> tuple[int, int]:
    unique_ids = list(dict.fromkeys(payload.ids))
    rows = (
        await db.execute(
            select(Paycheque).where(
                Paycheque.user_id == user_id,
                Paycheque.id.in_(unique_ids),
            )
        )
    ).scalars().all()
    if len(rows) != len(unique_ids):
        raise NotFoundError("One or more paycheques were not found.")

    if payload.action == "delete":
        await db.execute(
            delete(Paycheque).where(
                Paycheque.user_id == user_id,
                Paycheque.id.in_(unique_ids),
            )
        )
        await db.commit()
        return len(rows), 0

    assert payload.source_id is not None
    target_source = await _assert_owned_source(db, payload.source_id, user_id)
    moved_count = sum(1 for r in rows if r.source_id != target_source.id)
    stale_count = await reassign_paycheques_to_source(db, user_id, rows, target_source)
    await db.commit()
    return moved_count, stale_count


async def reassign_paycheques_to_source(
    db: AsyncSession,
    user_id: int,
    rows: Sequence[Paycheque],
    target_source: Source,
) -> int:
    """Move paycheques to `target_source` without committing; returns how many kept stale splits.

    Clears `import_hash` and re-splits with the target's reserve unless a split is completed.
    """
    to_move = [r for r in rows if r.source_id != target_source.id]
    if not to_move:
        return 0
    rules = await list_allocations(db, user_id)
    splits_by_pid = await load_splits_by_paycheque_ids(db, user_id, [r.id for r in to_move])

    stale_count = 0
    delete_pids: list[int] = []
    pending_rebuilds: list[Paycheque] = []
    for row in to_move:
        row.source_id = target_source.id
        row.import_hash = None
        existing_splits = splits_by_pid.get(row.id, [])
        if any(s.completed_at is not None for s in existing_splits):
            stale_count += 1
        else:
            if existing_splits:
                delete_pids.append(row.id)
            pending_rebuilds.append(row)

    if delete_pids:
        await db.execute(
            delete(PaychequeSplit).where(
                PaychequeSplit.user_id == user_id,
                PaychequeSplit.paycheque_id.in_(delete_pids),
            )
        )
    for row in pending_rebuilds:
        new_splits = build_paycheque_splits(row, target_source, rules)
        if new_splits:
            db.add_all(new_splits)
    return stale_count
