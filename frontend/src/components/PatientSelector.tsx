import { useEffect, useState, type FormEvent } from "react";
import { RefreshCw, Search } from "lucide-react";

import { validatePatientId } from "../utils/validation";

interface PatientSelectorProps {
  activePatientId: string;
  loading: boolean;
  onSelectPatient: (patientId: string) => void;
  onRefresh: () => void;
}

export function PatientSelector({
  activePatientId,
  loading,
  onSelectPatient,
  onRefresh,
}: PatientSelectorProps) {
  const [draft, setDraft] = useState(activePatientId);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    setDraft(activePatientId);
    setError(undefined);
  }, [activePatientId]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validatePatientId(draft);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(undefined);
    onSelectPatient(draft.trim());
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: "var(--text-muted)" }}
            aria-hidden="true"
          />
          <input
            id="active-patient-id"
            type="text"
            aria-label="Patient ID"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(undefined);
            }}
            placeholder="Enter Patient ID"
            className="glass-input w-40 rounded-lg py-1.5 pl-8 pr-2.5 text-xs font-medium sm:w-44"
          />
        </div>
        <button type="submit" className="btn-accent rounded-lg px-3 py-1.5 text-xs font-medium">
          Load
        </button>
      </form>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        aria-label="Refresh symptom logs"
        className="glass-input inline-flex h-7 w-7 items-center justify-center rounded-lg disabled:cursor-not-allowed disabled:opacity-50"
        style={{ color: "var(--text-secondary)" }}
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
      </button>

      {error && <p className="w-full text-right text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}
