# HealthTrack — Patient Symptom Tracker

HealthTrack is a full-stack web application that enables patients to log and track their symptoms over time and share structured severity trends with their healthcare providers.

Built with **FastAPI**, **PostgreSQL**, **SQLAlchemy 2.0**, **Alembic**, and **React (TypeScript)**.

---

## Requirement Coverage

| Priority | Requirement | Status | Implementation |
| :--- | :--- | :--- | :--- |
| **Must** | Data model storing `patient_id`, `symptom_description`, `severity` (1–10), `timestamp` | Done | `SymptomLog` SQLAlchemy entity + Alembic migration `0001_create_symptom_logs` |
| **Must** | Validated `POST` API to submit symptom entries | Done | `POST /api/v1/symptoms` with Pydantic v2 DTO validation + DB `CHECK` constraints |
| **Must** | `GET` API returning patient logs sorted ascending by timestamp | Done | `GET /api/v1/patients/{patient_id}/symptoms` ordered by `timestamp ASC` |
| **Should** | Front-end form & table (latest entries at bottom) | Done | `SymptomForm` + `SymptomTable` displaying chronological order |
| **Should** | Front-end error handling for submission failures | Done | `FeedbackBanner` + `ApiError` handling validation, server, and network failures without clearing user input |
| **Could** | 30-day average severity line chart | Done | `GET /api/v1/patients/{patient_id}/trends?days=30` + Recharts `SeverityChart` + deterministic `InsightCards` |

*Out of scope (per brief): user authentication, live cloud deployment, external EHR integrations.*

---

## Architecture

### Layered Backend (`backend/`)
- **`app/core/`** — Typed `pydantic-settings` config, SQLAlchemy engine/session dependency (`get_db`), unified JSON exception handlers.
- **`app/models/`** — `SymptomLog` ORM model with `CHECK` constraints and composite index `(patient_id, timestamp)`.
- **`app/schemas/`** — Strict Pydantic v2 **DTOs** (`SymptomCreateDTO`, `SymptomResponseDTO`, `SymptomCreatedResponseDTO`, `SymptomListResponseDTO`, `SymptomTrendResponseDTO`, `ErrorResponseDTO`). ORM models never leak directly across the API boundary.
- **`app/repositories/`** — `SymptomRepository` encapsulating SQLAlchemy queries only.
- **`app/services/`** — `SymptomService` handling input normalization, DTO mapping, and 30-day daily average/trend computation.
- **`app/api/v1/`** — Thin HTTP routers wired via FastAPI Dependency Injection (`Session → Repository → Service`).
- **`alembic/`** — Versioned PostgreSQL migrations.
- **`scripts/seed.py`** — Idempotent seed script inserting 10 logs for `PAT-001` and 5 logs for `PAT-002` with unique timestamps over the last 30 days.
- **`tests/`** — `pytest` unit and integration tests with isolated DB fixtures.

### Modular Frontend (`frontend/`)
- **`src/types/symptom.ts`** — Strict TypeScript DTOs mirroring the backend contract.
- **`src/services/api.ts`** — Typed HTTP client normalizing network and server errors into `ApiError`.
- **`src/utils/`** — Pure client-side validation (`validation.ts`) and display formatting (`format.ts`).
- **`src/hooks/useSymptoms.ts`** — Custom hook isolating async loading, submission, and feedback state.
- **`src/components/`** — Single-responsibility UI components (`PatientSelector`, `SymptomForm`, `SymptomTable`, `SeverityChart`, `InsightCards`, `FeedbackBanner`).

---

## Setup & Run Instructions

### Prerequisites
- Python **3.11+** (tested with 3.12.6)
- Node.js **18+** (tested with 24.11.1)
- Local **PostgreSQL** (tested with PostgreSQL 17)

### 1. Configure Environment
Copy `.env.example` to `.env` in the repo root and update `DATABASE_URL` with your local PostgreSQL credentials:

```bash
cp .env.example .env
```

Create the database in PostgreSQL:
```sql
CREATE DATABASE healthtrack;
```

### 2. Backend Setup, Migration & Seed
```bash
cd backend
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
alembic upgrade head
python scripts/seed.py
uvicorn app.main:app --reload
```
- API runs at `http://127.0.0.1:8000`
- Interactive OpenAPI/Swagger docs at `http://127.0.0.1:8000/docs`

