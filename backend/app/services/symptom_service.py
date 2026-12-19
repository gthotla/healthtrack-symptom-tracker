"""Service layer containing symptom business logic and 30-day trend aggregation."""

from collections import defaultdict
from datetime import date, datetime, timedelta, timezone

from app.core.exceptions import ValidationAppError
from app.repositories.symptom_repository import SymptomRepository
from app.schemas.symptom import (
    DailyTrendPointDTO,
    SymptomCreateDTO,
    SymptomCreatedResponseDTO,
    SymptomListResponseDTO,
    SymptomResponseDTO,
    SymptomTrendResponseDTO,
    SymptomTrendSummaryDTO,
    TrendDirection,
    normalize_patient_id,
)

TREND_DELTA_THRESHOLD = 0.5


def _safe_patient_id(raw_patient_id: str) -> str:
    try:
        return normalize_patient_id(raw_patient_id)
    except ValueError as exc:
        raise ValidationAppError(str(exc), code="INVALID_PATIENT_ID") from exc


def _compute_trend_direction(points: list[DailyTrendPointDTO]) -> TrendDirection:
    """Compare average severity in the first half vs second half of the trend window."""
    if len(points) < 2:
        return "insufficient_data"

    midpoint = len(points) // 2
    first_half = points[:midpoint]
    second_half = points[midpoint:]

    first_avg = sum(p.average_severity for p in first_half) / len(first_half)
    second_avg = sum(p.average_severity for p in second_half) / len(second_half)
    delta = second_avg - first_avg

    if delta <= -TREND_DELTA_THRESHOLD:
        return "improving"
    if delta >= TREND_DELTA_THRESHOLD:
        return "worsening"
    return "stable"


class SymptomService:
    """Coordinates validation, persistence, DTO mapping, and trend calculation."""

    def __init__(self, repository: SymptomRepository) -> None:
        self._repository = repository

    def create_symptom(self, dto: SymptomCreateDTO) -> SymptomCreatedResponseDTO:
        """Create a validated symptom log and wrap it in a response DTO."""
        entity = self._repository.create(
            patient_id=dto.patient_id,
            symptom_description=dto.symptom_description,
            severity=dto.severity,
            timestamp=dto.timestamp,
        )
        return SymptomCreatedResponseDTO(
            message="Symptom log recorded successfully.",
            data=SymptomResponseDTO.model_validate(entity),
        )

    def get_patient_symptoms(self, raw_patient_id: str) -> SymptomListResponseDTO:
        """Retrieve all symptom logs for a patient sorted ascending by timestamp."""
        patient_id = _safe_patient_id(raw_patient_id)
        entities = self._repository.list_by_patient(patient_id)
        items = [SymptomResponseDTO.model_validate(entity) for entity in entities]
        return SymptomListResponseDTO(patient_id=patient_id, count=len(items), items=items)

    def get_patient_trends(
        self,
        raw_patient_id: str,
        *,
        days: int = 30,
        now: datetime | None = None,
    ) -> SymptomTrendResponseDTO:
        """Compute daily average symptom severity across the last `days` days."""
        patient_id = _safe_patient_id(raw_patient_id)
        reference_now = now or datetime.now(timezone.utc)
        cutoff = reference_now - timedelta(days=days)

        entities = self._repository.list_by_patient_since(patient_id, cutoff)
        if not entities:
            return SymptomTrendResponseDTO(
                patient_id=patient_id,
                days=days,
                points=[],
                summary=SymptomTrendSummaryDTO(),
            )

        grouped: dict[date, list[int]] = defaultdict(list)
        peak_severity = -1
        peak_date: date | None = None
        severity_sum = 0

        for entity in entities:
            ts = entity.timestamp
            if ts.tzinfo is None:
                ts = ts.replace(tzinfo=timezone.utc)
            day = ts.astimezone(timezone.utc).date()
            grouped[day].append(entity.severity)
            severity_sum += entity.severity
            if entity.severity >= peak_severity:
                peak_severity = entity.severity
                peak_date = day

        points = [
            DailyTrendPointDTO(
                date=day,
                average_severity=round(sum(values) / len(values), 2),
                entry_count=len(values),
            )
            for day, values in sorted(grouped.items())
        ]

        summary = SymptomTrendSummaryDTO(
            overall_average=round(severity_sum / len(entities), 2),
            peak_severity=peak_severity,
            peak_date=peak_date,
            total_entries=len(entities),
            trend_direction=_compute_trend_direction(points),
        )
        return SymptomTrendResponseDTO(
            patient_id=patient_id,
            days=days,
            points=points,
            summary=summary,
        )
