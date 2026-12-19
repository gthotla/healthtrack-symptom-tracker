/** Strict TypeScript DTOs mirroring the FastAPI Pydantic schemas. */

export interface ErrorDetailDTO {
  field: string;
  message: string;
}

export interface ErrorResponseDTO {
  code: string;
  message: string;
  details: ErrorDetailDTO[];
}

export interface SymptomCreateDTO {
  patient_id: string;
  symptom_description: string;
  severity: number;
  timestamp: string;
}

export interface SymptomResponseDTO {
  id: string;
  patient_id: string;
  symptom_description: string;
  severity: number;
  timestamp: string;
  created_at: string;
}

export interface SymptomCreatedResponseDTO {
  message: string;
  data: SymptomResponseDTO;
}

export interface SymptomListResponseDTO {
  patient_id: string;
  count: number;
  items: SymptomResponseDTO[];
}

export interface DailyTrendPointDTO {
  date: string;
  average_severity: number;
  entry_count: number;
}

export type TrendDirection = "improving" | "worsening" | "stable" | "insufficient_data";

export interface SymptomTrendSummaryDTO {
  overall_average: number | null;
  peak_severity: number | null;
  peak_date: string | null;
  total_entries: number;
  trend_direction: TrendDirection;
}

export interface SymptomTrendResponseDTO {
  patient_id: string;
  days: number;
  points: DailyTrendPointDTO[];
  summary: SymptomTrendSummaryDTO;
}
