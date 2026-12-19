"""Shared pytest fixtures providing an isolated test database and TestClient."""

import os
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app
from app.models.symptom import SymptomLog  # noqa: F401 - register model metadata

TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    """Create a fresh schema for every test to guarantee full isolation."""
    connect_args = {"check_same_thread": False} if TEST_DATABASE_URL.startswith("sqlite") else {}
    pool_class = StaticPool if TEST_DATABASE_URL == "sqlite:///:memory:" else None

    engine_kwargs: dict[str, object] = {"connect_args": connect_args, "future": True}
    if pool_class is not None:
        engine_kwargs["poolclass"] = pool_class

    engine = create_engine(TEST_DATABASE_URL, **engine_kwargs)
    Base.metadata.create_all(bind=engine)
    testing_session_local = sessionmaker(
        bind=engine,
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
        class_=Session,
    )

    session = testing_session_local()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the isolated test DB session."""

    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
