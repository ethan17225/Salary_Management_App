from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from src.auth.constants import UserRole
from src.models import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(Text, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    role: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=UserRole.USER.value,
        server_default=UserRole.USER.value,
    )
    is_active: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1, server_default="1"
    )
    token_version: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1, server_default="1"
    )
    last_login_at: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[str] = mapped_column(Text, nullable=False)

    @property
    def has_password(self) -> bool:
        return bool(self.password_hash)

    __table_args__ = (
        CheckConstraint(
            "length(trim(email)) BETWEEN 3 AND 254 AND instr(email, '@') > 1",
            name="user_email",
        ).ddl_if(dialect="sqlite"),
        CheckConstraint(
            "length(trim(email)) BETWEEN 3 AND 254 AND strpos(email, '@') > 1",
            name="user_email_pg",
        ).ddl_if(dialect="postgresql"),
        CheckConstraint("length(trim(name)) BETWEEN 1 AND 80", name="user_name"),
        CheckConstraint("role IN ('USER', 'DEVELOPER', 'ADMIN')", name="user_role"),
        CheckConstraint("is_active IN (0, 1)", name="user_is_active"),
        CheckConstraint("token_version >= 1", name="user_token_version"),
        Index("uq_users_email_lower", func.lower(email), unique=True),
        Index("idx_users_role", "role"),
    )


class UserIdentity(Base):
    __tablename__ = "user_identities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    provider: Mapped[str] = mapped_column(Text, nullable=False)
    provider_subject: Mapped[str] = mapped_column(Text, nullable=False)
    email: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[str] = mapped_column(Text, nullable=False)

    __table_args__ = (
        CheckConstraint("provider = 'google'", name="user_identity_provider"),
        CheckConstraint("length(trim(provider_subject)) >= 1", name="user_identity_subject"),
        UniqueConstraint(
            "provider", "provider_subject", name="uq_user_identities_provider_subject"
        ),
        Index("idx_user_identities_user_id", "user_id"),
    )


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    token_hash: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    expires_at: Mapped[str] = mapped_column(Text, nullable=False)
    used_at: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[str] = mapped_column(Text, nullable=False)

    __table_args__ = (Index("idx_password_reset_tokens_user_id", "user_id"),)
