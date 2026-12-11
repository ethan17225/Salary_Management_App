import json
import time
from datetime import date
from typing import Annotated, Literal

from fastapi import APIRouter, Form, Query, Response, UploadFile, status
from fastapi.responses import JSONResponse

from src.admin.config_service import (
    get_effective_app_config,
    record_audit_log,
    use_parse_runtime_config,
)
from src.auth.dependencies import AuthContextDep, CurrentUserDep, DeveloperContextDep
from src.database import DBDep
from src.exceptions import BadRequestError, NotFoundError
from src.models import CreatedResponse, ErrorResponse, OkResponse
from src.paycheques import import_logs, service
from src.paycheques.dependencies import ValidPaychequeDep
from src.paycheques.exceptions import BatchHasCompletedSplitsError, FileTooLarge
from src.paycheques.schemas import (
    BackfillSplitsResponse,
    BulkPaychequeActionPayload,
    BulkPaychequeActionResponse,
    BulkSplitsCompletePayload,
    BulkSplitsCompleteResponse,
    ImportBatchUndoResponse,
    ImportLogCreate,
    ImportLogUpdate,
    ImportPipelineLogDetail,
    ImportPipelineLogSummary,
    LogPruneRequest,
    LogPruneResponse,
    ParseResponse,
    PaychequeCreate,
    PaychequeImportPayload,
    PaychequeImportResponse,
    PaychequeResponse,
    PaychequeSplitResponse,
    PaychequeUpdate,
    PaychequeUpdateResponse,
    RemapSheetResponse,
    SplitTogglePayload,
)

router = APIRouter(
    prefix="/api/paycheques",
    tags=["paycheques"],
)

export_router = APIRouter(
    prefix="/api",
    tags=["paycheques"],
)


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    summary="List paycheques",
    description="Returns all paycheques ordered by payment date descending.",
)
async def list_paycheques(db: DBDep, current_user: CurrentUserDep) -> list[PaychequeResponse]:
    paycheques = await service.list_paycheques(db, current_user.id)
    return await service.serialize_paycheques(db, current_user.id, paycheques)


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Create a paycheque",
    description="Records a new paycheque for an existing income source.",
    responses={
        status.HTTP_400_BAD_REQUEST: {
            "model": ErrorResponse,
            "description": "Validation error",
        },
        status.HTTP_409_CONFLICT: {
            "model": ErrorResponse,
            "description": "Referenced source does not exist",
        },
    },
)
async def create_paycheque(
    payload: PaychequeCreate,
    db: DBDep,
    current_user: CurrentUserDep,
) -> CreatedResponse:
    paycheque = await service.create_paycheque(db, payload, current_user.id)
    return CreatedResponse(id=paycheque.id)


@router.put(
    "/{paycheque_id}",
    status_code=status.HTTP_200_OK,
    summary="Update a paycheque",
    description="Updates an existing paycheque by ID.",
    responses={
        status.HTTP_400_BAD_REQUEST: {
            "model": ErrorResponse,
            "description": "Validation error",
        },
        status.HTTP_404_NOT_FOUND: {
            "model": ErrorResponse,
            "description": "Paycheque not found",
        },
        status.HTTP_409_CONFLICT: {
            "model": ErrorResponse,
            "description": "Referenced source does not exist",
        },
    },
)
async def update_paycheque(
    paycheque: ValidPaychequeDep,
    payload: PaychequeUpdate,
    db: DBDep,
    current_user: CurrentUserDep,
) -> PaychequeUpdateResponse:
    splits_stale = await service.update_paycheque(db, paycheque, payload, current_user.id)
    return PaychequeUpdateResponse(ok=True, splits_stale=splits_stale)


@router.post(
    "/{paycheque_id}/splits/recalculate",
    status_code=status.HTTP_200_OK,
    summary="Recalculate paycheque split snapshot",
    description="Regenerates split snapshots from current rules and resets completion.",
    responses={404: {"model": ErrorResponse, "description": "Paycheque not found"}},
)
async def recalculate_paycheque_splits(
    paycheque: ValidPaychequeDep,
    db: DBDep,
    current_user: CurrentUserDep,
) -> list[PaychequeSplitResponse]:
    splits = await service.recalculate_paycheque_splits(db, paycheque, current_user.id)
    return [PaychequeSplitResponse.model_validate(s) for s in splits]


