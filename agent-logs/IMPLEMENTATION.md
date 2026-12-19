# Implementation Log

Tracks the phase-by-phase build plan, architecture decisions, and current status.

## Tech Stack

- **Backend:** FastAPI 0.115 + Pydantic v2 + SQLAlchemy 2.0 + Alembic + psycopg 3
- **Database:** Local PostgreSQL 17 (`TIMESTAMPTZ`, `SMALLINT`, `CHECK` constraints, composite index)
- **Frontend:** React 18 + TypeScript (strict) + Vite + Tailwind CSS + Recharts
- **Testing:** `pytest` + `httpx` TestClient (backend), `tsc --noEmit` + Vite build (frontend)

## Requirement Coverage

| Priority | Requirement | Status | Notes |
| :--- | :--- | :--- | :--- |
| Must | Data model (`patient_id`, `symptom_description`, `severity` 1–10, `timestamp`) | Done | Option A single BCNF table `symptom_logs` |
| Must | `POST` API to submit symptom logs with validation | Done | `POST /api/v1/symptoms` (Pydantic strict DTO + DB CHECK) |
| Must | `GET` API to retrieve patient logs sorted ascending by timestamp | Done | `GET /api/v1/patients/{id}/symptoms` |
| Should | Front-end form & table (latest entries at bottom) | Done | `SymptomForm` + `SymptomTable` |
| Should | Front-end error handling for submission failures | Done | `FeedbackBanner` + `ApiError` |
| Could | 30-day average severity line chart | Done | `SeverityChart` + `InsightCards` |

## Phases

| Phase | Title | Status | Commit | Summary |
| :--- | :--- | :--- | :--- | :--- |
| 0 | Repository Scaffold & Agent Logs | Done | `f289c64` | Initial repo, `.gitignore`, `README.md`, `AGENTS.md`, `agent-logs/` |
| 1 | Backend Config & DB Layer | Done | `d0d799f` | `.env.example`, `requirements.txt`, `core/{config,database,exceptions}.py` |
| 2 | Model, DTOs & Migration | Done | `1e947e6` | `SymptomLog` ORM, Pydantic DTOs, Alembic `0001`, `scripts/seed.py` |
| 3 | Repository, Service & API | Done | `b3b614b` | Layered repository, service, trend aggregation, v1 endpoints |
| 4 | Backend Testing | Done | `18c9c69` | `pytest` unit & integration tests (16 passed) |
| 5 | Frontend (React + TypeScript) | Done | `4cc643d` | Strict TS DTOs, API client, hook, modular UI components, Recharts |
| 6 | Documentation & Final QA | Done | pending commit | Complete `README.md` + updated `agent-logs/` |

## Key Decisions

| Date | Decision | Rationale / Trade-off |
| :--- | :--- | :--- |
| 2026-12-19 | Option A (`symptom_logs` single table) | Already in BCNF with current scope; avoids a redundant `patients` table while there is no auth/registration or profile data |
| 2026-12-19 | `id` = `UUID`, `patient_id` = `VARCHAR(64)` | Separates internal system row ID from human-readable user-enterable patient identifier |
| 2026-12-19 | Local PostgreSQL 17 + Alembic migrations | Reuses installed local Postgres without Docker overhead; versioned schema migrations |
| 2026-12-19 | Layered architecture with strict DTOs | Enforces SRP, DIP, and clean API contracts across both backend and frontend |
| 2026-12-19 | In-memory SQLite default for `pytest` | Ensures tests run fast and isolated anywhere; override via `TEST_DATABASE_URL` for Postgres |
