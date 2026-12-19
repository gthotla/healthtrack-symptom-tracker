"""Domain exceptions and unified HTTP error response handlers."""

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.schemas.common import ErrorDetailDTO, ErrorResponseDTO


class AppError(Exception):
    """Base application error carrying an HTTP status code and machine-readable code."""

    def __init__(self, message: str, *, code: str = "APP_ERROR", status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


class ValidationAppError(AppError):
    """Raised when a domain rule validation check fails."""

    def __init__(self, message: str, *, code: str = "VALIDATION_ERROR") -> None:
        super().__init__(message, code=code, status_code=status.HTTP_422_UNPROCESSABLE_ENTITY)


def register_exception_handlers(app: FastAPI) -> None:
    """Attach consistent JSON error handlers to the FastAPI application."""

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        payload = ErrorResponseDTO(code=exc.code, message=exc.message, details=[])
        return JSONResponse(status_code=exc.status_code, content=payload.model_dump())

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
        details = [
            ErrorDetailDTO(
                field=".".join(str(part) for part in err.get("loc", ()) if part != "body"),
                message=err.get("msg", "Invalid value"),
            )
            for err in exc.errors()
        ]
        summary = details[0].message if details else "Invalid request payload"
        payload = ErrorResponseDTO(
            code="VALIDATION_ERROR",
            message=summary,
            details=details,
        )
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content=payload.model_dump(),
        )

    @app.exception_handler(IntegrityError)
    async def handle_integrity_error(_request: Request, _exc: IntegrityError) -> JSONResponse:
        payload = ErrorResponseDTO(
            code="DATA_INTEGRITY_ERROR",
            message="The submitted symptom log violated a database constraint.",
            details=[],
        )
        return JSONResponse(status_code=status.HTTP_400_BAD_REQUEST, content=payload.model_dump())

    @app.exception_handler(SQLAlchemyError)
    async def handle_db_error(_request: Request, _exc: SQLAlchemyError) -> JSONResponse:
        payload = ErrorResponseDTO(
            code="DATABASE_ERROR",
            message="A database error occurred while processing the request.",
            details=[],
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=payload.model_dump(),
        )

    @app.exception_handler(HTTPException)
    async def handle_http_error(_request: Request, exc: HTTPException) -> JSONResponse:
        payload = ErrorResponseDTO(
            code="HTTP_ERROR",
            message=str(exc.detail),
            details=[],
        )
        return JSONResponse(status_code=exc.status_code, content=payload.model_dump())