@router.post(
    "/splits/backfill",
    status_code=status.HTTP_200_OK,
    summary="Freeze splits for legacy paycheques",
    description="Creates immutable split snapshots for legacy paycheques without snapshots.",
)
async def backfill_paycheque_splits(
    db: DBDep,
    current_user: CurrentUserDep,
) -> BackfillSplitsResponse:
    count = await service.backfill_missing_splits(db, current_user.id)
    return BackfillSplitsResponse(ok=True, backfilled_count=count)


@router.patch(
    "/{paycheque_id}/splits/{split_id}",
    status_code=status.HTTP_200_OK,
    summary="Toggle split transfer completion",
    description="Marks a snapshotted split as completed (UTC ISO-8601) or resets it to pending.",
    responses={404: {"model": ErrorResponse, "description": "Split not found"}},
)
async def toggle_paycheque_split(
    paycheque_id: int,
    split_id: int,
    payload: SplitTogglePayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> PaychequeSplitResponse:
    split = await service.toggle_split_completed(
        db, current_user.id, paycheque_id, split_id, payload.completed
    )
    return PaychequeSplitResponse.model_validate(split)


@router.post(
    "/splits/complete",
    status_code=status.HTTP_200_OK,
    summary="Bulk complete or undo split transfers",
    description="Atomically completes or resets a batch of splits owned by the current user.",
    responses={404: {"model": ErrorResponse, "description": "Split not found"}},
)
async def bulk_complete_paycheque_splits(
    payload: BulkSplitsCompletePayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> BulkSplitsCompleteResponse:
    splits = await service.bulk_complete_splits(
        db, current_user.id, payload.split_ids, payload.completed
    )
    return BulkSplitsCompleteResponse(
        ok=True,
        updated_count=len(splits),
        splits=[PaychequeSplitResponse.model_validate(s) for s in splits],
    )


@router.delete(
    "/import-batches/{log_id}",
    status_code=status.HTTP_200_OK,
    response_model=ImportBatchUndoResponse,
    summary="Undo an import batch",
    description=(
        "Deletes all paycheques belonging to the current user from the specified import log batch."
    ),
    responses={
        status.HTTP_404_NOT_FOUND: {"model": ErrorResponse, "description": "Batch not found"},
        status.HTTP_409_CONFLICT: {
            "model": ErrorResponse,
            "description": "Batch has completed transfer splits requiring confirmation",
        },
    },
)
async def undo_import_batch(
    log_id: int,
    db: DBDep,
    ctx: AuthContextDep,
    force: Annotated[bool, Query()] = False,
) -> ImportBatchUndoResponse | JSONResponse:
    try:
        deleted_count = await service.undo_import_batch(
            db, ctx.user, log_id, force=force, actor=ctx.effective_actor
        )
    except BatchHasCompletedSplitsError as exc:
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={
                "error": str(exc),
                "completed_split_count": exc.completed_split_count,
            },
        )
    return ImportBatchUndoResponse(ok=True, deleted_count=deleted_count)


@router.post(
    "/bulk",
    status_code=status.HTTP_200_OK,
    summary="Bulk delete or reassign paycheques",
    description="Atomically deletes or reassigns multiple paycheques owned by the current user.",
    responses={
        status.HTTP_404_NOT_FOUND: {
            "model": ErrorResponse,
            "description": "One or more paycheques not found",
        },
    },
)
async def bulk_paycheques_action(
    payload: BulkPaychequeActionPayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> BulkPaychequeActionResponse:
    affected_count, stale_count = await service.bulk_paycheques_action(
        db, current_user.id, payload
    )
    return BulkPaychequeActionResponse(
        ok=True, affected_count=affected_count, splits_stale_count=stale_count
    )


@router.delete(
    "/{paycheque_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a paycheque",
    description="Deletes an existing paycheque by ID.",
    responses={
        status.HTTP_404_NOT_FOUND: {
            "model": ErrorResponse,
            "description": "Paycheque not found",
        },
    },
)
async def delete_paycheque(
    paycheque: ValidPaychequeDep,
    db: DBDep,
) -> OkResponse:
    await service.delete_paycheque(db, paycheque)
    return OkResponse()


@router.post(
    "/import",
    status_code=status.HTTP_200_OK,
    summary="Bulk import paycheques from CSV",
    description=(
        "Parses CSV text or rows, deduplicates idempotently via SHA-256 import hash, "
        "and commits valid records atomically."
    ),
    responses={
        status.HTTP_400_BAD_REQUEST: {
            "model": ErrorResponse,
            "description": "Invalid import payload",
        },
    },
)
async def import_paycheques(
    payload: PaychequeImportPayload,
    db: DBDep,
    current_user: CurrentUserDep,
) -> PaychequeImportResponse:
    user_id = current_user.id
    t0 = time.monotonic()
    step_output: dict[str, object] = {
        "input_mode": "csv_text" if payload.csv_text is not None else "rows",
        "auto_create_sources": payload.auto_create_sources,
    }
    if payload.rows is not None:
        step_output["submitted_rows"] = import_logs.compact_submitted_rows(payload.rows)
    elif payload.csv_text is not None:
        step_output["csv_chars"] = len(payload.csv_text)

    try:
        return await service.import_paycheques_batch(
            db, payload, user_id, step_output=step_output, started_at=t0
        )
    except Exception as exc:
        await db.rollback()
        elapsed_ms = int((time.monotonic() - t0) * 1000)
        await import_logs.save_import_log(
            db,
            user_id=user_id,
            stage="import",
            status="error",
            duration_ms=elapsed_ms,
            parse_log_id=payload.parse_log_id,
            error_message=getattr(exc, "detail", None) or str(exc),
            steps=[
                {
                    "step": "import_commit",
                    "status": "error",
                    "duration_ms": elapsed_ms,
                    "output": step_output,
                }
            ],
        )
        raise


@router.post(
    "/parse",
    status_code=status.HTTP_200_OK,
    summary="Parse an uploaded paystub or spreadsheet",
    description=(
        "Reads CSV, TSV, XLSX, PDF, or image files into candidate rows for review. "
        "Saves nothing; commit reviewed rows via POST /api/paycheques/import."
    ),
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Unreadable file"},
        status.HTTP_413_CONTENT_TOO_LARGE: {"model": ErrorResponse},
        status.HTTP_415_UNSUPPORTED_MEDIA_TYPE: {"model": ErrorResponse},
    },
)
async def parse_paycheque_file(
    file: UploadFile, db: DBDep, current_user: CurrentUserDep
) -> ParseResponse:
    user_id = current_user.id
    t0 = time.monotonic()
    filename = file.filename or "upload"
    cfg = await get_effective_app_config(db)
    ocr_runtime = cfg.ocr_runtime
    vision_model = cfg.vision_model_name if cfg.effective_vision_base_url else None
    max_bytes = cfg.max_upload_bytes

    content = await file.read(max_bytes + 1)
    if len(content) > max_bytes:
        err = FileTooLarge(f"Files must be {cfg.max_upload_mb} MB or smaller.")
        await import_logs.save_import_log(
            db,
            user_id=user_id,
            stage="parse",
            status="error",
            duration_ms=int((time.monotonic() - t0) * 1000),
            filename=filename,
            file_size_bytes=len(content),
            ocr_runtime=ocr_runtime,
            vision_model=vision_model,
            error_message=err.detail,
        )
        raise err
    if not content:
        err_empty = BadRequestError("The file is empty.")
        await import_logs.save_import_log(
            db,
            user_id=user_id,
            stage="parse",
            status="error",
            duration_ms=int((time.monotonic() - t0) * 1000),
            filename=filename,
            file_size_bytes=0,
            ocr_runtime=ocr_runtime,
            vision_model=vision_model,
            error_message=err_empty.detail,
        )
        raise err_empty

    with use_parse_runtime_config(cfg):
        result, _, exc = await service.parse_and_log(db, user_id, content, filename)
    if exc is not None:
        raise exc
    assert result is not None
    return result


@router.post(
    "/parse/remap",
    status_code=status.HTTP_200_OK,
    summary="Remap all rows of a parsed spreadsheet sheet",
    description=(
        "Re-applies user column mappings across all rows (up to 10,000) of an uploaded sheet "
        "without client-side 200-row preview truncation."
    ),
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Invalid mapping"},
        status.HTTP_413_CONTENT_TOO_LARGE: {"model": ErrorResponse},
    },
)
async def remap_parsed_sheet(
    file: UploadFile,
    sheet_name: Annotated[str, Form()],
    override_json: Annotated[str, Form()],
    db: DBDep,
    current_user: CurrentUserDep,
) -> RemapSheetResponse:
    cfg = await get_effective_app_config(db)
    max_bytes = cfg.max_upload_bytes
    content = await file.read(max_bytes + 1)
    if len(content) > max_bytes:
        raise FileTooLarge(f"Files must be {cfg.max_upload_mb} MB or smaller.")
    if not content:
        raise BadRequestError("The file is empty.")
    try:
        override = json.loads(override_json)
    except ValueError:
        raise BadRequestError("Invalid remap override JSON.") from None
    if not isinstance(override, dict):
        raise BadRequestError("Remap override must be a JSON object.")

    rows, total_rows = await service.remap_sheet_and_annotate(
        db,
        current_user.id,
        content,
        file.filename or "upload.csv",
        sheet_name,
        override,
    )
    return RemapSheetResponse(rows=rows, total_rows=total_rows)


