from sqlalchemy import CheckConstraint, Index, Integer, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from src.models import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(Text, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[str] = mapped_column(Text, nullable=False)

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
