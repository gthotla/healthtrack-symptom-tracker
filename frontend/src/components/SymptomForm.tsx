import { useEffect, useState, type FormEvent } from "react";
import { PlusCircle } from "lucide-react";

import type { SymptomCreateDTO } from "../types/symptom";
import { getSeverityBadgeClass, getSeverityLabel, toLocalDateTimeInput } from "../utils/format";
import {
  hasErrors,
  validateSymptomForm,
  type SymptomFormErrors,
} from "../utils/validation";

interface SymptomFormProps {
  activePatientId: string;
  submitting: boolean;
  onSubmit: (payload: SymptomCreateDTO) => Promise<boolean>;
}

export function SymptomForm({ activePatientId, submitting, onSubmit }: SymptomFormProps) {
  const [patientId, setPatientId] = useState(activePatientId);
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("5");
  const [timestamp, setTimestamp] = useState(() => toLocalDateTimeInput());
  const [errors, setErrors] = useState<SymptomFormErrors>({});

  useEffect(() => {
    setPatientId(activePatientId);
  }, [activePatientId]);

  const numericSeverity = Number(severity);
  const showBadge =
    severity.trim() !== "" &&
    Number.isInteger(numericSeverity) &&
    numericSeverity >= 1 &&
    numericSeverity <= 10;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateSymptomForm({
      patientId,
      description,
      severity,
      timestamp,
    });
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      return;
    }

    const success = await onSubmit({
      patient_id: patientId.trim(),
      symptom_description: description.trim(),
      severity: Number(severity),
      timestamp: new Date(timestamp).toISOString(),
    });

    if (success) {
      setDescription("");
      setSeverity("5");
      setTimestamp(toLocalDateTimeInput());
      setErrors({});
    }
  }

  return (
    <section
      aria-labelledby="log-symptom-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4">
        <h2 id="log-symptom-heading" className="text-base font-semibold text-slate-900">
          Log New Symptom
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Record a symptom entry with severity from 1 (mild) to 10 (severe).
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="form-patient-id" className="mb-1.5 block text-sm font-medium text-slate-700">
            Patient ID
          </label>
          <input
            id="form-patient-id"
            type="text"
            value={patientId}
            onChange={(e) => {
              setPatientId(e.target.value);
              if (errors.patientId) setErrors((prev) => ({ ...prev, patientId: undefined }));
            }}
            placeholder="PAT-001"
            aria-invalid={Boolean(errors.patientId)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          {errors.patientId && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.patientId}</p>
          )}
        </div>

        <div>
          <label htmlFor="form-description" className="mb-1.5 block text-sm font-medium text-slate-700">
            Symptom Description
          </label>
          <textarea
            id="form-description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            placeholder="Describe the symptom, location, or triggers..."
            aria-invalid={Boolean(errors.description)}
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="form-severity" className="text-sm font-medium text-slate-700">
              Severity (1–10)
            </label>
            {showBadge && (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getSeverityBadgeClass(
                  numericSeverity,
                )}`}
              >
                {numericSeverity}/10 · {getSeverityLabel(numericSeverity)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={showBadge ? numericSeverity : 5}
              onChange={(e) => {
                setSeverity(e.target.value);
                if (errors.severity) setErrors((prev) => ({ ...prev, severity: undefined }));
              }}
              aria-label="Severity slider"
              className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-brand-600"
            />
            <input
              id="form-severity"
              type="number"
              min={1}
              max={10}
              step={1}
              value={severity}
              onChange={(e) => {
                setSeverity(e.target.value);
                if (errors.severity) setErrors((prev) => ({ ...prev, severity: undefined }));
              }}
              aria-invalid={Boolean(errors.severity)}
              className="w-16 rounded-lg border border-slate-300 px-2.5 py-1.5 text-center text-sm font-medium focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          {errors.severity && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.severity}</p>
          )}
        </div>

        <div>
          <label htmlFor="form-timestamp" className="mb-1.5 block text-sm font-medium text-slate-700">
            Timestamp
          </label>
          <input
            id="form-timestamp"
            type="datetime-local"
            value={timestamp}
            onChange={(e) => {
              setTimestamp(e.target.value);
              if (errors.timestamp) setErrors((prev) => ({ ...prev, timestamp: undefined }));
            }}
            aria-invalid={Boolean(errors.timestamp)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          {errors.timestamp && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.timestamp}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          {submitting ? "Saving..." : "Submit Symptom Log"}
        </button>
      </form>
    </section>
  );
}