@router.get(
    "/import-logs",
    status_code=status.HTTP_200_OK,
    summary="List import pipeline logs",
    description="Returns system-wide paycheque parse and import telemetry logs (developer/admin).",
)
async def list_import_pipeline_logs(
    db: DBDep,
    _ctx: DeveloperContextDep,
    limit: Annotated[int, Query(ge=1, le=200)] = 50,
    user_id: Annotated[int | None, Query(ge=1)] = None,
    stage: Annotated[Literal["parse", "import"] | None, Query()] = None,
    status_filter: Annotated[Literal["ok", "error"] | None, Query(alias="status")] = None,
    parser_used: Annotated[Literal["tabular", "pdf_text", "vision", "ocr"] | None, Query()] = None,
    has_warnings: Annotated[bool | None, Query()] = None,
) -> list[ImportPipelineLogSummary]:
    entries = await import_logs.list_import_logs(
        db,
        user_id=user_id,
        limit=limit,
        stage=stage,
        status_filter=status_filter,
        parser_used=parser_used,
        has_warnings=has_warnings,
    )
    return [
        import_logs.serialize_log_summary(entry, user_email=email, user_name=name)
        for entry, email, name in entries
    ]


@router.post(
    "/import-logs",
    status_code=status.HTTP_201_CREATED,
    summary="Create an import pipeline log",
    description="Adds an import pipeline log entry (developer/admin).",
)
async def create_import_pipeline_log(
    payload: ImportLogCreate,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> ImportPipelineLogSummary:
    owner_id = payload.user_id or ctx.effective_actor.id
    entry, email, name = await import_logs.create_manual_import_log(
        db, owner_user_id=owner_id, payload=payload
    )
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="import_log.create",
        target_type="import_log",
        target_id=entry.id,
        summary=f"Created import log #{entry.id} ({entry.stage}/{entry.status})",
        details={"owner_user_id": owner_id, "filename": entry.filename},
    )
    await db.commit()
    return import_logs.serialize_log_summary(entry, user_email=email, user_name=name)


