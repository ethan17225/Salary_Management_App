from pathlib import Path
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEFAULT_AUTH_SECRET_KEY = "payday-local-dev-secret-key-change-in-production-32b"


def normalize_database_url(url: str) -> str:
    raw = url.strip()
    if raw.startswith("postgres://"):
        return "postgresql+asyncpg://" + raw[len("postgres://") :]
    if raw.startswith("postgresql://"):
        return "postgresql+asyncpg://" + raw[len("postgresql://") :]
    return raw


class AppConfig(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ENVIRONMENT: str = "local"
    DB_PATH: str = "data/salary.db"
    DATABASE_URL: str | None = None
    DB_POOL_SIZE: int = 10
    DB_MAX_OVERFLOW: int = 20
    DB_POOL_TIMEOUT: float = 30.0
    DB_POOL_RECYCLE: int = 1800
    DB_COMMAND_TIMEOUT: float = 15.0
    DB_SSL_MODE: Literal["disable", "require", "verify-full"] | None = None
    DB_STATEMENT_CACHE_SIZE: int | None = None
    ENABLE_DEMO_SEED: bool | None = None
    PORT: int = 8000
    CORS_ORIGINS: list[str] = [
        "http://localhost:8080",
        "http://localhost:3000",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:3000",
    ]

    # Switch: "local" uses host Vision AI (Ollama Metal GPU); "docker" stays inside container
    OCR_RUNTIME: Literal["docker", "local"] = "docker"
    VISION_API_BASE_URL: str | None = None
    VISION_MODEL_NAME: str = "qwen3-vl:4b-instruct"
    VISION_API_KEY: str = "ollama"
    # 8b can take 20-40 s a page on an M1 Pro; a timeout silently falls back to weaker RapidOCR.
    VISION_TIMEOUT_SECONDS: float = 120.0

    # Local LLM fallback for paystub parsing; disabled automatically when the file is absent.
    QWEN_MODEL_PATH: str = "/opt/models/qwen2.5-0.5b-instruct-q4_k_m.gguf"
    MAX_SINGLE_PAYCHEQUE_WARN_CENTS: int = 2_500_000  # $25,000.00 outlier warning threshold

    # Multi-user authentication & session configuration.
    AUTH_SECRET_KEY: str = DEFAULT_AUTH_SECRET_KEY
    AUTH_SESSION_TTL_SECONDS: int = 60 * 60 * 12  # 12 hours
    AUTH_REMEMBER_TTL_SECONDS: int = 60 * 60 * 24 * 30  # 30 days
    AUTH_TOKEN_TTL_SECONDS: int = 60 * 60 * 24 * 30  # 30 days (legacy alias)
    AUTH_COOKIE_NAME: str = "payday_session"
    AUTH_COOKIE_SECURE: bool = False
    ENABLE_DEMO_LOGIN: bool = False

    # OAuth / OIDC social login (Google). Leave unset to disable.
    PUBLIC_APP_URL: str = "http://localhost:8080"
    GOOGLE_CLIENT_ID: str | None = None
    GOOGLE_CLIENT_SECRET: str | None = None

    # Password reset email via stdlib smtplib. The feature is off unless SMTP_HOST is set.
    SMTP_HOST: str | None = None
    SMTP_PORT: int = 587
    SMTP_USERNAME: str | None = None
    SMTP_PASSWORD: str | None = None
    SMTP_FROM: str | None = None
    SMTP_STARTTLS: bool = True

    def validate_security_config(self) -> None:
        if self.ENVIRONMENT != "local":
            if self.AUTH_SECRET_KEY == DEFAULT_AUTH_SECRET_KEY or len(self.AUTH_SECRET_KEY) < 32:
                raise RuntimeError(
                    "AUTH_SECRET_KEY must be set to a random 32+ character secret "
                    "outside local environment."
                )
            if self.is_sqlite:
                raise RuntimeError(
                    "DATABASE_URL must be configured to a PostgreSQL URL outside local environment."
                )
            if self.public_app_origin.startswith("https://") and not self.AUTH_COOKIE_SECURE:
                raise RuntimeError(
                    "AUTH_COOKIE_SECURE must be true when PUBLIC_APP_URL uses https://."
                )

    @field_validator("ENABLE_DEMO_SEED", mode="before")
    @classmethod
    def empty_str_to_none(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator("OCR_RUNTIME", mode="before")
    @classmethod
    def normalize_ocr_runtime(cls, value: object) -> str:
        return str(value or "docker").strip().lower()

    @property
    def effective_vision_base_url(self) -> str | None:
        if self.OCR_RUNTIME != "local":
            return None
        url = (self.VISION_API_BASE_URL or "").strip()
        return url or "http://host.docker.internal:11434/v1"

    @property
    def database_url(self) -> str:
        raw = (self.DATABASE_URL or "").strip()
        if raw:
            return normalize_database_url(raw)
        if self.DB_PATH == ":memory:":
            return "sqlite+aiosqlite:///:memory:"
        path = Path(self.DB_PATH)
        if not path.is_absolute():
            path = Path.cwd() / path
        return f"sqlite+aiosqlite:///{path}"

    @property
    def is_sqlite(self) -> bool:
        return self.database_url.startswith("sqlite")

    @property
    def should_seed_demo(self) -> bool:
        if self.ENABLE_DEMO_SEED is not None:
            return self.ENABLE_DEMO_SEED
        return self.ENVIRONMENT == "local" and self.ENABLE_DEMO_LOGIN

    @property
    def public_app_origin(self) -> str:
        return (self.PUBLIC_APP_URL or "http://localhost:8080").strip().rstrip("/")

    @property
    def google_oauth_enabled(self) -> bool:
        return bool(
            (self.GOOGLE_CLIENT_ID or "").strip() and (self.GOOGLE_CLIENT_SECRET or "").strip()
        )


settings = AppConfig()
