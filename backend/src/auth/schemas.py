import re
from typing import Any, Literal

from pydantic import Field, field_validator

from src.auth.constants import (
    MAX_EMAIL_LENGTH,
    MAX_PASSWORD_LENGTH,
    MAX_USER_NAME_LENGTH,
    MIN_PASSWORD_LENGTH,
    ErrorCode,
    UserRole,
)
from src.models import CustomModel

_EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _validate_name(value: Any) -> str:
    s = str(value or "").strip()
    if not s:
        raise ValueError(ErrorCode.NAME_REQUIRED)
    if len(s) > MAX_USER_NAME_LENGTH:
        raise ValueError(ErrorCode.NAME_TOO_LONG)
    return s


def _validate_email(value: Any) -> str:
    s = str(value or "").strip().lower()
    if len(s) > MAX_EMAIL_LENGTH:
        raise ValueError(ErrorCode.EMAIL_TOO_LONG)
    if not _EMAIL_PATTERN.fullmatch(s):
        raise ValueError(ErrorCode.INVALID_EMAIL)
    return s


def _validate_password(value: Any, *, enforce_min: bool = True) -> str:
    s = str(value or "")
    if enforce_min and len(s) < MIN_PASSWORD_LENGTH:
        raise ValueError(ErrorCode.PASSWORD_TOO_SHORT)
    if not enforce_min and not s:
        raise ValueError("Password is required.")
    if len(s) > MAX_PASSWORD_LENGTH:
        raise ValueError(ErrorCode.PASSWORD_TOO_LONG)
    return s


class UserRegister(CustomModel):
    name: str
    email: str
    password: str
    remember_me: bool = False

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


class UserLogin(CustomModel):
    email: str
    password: str
    remember_me: bool = False

    @field_validator("email", mode="before")
    @classmethod
    def check_email(cls, value: Any) -> str:
        return _validate_email(value)

    @field_validator("password", mode="before")
    @classmethod
    def check_password(cls, value: Any) -> str:
        return _validate_password(value, enforce_min=False)


class ForgotPasswordPayload(CustomModel):
    email: str

    @field_validator("email", mode="before")
    @classmethod
    def check_email(cls, value: Any) -> str:
        return _validate_email(value)


class ResetPasswordPayload(CustomModel):
    token: str = Field(min_length=16, max_length=200)
    new_password: str

    @field_validator("new_password", mode="before")
    @classmethod
    def check_new_password(cls, value: Any) -> str:
        return _validate_password(value, enforce_min=True)


class AccountDeletePayload(CustomModel):
    password: str | None = None
    confirm: str | None = None


class UserUpdate(CustomModel):
    name: str
    current_password: str | None = None
    new_password: str | None = None

    @field_validator("name", mode="before")
    @classmethod
    def check_name(cls, value: Any) -> str:
        return _validate_name(value)

    @field_validator("current_password", mode="before")
    @classmethod
    def check_current_password(cls, value: Any) -> str | None:
        if value is None or value == "":
            return None
        return str(value)

    @field_validator("new_password", mode="before")
    @classmethod
    def check_new_password(cls, value: Any) -> str | None:
        if value is None or value == "":
            return None
        return _validate_password(value, enforce_min=True)


class ImpersonatorInfo(CustomModel):
    id: int
    email: str
    name: str
    role: UserRole


class UserResponse(CustomModel):
    id: int
    email: str
    name: str
    role: UserRole = UserRole.USER
    is_active: bool = True
    last_login_at: str | None = None
    created_at: str
    has_password: bool = True
    is_demo: bool = False
    auth_providers: list[str] = Field(default_factory=list)
    impersonated_by: ImpersonatorInfo | None = None


class AuthProvidersResponse(CustomModel):
    google: bool
    password_reset: bool = False
    demo_login: bool = False
    allow_registration: bool = True
    maintenance_mode: bool = False
    maintenance_message: str = ""


class PublicAppStatus(CustomModel):
    maintenance_mode: bool = False
    maintenance_message: str = ""
    announcement_enabled: bool = False
    announcement_text: str = ""
    announcement_status: Literal["info", "warning", "error", "success"] = "info"
    allow_registration: bool = True
    demo_login: bool = False


class AuthResponse(CustomModel):
    user: UserResponse
    token: str
    remember_me: bool = False
