"""add user roles, activation, token_version, app_settings, and audit_logs

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-03 16:30:00

"""

import os
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0005"
down_revision: str | Sequence[str] | None = "0004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("role", sa.Text(), nullable=False, server_default="USER"),
    )
    op.add_column(
        "users",
        sa.Column("is_active", sa.Integer(), nullable=False, server_default="1"),
    )
    op.add_column(
        "users",
        sa.Column("token_version", sa.Integer(), nullable=False, server_default="1"),
    )
    op.add_column(
        "users",
        sa.Column("last_login_at", sa.Text(), nullable=True),
    )

    op.create_check_constraint(
        op.f("users_user_role_check"),
        "users",
        "role IN ('USER', 'DEVELOPER', 'ADMIN')",
    )
    op.create_check_constraint(
        op.f("users_user_is_active_check"),
        "users",
        "is_active IN (0, 1)",
    )
    op.create_check_constraint(
        op.f("users_user_token_version_check"),
        "users",
        "token_version >= 1",
    )
    op.create_index("idx_users_role", "users", ["role"], unique=False)

    op.create_table(
        "app_settings",
        sa.Column("key", sa.Text(), nullable=False),
        sa.Column("value", sa.Text(), nullable=False),
        sa.Column("updated_at", sa.Text(), nullable=False),
        sa.Column("updated_by", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(
            ["updated_by"],
            ["users.id"],
            name=op.f("app_settings_updated_by_fkey"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("key", name=op.f("app_settings_pkey")),
    )

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("created_at", sa.Text(), nullable=False),
        sa.Column("actor_user_id", sa.Integer(), nullable=True),
        sa.Column("actor_email", sa.Text(), nullable=False),
        sa.Column("actor_role", sa.Text(), nullable=False),
        sa.Column("action", sa.Text(), nullable=False),
        sa.Column("target_type", sa.Text(), nullable=False),
        sa.Column("target_id", sa.Text(), nullable=True),
        sa.Column("summary", sa.Text(), nullable=False),
        sa.Column("details_json", sa.Text(), nullable=False, server_default="{}"),
        sa.ForeignKeyConstraint(
            ["actor_user_id"],
            ["users.id"],
            name=op.f("audit_logs_actor_user_id_fkey"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("audit_logs_pkey")),
    )
    op.create_index("idx_audit_logs_created_at", "audit_logs", ["created_at"], unique=False)
    op.create_index(
        "idx_audit_logs_actor_user_id", "audit_logs", ["actor_user_id"], unique=False
    )
    op.create_index("idx_audit_logs_action", "audit_logs", ["action"], unique=False)

    # Opt-in owner role & primary developer email migration for private deployments
    if os.getenv("BOOTSTRAP_OWNER_EMAILS") == "1":
        op.execute(
            "UPDATE users SET role = 'ADMIN' WHERE lower(email) = 'thehai.nguyen.dev@gmail.com'"
        )
        op.execute(
            """
            UPDATE users
            SET email = 'ethannguyen17225@gmail.com', role = 'DEVELOPER'
            WHERE lower(email) = 'demo@payday.local'
              AND NOT EXISTS (
                  SELECT 1 FROM users WHERE lower(email) = 'ethannguyen17225@gmail.com'
              )
            """
        )
        op.execute(
            "UPDATE users SET role = 'DEVELOPER' WHERE lower(email) = 'ethannguyen17225@gmail.com'"
        )
        op.execute("UPDATE users SET role = 'USER' WHERE lower(email) = 'alex@payday.local'")


def downgrade() -> None:
    op.drop_index("idx_audit_logs_action", table_name="audit_logs")
    op.drop_index("idx_audit_logs_actor_user_id", table_name="audit_logs")
    op.drop_index("idx_audit_logs_created_at", table_name="audit_logs")
    op.drop_table("audit_logs")
    op.drop_table("app_settings")

    op.drop_index("idx_users_role", table_name="users")
    op.drop_constraint(op.f("users_user_token_version_check"), "users", type_="check")
    op.drop_constraint(op.f("users_user_is_active_check"), "users", type_="check")
    op.drop_constraint(op.f("users_user_role_check"), "users", type_="check")
    op.drop_column("users", "last_login_at")
    op.drop_column("users", "token_version")
    op.drop_column("users", "is_active")
    op.drop_column("users", "role")
