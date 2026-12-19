"""FastAPI application factory and entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers


def create_app() -> FastAPI:
    """Create and configure the HealthTrack FastAPI application."""
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description="API for logging, tracking, and visualizing patient symptom severity over time.",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(application)
    application.include_router(api_router, prefix=settings.api_v1_prefix)

    @application.get("/", tags=["Root"], summary="API root")
    def read_root() -> dict[str, str]:
        return {
            "name": settings.app_name,
            "docs": "/docs",
            "api_v1": settings.api_v1_prefix,
        }

    return application


app = create_app()
