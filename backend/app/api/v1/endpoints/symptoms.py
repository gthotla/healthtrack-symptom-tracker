"""Symptom logging, retrieval, and 30-day trend API endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.symptom_repository import SymptomRepository
from app.schemas.common import ErrorResponseDTO
from app.schemas.symptom import (
    SymptomCreateDTO,
    SymptomCreatedResponseDTO,
    SymptomListResponseDTO,
    SymptomTrendResponseDTO,
)
from app.services.symptom_service import SymptomService

router = APIRouter(tags=["Symptoms"])


def get_symptom_service(db: Session = Depends(get_db)) -> SymptomService:
    """Dependency factory wiring Session -> Repository -> Service."""
    return SymptomService(SymptomRepository(db))


@router.post(
    "/symptoms",
    response_model=SymptomCreatedResponseDTO,
    status_code=status.HTTP_201_CREATED,
    responses={
        400: {"model": ErrorResponseDTO},
        422: {"model": ErrorResponseDTO},
        500: {"model": ErrorResponseDTO},
    },
    summary="Submit a new symptom entry",
)
def create_symptom(
    payload: SymptomCreateDTO,
    service: SymptomService = Depends(get_symptom_service),
) -> SymptomCreatedResponseDTO:
    """Validate and persist a new symptom log for a patient."""
    return service.create_symptom(payload)


@router.get(
    "/patients/{patient_id}/symptoms",
    response_model=SymptomListResponseDTO,
    responses={422: {"model": ErrorResponseDTO}, 500: {"model": ErrorResponseDTO}},
    summary="Get all symptom logs for a patient (sorted ascending by timestamp)",
)
def list_patient_symptoms(
    patient_id: str,
    service: SymptomService = Depends(get_symptom_service),
) -> SymptomListResponseDTO:
    """Return every logged symptom for `patient_id`, oldest first."""
    return service.get_patient_symptoms(patient_id)


@router.get(
    "/patients/{patient_id}/trends",
    response_model=SymptomTrendResponseDTO,
    responses={422: {"model": ErrorResponseDTO}, 500: {"model": ErrorResponseDTO}},
    summary="Get daily average symptom severity trends",
)
def get_patient_trends(
    patient_id: str,
    days: int = Query(default=30, ge=1, le=365, description="Rolling window in days."),
    service: SymptomService = Depends(get_symptom_service),
) -> SymptomTrendResponseDTO:
    """Return daily average severity and summary insights over the last `days` days."""
    return service.get_patient_trends(patient_id, days=days)
