"""Create symptom_logs table with constraints and composite index.

Revision ID: 0001_create_symptom_logs
Revises:
Create Date: 2026-12-19
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001_create_symptom_logs"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "symptom_logs",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("patient_id", sa.String(length=64), nullable=False),
        sa.Column("symptom_description", sa.Text(), nullable=False),
        sa.Column("severity", sa.SmallInteger(), nullable=False),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("severity >= 1 AND severity <= 10", name="ck_symptom_logs_severity_range"),
        sa.CheckConstraint(
            "length(trim(symptom_description)) > 0",
            name="ck_symptom_logs_description_not_blank",
        ),
        sa.CheckConstraint(
            "length(trim(patient_id)) > 0",
            name="ck_symptom_logs_patient_id_not_blank",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "idx_symptom_logs_patient_timestamp",
        "symptom_logs",
        ["patient_id", "timestamp"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("idx_symptom_logs_patient_timestamp", table_name="symptom_logs")
    op.drop_table("symptom_logs")
