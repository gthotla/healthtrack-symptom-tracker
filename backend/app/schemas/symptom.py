"""DTOs for creating, returning, and summarizing patient symptom logs."""

from datetime import date, datetime, timezone
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

PATIENT_ID_MAX_LENGTH = 64
DESCRIPTION_MAX_LENGTH = 1000


def normalize_patient_id(value: str) -> str:
    """Trim whitespace and reject blank patient identifiers."""
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("patient_id must not be empty.")
    if len(cleaned) > PATIENT_ID_MAX_LENGTH:
        raise ValueError(f"patient_id must be at most {PATIENT_ID_MAX_LENGTH} characters.")
    if any(ch.isspace() for ch in cleaned):
        raise ValueError("patient_id must not contain whitespace.")
    return cleaned


class SymptomCreateDTO(BaseModel):
    """Input DTO for submitting a new patient symptom entry."""

    model_config = ConfigDict(str_strip_whitespace=True)

    patient_id: str = Field(
        ...,
        min_length=1,
        max_length=PATIENT_ID_MAX_LENGTH,
        description="Patient identifier (e.g., PAT-001).",
        examples=["PAT-001"],
    )
    symptom_description: str = Field(
        ...,
        min_length=1,
        max_length=DESCRIPTION_MAX_LENGTH,
        description="Non-empty description of the symptom.",
        examples=["Mild frontal headache after screen time"],
    )
    severity: int = Field(
        ...,
        ge=1,
        le=10,
        strict=True,
        description="Symptom severity on an integer scale from 1 (mild) to 10 (severe).",
        examples=[6],
    )
    timestamp: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        description="ISO-8601 timestamp when the symptom occurred.",
        examples=["2026-12-19T10:30:00Z"],
    )

    @field_validator("patient_id")
    @classmethod
    def validate_patient_id(cls, value: str) -> str:
        return normalize_patient_id(value)

    @field_validator("symptom_description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("symptom_description must not be empty.")
        return cleaned

    @field_validator("timestamp")
    @classmethod
    def ensure_timezone_aware(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)


class SymptomResponseDTO(BaseModel):
    """Output DTO representing a persisted symptom log entry."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    patient_id: str
    symptom_description: str
    severity: int
    timestamp: datetime
    created_at: datetime


class SymptomCreatedResponseDTO(BaseModel):
    """Response DTO returned on successful symptom creation."""

    message: str
    data: SymptomResponseDTO


class SymptomListResponseDTO(BaseModel):
    """Response DTO wrapping a patient's symptom logs sorted ascending by timestamp."""

    patient_id: str
    count: int
    items: list[SymptomResponseDTO]


class DailyTrendPointDTO(BaseModel):
    """Aggregated daily symptom severity point for the trend line chart."""

    date: date
    average_severity: float = Field(..., ge=1.0, le=10.0)
    entry_count: int = Field(..., ge=1)


TrendDirection = Literal["improving", "worsening", "stable", "insufficient_data"]


class SymptomTrendSummaryDTO(BaseModel):
    """Deterministic summary insights over the requested trend window."""

    overall_average: float | None = None
    peak_severity: int | None = None
    peak_date: date | None = None
    total_entries: int = 0
    trend_direction: TrendDirection = "insufficient_data"


class SymptomTrendResponseDTO(BaseModel):
    """Response DTO for the N-day average symptom severity line chart."""

    patient_id: str
    days: int
    points: list[DailyTrendPointDTO]
    summary: SymptomTrendSummaryDTO
