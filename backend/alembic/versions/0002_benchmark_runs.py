"""benchmark runs and benchmark-tagged import logs

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-01 15:30:00

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0002"
down_revision: str | Sequence[str] | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "benchmark_runs",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.Text(), nullable=False),
        sa.Column("finished_at", sa.Text(), nullable=True),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column("label", sa.Text(), nullable=True),
        sa.Column("ocr_runtime", sa.Text(), nullable=True),
        sa.Column("vision_model", sa.Text(), nullable=True),
        sa.Column("prompt_sha256", sa.Text(), nullable=True),
        sa.Column("sample_count", sa.Integer(), nullable=False),
        sa.Column("docs_clean", sa.Integer(), nullable=False),
        sa.Column("field_total", sa.Integer(), nullable=False),
        sa.Column("field_correct", sa.Integer(), nullable=False),
        sa.Column("duration_ms", sa.Integer(), nullable=False),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("results_json", sa.Text(), nullable=False),
        sa.CheckConstraint(
            "status IN ('running', 'ok', 'error')",
            name=op.f("benchmark_runs_benchmark_status_check"),
        ),
        sa.CheckConstraint(
            "docs_clean >= 0 AND docs_clean <= sample_count",
            name=op.f("benchmark_runs_benchmark_docs_clean_check"),
        ),
        sa.CheckConstraint(
            "field_correct >= 0 AND field_correct <= field_total",
            name=op.f("benchmark_runs_benchmark_fields_check"),
        ),
        sa.CheckConstraint(
            "duration_ms >= 0", name=op.f("benchmark_runs_benchmark_duration_ms_check")
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("benchmark_runs_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("benchmark_runs_pkey")),
    )
    op.create_index(
        "idx_benchmark_runs_user_id_id", "benchmark_runs", ["user_id", "id"], unique=False
    )

    op.add_column(
        "import_pipeline_logs", sa.Column("benchmark_run_id", sa.Integer(), nullable=True)
    )
    op.create_foreign_key(
        op.f("import_pipeline_logs_benchmark_run_id_fkey"),
        "import_pipeline_logs",
        "benchmark_runs",
        ["benchmark_run_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index(
        "idx_import_pipeline_logs_benchmark_run_id",
        "import_pipeline_logs",
        ["benchmark_run_id"],
        unique=False,
        postgresql_where=sa.text("benchmark_run_id IS NOT NULL"),
    )


def downgrade() -> None:
    op.drop_index("idx_import_pipeline_logs_benchmark_run_id", table_name="import_pipeline_logs")
    op.drop_constraint(
        op.f("import_pipeline_logs_benchmark_run_id_fkey"),
        "import_pipeline_logs",
        type_="foreignkey",
    )
    op.drop_column("import_pipeline_logs", "benchmark_run_id")
    op.drop_index("idx_benchmark_runs_user_id_id", table_name="benchmark_runs")
    op.drop_table("benchmark_runs")
