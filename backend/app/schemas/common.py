"""Shared DTOs for standardized API error and status responses."""

from pydantic import BaseModel, Field


class ErrorDetailDTO(BaseModel):
    """Field-level validation error detail."""

    field: str = Field(..., description="Name of the invalid field, if applicable.")
    message: str = Field(..., description="Human-readable reason the value was rejected.")


class ErrorResponseDTO(BaseModel):
    """Consistent error envelope returned by all error handlers."""

    code: str = Field(..., description="Machine-readable error code.")
    message: str = Field(..., description="Top-level human-readable error message.")
    details: list[ErrorDetailDTO] = Field(default_factory=list)


class HealthResponseDTO(BaseModel):
    """Health check response DTO."""

    status: str
    database: str
    environment: str
