"""initial postgresql schema

Revision ID: 0001
Revises:
Create Date: 2026-12-01 11:40:40.915227

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0001"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("email", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("password_hash", sa.Text(), nullable=False),
        sa.Column("created_at", sa.Text(), nullable=False),
        sa.CheckConstraint(
            "length(trim(email)) BETWEEN 3 AND 254 AND strpos(email, '@') > 1",
            name=op.f("users_user_email_pg_check"),
        ),
        sa.CheckConstraint(
            "length(trim(name)) BETWEEN 1 AND 80", name=op.f("users_user_name_check")
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("users_pkey")),
    )
    op.create_index(
        "uq_users_email_lower", "users", [sa.literal_column("lower(email)")], unique=True
    )

    op.create_table(
        "allocation_rules",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("category", sa.Text(), nullable=False),
        sa.Column("weight_bps", sa.Integer(), nullable=False),
        sa.Column("color", sa.Text(), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False),
        sa.Column("active", sa.Integer(), nullable=False),
        sa.CheckConstraint(
            "category IN ('essentials', 'investments', 'savings', 'lifestyle')",
            name=op.f("allocation_rules_category_check"),
        ),
        sa.CheckConstraint(
            "color ~ '^#[0-9a-fA-F]{6}$'",
            name=op.f("allocation_rules_color_pg_check"),
        ),
        sa.CheckConstraint("active IN (0, 1)", name=op.f("allocation_rules_active_check")),
        sa.CheckConstraint(
            "length(trim(name)) BETWEEN 1 AND 50",
            name=op.f("allocation_rules_name_len_check"),
        ),
        sa.CheckConstraint(
            "weight_bps > 0 AND weight_bps <= 10000",
            name=op.f("allocation_rules_weight_bps_check"),
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("allocation_rules_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("allocation_rules_pkey")),
    )
    op.create_index("idx_allocation_rules_user_id", "allocation_rules", ["user_id"], unique=False)
    op.create_index(
        "uq_allocation_rules_user_id_lower_name",
        "allocation_rules",
        ["user_id", sa.literal_column("lower(name)")],
        unique=True,
    )

    op.create_table(
        "import_pipeline_logs",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.Text(), nullable=False),
        sa.Column("stage", sa.Text(), nullable=False),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column("parse_log_id", sa.Integer(), nullable=True),
        sa.Column("filename", sa.Text(), nullable=True),
        sa.Column("file_size_bytes", sa.BigInteger(), nullable=True),
        sa.Column("file_sha256", sa.Text(), nullable=True),
        sa.Column("detected_mime", sa.Text(), nullable=True),
        sa.Column("ocr_runtime", sa.Text(), nullable=True),
        sa.Column("vision_model", sa.Text(), nullable=True),
        sa.Column("parser_used", sa.Text(), nullable=True),
        sa.Column("used_llm_fallback", sa.Integer(), nullable=False),
        sa.Column("duration_ms", sa.Integer(), nullable=False),
        sa.Column("row_count", sa.Integer(), nullable=False),
        sa.Column("warning_count", sa.Integer(), nullable=False),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("steps_json", sa.Text(), nullable=False),
        sa.Column("response_json", sa.Text(), nullable=True),
        sa.CheckConstraint(
            "parser_used IS NULL OR parser_used IN ('tabular', 'pdf_text', 'vision', 'ocr')",
            name=op.f("import_pipeline_logs_import_log_parser_used_check"),
        ),
        sa.CheckConstraint(
            "stage IN ('parse', 'import')",
            name=op.f("import_pipeline_logs_import_log_stage_check"),
        ),
        sa.CheckConstraint(
            "status IN ('ok', 'error')",
            name=op.f("import_pipeline_logs_import_log_status_check"),
        ),
        sa.CheckConstraint(
            "duration_ms >= 0",
            name=op.f("import_pipeline_logs_import_log_duration_ms_check"),
        ),
        sa.CheckConstraint(
            "file_size_bytes IS NULL OR file_size_bytes >= 0",
            name=op.f("import_pipeline_logs_import_log_file_size_check"),
        ),
        sa.CheckConstraint(
            "row_count >= 0",
            name=op.f("import_pipeline_logs_import_log_row_count_check"),
        ),
        sa.CheckConstraint(
            "used_llm_fallback IN (0, 1)",
            name=op.f("import_pipeline_logs_import_log_used_llm_check"),
        ),
        sa.CheckConstraint(
            "warning_count >= 0",
            name=op.f("import_pipeline_logs_import_log_warning_count_check"),
        ),
        sa.ForeignKeyConstraint(
            ["parse_log_id"],
            ["import_pipeline_logs.id"],
            name=op.f("import_pipeline_logs_parse_log_id_fkey"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("import_pipeline_logs_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("import_pipeline_logs_pkey")),
    )
    op.create_index(
        "idx_import_pipeline_logs_created_at",
        "import_pipeline_logs",
        ["created_at"],
        unique=False,
    )
    op.create_index(
        "idx_import_pipeline_logs_parse_log_id",
        "import_pipeline_logs",
        ["parse_log_id"],
        unique=False,
        sqlite_where=sa.text("parse_log_id IS NOT NULL"),
        postgresql_where=sa.text("parse_log_id IS NOT NULL"),
    )
    op.create_index(
        "idx_import_pipeline_logs_stage_status",
        "import_pipeline_logs",
        ["stage", "status"],
        unique=False,
    )
    op.create_index(
        "idx_import_pipeline_logs_user_id_id",
        "import_pipeline_logs",
        ["user_id", "id"],
        unique=False,
    )

    op.create_table(
        "settings",
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("key", sa.Text(), nullable=False),
        sa.Column("value", sa.Text(), nullable=False),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("settings_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("user_id", "key", name=op.f("settings_pkey")),
    )

    op.create_table(
        "sources",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("color", sa.Text(), nullable=False),
        sa.Column("archived", sa.Integer(), nullable=False),
        sa.Column("is_tax_withheld", sa.Integer(), nullable=False),
        sa.Column("tax_reserve_bps", sa.Integer(), nullable=False),
        sa.Column("pay_schedule", sa.Text(), nullable=False),
        sa.CheckConstraint(
            "kind IN ('job', 'government', 'other')", name=op.f("sources_kind_check")
        ),
        sa.CheckConstraint(
            "pay_schedule IN ('auto', 'weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular')",
            name=op.f("sources_pay_schedule_check"),
        ),
        sa.CheckConstraint(
            "is_tax_withheld IN (0, 1)", name=op.f("sources_is_tax_withheld_check")
        ),
        sa.CheckConstraint(
            "tax_reserve_bps >= 0 AND tax_reserve_bps <= 6000",
            name=op.f("sources_tax_reserve_bps_check"),
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("sources_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("sources_pkey")),
    )
    op.create_index("idx_sources_user_id", "sources", ["user_id"], unique=False)
    op.create_index(
        "uq_sources_user_id_lower_name",
        "sources",
        ["user_id", sa.literal_column("lower(name)")],
        unique=True,
    )

    op.create_table(
        "paycheques",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("source_id", sa.Integer(), nullable=False),
        sa.Column("paid_on", sa.Text(), nullable=False),
        sa.Column("amount_cents", sa.BigInteger(), nullable=False),
        sa.Column("gross_cents", sa.BigInteger(), nullable=True),
        sa.Column("tax_cents", sa.BigInteger(), nullable=True),
        sa.Column("deductions_cents", sa.BigInteger(), nullable=True),
        sa.Column("hours", sa.Float(), nullable=True),
        sa.Column("note", sa.Text(), nullable=False),
        sa.Column("import_hash", sa.Text(), nullable=True),
        sa.CheckConstraint(
            r"paid_on ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'",
            name=op.f("paycheques_paid_on_pg_check"),
        ),
        sa.CheckConstraint("amount_cents > 0", name=op.f("paycheques_amount_cents_check")),
        sa.CheckConstraint(
            "deductions_cents IS NULL OR deductions_cents >= 0",
            name=op.f("paycheques_deductions_cents_check"),
        ),
        sa.CheckConstraint(
            "gross_cents IS NULL OR gross_cents >= amount_cents",
            name=op.f("paycheques_gross_cents_check"),
        ),
        sa.CheckConstraint("hours IS NULL OR hours > 0", name=op.f("paycheques_hours_check")),
        sa.CheckConstraint(
            "tax_cents IS NULL OR tax_cents >= 0",
            name=op.f("paycheques_tax_cents_check"),
        ),
        sa.ForeignKeyConstraint(
            ["source_id"],
            ["sources.id"],
            name=op.f("paycheques_source_id_fkey"),
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("paycheques_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("paycheques_pkey")),
    )
    op.create_index(
        "idx_paycheques_import_hash",
        "paycheques",
        ["import_hash"],
        unique=True,
        sqlite_where=sa.text("import_hash IS NOT NULL"),
        postgresql_where=sa.text("import_hash IS NOT NULL"),
    )
    op.create_index(
        "idx_paycheques_user_id_paid_on", "paycheques", ["user_id", "paid_on"], unique=False
    )
    op.create_index("paycheques_paid_on", "paycheques", ["paid_on"], unique=False)
    op.create_index(
        "paycheques_source_id_paid_on", "paycheques", ["source_id", "paid_on"], unique=False
    )

    op.create_table(
        "source_aliases",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("raw_name", sa.Text(), nullable=False),
        sa.Column("source_id", sa.Integer(), nullable=False),
        sa.CheckConstraint(
            "length(trim(raw_name)) BETWEEN 1 AND 60",
            name=op.f("source_aliases_raw_name_len_check"),
        ),
        sa.ForeignKeyConstraint(
            ["source_id"],
            ["sources.id"],
            name=op.f("source_aliases_source_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("source_aliases_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("source_aliases_pkey")),
    )
    op.create_index("idx_source_aliases_user_id", "source_aliases", ["user_id"], unique=False)
    op.create_index(
        "uq_source_aliases_user_id_lower_raw_name",
        "source_aliases",
        ["user_id", sa.literal_column("lower(raw_name)")],
        unique=True,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index("uq_source_aliases_user_id_lower_raw_name", table_name="source_aliases")
    op.drop_index("idx_source_aliases_user_id", table_name="source_aliases")
    op.drop_table("source_aliases")
    op.drop_index("paycheques_source_id_paid_on", table_name="paycheques")
    op.drop_index("paycheques_paid_on", table_name="paycheques")
    op.drop_index("idx_paycheques_user_id_paid_on", table_name="paycheques")
    op.drop_index(
        "idx_paycheques_import_hash",
        table_name="paycheques",
        sqlite_where=sa.text("import_hash IS NOT NULL"),
        postgresql_where=sa.text("import_hash IS NOT NULL"),
    )
    op.drop_table("paycheques")
    op.drop_index("uq_sources_user_id_lower_name", table_name="sources")
    op.drop_index("idx_sources_user_id", table_name="sources")
    op.drop_table("sources")
    op.drop_table("settings")
    op.drop_index("idx_import_pipeline_logs_user_id_id", table_name="import_pipeline_logs")
    op.drop_index("idx_import_pipeline_logs_stage_status", table_name="import_pipeline_logs")
    op.drop_index(
        "idx_import_pipeline_logs_parse_log_id",
        table_name="import_pipeline_logs",
        sqlite_where=sa.text("parse_log_id IS NOT NULL"),
        postgresql_where=sa.text("parse_log_id IS NOT NULL"),
    )
    op.drop_index("idx_import_pipeline_logs_created_at", table_name="import_pipeline_logs")
    op.drop_table("import_pipeline_logs")
    op.drop_index("uq_allocation_rules_user_id_lower_name", table_name="allocation_rules")
    op.drop_index("idx_allocation_rules_user_id", table_name="allocation_rules")
    op.drop_table("allocation_rules")
    op.drop_index("uq_users_email_lower", table_name="users")
    op.drop_table("users")
