"""Aggregate API v1 routers."""

from fastapi import APIRouter

from app.api.v1.endpoints import health, symptoms

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(symptoms.router)
