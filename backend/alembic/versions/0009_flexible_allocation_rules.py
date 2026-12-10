"""fixed-dollar and per-source allocation rules

Revision ID: 0009
Revises: 0008
Create Date: 2026-12-10 22:00:00

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0009"
down_revision: str | Sequence[str] | None = "0008"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("allocation_rules", sa.Column("fixed_cents", sa.BigInteger(), nullable=True))
    op.add_column("allocation_rules", sa.Column("source_id", sa.Integer(), nullable=True))
    op.create_foreign_key(
        op.f("allocation_rules_source_id_fkey"),
        "allocation_rules",
        "sources",
        ["source_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index("idx_allocation_rules_source_id", "allocation_rules", ["source_id"])
    op.alter_column("allocation_rules", "weight_bps", existing_type=sa.Integer(), nullable=True)
    op.alter_column("allocation_rules", "sort_order", server_default="0")
    op.alter_column("allocation_rules", "active", server_default="1")
    op.drop_constraint(op.f("allocation_rules_weight_bps_check"), "allocation_rules", type_="check")
    op.create_check_constraint(
        op.f("allocation_rules_weight_bps_check"),
        "allocation_rules",
        "weight_bps IS NULL OR (weight_bps > 0 AND weight_bps <= 10000)",
    )
    op.create_check_constraint(
        op.f("allocation_rules_fixed_cents_check"),
        "allocation_rules",
        "fixed_cents IS NULL OR fixed_cents > 0",
    )
    op.create_check_constraint(
        op.f("allocation_rules_weight_or_fixed_check"),
        "allocation_rules",
        "(weight_bps IS NULL) <> (fixed_cents IS NULL)",
    )


def downgrade() -> None:
    op.execute("DELETE FROM allocation_rules WHERE weight_bps IS NULL OR source_id IS NOT NULL")
    op.drop_constraint(op.f("allocation_rules_weight_or_fixed_check"), "allocation_rules", type_="check")
    op.drop_constraint(op.f("allocation_rules_fixed_cents_check"), "allocation_rules", type_="check")
    op.drop_constraint(op.f("allocation_rules_weight_bps_check"), "allocation_rules", type_="check")
    op.create_check_constraint(
        op.f("allocation_rules_weight_bps_check"),
        "allocation_rules",
        "weight_bps > 0 AND weight_bps <= 10000",
    )
    op.alter_column("allocation_rules", "weight_bps", existing_type=sa.Integer(), nullable=False)
    op.drop_index("idx_allocation_rules_source_id", table_name="allocation_rules")
    op.drop_constraint(
        op.f("allocation_rules_source_id_fkey"), "allocation_rules", type_="foreignkey"
    )
    op.drop_column("allocation_rules", "source_id")
    op.drop_column("allocation_rules", "fixed_cents")
