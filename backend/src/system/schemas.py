from typing import Any

from pydantic import Field, field_validator

from src.auth.constants import UserRole
from src.auth.schemas import _validate_email, _validate_name, _validate_password
from src.models import CustomModel


class SystemUserSummary(CustomModel):
    id: int
    email: str
    name: str
    role: UserRole
    is_active: bool
    token_version: int
    last_login_at: str | None = None
    created_at: str
    has_password: bool
    auth_providers: list[str] = Field(default_factory=list)
    sources_count: int = 0
    paycheques_count: int = 0
    import_logs_count: int = 0
    batch_logs_count: int = 0
    total_net_cents: int = 0


class SystemUserCreate(CustomModel):
    name: str
    email: str
    password: str
    role: UserRole = UserRole.USER
    is_active: bool = True

    @field_validator("name", mode="before")
    @classmethod
    def check_name(cls, value: Any) -> str:
        return _validate_name(value)

    @field_validator("email", mode="before")
    @classmethod
    def check_email(cls, value: Any) -> str:
        return _validate_email(value)

    @field_validator("password", mode="before")
    @classmethod
    def check_password(cls, value: Any) -> str:
        return _validate_password(value, enforce_min=True)


class SystemUserUpdate(CustomModel):
    name: str | None = None
    email: str | None = None
    role: UserRole | None = None
    is_active: bool | None = None
    new_password: str | None = None

    @field_validator("name", mode="before")
    @classmethod
    def check_name(cls, value: Any) -> str | None:
        if value is None:
            return None
        return _validate_name(value)

    @field_validator("email", mode="before")
    @classmethod
    def check_email(cls, value: Any) -> str | None:
        if value is None:
            return None
        return _validate_email(value)

    @field_validator("new_password", mode="before")
    @classmethod
    def check_new_password(cls, value: Any) -> str | None:
        if value is None or value == "":
            return None
        return _validate_password(value, enforce_min=True)
