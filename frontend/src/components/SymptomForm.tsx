import { useEffect, useState, type FormEvent } from "react";

import type { SymptomCreateDTO } from "../types/symptom";
import { getSeverityLabel, getSeverityTextClass, toLocalDateTimeInput } from "../utils/format";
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

const SEVERITY_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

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
  const isValidSeverity =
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
      className="glass-panel rounded-2xl p-5 sm:p-6"
    >
      <h2
        id="log-symptom-heading"
        className="text-sm font-semibold tracking-tight text-slate-900"
      >
        Log a symptom
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        Added immediately to the patient’s timeline.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="form-patient-id"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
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
            className="glass-input w-full rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
          {errors.patientId && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.patientId}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="form-description"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Description
          </label>
          <textarea
            id="form-description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            placeholder="Mild headache after lunch, resolved with water..."
            aria-invalid={Boolean(errors.description)}
            className="glass-input w-full resize-none rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="form-severity" className="text-xs font-medium text-slate-600">
              Severity
            </label>
            {isValidSeverity && (
              <span
                className={`tabular text-xs font-semibold ${getSeverityTextClass(numericSeverity)}`}
              >
                {numericSeverity} · {getSeverityLabel(numericSeverity)}
              </span>
            )}
          </div>

          <div
            role="group"
            aria-label="Select severity from 1 to 10"
            className="grid grid-cols-10 gap-1"
          >
            {SEVERITY_LEVELS.map((level) => {
              const selected = isValidSeverity && numericSeverity === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setSeverity(String(level));
                    if (errors.severity) setErrors((prev) => ({ ...prev, severity: undefined }));
                  }}
                  aria-pressed={selected}
                  className={`tabular h-8 rounded-lg text-xs font-medium transition ${
                    selected
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-slate-900/[0.04] text-slate-600 hover:bg-slate-900/[0.09] hover:text-slate-900"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Mild</span>
            <span>Moderate</span>
            <span>Severe</span>
          </div>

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
            className="sr-only"
          />
          {errors.severity && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.severity}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="form-timestamp"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Date &amp; time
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
            className="glass-input tabular w-full rounded-xl px-3 py-2 text-sm text-slate-900"
          />
          {errors.timestamp && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.timestamp}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving entry…" : "Add symptom entry"}
        </button>
      </form>
    </section>
  );
}
