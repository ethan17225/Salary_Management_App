"""paycheques.reimbursement_cents so non-taxable repayments can push net above gross

Revision ID: 0010
Revises: 0009
Create Date: 2026-12-10 23:00:00

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0010"
down_revision: str | Sequence[str] | None = "0009"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("paycheques", sa.Column("reimbursement_cents", sa.BigInteger(), nullable=True))
    op.create_check_constraint(
        op.f("paycheques_reimbursement_cents_check"),
        "paycheques",
        "reimbursement_cents IS NULL OR reimbursement_cents > 0",
    )
    op.drop_constraint(op.f("paycheques_gross_cents_check"), "paycheques", type_="check")
    op.create_check_constraint(
        op.f("paycheques_gross_cents_check"),
        "paycheques",
        "gross_cents IS NULL OR gross_cents + COALESCE(reimbursement_cents, 0) >= amount_cents",
    )


def downgrade() -> None:
    op.execute(
        "UPDATE paycheques SET gross_cents = NULL "
        "WHERE gross_cents IS NOT NULL AND gross_cents < amount_cents"
    )
    op.drop_constraint(op.f("paycheques_gross_cents_check"), "paycheques", type_="check")
    op.create_check_constraint(
        op.f("paycheques_gross_cents_check"),
        "paycheques",
        "gross_cents IS NULL OR gross_cents >= amount_cents",
    )
    op.drop_constraint(op.f("paycheques_reimbursement_cents_check"), "paycheques", type_="check")
    op.drop_column("paycheques", "reimbursement_cents")
