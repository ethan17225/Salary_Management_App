"""Runtime application configuration overrides (app_settings) and audit log recorder."""

import json
from collections.abc import Iterator
from contextlib import contextmanager
from contextvars import ContextVar
from datetime import UTC, datetime
from typing import Any, Literal

from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.admin.models import AppSetting, AuditLog
from src.auth.models import User
from src.config import settings


def utc_now_iso() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


class AppRuntimeConfig(BaseModel):
    allow_registration: bool = True
    enable_demo_login: bool = False
    maintenance_mode: bool = False
    maintenance_message: str = ""
    announcement_enabled: bool = False
    announcement_text: str = ""
    announcement_status: Literal["info", "warning", "error", "success"] = "info"
    ocr_runtime: Literal["docker", "local"] = "docker"
    vision_model_name: str = "qwen3-vl:4b-instruct"
    vision_timeout_seconds: float = Field(default=120.0, ge=5.0, le=600.0)
    max_upload_mb: int = Field(default=10, ge=1, le=50)
    max_single_paycheque_warn_cents: int = Field(default=2_500_000, ge=100, le=1_000_000_000)

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    @property
    def effective_vision_base_url(self) -> str | None:
        if self.ocr_runtime != "local":
            return None
        url = (settings.VISION_API_BASE_URL or "").strip()
        return url or "http://host.docker.internal:11434/v1"


APP_SETTING_KEYS = {
    "allow_registration",
    "enable_demo_login",
    "maintenance_mode",
    "maintenance_message",
    "announcement_enabled",
    "announcement_text",
    "announcement_status",
    "ocr_runtime",
    "vision_model_name",
    "vision_timeout_seconds",
    "max_upload_mb",
    "max_single_paycheque_warn_cents",
}


def default_runtime_config() -> AppRuntimeConfig:
    return AppRuntimeConfig(
        allow_registration=True,
        enable_demo_login=settings.ENVIRONMENT == "local" and bool(settings.ENABLE_DEMO_LOGIN),
        maintenance_mode=False,
        maintenance_message="",
        announcement_enabled=False,
        announcement_text="",
        announcement_status="info",
        ocr_runtime=settings.OCR_RUNTIME,
        vision_model_name=settings.VISION_MODEL_NAME,
        vision_timeout_seconds=settings.VISION_TIMEOUT_SECONDS,
        max_upload_mb=10,
        max_single_paycheque_warn_cents=settings.MAX_SINGLE_PAYCHEQUE_WARN_CENTS,
    )


def _parse_bool(raw: str, default: bool) -> bool:
    val = raw.strip().lower()
    if val in {"1", "true", "yes", "on"}:
        return True
    if val in {"0", "false", "no", "off"}:
        return False
    return default


async def get_app_setting_rows(db: AsyncSession) -> dict[str, AppSetting]:
    res = await db.execute(select(AppSetting))
    return {row.key: row for row in res.scalars().all()}


async def get_effective_app_config(db: AsyncSession) -> AppRuntimeConfig:
    base = default_runtime_config()
    rows = await get_app_setting_rows(db)
    if not rows:
        return base

    data = base.model_dump()
    if "allow_registration" in rows:
        data["allow_registration"] = _parse_bool(
            rows["allow_registration"].value, base.allow_registration
        )
    if "enable_demo_login" in rows:
        data["enable_demo_login"] = (
            settings.ENVIRONMENT == "local"
            and _parse_bool(rows["enable_demo_login"].value, base.enable_demo_login)
        )
    if "maintenance_mode" in rows:
        data["maintenance_mode"] = _parse_bool(rows["maintenance_mode"].value, False)
    if "maintenance_message" in rows:
        data["maintenance_message"] = rows["maintenance_message"].value[:300]
    if "announcement_enabled" in rows:
        data["announcement_enabled"] = _parse_bool(rows["announcement_enabled"].value, False)
    if "announcement_text" in rows:
        data["announcement_text"] = rows["announcement_text"].value[:300]
    if "announcement_status" in rows:
        status_val = rows["announcement_status"].value.strip().lower()
        if status_val in {"info", "warning", "error", "success"}:
            data["announcement_status"] = status_val
    if "ocr_runtime" in rows:
        rt = rows["ocr_runtime"].value.strip().lower()
        if rt in {"docker", "local"}:
            data["ocr_runtime"] = rt
    if "vision_model_name" in rows:
        model_name = rows["vision_model_name"].value.strip()
        if model_name:
            data["vision_model_name"] = model_name[:120]
    if "vision_timeout_seconds" in rows:
        try:
            t = float(rows["vision_timeout_seconds"].value)
            if 5.0 <= t <= 600.0:
                data["vision_timeout_seconds"] = t
        except ValueError:
            pass
    if "max_upload_mb" in rows:
        try:
            mb = int(rows["max_upload_mb"].value)
            if 1 <= mb <= 50:
                data["max_upload_mb"] = mb
        except ValueError:
            pass
    if "max_single_paycheque_warn_cents" in rows:
        try:
            cents = int(rows["max_single_paycheque_warn_cents"].value)
            if 100 <= cents <= 1_000_000_000:
                data["max_single_paycheque_warn_cents"] = cents
        except ValueError:
            pass

    return AppRuntimeConfig.model_validate(data)


_active_parse_config: ContextVar[AppRuntimeConfig | None] = ContextVar(
    "active_parse_config", default=None
)


def get_active_parse_config() -> AppRuntimeConfig | None:
    return _active_parse_config.get()


@contextmanager
def use_parse_runtime_config(cfg: AppRuntimeConfig) -> Iterator[None]:
    token = _active_parse_config.set(cfg)
    try:
        yield
    finally:
        _active_parse_config.reset(token)


async def record_audit_log(
    db: AsyncSession,
    *,
    actor: User,
    action: str,
    target_type: str,
    target_id: str | int | None,
    summary: str,
    details: dict[str, Any] | None = None,
    commit: bool = False,
) -> AuditLog:
    entry = AuditLog(
        created_at=utc_now_iso(),
        actor_user_id=actor.id,
        actor_email=actor.email,
        actor_role=actor.role,
        action=action,
        target_type=target_type,
        target_id=str(target_id) if target_id is not None else None,
        summary=summary[:500],
        details_json=json.dumps(details or {}, default=str, ensure_ascii=False),
    )
    db.add(entry)
    if commit:
        await db.commit()
    return entry
