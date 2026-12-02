import json
from typing import Annotated

from fastapi import APIRouter, Query, status

from src.auth.dependencies import CurrentUserDep
from src.benchmarks import service
from src.benchmarks.schemas import BenchmarkRunDetail, BenchmarkRunSummary
from src.database import DBDep
from src.exceptions import NotFoundError
from src.models import ErrorResponse

router = APIRouter(prefix="/api/benchmarks", tags=["benchmarks"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    summary="List benchmark batches",
    description="Returns labelled benchmark batches, newest first.",
)
async def list_benchmark_runs(
    db: DBDep,
    current_user: CurrentUserDep,
    limit: Annotated[int, Query(ge=1, le=200)] = 100,
) -> list[BenchmarkRunSummary]:
    runs = await service.list_runs(db, current_user.id, limit)
    return [BenchmarkRunSummary.model_validate(r) for r in runs]


@router.get(
    "/{run_id}",
    status_code=status.HTTP_200_OK,
    summary="Get a benchmark batch",
    description="Returns a batch summary with per-file scores and pipeline log IDs.",
    responses={status.HTTP_404_NOT_FOUND: {"model": ErrorResponse}},
)
async def get_benchmark_run(
    run_id: int, db: DBDep, current_user: CurrentUserDep
) -> BenchmarkRunDetail:
    run = await service.get_run(db, run_id, current_user.id)
    if run is None:
        raise NotFoundError("Benchmark run not found.")
    return BenchmarkRunDetail(
        **BenchmarkRunSummary.model_validate(run).model_dump(),
        results=json.loads(run.results_json or "[]"),
    )
