from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column

from src.models import Base


class BenchmarkRun(Base):
    __tablename__ = "benchmark_runs"
    __table_args__ = (
        CheckConstraint("status IN ('running', 'ok', 'error')", name="benchmark_status"),
        CheckConstraint(
            "docs_clean >= 0 AND docs_clean <= sample_count", name="benchmark_docs_clean"
        ),
        CheckConstraint(
            "field_correct >= 0 AND field_correct <= field_total", name="benchmark_fields"
        ),
        CheckConstraint("duration_ms >= 0", name="benchmark_duration_ms"),
        Index("idx_benchmark_runs_user_id_id", "user_id", "id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    created_at: Mapped[str] = mapped_column(Text, nullable=False)
    finished_at: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(Text, nullable=False)
    label: Mapped[str | None] = mapped_column(Text, nullable=True)
    ocr_runtime: Mapped[str | None] = mapped_column(Text, nullable=True)
    vision_model: Mapped[str | None] = mapped_column(Text, nullable=True)
    prompt_sha256: Mapped[str | None] = mapped_column(Text, nullable=True)
    sample_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    docs_clean: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    field_total: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    field_correct: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    duration_ms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    results_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
