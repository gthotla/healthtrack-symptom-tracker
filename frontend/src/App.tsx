import { useState } from "react";

import { FeedbackBanner } from "./components/FeedbackBanner";
import { InsightCards } from "./components/InsightCards";
import { PatientSelector } from "./components/PatientSelector";
import { SeverityChart } from "./components/SeverityChart";
import { SymptomForm } from "./components/SymptomForm";
import { SymptomTable } from "./components/SymptomTable";
import { useSymptoms } from "./hooks/useSymptoms";
import type { SymptomCreateDTO } from "./types/symptom";

export default function App() {
  const [activePatientId, setActivePatientId] = useState("PAT-001");
  const { symptoms, trends, loading, submitting, feedback, clearFeedback, refresh, addSymptom } =
    useSymptoms(activePatientId);

  async function handleAddSymptom(payload: SymptomCreateDTO): Promise<boolean> {
    const ok = await addSymptom(payload);
    if (ok && payload.patient_id !== activePatientId) {
      setActivePatientId(payload.patient_id);
    }
    return ok;
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="glass-panel flex flex-col gap-3 rounded-2xl px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full bg-slate-900 ring-4 ring-slate-900/10"
              aria-hidden="true"
            />
            <h1 className="text-[15px] font-semibold tracking-tight text-slate-900">
              HealthTrack
            </h1>
            <span className="hidden text-xs text-slate-400 sm:inline">/</span>
            <span className="tabular hidden text-xs font-medium text-slate-500 sm:inline">
              {activePatientId}
            </span>
          </div>

          <PatientSelector
            activePatientId={activePatientId}
            loading={loading}
            onSelectPatient={setActivePatientId}
            onRefresh={() => void refresh()}
          />
        </header>

        <FeedbackBanner feedback={feedback} onDismiss={clearFeedback} />

        <InsightCards summary={trends?.summary ?? null} />

        <main className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SymptomForm
              activePatientId={activePatientId}
              submitting={submitting}
              onSubmit={handleAddSymptom}
            />
          </div>
          <div className="space-y-5 lg:col-span-8">
            <SeverityChart points={trends?.points ?? []} loading={loading} />
            <SymptomTable patientId={activePatientId} items={symptoms} loading={loading} />
          </div>
        </main>
      </div>
    </div>
  );
}