### 3. Frontend Setup
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
- UI runs at `http://localhost:5173` (proxies `/api` requests to `http://127.0.0.1:8000`)

### 4. Run Automated Tests & Build Check
```bash
# Backend unit & integration tests (isolated in-memory SQLite by default)
cd backend
pytest -v

# Frontend type-check & production build
cd frontend
npm run build
```
To run `pytest` against a dedicated PostgreSQL test database instead, set `TEST_DATABASE_URL` before running `pytest`.

---

## API Reference (v1)

| Method & Path | Description | Status Codes |
| :--- | :--- | :--- |
| `GET /api/v1/health` | API + database connectivity check | `200`, `503` |
| `POST /api/v1/symptoms` | Validate and store a new symptom log | `201`, `422`, `400`, `500` |
| `GET /api/v1/patients/{patient_id}/symptoms` | Return all logs for a patient sorted ascending by `timestamp` | `200`, `422`, `500` |
| `GET /api/v1/patients/{patient_id}/trends?days=30` | Daily average severity and summary insights for the last `days` days | `200`, `422`, `500` |

### Sample `POST /api/v1/symptoms`
```json
{
  "patient_id": "PAT-001",
  "symptom_description": "Mild frontal headache after screen time",
  "severity": 5,
  "timestamp": "2026-12-19T10:30:00Z"
}
```

### Unified Error Response (`422` / `400` / `500`)
```json
{
  "code": "VALIDATION_ERROR",
  "message": "Input should be less than or equal to 10",
  "details": [{ "field": "severity", "message": "Input should be less than or equal to 10" }]
}
```

---

## Key Design Decisions & Trade-offs

1. **Single `symptom_logs` table — BCNF normalized:**
   Because user authentication and patient profile attributes (`name`, `dob`, `email`) are out of scope, all non-key columns depend solely on `id`. Adding a `patients` table whose only column is an auto-inserted user-entered ID would add complexity without real FK typo protection. Splitting out `patients` is the right evolution once patient registration/profiles are introduced.
2. **Separate internal PK (`UUID`) from user-enterable `patient_id` (`VARCHAR(64)`):**
   With no login session, callers must be able to enter human-readable IDs like `PAT-001`. Using `UUID` for the internal log row `id` and `VARCHAR(64)` for `patient_id` keeps URLs readable while avoiding sequential ID enumeration.
3. **Defense-in-depth validation:**
   Validation runs at three layers: pure TypeScript helpers (instant UX feedback), Pydantic v2 strict DTOs (API source of truth), and PostgreSQL `CHECK` constraints (integrity backstop).
4. **Composite index `(patient_id, timestamp)`:**
   Directly accelerates both chronological retrieval (`GET /patients/{id}/symptoms`) and 30-day rolling range scans (`GET /patients/{id}/trends`).
5. **Deterministic trend insights alongside the line chart:**
   Average severity, peak severity/date, entry count, and a simple first-half vs second-half delta (`improving` / `worsening` / `stable`) satisfy "insights for healthcare providers" transparently with zero unrequested ML complexity.

---

## AI Usage

- **Tools used:** Antigravity (Gemini)
- **Parts touched:** Requirements analysis, schema discussion/normalization review, initial Git repo scaffold, backend layered FastAPI implementation (`core`, `models`, `schemas`, `repositories`, `services`, `api`, Alembic migration, seed script), `pytest` test suite, React + TypeScript + Tailwind + Recharts frontend (including theme toggle and layout revisions), and documentation drafts (`README.md`, `AGENTS.md`).
- **Verified / reviewed afterwards:**
  - Verified all 16 backend unit and integration tests pass via `pytest -v`.
  - Verified strict TypeScript type-checking and Vite production build pass via `npm run build` (`tsc --noEmit && vite build`).
  - Reviewed schema design to ensure `patient_id` is a user-enterable `VARCHAR(64)` (not a UUID) and that the repo uses clean phase-by-phase Conventional Commits with no committed secrets, build artifacts, or local agent logs.
  - Migrated local PostgreSQL 17 (`alembic upgrade head`), seeded 15 sample logs (`python scripts/seed.py`), and smoke-tested the live UI in the browser (patient switching, ascending table order, 30-day trend chart, validation errors, form submission, and `PatientSelector` input sync fix).
