from typing import Any, Literal

from pydantic import Field

from src.admin.config_service import AppRuntimeConfig
from src.allocations import AllocationRuleResponse
from src.benchmarks.schemas import BenchmarkRunSummary
from src.models import CustomModel
from src.paycheques.schemas import ImportPipelineLogSummary, PaychequeResponse
from src.sources.schemas import SourceResponse
from src.system.schemas import SystemUserSummary


class AuditLogEntry(CustomModel):
    id: int
    created_at: str
    actor_user_id: int | None = None
    actor_email: str
    actor_role: str
    action: str
    target_type: str
    target_id: str | None = None
    summary: str
    details: dict[str, Any] = Field(default_factory=dict)


class AdminOverviewUsersStats(CustomModel):
    total: int
    active: int
    suspended: int
    by_role: dict[str, int]
    google_linked_count: int
    recent_signups_7d: int


class AdminOverviewFinanceStats(CustomModel):
    sources_total: int
    sources_active: int
    paycheques_total: int
    total_net_cents: int
    total_gross_cents: int
    total_tax_cents: int
    allocation_rules_total: int


class AdminOverviewPipelineStats(CustomModel):
    import_logs_total: int
    import_logs_ok: int
    import_logs_error: int
    import_logs_24h: int
    avg_duration_ms: int
    by_parser: dict[str, int]
    batch_runs_total: int
    batch_runs_ok: int
    batch_field_correct: int
    batch_field_total: int


class AdminSystemHealth(CustomModel):
    environment: str
    database_dialect: str
    google_oauth_enabled: bool
    effective_vision_enabled: bool
    ocr_runtime: str
    vision_model: str


class AdminOverviewResponse(CustomModel):
    users: AdminOverviewUsersStats
    finance: AdminOverviewFinanceStats
    pipeline: AdminOverviewPipelineStats
    system: AdminSystemHealth
    config: AppRuntimeConfig
    recent_audit_logs: list[AuditLogEntry] = Field(default_factory=list)
    recent_errors: list[ImportPipelineLogSummary] = Field(default_factory=list)


class AdminAppConfigResponse(CustomModel):
    config: AppRuntimeConfig
    overrides: list[str] = Field(default_factory=list)
    updated_at: str | None = None
    updated_by_email: str | None = None


class AdminAppConfigUpdate(CustomModel):
    allow_registration: bool | None = None
    enable_demo_login: bool | None = None
    maintenance_mode: bool | None = None
    maintenance_message: str | None = Field(default=None, max_length=300)
    announcement_enabled: bool | None = None
    announcement_text: str | None = Field(default=None, max_length=300)
    announcement_status: Literal["info", "warning", "error", "success"] | None = None
    ocr_runtime: Literal["docker", "local"] | None = None
    vision_model_name: str | None = Field(default=None, min_length=1, max_length=120)
    vision_timeout_seconds: float | None = Field(default=None, ge=5.0, le=600.0)
    max_upload_mb: int | None = Field(default=None, ge=1, le=50)
    max_single_paycheque_warn_cents: int | None = Field(default=None, ge=100, le=1_000_000_000)


class AdminUserWorkspaceResponse(CustomModel):
    user: SystemUserSummary
    sources: list[SourceResponse] = Field(default_factory=list)
    paycheques: list[PaychequeResponse] = Field(default_factory=list)
    paycheques_total: int = 0
    allocations: list[AllocationRuleResponse] = Field(default_factory=list)
    settings: dict[str, str] = Field(default_factory=dict)
    recent_import_logs: list[ImportPipelineLogSummary] = Field(default_factory=list)
    recent_batch_logs: list[BenchmarkRunSummary] = Field(default_factory=list)


class RevokeAllSessionsResponse(CustomModel):
    ok: bool = True
    revoked_users_count: int


class ClearUserLogsResponse(CustomModel):
    ok: bool = True
    deleted_import_logs: int
    deleted_batch_logs: int
