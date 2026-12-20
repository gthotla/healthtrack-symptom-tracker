/** Custom hook isolating symptom fetching, submission, loading, and feedback state. */

import { useCallback, useEffect, useState } from "react";

import {
  ApiError,
  fetchPatientSymptoms,
  fetchPatientTrends,
  submitSymptom,
} from "../services/api";
import type {
  SymptomCreateDTO,
  SymptomResponseDTO,
  SymptomTrendResponseDTO,
} from "../types/symptom";

export interface FeedbackState {
  type: "success" | "error";
  message: string;
}

export interface UseSymptomsResult {
  symptoms: SymptomResponseDTO[];
  trends: SymptomTrendResponseDTO | null;
  loading: boolean;
  submitting: boolean;
  feedback: FeedbackState | null;
  notifyError: (message: string) => void;
  clearFeedback: () => void;
  refresh: (targetPatientId?: string) => Promise<void>;
  addSymptom: (payload: SymptomCreateDTO) => Promise<boolean>;
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "An unexpected error occurred. Please try again.";
}

export function useSymptoms(activePatientId: string): UseSymptomsResult {
  const [symptoms, setSymptoms] = useState<SymptomResponseDTO[]>([]);
  const [trends, setTrends] = useState<SymptomTrendResponseDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const clearFeedback = useCallback(() => setFeedback(null), []);
  const notifyError = useCallback(
    (message: string) => setFeedback({ type: "error", message }),
    [],
  );

  const refresh = useCallback(
    async (targetPatientId?: string) => {
      const id = (targetPatientId ?? activePatientId).trim();
      if (!id) {
        setSymptoms([]);
        setTrends(null);
        return;
      }

      setLoading(true);
      try {
        const [listRes, trendRes] = await Promise.all([
          fetchPatientSymptoms(id),
          fetchPatientTrends(id, 30),
        ]);
        setSymptoms(listRes.items);
        setTrends(trendRes);
      } catch (err) {
        setFeedback({ type: "error", message: extractErrorMessage(err) });
      } finally {
        setLoading(false);
      }
    },
    [activePatientId],
  );

  useEffect(() => {
    void refresh(activePatientId);
  }, [activePatientId, refresh]);

  const addSymptom = useCallback(
    async (payload: SymptomCreateDTO): Promise<boolean> => {
      setSubmitting(true);
      setFeedback(null);
      try {
        const response = await submitSymptom(payload);
        setFeedback({ type: "success", message: response.message });
        await refresh(payload.patient_id);
        return true;
      } catch (err) {
        setFeedback({ type: "error", message: extractErrorMessage(err) });
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [refresh],
  );

  return {
    symptoms,
    trends,
    loading,
    submitting,
    feedback,
    notifyError,
    clearFeedback,
    refresh,
    addSymptom,
  };
}
