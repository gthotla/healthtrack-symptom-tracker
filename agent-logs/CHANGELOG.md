# Changelog

Chronological log of changes made in this repository.

## 2026-12-19

### Phase 0 — Initial Scaffold (`f289c64`)
- Initialized Git repository on branch `main`.
- Created top-level directories: `backend/`, `frontend/`, `docs/`, and `agent-logs/`.
- Added `.gitignore`, initial `README.md`, `AGENTS.md`, and `agent-logs/` templates.

### Phase 1 — Backend Config & DB Layer (`d0d799f`)
- Added `.env.example` targeting local PostgreSQL 17 and `backend/requirements.txt`.
- Implemented `app/core/config.py`, `app/core/database.py`, and unified JSON `app/core/exceptions.py`.

### Phase 2 — Model, DTOs & Migration (`1e947e6`)
- Implemented Option A `SymptomLog` SQLAlchemy model with `CHECK` constraints and composite index `(patient_id, timestamp)`.
- Added Pydantic v2 DTOs in `app/schemas/common.py` and `app/schemas/symptom.py`.
- Configured Alembic with initial migration `0001_create_symptom_logs.py`.
- Added idempotent `backend/scripts/seed.py` (10 logs for `PAT-001`, 5 logs for `PAT-002`).

### Phase 3 — Repository, Service & API (`b3b614b`)
- Implemented `SymptomRepository`, `SymptomService` (including 30-day daily average & trend direction), and thin FastAPI v1 endpoints (`health`, `POST /symptoms`, `GET /patients/{id}/symptoms`, `GET /patients/{id}/trends`).
- Wired FastAPI app factory with CORS and global exception handlers in `app/main.py`.

### Phase 4 — Backend Testing (`18c9c69`)
- Added `backend/pytest.ini`, `tests/conftest.py`, `tests/test_symptom_service.py`, and `tests/test_symptoms_api.py`.
- Verified 16/16 tests pass (persistence of ≥5 unique timestamps, ascending sort, validation errors, patient isolation, 30-day aggregation).

### Phase 5 — Frontend (`4cc643d`)
- Built React + TypeScript (strict) + Vite + Tailwind CSS + Recharts frontend.
- Added DTO types, typed `ApiError` client, pure validation/formatting utils, `useSymptoms` hook, and modular components (`PatientSelector`, `SymptomForm`, `SymptomTable`, `SeverityChart`, `InsightCards`, `FeedbackBanner`).
- Verified `npm run build` (`tsc --noEmit && vite build`) passes cleanly.

### Phase 6 — Documentation & Agent Logs (`be78b63`)
- Completed `README.md` with requirement coverage, architecture, setup/run steps, API reference, key decisions/trade-offs, and AI usage disclosure.
- Updated `agent-logs/IMPLEMENTATION.md`, `agent-logs/CHANGELOG.md`, `agent-logs/VERIFICATION.md`, and `agent-logs/AI_USAGE.md`.

### UI Redesign — Minimalist Glassmorphic Interface
- Replaced generic bordered card layout with a calm frosted-glass aesthetic (`glass-panel`, `glass-input`, subtle cool ambient canvas, `Inter` typography with `tabular-nums`).
- Consolidated top header + patient switcher into a single frosted bar (`PAT-001` / `PAT-002` segmented toggle, lookup input, refresh).
- Replaced 4 separate KPI cards with a unified hairline-divided metric strip.
- Replaced severity slider + number box with a tactile 1–10 segmented button selector.
- Updated `SeverityChart` to a refined charcoal area-line chart with subtle gradient fill and frosted tooltip.
- Simplified `SymptomTable` to crisp severity dots and tabular scores.
