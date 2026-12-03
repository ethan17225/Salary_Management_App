from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from src.models import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(Text, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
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
        Index("uq_users_email_lower", func.lower(email), unique=True),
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
