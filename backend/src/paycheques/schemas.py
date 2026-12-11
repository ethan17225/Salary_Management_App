import math
from datetime import date
from typing import Any, Literal

from pydantic import Field, field_validator, model_validator

from src.models import CustomModel
from src.paycheques.constants import MAX_HOURS, MAX_NOTE_LENGTH, ErrorCode
from src.paycheques.utils import (
    parse_cents,
    parse_optional_cents,
    validate_paystub_breakdown,
)


class PaychequePayload(CustomModel):
    source_id: int
    paid_on: str
    amount: int
    gross: int | None = None
    tax: int | None = None
    deductions: int | None = None
    reimbursement: int | None = None
    hours: float | None = None
    note: str = ""

    @field_validator("source_id", mode="before")
    @classmethod
    def validate_source_id(cls, value: Any) -> int:
        if isinstance(value, bool) or value is None:
            raise ValueError(ErrorCode.PICK_SOURCE)
        try:
            sid = int(value)
        except (TypeError, ValueError):
            raise ValueError(ErrorCode.PICK_SOURCE) from None
        if sid <= 0:
            raise ValueError(ErrorCode.PICK_SOURCE)
        return sid

    @field_validator("paid_on", mode="before")
    @classmethod
    def validate_paid_on(cls, value: Any) -> str:
        try:
            return date.fromisoformat(str(value)).isoformat()
        except ValueError:
            raise ValueError(ErrorCode.INVALID_DATE) from None

    @field_validator("amount", mode="before")
    @classmethod
    def validate_amount(cls, value: Any) -> int:
        return parse_cents(value, "Amount", required=True)

    @field_validator("gross", mode="before")
    @classmethod
    def validate_gross(cls, value: Any) -> int | None:
        return parse_optional_cents(value, "Gross", allow_zero=False)

    @field_validator("tax", mode="before")
    @classmethod
    def validate_tax(cls, value: Any) -> int | None:
        return parse_optional_cents(value, "Tax", allow_zero=True)

    @field_validator("deductions", mode="before")
    @classmethod
    def validate_deductions(cls, value: Any) -> int | None:
        return parse_optional_cents(value, "Deductions", allow_zero=True)

    @field_validator("reimbursement", mode="before")
    @classmethod
    def validate_reimbursement(cls, value: Any) -> int | None:
        return parse_optional_cents(value, "Reimbursements", allow_zero=True) or None

    @field_validator("hours", mode="before")
    @classmethod
    def validate_hours(cls, value: Any) -> float | None:
        if value in (None, ""):
            return None
        if isinstance(value, bool):
            raise ValueError(ErrorCode.HOURS_NOT_NUMBER)
        try:
            h = float(value)
        except (TypeError, ValueError):
            raise ValueError(ErrorCode.HOURS_NOT_NUMBER) from None
        if not math.isfinite(h) or not (0 < h < MAX_HOURS):
            raise ValueError(ErrorCode.HOURS_OUT_OF_RANGE)
        return h

    @field_validator("note", mode="before")
    @classmethod
    def validate_note(cls, value: Any) -> str:
        s = str(value or "").strip()
        if len(s) > MAX_NOTE_LENGTH:
            raise ValueError(ErrorCode.NOTE_TOO_LONG)
        return s

    @model_validator(mode="after")
    def validate_breakdown_invariants(self) -> "PaychequePayload":
        self.gross, self.tax, self.deductions = validate_paystub_breakdown(
            self.amount, self.gross, self.tax, self.deductions, self.reimbursement
        )
        return self

    @property
    def amount_cents(self) -> int:
        return self.amount

    @property
    def gross_cents(self) -> int | None:
        return self.gross

    @property
    def tax_cents(self) -> int | None:
        return self.tax

    @property
    def deductions_cents(self) -> int | None:
        return self.deductions

    @property
    def reimbursement_cents(self) -> int | None:
        return self.reimbursement


PaychequeCreate = PaychequePayload
PaychequeUpdate = PaychequePayload


class PaychequeSplitResponse(CustomModel):
    id: int
    paycheque_id: int
    kind: Literal["tax_reserve", "bucket"]
    rule_id: int | None = None
    label: str
    category: str | None = None
    color: str
    weight_bps: int | None = None
    amount_cents: int
    sort_order: int
    completed_at: str | None = None


class PaychequeResponse(CustomModel):
    id: int
    source_id: int
    paid_on: str
    amount_cents: int
    gross_cents: int | None = None
    tax_cents: int | None = None
    deductions_cents: int | None = None
    reimbursement_cents: int | None = None
    hours: float | None = None
    note: str
    import_log_id: int | None = None
    splits: list[PaychequeSplitResponse] = Field(default_factory=list)


class PaychequeUpdateResponse(CustomModel):
    ok: bool = True
    splits_stale: bool = False


class BackfillSplitsResponse(CustomModel):
    ok: bool = True
    backfilled_count: int


class SplitTogglePayload(CustomModel):
    completed: bool


class BulkSplitsCompletePayload(CustomModel):
    split_ids: list[int] = Field(min_length=1, max_length=500)
    completed: bool


class BulkSplitsCompleteResponse(CustomModel):
    ok: bool = True
    updated_count: int
    splits: list[PaychequeSplitResponse]


class PaychequeImportPayload(CustomModel):
    csv_text: str | None = None
    rows: list[dict[str, Any]] | None = None
    auto_create_sources: bool = True
    parse_log_id: int | None = None


