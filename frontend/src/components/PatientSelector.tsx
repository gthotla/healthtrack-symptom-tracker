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
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="active-patient-id"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Patient ID
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="active-patient-id"
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError(undefined);
              }}
              placeholder="e.g. PAT-001"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Load Logs
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh symptom logs"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span>Sample IDs:</span>
        {["PAT-001", "PAT-002"].map((sampleId) => (
          <button
            key={sampleId}
            type="button"
            onClick={() => {
              setDraft(sampleId);
              setError(undefined);
              onSelectPatient(sampleId);
            }}
            className={`rounded-full border px-2.5 py-0.5 font-medium transition ${
              activePatientId === sampleId
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"
            }`}
          >
            {sampleId}
          </button>
        ))}
      </div>
    </div>
  );
}
