"""Repository encapsulating SQLAlchemy queries for SymptomLog."""

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.symptom import SymptomLog


class SymptomRepository:
    """Pure data access layer for `symptom_logs`."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def create(
        self,
        *,
        patient_id: str,
        symptom_description: str,
        severity: int,
        timestamp: datetime,
    ) -> SymptomLog:
        """Persist a new symptom log and return the refreshed entity."""
        entity = SymptomLog(
            patient_id=patient_id,
            symptom_description=symptom_description,
            severity=severity,
            timestamp=timestamp,
        )
        self._db.add(entity)
        self._db.commit()
        self._db.refresh(entity)
        return entity

    def list_by_patient(self, patient_id: str) -> list[SymptomLog]:
        """Return all symptom logs for a patient sorted ascending by timestamp."""
        stmt = (
            select(SymptomLog)
            .where(SymptomLog.patient_id == patient_id)
            .order_by(SymptomLog.timestamp.asc(), SymptomLog.created_at.asc())
        )
        return list(self._db.scalars(stmt).all())

    def list_by_patient_since(self, patient_id: str, since: datetime) -> list[SymptomLog]:
        """Return a patient's symptom logs from `since` onward sorted ascending."""
        stmt = (
            select(SymptomLog)
            .where(SymptomLog.patient_id == patient_id, SymptomLog.timestamp >= since)
            .order_by(SymptomLog.timestamp.asc(), SymptomLog.created_at.asc())
        )
        return list(self._db.scalars(stmt).all())
