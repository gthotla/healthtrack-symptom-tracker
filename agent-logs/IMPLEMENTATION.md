# Implementation Log

Tracks the phase-by-phase build plan, architecture decisions, and current status.

## Tech Stack

- **Backend:** TBD
- **Database:** TBD
- **Frontend:** TBD
- **Charts:** TBD
- **Testing:** TBD

## Requirement Coverage

| Priority | Requirement | Status | Notes |
| :--- | :--- | :--- | :--- |
| Must | Data model (`patient_id`, `symptom_description`, `severity` 1–10, `timestamp`) | Pending | Support ≥5 unique timestamps per patient |
| Must | `POST` API to submit symptom logs with validation | Pending | Reject empty description & severity outside 1–10 |
| Must | `GET` API to retrieve patient logs sorted ascending by timestamp | Pending | Handle empty/unknown patient cleanly |
| Should | Front-end form & table (latest entries at bottom) | Pending | Matches ascending API sort |
| Should | Front-end error handling for submission failures | Pending | Network, server, and validation errors |
| Could | 30-day average severity line chart | Pending | Daily average over the last 30 days |

## Phases

| Phase | Title | Status | Summary |
| :--- | :--- | :--- | :--- |
| 1 | Repository Scaffold & Stack Selection | In Progress | Folder structure, `README.md`, `AGENTS.md`, `agent-logs/` initialized |
| 2 | Data Model & Persistence | Pending | Schema, DB setup, sample seed data |
| 3 | Backend API & Validation | Pending | Create/list endpoints, 30-day trend aggregation, error handling |
| 4 | Automated Testing | Pending | Unit & integration tests covering happy paths and edge cases |
| 5 | Frontend UI & Visualization | Pending | Form, table, error banner, 30-day line chart |
| 6 | Documentation & Final QA | Pending | Complete README (setup, decisions, AI usage), end-to-end check |

## Key Decisions

| Date | Decision | Rationale / Trade-off |
| :--- | :--- | :--- |
| 2026-12-19 | Minimal generic repo layout (`backend/`, `frontend/`, `docs/`, `agent-logs/`) | Keeps structure ready before locking in the tech stack |
