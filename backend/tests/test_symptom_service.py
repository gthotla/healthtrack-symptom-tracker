"""Unit tests for SymptomService business logic and trend aggregation."""

from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.repositories.symptom_repository import SymptomRepository
from app.schemas.symptom import SymptomCreateDTO
from app.services.symptom_service import SymptomService


def test_trends_groups_by_day_and_computes_daily_average(db_session: Session) -> None:
    service = SymptomService(SymptomRepository(db_session))
    now = datetime(2026, 12, 19, 12, 0, tzinfo=timezone.utc)

    # Two entries on day -10 (avg = 6.0)
    service.create_symptom(
        SymptomCreateDTO(
            patient_id="PAT-AVG",
            symptom_description="Morning headache",
            severity=8,
            timestamp=now - timedelta(days=10, hours=3),
        )
    )
    service.create_symptom(
        SymptomCreateDTO(
            patient_id="PAT-AVG",
            symptom_description="Afternoon headache",
            severity=4,
            timestamp=now - timedelta(days=10, hours=1),
        )
    )
    # One entry on day -2 (avg = 2.0) -> improving trend
    service.create_symptom(
        SymptomCreateDTO(
            patient_id="PAT-AVG",
            symptom_description="Mild fatigue",
            severity=2,
            timestamp=now - timedelta(days=2),
        )
    )
    # One entry outside the 30-day window -> must be excluded
    service.create_symptom(
        SymptomCreateDTO(
            patient_id="PAT-AVG",
            symptom_description="Old entry",
            severity=10,
            timestamp=now - timedelta(days=45),
        )
    )

    result = service.get_patient_trends("PAT-AVG", days=30, now=now)

    assert len(result.points) == 2
    assert result.points[0].average_severity == 6.0
    assert result.points[0].entry_count == 2
    assert result.points[1].average_severity == 2.0
    assert result.points[1].entry_count == 1
    assert result.summary.total_entries == 3
    assert result.summary.peak_severity == 8
    assert result.summary.overall_average == round((8 + 4 + 2) / 3, 2)
    assert result.summary.trend_direction == "improving"


def test_trends_empty_patient_returns_clean_defaults(db_session: Session) -> None:
    service = SymptomService(SymptomRepository(db_session))
    result = service.get_patient_trends("UNKNOWN-PATIENT", days=30)

    assert result.points == []
    assert result.summary.total_entries == 0
    assert result.summary.overall_average is None
    assert result.summary.peak_severity is None
    assert result.summary.trend_direction == "insufficient_data"
