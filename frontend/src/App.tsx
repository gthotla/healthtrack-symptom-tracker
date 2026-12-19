import { useState } from "react";
import { HeartPulse } from "lucide-react";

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
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-slate-900">HealthTrack</h1>
              <p className="text-xs text-slate-500">Patient Symptom Tracker</p>
            </div>
          </div>
          <span className="hidden rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 sm:inline-flex">
            Active: {activePatientId}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <FeedbackBanner feedback={feedback} onDismiss={clearFeedback} />

        <PatientSelector
          activePatientId={activePatientId}
          loading={loading}
          onSelectPatient={setActivePatientId}
          onRefresh={() => void refresh()}
        />

        <InsightCards summary={trends?.summary ?? null} />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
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
        </div>
      </main>
    </div>
  );
}
