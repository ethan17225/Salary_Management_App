"""add paycheque_splits table for immutable split snapshots

Revision ID: 0006
Revises: 0005
Create Date: 2026-12-10 19:00:00

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0006"
down_revision: str | Sequence[str] | None = "0005"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "paycheque_splits",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("paycheque_id", sa.Integer(), nullable=False),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("rule_id", sa.Integer(), nullable=True),
        sa.Column("label", sa.Text(), nullable=False),
        sa.Column("category", sa.Text(), nullable=True),
        sa.Column("color", sa.Text(), nullable=False),
        sa.Column("weight_bps", sa.Integer(), nullable=True),
        sa.Column("amount_cents", sa.BigInteger(), nullable=False),
        sa.Column("sort_order", sa.Integer(), server_default="0", nullable=False),
        sa.Column("completed_at", sa.Text(), nullable=True),
        sa.CheckConstraint(
            "kind IN ('tax_reserve', 'bucket')",
            name=op.f("paycheque_splits_paycheque_split_kind_check"),
        ),
        sa.CheckConstraint(
            "length(trim(label)) BETWEEN 1 AND 50",
            name=op.f("paycheque_splits_paycheque_split_label_len_check"),
        ),
        sa.CheckConstraint(
            "category IS NULL OR category IN ('essentials', 'investments', 'savings', 'lifestyle')",
            name=op.f("paycheque_splits_paycheque_split_category_check"),
        ),
        sa.CheckConstraint(
            "color ~ '^#[0-9a-fA-F]{6}$'",
            name=op.f("paycheque_splits_paycheque_split_color_pg_check"),
        ),
        sa.CheckConstraint(
            "weight_bps IS NULL OR (weight_bps > 0 AND weight_bps <= 10000)",
            name=op.f("paycheque_splits_paycheque_split_weight_bps_check"),
        ),
        sa.CheckConstraint(
            "amount_cents >= 0",
            name=op.f("paycheque_splits_paycheque_split_amount_cents_check"),
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("paycheque_splits_user_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["paycheque_id"],
            ["paycheques.id"],
            name=op.f("paycheque_splits_paycheque_id_fkey"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["rule_id"],
            ["allocation_rules.id"],
            name=op.f("paycheque_splits_rule_id_fkey"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("paycheque_splits_pkey")),
    )
    op.create_index(
        "idx_paycheque_splits_paycheque_id",
        "paycheque_splits",
        ["paycheque_id"],
        unique=False,
    )
    op.create_index(
        "idx_paycheque_splits_user_completed",
        "paycheque_splits",
        ["user_id", "completed_at"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("idx_paycheque_splits_user_completed", table_name="paycheque_splits")
    op.drop_index("idx_paycheque_splits_paycheque_id", table_name="paycheque_splits")
    op.drop_table("paycheque_splits")
