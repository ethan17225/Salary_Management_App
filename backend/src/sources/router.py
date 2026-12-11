from typing import Annotated

from fastapi import APIRouter, Path, status

from src.auth.dependencies import AuthContextDep, CurrentUserDep
from src.database import DBDep
from src.models import CreatedResponse, ErrorResponse, OkResponse
from src.sources import service
from src.sources.dependencies import ValidSourceDep
from src.sources.schemas import (
    SourceAliasResponse,
    SourceCreate,
    SourceMergePayload,
    SourceMergeResponse,
    SourceResponse,
    SourceUpdate,
)

router = APIRouter(
    prefix="/api/sources",
    tags=["sources"],
)


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    summary="List income sources",
    description="Returns all income sources ordered by archived flag and name.",
)
async def list_sources(db: DBDep, current_user: CurrentUserDep) -> list[SourceResponse]:
    sources = await service.list_sources(db, current_user.id)
    return [SourceResponse.model_validate(s) for s in sources]


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Create an income source",
    description="Creates a new income source with unique case-insensitive name.",
    responses={
        status.HTTP_400_BAD_REQUEST: {
            "model": ErrorResponse,
            "description": "Validation error",
        },
        status.HTTP_409_CONFLICT: {
            "model": ErrorResponse,
            "description": "Source name already exists",
        },
    },
)
async def create_source(
    payload: SourceCreate, db: DBDep, current_user: CurrentUserDep
) -> CreatedResponse:
    source = await service.create_source(db, payload, current_user.id)
    return CreatedResponse(id=source.id)


@router.put(
    "/{source_id}",
    status_code=status.HTTP_200_OK,
    summary="Update an income source",
    description="Updates an existing income source by ID.",
    responses={
        status.HTTP_400_BAD_REQUEST: {
            "model": ErrorResponse,
            "description": "Validation error",
        },
        status.HTTP_404_NOT_FOUND: {
            "model": ErrorResponse,
            "description": "Source not found",
        },
        status.HTTP_409_CONFLICT: {
            "model": ErrorResponse,
            "description": "Source name already exists",
        },
    },
)
async def update_source(
    source: ValidSourceDep,
    payload: SourceUpdate,
    db: DBDep,
) -> OkResponse:
    await service.update_source(db, source, payload)
    return OkResponse()


@router.delete(
    "/{source_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete an income source",
    description="Deletes an income source if it has no associated paycheques.",
    responses={
        status.HTTP_404_NOT_FOUND: {
            "model": ErrorResponse,
            "description": "Source not found",
        },
        status.HTTP_409_CONFLICT: {
            "model": ErrorResponse,
            "description": "Source has paycheques and cannot be deleted",
        },
    },
)
async def delete_source(source: ValidSourceDep, db: DBDep) -> OkResponse:
    await service.delete_source(db, source)
    return OkResponse()


@router.post(
    "/{source_id}/merge",
    status_code=status.HTTP_200_OK,
    summary="Merge an income source into another",
    description=(
        "Moves every paycheque and import name to the target source, then deletes this source."
    ),
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ErrorResponse, "description": "Self-merge"},
        status.HTTP_404_NOT_FOUND: {"model": ErrorResponse, "description": "Source not found"},
    },
)
async def merge_source(
    source: ValidSourceDep,
    payload: SourceMergePayload,
    db: DBDep,
    ctx: AuthContextDep,
) -> SourceMergeResponse:
    return await service.merge_source(db, ctx.user, source, payload, actor=ctx.effective_actor)


@router.get(
    "/{source_id}/aliases",
    status_code=status.HTTP_200_OK,
    summary="List import names for a source",
    description="Raw names from imported files that route rows to this source.",
)
async def list_source_aliases(source: ValidSourceDep, db: DBDep) -> list[SourceAliasResponse]:
    aliases = await service.list_aliases(db, source)
    return [SourceAliasResponse.model_validate(a) for a in aliases]


@router.delete(
    "/aliases/{alias_id}",
    status_code=status.HTTP_200_OK,
    summary="Remove an import name",
    responses={
        status.HTTP_404_NOT_FOUND: {"model": ErrorResponse, "description": "Alias not found"},
    },
)
async def delete_source_alias(
    alias_id: Annotated[int, Path(ge=1)],
    db: DBDep,
    current_user: CurrentUserDep,
) -> OkResponse:
    await service.delete_alias(db, alias_id, current_user.id)
    return OkResponse()

