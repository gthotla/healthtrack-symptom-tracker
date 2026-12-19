"""Integration tests for HealthTrack REST API endpoints."""

from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient


def test_health_endpoint_returns_ok(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"


def test_create_symptom_returns_201_and_persists(client: TestClient) -> None:
    payload = {
        "patient_id": "  PAT-001  ",
        "symptom_description": "  Persistent dry cough  ",
        "severity": 6,
        "timestamp": "2026-12-19T08:30:00Z",
    }

    response = client.post("/api/v1/symptoms", json=payload)

    assert response.status_code == 201
    body = response.json()
    assert body["message"] == "Symptom log recorded successfully."
    assert body["data"]["patient_id"] == "PAT-001"
    assert body["data"]["symptom_description"] == "Persistent dry cough"
    assert body["data"]["severity"] == 6
    assert body["data"]["id"]


def test_store_and_retrieve_five_logs_with_unique_timestamps_sorted_ascending(
    client: TestClient,
) -> None:
    base = datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc)
    # Intentionally submit out of chronological order
    offsets_hours = [48, 0, 72, 12, 24]
    expected_timestamps: list[str] = []

    for idx, hours in enumerate(offsets_hours):
        ts = base + timedelta(hours=hours)
        expected_timestamps.append(ts.isoformat())
        res = client.post(
            "/api/v1/symptoms",
            json={
                "patient_id": "PAT-100",
                "symptom_description": f"Symptom entry {idx}",
                "severity": (idx % 10) + 1,
                "timestamp": ts.isoformat(),
            },
        )
        assert res.status_code == 201

    get_res = client.get("/api/v1/patients/PAT-100/symptoms")
    assert get_res.status_code == 200
    body = get_res.json()

    assert body["patient_id"] == "PAT-100"
    assert body["count"] == 5

    returned_timestamps = [
        datetime.fromisoformat(item["timestamp"].replace("Z", "+00:00"))
        for item in body["items"]
    ]
    assert len(set(returned_timestamps)) == 5
    assert returned_timestamps == sorted(returned_timestamps)


def test_get_symptoms_isolates_patients_and_handles_empty(client: TestClient) -> None:
    client.post(
        "/api/v1/symptoms",
        json={
            "patient_id": "PAT-A",
            "symptom_description": "Headache",
            "severity": 4,
            "timestamp": "2026-12-18T10:00:00Z",
        },
    )

    res_b = client.get("/api/v1/patients/PAT-B/symptoms")
    assert res_b.status_code == 200
    assert res_b.json() == {"patient_id": "PAT-B", "count": 0, "items": []}


@pytest.mark.parametrize(
    "bad_payload",
    [
        {"patient_id": "PAT-1", "symptom_description": "", "severity": 5},
        {"patient_id": "PAT-1", "symptom_description": "   \t\n  ", "severity": 5},
        {"patient_id": "PAT-1", "symptom_description": "Cough", "severity": 0},
        {"patient_id": "PAT-1", "symptom_description": "Cough", "severity": 11},
        {"patient_id": "PAT-1", "symptom_description": "Cough", "severity": -3},
        {"patient_id": "PAT-1", "symptom_description": "Cough", "severity": 5.5},
        {"patient_id": "PAT-1", "symptom_description": "Cough", "severity": "high"},
        {"patient_id": "   ", "symptom_description": "Cough", "severity": 5},
        {"patient_id": "PAT 1", "symptom_description": "Cough", "severity": 5},
    ],
)
def test_create_symptom_rejects_invalid_inputs_with_structured_error(
    client: TestClient,
    bad_payload: dict[str, object],
) -> None:
    response = client.post("/api/v1/symptoms", json=bad_payload)
    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "VALIDATION_ERROR"
    assert body["message"]
    assert isinstance(body["details"], list)


def test_trends_endpoint_returns_daily_averages(client: TestClient) -> None:
    now = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
    entries = [
        (now - timedelta(days=5), 4, "Mild nausea"),
        (now - timedelta(days=5, hours=2), 8, "Strong nausea"),
        (now - timedelta(days=1), 6, "Moderate fatigue"),
    ]
    for ts, severity, desc in entries:
        res = client.post(
            "/api/v1/symptoms",
            json={
                "patient_id": "PAT-TREND",
                "symptom_description": desc,
                "severity": severity,
                "timestamp": ts.isoformat(),
            },
        )
        assert res.status_code == 201

    trend_res = client.get("/api/v1/patients/PAT-TREND/trends?days=30")
    assert trend_res.status_code == 200
    body = trend_res.json()
    assert body["patient_id"] == "PAT-TREND"
    assert body["days"] == 30
    assert body["summary"]["total_entries"] == 3
    assert body["summary"]["peak_severity"] == 8
    assert len(body["points"]) >= 2
