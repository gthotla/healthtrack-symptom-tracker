import { useState } from "react";

import { FeedbackBanner } from "./components/FeedbackBanner";
import { InsightCards } from "./components/InsightCards";
import { PatientSelector } from "./components/PatientSelector";
import { SeverityChart } from "./components/SeverityChart";
import { SymptomForm } from "./components/SymptomForm";
import { SymptomTable } from "./components/SymptomTable";
import { ThemeToggle } from "./components/ThemeToggle";
import { useSymptoms } from "./hooks/useSymptoms";
import { useTheme } from "./hooks/useTheme";
import type { SymptomCreateDTO } from "./types/symptom";

export default function App() {
  const [activePatientId, setActivePatientId] = useState("PAT-001");
  const { preference, resolvedTheme, setPreference } = useTheme();
  const {
    symptoms,
    trends,
    loading,
    submitting,
    feedback,
    notifyError,
    clearFeedback,
    refresh,
    addSymptom,
  } = useSymptoms(activePatientId);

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
              className="h-2.5 w-2.5 rounded-full"
              style={{
                background: "var(--accent)",
                boxShadow: "0 0 0 4px var(--surface-subtle)",
              }}
              aria-hidden="true"
            />
            <h1
              className="text-[15px] font-semibold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              HealthTrack
            </h1>
            <span className="hidden text-xs sm:inline" style={{ color: "var(--text-muted)" }}>
              /
            </span>
            <span
              className="tabular hidden text-xs font-medium sm:inline"
              style={{ color: "var(--text-secondary)" }}
            >
              {activePatientId}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <PatientSelector
              activePatientId={activePatientId}
              loading={loading}
              onSelectPatient={setActivePatientId}
              onRefresh={() => void refresh()}
            />
            <span
              className="hidden h-5 w-px sm:inline-block"
              style={{ background: "var(--hairline)" }}
              aria-hidden="true"
            />
            <ThemeToggle preference={preference} onChange={setPreference} />
          </div>
        </header>

        <FeedbackBanner feedback={feedback} onDismiss={clearFeedback} />

        <InsightCards summary={trends?.summary ?? null} />

        <main className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SymptomForm
              activePatientId={activePatientId}
              submitting={submitting}
              onSubmit={handleAddSymptom}
              onValidationError={notifyError}
            />
          </div>
          <div className="space-y-5 lg:col-span-8">
            <SeverityChart
              points={trends?.points ?? []}
              loading={loading}
              resolvedTheme={resolvedTheme}
            />
            <SymptomTable patientId={activePatientId} items={symptoms} loading={loading} />
          </div>
        </main>
      </div>
    </div>
  );
}
