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
  onValidationError: (message: string) => void;
}

const SEVERITY_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function SymptomForm({
  activePatientId,
  submitting,
  onSubmit,
  onValidationError,
}: SymptomFormProps) {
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
      const firstMessage =
        validationErrors.patientId ??
        validationErrors.description ??
        validationErrors.severity ??
        validationErrors.timestamp ??
        "Please fix the highlighted fields.";
      onValidationError(firstMessage);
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
    <section aria-labelledby="log-symptom-heading" className="glass-panel rounded-2xl p-5 sm:p-6">
      <h2
        id="log-symptom-heading"
        className="text-sm font-semibold tracking-tight"
        style={{ color: "var(--text-primary)" }}
      >
        Log a symptom
      </h2>
      <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
        Added immediately to the patient’s timeline.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="form-patient-id"
            className="mb-1.5 block text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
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
            className="glass-input w-full rounded-xl px-3 py-2 text-sm"
          />
          {errors.patientId && (
            <p className="mt-1 text-xs font-medium text-rose-500">{errors.patientId}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="form-description"
            className="mb-1.5 block text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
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
            placeholder="Mild headache after lunch, resolved with water…"
            aria-invalid={Boolean(errors.description)}
            className="glass-input w-full resize-none rounded-xl px-3 py-2 text-sm"
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-500">{errors.description}</p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="form-severity"
              className="text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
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
                  className="tabular h-8 rounded-lg text-xs font-medium transition"
                  style={{
                    background: selected ? "var(--accent)" : "var(--surface-subtle)",
                    color: selected ? "var(--accent-text)" : "var(--text-secondary)",
                  }}
                >
                  {level}
                </button>
              );
            })}
          </div>
          <div
            className="mt-1.5 flex items-center justify-between text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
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
            <p className="mt-1 text-xs font-medium text-rose-500">{errors.severity}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="form-timestamp"
            className="mb-1.5 block text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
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
            className="glass-input tabular w-full rounded-xl px-3 py-2 text-sm"
          />
          {errors.timestamp && (
            <p className="mt-1 text-xs font-medium text-rose-500">{errors.timestamp}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-accent mt-2 w-full rounded-xl px-4 py-2.5 text-sm font-medium shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving entry…" : "Add symptom entry"}
        </button>
      </form>
    </section>
  );
}
