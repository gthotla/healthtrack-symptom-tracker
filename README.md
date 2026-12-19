# HealthTrack — Patient Symptom Tracker

HealthTrack is a web application that enables patients to log and track their symptoms over time and share structured trends with their healthcare providers.

## Overview

- **Problem:** Patients need a simple, reliable way to record symptoms with severity and timestamps so clinicians can review progression over time.
- **Core Capabilities:**
  - Store patient symptom logs (`patient_id`, `symptom_description`, `severity` 1–10, `timestamp`).
  - Submit new symptom entries via a validated API endpoint (non-empty description, severity `1–10`).
  - Retrieve all symptom logs for a specific patient sorted ascending by timestamp.
  - Provide a simple web UI to log symptoms, view them in a table (latest at the bottom), and handle submission failures gracefully.
  - Visualize average symptom severity trends over the last 30 days with a line chart.
- **Out of Scope:** User authentication, live cloud deployment, and external EHR/health-system integrations.
