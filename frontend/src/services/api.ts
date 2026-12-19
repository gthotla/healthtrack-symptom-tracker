/** Typed HTTP client with normalized network and API error handling. */

import type {
  ErrorResponseDTO,
  SymptomCreateDTO,
  SymptomCreatedResponseDTO,
  SymptomListResponseDTO,
  SymptomTrendResponseDTO,
} from "../types/symptom";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api/v1";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Unable to reach the HealthTrack server. Check your network connection and ensure the API is running.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`;
    let code = "HTTP_ERROR";
    try {
      const errorBody = (await response.json()) as Partial<ErrorResponseDTO>;
      if (typeof errorBody.message === "string" && errorBody.message.trim()) {
        message = errorBody.message;
      }
      if (typeof errorBody.code === "string" && errorBody.code.trim()) {
        code = errorBody.code;
      }
    } catch {
      // Response body was not JSON; fall back to status message.
    }
    throw new ApiError(message, response.status, code);
  }

  return (await response.json()) as T;
}

export function submitSymptom(payload: SymptomCreateDTO): Promise<SymptomCreatedResponseDTO> {
  return request<SymptomCreatedResponseDTO>("/symptoms", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchPatientSymptoms(patientId: string): Promise<SymptomListResponseDTO> {
  const encoded = encodeURIComponent(patientId.trim());
  return request<SymptomListResponseDTO>(`/patients/${encoded}/symptoms`);
}

export function fetchPatientTrends(
  patientId: string,
  days: number = 30,
): Promise<SymptomTrendResponseDTO> {
  const encoded = encodeURIComponent(patientId.trim());
  return request<SymptomTrendResponseDTO>(`/patients/${encoded}/trends?days=${days}`);
}
