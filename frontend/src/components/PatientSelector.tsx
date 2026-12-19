import { useEffect, useState, type FormEvent } from "react";
import { RefreshCw, Search } from "lucide-react";

import { validatePatientId } from "../utils/validation";

interface PatientSelectorProps {
  activePatientId: string;
  loading: boolean;
  onSelectPatient: (patientId: string) => void;
  onRefresh: () => void;
}

const SAMPLE_IDS = ["PAT-001", "PAT-002"] as const;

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
      <div className="hidden items-center rounded-lg bg-slate-900/[0.04] p-0.5 sm:flex">
        {SAMPLE_IDS.map((sampleId) => {
          const isActive = activePatientId === sampleId;
          return (
            <button
              key={sampleId}
              type="button"
              onClick={() => {
                setDraft(sampleId);
                setError(undefined);
                onSelectPatient(sampleId);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                isActive
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {sampleId}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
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
            placeholder="Patient ID"
            className="glass-input w-36 rounded-lg py-1.5 pl-8 pr-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 sm:w-40"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
        >
          Load
        </button>
      </form>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        aria-label="Refresh symptom logs"
        className="glass-input inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
      </button>

      {error && <p className="w-full text-right text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
