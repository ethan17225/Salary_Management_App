"""narrow user_identities provider constraint to google only

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-03 14:07:00

"""

from collections.abc import Sequence

from alembic import op

revision: str = "0004"
down_revision: str | Sequence[str] | None = "0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("DELETE FROM user_identities WHERE provider <> 'google'")
    op.drop_constraint(
        op.f("user_identities_user_identity_provider_check"),
        "user_identities",
        type_="check",
    )
    op.create_check_constraint(
        op.f("user_identities_user_identity_provider_check"),
        "user_identities",
        "provider = 'google'",
    )


def downgrade() -> None:
    op.drop_constraint(
        op.f("user_identities_user_identity_provider_check"),
        "user_identities",
        type_="check",
    )
    op.create_check_constraint(
        op.f("user_identities_user_identity_provider_check"),
        "user_identities",
        "provider IN ('google', 'apple')",
    )
