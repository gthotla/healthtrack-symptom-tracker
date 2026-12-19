# AGENTS.md

Operating rules for AI agents working in `healthtrack-symptom-tracker`.

## Repository Map

- `backend/` — API server, data model, validation, aggregation logic, and backend tests.
- `frontend/` — Patient-facing UI (form, symptom table, error handling, 30-day trend chart).
- `docs/` — Architecture notes, specs, and diagrams.
- `agent-logs/` — Persistent log of agent work, decisions, verification, and AI disclosure.

## Context Pointers

- **Planning or picking up a phase** → read and update `agent-logs/IMPLEMENTATION.md`.
- **Completing any code, config, or doc change** → append a concise entry to `agent-logs/CHANGELOG.md`.
- **Running tests, builds, or manual checks** → record the command and result in `agent-logs/VERIFICATION.md`.
- **Touching files with AI assistance** → update `agent-logs/AI_USAGE.md` (tool, scope, what the human should verify).

## Working Standards

1. **Scope:** Deliver the brief's Must, Should, and Could requirements cleanly. Leave authentication, live deployment, and external health integrations out of scope.
2. **Validation & Safety:** Validate inputs on both frontend and backend (non-empty trimmed description, severity integer `1–10`, valid timestamp). Use parameterized queries/ORM. Keep secrets out of the repo.
3. **Architecture:** Keep data access, validation, API routes, aggregation logic, and UI components cleanly separated so each piece is easy to walk through in 1–2 minutes.
4. **Git Hygiene:** Make small, meaningful Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`) after each logical unit of work. Run relevant checks before committing.
5. **Completion Criterion:** A task is done when the change is implemented, verified with actual command output logged in `agent-logs/VERIFICATION.md`, recorded in `agent-logs/CHANGELOG.md` and `agent-logs/AI_USAGE.md`, and committed cleanly.
