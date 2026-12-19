"""Idempotent seed script inserting realistic sample symptom logs over the last 30 days."""

import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy import select

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.database import SessionLocal  # noqa: E402
from app.models.symptom import SymptomLog  # noqa: E402


def build_sample_logs() -> list[dict[str, object]]:
    """Build deterministic sample entries spanning the last 28 days."""
    now = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
    return [
        # PAT-001: 10 logs across unique timestamps showing mild improvement trend
        {"patient_id": "PAT-001", "days_ago": 27, "hour": 9, "severity": 8, "desc": "Severe tension headache after waking up"},
        {"patient_id": "PAT-001", "days_ago": 24, "hour": 14, "severity": 7, "desc": "Throbbing migraine behind left eye"},
        {"patient_id": "PAT-001", "days_ago": 21, "hour": 11, "severity": 7, "desc": "Light sensitivity and neck stiffness"},
        {"patient_id": "PAT-001", "days_ago": 18, "hour": 16, "severity": 6, "desc": "Moderate fatigue and dull headache"},
        {"patient_id": "PAT-001", "days_ago": 14, "hour": 10, "severity": 5, "desc": "Mild sinus pressure in the morning"},
        {"patient_id": "PAT-001", "days_ago": 14, "hour": 18, "severity": 6, "desc": "Evening eye strain after screen work"},
        {"patient_id": "PAT-001", "days_ago": 10, "hour": 9, "severity": 4, "desc": "Slight headache resolved after hydration"},
        {"patient_id": "PAT-001", "days_ago": 7, "hour": 15, "severity": 4, "desc": "Occasional dizziness when standing quickly"},
        {"patient_id": "PAT-001", "days_ago": 3, "hour": 12, "severity": 3, "desc": "Minor tension around temples"},
        {"patient_id": "PAT-001", "days_ago": 1, "hour": 10, "severity": 2, "desc": "Very mild morning grogginess"},
        # PAT-002: 5 logs across unique timestamps showing worsening cough
        {"patient_id": "PAT-002", "days_ago": 12, "hour": 8, "severity": 2, "desc": "Occasional dry throat tickle"},
        {"patient_id": "PAT-002", "days_ago": 9, "hour": 20, "severity": 4, "desc": "Dry cough before sleep"},
        {"patient_id": "PAT-002", "days_ago": 6, "hour": 7, "severity": 5, "desc": "Persistent morning cough"},
        {"patient_id": "PAT-002", "days_ago": 3, "hour": 21, "severity": 6, "desc": "Frequent coughing interrupting sleep"},
        {"patient_id": "PAT-002", "days_ago": 1, "hour": 9, "severity": 7, "desc": "Shortness of breath after light stairs"},
    ]


def seed() -> None:
    """Insert sample rows only if the table has no records for each seeded patient."""
    now = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
    with SessionLocal() as db:
        inserted = 0
        for row in build_sample_logs():
            patient_id = str(row["patient_id"])
            desc = str(row["desc"])
            exists = db.execute(
                select(SymptomLog.id).where(
                    SymptomLog.patient_id == patient_id,
                    SymptomLog.symptom_description == desc,
                )
            ).first()
            if exists is not None:
                continue

            ts = (now - timedelta(days=int(row["days_ago"]))).replace(hour=int(row["hour"]))
            db.add(
                SymptomLog(
                    patient_id=patient_id,
                    symptom_description=desc,
                    severity=int(row["severity"]),
                    timestamp=ts,
                )
            )
            inserted += 1

        db.commit()
        print(f"Seed complete: inserted {inserted} symptom log(s).")


if __name__ == "__main__":
    seed()