class ParsedPaychequeRow(CustomModel):
    """A candidate row for the review table. Money stays a decimal string ("1842.50") until
    /import converts it to integer cents."""

    source_name: str | None = None
    raw_source_name: str | None = None
    paid_on: str | None = None  # YYYY-MM-DD
    amount: str | None = None
    gross: str | None = None
    tax: str | None = None
    deductions: str | None = None
    hours: float | None = None
    note: str | None = None
    sheet_name: str | None = None
    document_type: Literal["paystub", "cheque", "deposit", "tabular"] = "paystub"
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    warnings: list[str] = Field(default_factory=list)
    duplicate_of: int | None = None
    detected_currency: str | None = None
    reimbursement: str | None = None


class ParsedSheetPreview(CustomModel):
    """Raw grid preview & inferred column/row config for interactive Excel/CSV mapping."""

    name: str
    raw_rows: list[list[str | None]] = Field(default_factory=list)
    total_rows: int = 0
    header_row_index: int = 0
    default_source: str | None = None
    default_year: int | None = None
    default_note: str | None = None
    inferred_mapping: dict[str, int | None] = Field(default_factory=dict)


class RemapSheetResponse(CustomModel):
    rows: list[ParsedPaychequeRow]
    total_rows: int


class ParseResponse(CustomModel):
    filename: str
    detected_mime: str
    parser_used: Literal["tabular", "pdf_text", "vision", "ocr"]
    used_llm_fallback: bool = False
    rows: list[ParsedPaychequeRow]
    unmapped_columns: list[str] = Field(default_factory=list)
    sheets: list[ParsedSheetPreview] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    parse_log_id: int | None = None


class PaychequeImportResponse(CustomModel):
    ok: bool = True
    imported_count: int
    skipped_duplicates: int
    created_sources: int
    error_count: int
    errors: list[dict[str, Any]]
    import_log_id: int | None = None


class ImportBatchUndoResponse(CustomModel):
    ok: bool = True
    deleted_count: int


class BulkPaychequeActionPayload(CustomModel):
    action: Literal["delete", "reassign"]
    ids: list[int] = Field(min_length=1, max_length=500)
    source_id: int | None = Field(default=None, ge=1)

    @model_validator(mode="after")
    def validate_action_fields(self) -> "BulkPaychequeActionPayload":
        if self.action == "reassign" and self.source_id is None:
            raise ValueError("source_id is required when reassigning paycheques.")
        return self


class BulkPaychequeActionResponse(CustomModel):
    ok: bool = True
    affected_count: int
    splits_stale_count: int = 0


class ImportPipelineLogSummary(CustomModel):
    id: int
    user_id: int
    user_email: str | None = None
    user_name: str | None = None
    created_at: str
    stage: Literal["parse", "import"]
    status: Literal["ok", "error"]
    parse_log_id: int | None = None
    benchmark_run_id: int | None = None
    filename: str | None = None
    file_size_bytes: int | None = None
    file_sha256: str | None = None
    detected_mime: str | None = None
    ocr_runtime: str | None = None
    vision_model: str | None = None
    parser_used: Literal["tabular", "pdf_text", "vision", "ocr"] | None = None
    used_llm_fallback: bool = False
    duration_ms: int
    row_count: int
    warning_count: int
    error_message: str | None = None
    step_names: list[str] = Field(default_factory=list)


class ImportPipelineLogDetail(ImportPipelineLogSummary):
    steps: list[dict[str, Any]] = Field(default_factory=list)
    response: dict[str, Any] | None = None
    linked_import_ids: list[int] = Field(default_factory=list)


class ImportLogCreate(CustomModel):
    user_id: int | None = Field(default=None, ge=1)
    stage: Literal["parse", "import"] = "parse"
    status: Literal["ok", "error"] = "ok"
    filename: str | None = Field(default=None, max_length=255)
    parser_used: Literal["tabular", "pdf_text", "vision", "ocr"] | None = None
    ocr_runtime: str | None = Field(default=None, max_length=40)
    vision_model: str | None = Field(default=None, max_length=120)
    used_llm_fallback: bool = False
    duration_ms: int = Field(default=0, ge=0, le=86_400_000)
    row_count: int = Field(default=0, ge=0, le=100_000)
    warning_count: int = Field(default=0, ge=0, le=100_000)
    error_message: str | None = Field(default=None, max_length=1000)


class ImportLogUpdate(CustomModel):
    stage: Literal["parse", "import"] | None = None
    status: Literal["ok", "error"] | None = None
    filename: str | None = Field(default=None, max_length=255)
    parser_used: Literal["tabular", "pdf_text", "vision", "ocr"] | None = None
    ocr_runtime: str | None = Field(default=None, max_length=40)
    vision_model: str | None = Field(default=None, max_length=120)
    used_llm_fallback: bool | None = None
    duration_ms: int | None = Field(default=None, ge=0, le=86_400_000)
    row_count: int | None = Field(default=None, ge=0, le=100_000)
    warning_count: int | None = Field(default=None, ge=0, le=100_000)
    error_message: str | None = Field(default=None, max_length=1000)


class LogPruneRequest(CustomModel):
    older_than_days: int = Field(default=30, ge=0, le=3650)
    status: Literal["ok", "error"] | None = None
    user_id: int | None = Field(default=None, ge=1)


class LogPruneResponse(CustomModel):
    ok: bool = True
    deleted_count: int