@router.post(
    "/import-logs/prune",
    status_code=status.HTTP_200_OK,
    summary="Prune import pipeline logs",
    description="Deletes import pipeline logs matching age/status/user filters (developer/admin).",
)
async def prune_import_pipeline_logs(
    payload: LogPruneRequest,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> LogPruneResponse:
    deleted_count = await import_logs.prune_import_logs(
        db,
        older_than_days=payload.older_than_days,
        status_filter=payload.status,
        user_id=payload.user_id,
    )
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="import_log.prune",
        target_type="import_log",
        target_id=payload.user_id,
        summary=f"Pruned {deleted_count} import log(s)",
        details=payload.model_dump(mode="json"),
    )
    await db.commit()
    return LogPruneResponse(deleted_count=deleted_count)


@router.get(
    "/import-logs/{log_id}",
    status_code=status.HTTP_200_OK,
    summary="Get import pipeline log detail",
    description="Returns step-by-step parser telemetry and linked import commits.",
    responses={
        status.HTTP_404_NOT_FOUND: {
            "model": ErrorResponse,
            "description": "Import log not found",
        },
    },
)
async def get_import_pipeline_log(
    log_id: int, db: DBDep, _ctx: DeveloperContextDep
) -> ImportPipelineLogDetail:
    row = await import_logs.get_import_log(db, log_id)
    if row is None:
        raise NotFoundError("Import log not found.")
    entry, email, name = row
    linked = await import_logs.list_linked_import_ids(db, log_id)
    return import_logs.serialize_log_detail(
        entry, linked_import_ids=linked, user_email=email, user_name=name
    )


