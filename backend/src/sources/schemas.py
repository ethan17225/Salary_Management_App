import re
from typing import Any

from pydantic import Field, field_validator, model_validator

from src.models import CustomModel
from src.paycheques.utils import parse_tax_reserve_bps
from src.sources.constants import (
    DEFAULT_SOURCE_COLOR,
    HEX_COLOR_PATTERN,
    MAX_SOURCE_NAME_LENGTH,
    ErrorCode,
    PaySchedule,
    SourceKind,
)


class SourcePayload(CustomModel):
    name: str
    kind: SourceKind = SourceKind.JOB
    color: str = DEFAULT_SOURCE_COLOR
    archived: int = 0
    is_tax_withheld: int = 1
    tax_reserve_bps: int = 0
    pay_schedule: PaySchedule = PaySchedule.AUTO

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value: Any) -> str:
        s = str(value or "").strip()
        if not s:
            raise ValueError(ErrorCode.NAME_REQUIRED)
        if len(s) > MAX_SOURCE_NAME_LENGTH:
            raise ValueError(ErrorCode.NAME_TOO_LONG)
        return s

    @field_validator("kind", mode="before")
    @classmethod
    def validate_kind(cls, value: Any) -> SourceKind:
        raw = value or SourceKind.JOB.value
        try:
            return SourceKind(raw)
        except ValueError:
            raise ValueError(ErrorCode.INVALID_KIND) from None

    @field_validator("color", mode="before")
    @classmethod
    def validate_color(cls, value: Any) -> str:
        color = str(value or DEFAULT_SOURCE_COLOR)
        if not re.fullmatch(HEX_COLOR_PATTERN, color):
            raise ValueError(ErrorCode.INVALID_COLOR)
        return color

    @field_validator("archived", mode="before")
    @classmethod
    def validate_archived(cls, value: Any) -> int:
        return int(bool(value))

    @field_validator("is_tax_withheld", mode="before")
    @classmethod
    def validate_is_tax_withheld(cls, value: Any) -> int:
        if value is None:
            return 1
        return int(bool(value))

    @field_validator("tax_reserve_bps", mode="before")
    @classmethod
    def validate_tax_reserve_bps(cls, value: Any) -> int:
        return parse_tax_reserve_bps(value)

    @field_validator("pay_schedule", mode="before")
    @classmethod
    def validate_pay_schedule(cls, value: Any) -> PaySchedule:
        raw = value or PaySchedule.AUTO.value
        try:
            return PaySchedule(raw)
        except ValueError:
            raise ValueError(ErrorCode.INVALID_PAY_SCHEDULE) from None

    @model_validator(mode="after")
    def sync_tax_reserve(self) -> "SourcePayload":
        if self.is_tax_withheld:
            self.tax_reserve_bps = 0
        return self


SourceCreate = SourcePayload
SourceUpdate = SourcePayload


class SourceMergePayload(CustomModel):
    target_source_id: int = Field(ge=1)
    keep_name_as_alias: bool = True


class SourceMergeResponse(CustomModel):
    ok: bool = True
    moved_count: int
    alias_count: int
    splits_stale_count: int
    dropped_rules_count: int = 0


class SourceAliasResponse(CustomModel):
    id: int
    raw_name: str


class SourceResponse(CustomModel):
    id: int
    name: str
    kind: SourceKind
    color: str
    archived: int
    is_tax_withheld: int = 1
    tax_reserve_bps: int = 0
    pay_schedule: PaySchedule = PaySchedule.AUTO

