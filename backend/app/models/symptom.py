"""ORM entity for patient symptom logs (Option A: single BCNF table)."""

from datetime import datetime, timezone
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, Index, SmallInteger, String, Text, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class SymptomLog(Base):
    """Stores a single timestamped symptom entry reported by a patient."""

    __tablename__ = "symptom_logs"
    __table_args__ = (
        CheckConstraint("severity >= 1 AND severity <= 10", name="ck_symptom_logs_severity_range"),
        CheckConstraint(
            "length(trim(symptom_description)) > 0",
            name="ck_symptom_logs_description_not_blank",
        ),
        CheckConstraint(
            "length(trim(patient_id)) > 0",
            name="ck_symptom_logs_patient_id_not_blank",
        ),
        Index("idx_symptom_logs_patient_timestamp", "patient_id", "timestamp"),
    )

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    patient_id: Mapped[str] = mapped_column(String(64), nullable=False)
    symptom_description: Mapped[str] = mapped_column(Text, nullable=False)
    severity: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
