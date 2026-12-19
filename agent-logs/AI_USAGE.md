# AI Usage Log

Running record of AI tool usage during the build. Summarized into the required **"AI usage"** section of `README.md`.

## Entries

| Date | AI Tool | Parts Touched | Verified / Changed by Human |
| :--- | :--- | :--- | :--- |
| 2026-12-19 | Antigravity (Gemini) | Requirements breakdown, schema design & normalization review (Option A BCNF, `VARCHAR(64)` `patient_id` vs `UUID` row PK), initial Git repo scaffold, `AGENTS.md`, `agent-logs/` | Human reviewed schema choice (selected Option A), directed `patient_id` separation, requested phase-by-phase commits |
| 2026-12-19 | Antigravity (Gemini) | Backend FastAPI app (`core`, `models`, `schemas`, `repositories`, `services`, `api/v1`), Alembic migration `0001_create_symptom_logs`, seed script, `pytest` suite | Verified via `pytest -v` (16/16 passed) |
| 2026-12-19 | Antigravity (Gemini) | React + TypeScript frontend (DTOs, API client, validation/format utils, `useSymptoms` hook, components, Recharts 30-day trend chart), complete `README.md` | Verified via `npm run build` (`tsc --noEmit && vite build`); live Postgres E2E check pending human `.env` credentials |
