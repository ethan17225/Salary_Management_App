import json
from typing import Annotated, Literal

from fastapi import APIRouter, Query, status

from src.admin.config_service import record_audit_log
from src.auth.dependencies import DeveloperContextDep
from src.benchmarks import service
from src.benchmarks.schemas import (
    BenchmarkPruneRequest,
    BenchmarkRunCreate,
    BenchmarkRunDetail,
    BenchmarkRunSummary,
    BenchmarkRunUpdate,
)
from src.database import DBDep
from src.exceptions import NotFoundError
from src.models import ErrorResponse, OkResponse
from src.paycheques.schemas import LogPruneResponse

router = APIRouter(prefix="/api/benchmarks", tags=["benchmarks"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    summary="List benchmark batches",
    description="Returns system-wide labelled benchmark batches, newest first (developer/admin).",
)
async def list_benchmark_runs(
    db: DBDep,
    _ctx: DeveloperContextDep,
    limit: Annotated[int, Query(ge=1, le=200)] = 100,
    user_id: Annotated[int | None, Query(ge=1)] = None,
    status_filter: Annotated[
        Literal["running", "ok", "error"] | None, Query(alias="status")
    ] = None,
) -> list[BenchmarkRunSummary]:
    rows = await service.list_runs(db, user_id=user_id, limit=limit, status_filter=status_filter)
    return [
        service.serialize_run_summary(run, user_email=email, user_name=name)
        for run, email, name in rows
    ]


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Create a benchmark batch",
    description="Creates a manual batch log entry (developer/admin).",
)
async def create_benchmark_run(
    payload: BenchmarkRunCreate,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> BenchmarkRunSummary:
    owner_id = payload.user_id or ctx.effective_actor.id
    run, email, name = await service.create_manual_run(
        db, owner_user_id=owner_id, payload=payload
    )
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="batch_log.create",
        target_type="benchmark_run",
        target_id=run.id,
        summary=f"Created batch log #{run.id} ({run.status})",
        details={"owner_user_id": owner_id, "label": run.label},
    )
    await db.commit()
    return service.serialize_run_summary(run, user_email=email, user_name=name)


@router.post(
    "/prune",
    status_code=status.HTTP_200_OK,
    summary="Prune benchmark batches",
    description="Deletes benchmark batches matching age/status/user filters (developer/admin).",
)
async def prune_benchmark_runs(
    payload: BenchmarkPruneRequest,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> LogPruneResponse:
    deleted_count = await service.prune_runs(
        db,
        older_than_days=payload.older_than_days,
        status_filter=payload.status,
        user_id=payload.user_id,
    )
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="batch_log.prune",
        target_type="benchmark_run",
        target_id=payload.user_id,
        summary=f"Pruned {deleted_count} batch log(s)",
        details=payload.model_dump(mode="json"),
    )
    await db.commit()
    return LogPruneResponse(deleted_count=deleted_count)


@router.get(
    "/{run_id}",
    status_code=status.HTTP_200_OK,
    summary="Get a benchmark batch",
    description="Returns a batch summary with per-file scores and pipeline log IDs.",
    responses={status.HTTP_404_NOT_FOUND: {"model": ErrorResponse}},
)
async def get_benchmark_run(
    run_id: int, db: DBDep, _ctx: DeveloperContextDep
) -> BenchmarkRunDetail:
    row = await service.get_run(db, run_id)
    if row is None:
        raise NotFoundError("Benchmark run not found.")
    run, email, name = row
    return BenchmarkRunDetail(
        **service.serialize_run_summary(run, user_email=email, user_name=name).model_dump(),
        results=json.loads(run.results_json or "[]"),
    )


@router.put(
    "/{run_id}",
    status_code=status.HTTP_200_OK,
    summary="Update a benchmark batch",
    description="Updates metadata or counts on a benchmark batch (developer/admin).",
)
async def update_benchmark_run(
    run_id: int,
    payload: BenchmarkRunUpdate,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> BenchmarkRunSummary:
    row = await service.get_run(db, run_id)
    if row is None:
        raise NotFoundError("Benchmark run not found.")
    run, _, _ = row
    updated, email, name = await service.update_run(db, run, payload)
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="batch_log.update",
        target_type="benchmark_run",
        target_id=updated.id,
        summary=f"Updated batch log #{updated.id}",
        details=payload.model_dump(exclude_unset=True, mode="json"),
    )
    await db.commit()
    return service.serialize_run_summary(updated, user_email=email, user_name=name)


@router.delete(
    "/{run_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a benchmark batch",
    description="Deletes a benchmark batch and its cascaded batch parse logs (developer/admin).",
)
async def delete_benchmark_run(
    run_id: int,
    db: DBDep,
    ctx: DeveloperContextDep,
) -> OkResponse:
    row = await service.get_run(db, run_id)
    if row is None:
        raise NotFoundError("Benchmark run not found.")
    run, email, _ = row
    await service.delete_run(db, run)
    await record_audit_log(
        db,
        actor=ctx.effective_actor,
        action="batch_log.delete",
        target_type="benchmark_run",
        target_id=run_id,
        summary=f"Deleted batch log #{run_id}",
        details={"owner_email": email, "label": run.label},
    )
    await db.commit()
    return OkResponse()
