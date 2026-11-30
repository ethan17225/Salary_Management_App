from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from src.models import Base
from src.sources.constants import DEFAULT_SOURCE_COLOR, PaySchedule, SourceKind


class Source(Base):
    __tablename__ = "sources"
    __table_args__ = (
        CheckConstraint("kind IN ('job', 'government', 'other')", name="kind"),
        CheckConstraint("is_tax_withheld IN (0, 1)", name="is_tax_withheld"),
        CheckConstraint(
            "tax_reserve_bps >= 0 AND tax_reserve_bps <= 6000", name="tax_reserve_bps"
        ),
        CheckConstraint(
            "pay_schedule IN ('auto', 'weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular')",
            name="pay_schedule",
        ),
        UniqueConstraint("user_id", "name", name="sources_user_id_name_key"),
        Index("idx_sources_user_id", "user_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, default=1
    )
    name: Mapped[str] = mapped_column(Text(collation="NOCASE"), nullable=False)
    kind: Mapped[str] = mapped_column(Text, default=SourceKind.JOB.value, nullable=False)
    color: Mapped[str] = mapped_column(Text, default=DEFAULT_SOURCE_COLOR, nullable=False)
    archived: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_tax_withheld: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    tax_reserve_bps: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    pay_schedule: Mapped[str] = mapped_column(Text, default=PaySchedule.AUTO.value, nullable=False)


class SourceAlias(Base):
    __tablename__ = "source_aliases"
    __table_args__ = (
        CheckConstraint("length(trim(raw_name)) BETWEEN 1 AND 60", name="raw_name_len"),
        UniqueConstraint("user_id", "raw_name", name="source_aliases_user_id_raw_name_key"),
        Index("idx_source_aliases_user_id", "user_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, default=1
    )
    raw_name: Mapped[str] = mapped_column(Text(collation="NOCASE"), nullable=False)
    source_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("sources.id", ondelete="CASCADE"), nullable=False
    )