@router.put(
    "/import-logs/{log_id}",
    status_code=status.HTTP_200_OK,
    summary="Update import pipeline log",
    description="Updates metadata or status on an import pipeline log (developer/admin).",
)
async def update_import_pipeline_log(
    log_id: int,
    payload: ImportLogUpdate,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> ImportPipelineLogSummary:
    row = await import_logs.get_import_log(db, log_id)
    if row is None:
        raise NotFoundError("Import log not found.")
    entry, _, _ = row
    updated, email, name = await import_logs.update_import_log(db, entry, payload)
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="import_log.update",
        target_type="import_log",
        target_id=updated.id,
        summary=f"Updated import log #{updated.id}",
        details=payload.model_dump(exclude_unset=True, mode="json"),
    )
    await db.commit()
    return import_logs.serialize_log_summary(updated, user_email=email, user_name=name)


@router.delete(
    "/import-logs/{log_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete import pipeline log",
    description="Deletes an import pipeline log entry (developer/admin).",
)
async def delete_import_pipeline_log(
    log_id: int,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> OkResponse:
    row = await import_logs.get_import_log(db, log_id)
    if row is None:
        raise NotFoundError("Import log not found.")
    entry, email, _ = row
    await import_logs.delete_import_log(db, entry)
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="import_log.delete",
        target_type="import_log",
        target_id=log_id,
        summary=f"Deleted import log #{log_id}",
        details={"owner_email": email, "filename": entry.filename},
    )
    await db.commit()
    return OkResponse()


@export_router.get(
    "/export.csv",
    status_code=status.HTTP_200_OK,
    summary="Export paycheques as CSV",
    description="Streams paycheques joined with their source name in CSV format.",
)
async def export_paycheques_csv(
    db: DBDep,
    current_user: CurrentUserDep,
    year: Annotated[str | None, Query()] = None,
    month: Annotated[str | None, Query()] = None,
    source_id: Annotated[int | None, Query(ge=1)] = None,
    q: Annotated[str | None, Query()] = None,
) -> Response:
    clean_year, month_mm = service.normalize_export_period(year, month)
    year_slug = f"-{clean_year}" if clean_year else ""
    period_slug = (
        f"{year_slug}-{month_mm}"
        if (year_slug and month_mm)
        else (year_slug or (f"-m{month_mm}" if month_mm else ""))
    )
    filename = f"chequemate-paycheques{period_slug}-{date.today().isoformat()}.csv"
    return Response(
        content=await service.build_export_csv(
            db, current_user.id, year=clean_year, month=month_mm, source_id=source_id, q=q
        ),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@export_router.get(
    "/export/tax-summary.csv",
    status_code=status.HTTP_200_OK,
    summary="Export a tax-year summary as CSV",
    description="One row per income source with tax-year totals, plus a totals row.",
)
async def export_tax_summary_csv(
    db: DBDep,
    current_user: CurrentUserDep,
    year: Annotated[int, Query(ge=1900, le=2100)],
) -> Response:
    return Response(
        content=await service.build_tax_summary_csv(db, current_user.id, year),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="chequemate-tax-summary-{year}.csv"'
        },
    )
