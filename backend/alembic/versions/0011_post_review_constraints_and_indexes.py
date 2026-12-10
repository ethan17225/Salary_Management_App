"""scope allocation rule unique names and tighten reimbursement check

Revision ID: 0011
Revises: 0010
Create Date: 2026-12-10 23:45:00

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0011"
down_revision: str | Sequence[str] | None = "0010"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.drop_index("uq_allocation_rules_user_id_lower_name", table_name="allocation_rules")
    op.create_index(
        "uq_allocation_rules_user_scope_lower_name",
        "allocation_rules",
        ["user_id", sa.text("coalesce(source_id, 0)"), sa.text("lower(name)")],
        unique=True,
    )
    op.drop_constraint(op.f("paycheques_reimbursement_cents_check"), "paycheques", type_="check")
    op.create_check_constraint(
        op.f("paycheques_reimbursement_cents_check"),
        "paycheques",
        "reimbursement_cents IS NULL OR "
        "(reimbursement_cents > 0 AND reimbursement_cents < amount_cents)",
    )


def downgrade() -> None:
    op.drop_constraint(op.f("paycheques_reimbursement_cents_check"), "paycheques", type_="check")
    op.create_check_constraint(
        op.f("paycheques_reimbursement_cents_check"),
        "paycheques",
        "reimbursement_cents IS NULL OR reimbursement_cents > 0",
    )
    op.drop_index("uq_allocation_rules_user_scope_lower_name", table_name="allocation_rules")
    op.create_index(
        "uq_allocation_rules_user_id_lower_name",
        "allocation_rules",
        ["user_id", sa.text("lower(name)")],
        unique=True,
    )
