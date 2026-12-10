"""add paycheques.import_log_id FK for import batch undo

Revision ID: 0007
Revises: 0006
Create Date: 2026-12-10 19:20:00

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0007"
down_revision: str | Sequence[str] | None = "0006"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("paycheques", sa.Column("import_log_id", sa.Integer(), nullable=True))
    op.create_foreign_key(
        "fk_paycheques_import_log_id_import_pipeline_logs",
        "paycheques",
        "import_pipeline_logs",
        ["import_log_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_index("idx_paycheques_import_log_id", "paycheques", ["import_log_id"])


def downgrade() -> None:
    op.drop_index("idx_paycheques_import_log_id", table_name="paycheques")
    op.drop_constraint(
        "fk_paycheques_import_log_id_import_pipeline_logs",
        "paycheques",
        type_="foreignkey",
    )
    op.drop_column("paycheques", "import_log_id")
