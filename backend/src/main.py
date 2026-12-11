from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware

from src.admin.router import router as admin_router
from src.allocations import router as allocations_router
from src.auth.router import app_status_router
from src.auth.router import router as auth_router
from src.benchmarks.router import router as benchmarks_router
from src.config import settings
from src.database import init_db
from src.exceptions import register_exception_handlers
from src.models import OkResponse
from src.paycheques.router import export_router as paycheques_export_router
from src.paycheques.router import router as paycheques_router
from src.settings.router import router as settings_router
from src.sources.router import router as sources_router
from src.system.router import router as system_router

SHOW_DOCS_IN = {"local", "staging"}


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    settings.validate_security_config()
    await init_db()
    yield


app_kwargs: dict[str, Any] = {
    "title": "ChequeMate API",
    "version": "0.3.0",
    "lifespan": lifespan,
}
if settings.ENVIRONMENT not in SHOW_DOCS_IN:
    app_kwargs["openapi_url"] = None

app = FastAPI(**app_kwargs)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials="*" not in settings.CORS_ORIGINS,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.middleware("http")
async def add_no_store_header(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    response = await call_next(request)
    response.headers.setdefault("Cache-Control", "no-store")
    return response


register_exception_handlers(app)

app.include_router(app_status_router)
app.include_router(auth_router)
app.include_router(sources_router)
app.include_router(paycheques_router)
app.include_router(paycheques_export_router)
app.include_router(settings_router)
app.include_router(allocations_router)
app.include_router(benchmarks_router)
app.include_router(system_router)
app.include_router(admin_router)


@app.get(
    "/api/health",
    tags=["health"],
    status_code=status.HTTP_200_OK,
    summary="Health check",
    description="Returns service health status.",
)
async def health_check() -> OkResponse:
    return OkResponse()
