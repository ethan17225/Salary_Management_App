from pathlib import Path
from typing import Any, Literal

from pydantic import ConfigDict, Field, field_validator

from src.models import CustomModel
from src.paycheques.utils import parse_cents


class BenchmarkExpected(CustomModel):
    """Expected first row of a sample. Only fields present in the manifest are scored."""

    model_config = ConfigDict(extra="forbid")

    document_type: Literal["paystub", "cheque", "deposit", "tabular"] | None = None
    source_name: str | None = None
    paid_on: str | None = None
    amount: str | None = None
    gross: str | None = None
    tax: str | None = None
    deductions: str | None = None
    hours: float | None = None

    @field_validator("amount", "gross", "tax", "deductions")
    @classmethod
    def _money(cls, value: str | None) -> str | None:
        parse_cents(value, "Expected amount", required=False, allow_zero=True)
        return value


class BenchmarkSample(CustomModel):
    file: str
    expected: BenchmarkExpected

    @field_validator("file")
    @classmethod
    def _plain_filename(cls, value: str) -> str:
        if not value or Path(value).name != value:
            raise ValueError("file must be a plain filename inside the benchmark folder")
        return value


class BenchmarkManifest(CustomModel):
    samples: list[BenchmarkSample] = Field(min_length=1)


class BenchmarkResult(CustomModel):
    file: str
    log_id: int | None = None
    parser_used: Literal["tabular", "pdf_text", "vision", "ocr"] | None = None
    duration_ms: int
    field_total: int
    field_correct: int
    misses: dict[str, dict[str, Any]] = Field(default_factory=dict)
    warnings: list[str] = Field(default_factory=list)
    error: str | None = None
    expected: dict[str, Any] = Field(default_factory=dict)
    actual: dict[str, Any] = Field(default_factory=dict)


class BenchmarkRunSummary(CustomModel):
    id: int
    created_at: str
    finished_at: str | None = None
    status: Literal["running", "ok", "error"]
    label: str | None = None
    ocr_runtime: str | None = None
    vision_model: str | None = None
    prompt_sha256: str | None = None
    sample_count: int
    docs_clean: int
    field_total: int
    field_correct: int
    duration_ms: int
    error_message: str | None = None


class BenchmarkRunDetail(BenchmarkRunSummary):
    results: list[BenchmarkResult] = Field(default_factory=list)
