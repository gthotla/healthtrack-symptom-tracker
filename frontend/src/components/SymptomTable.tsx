import type { SymptomResponseDTO } from "../types/symptom";
import { formatTimestamp, getSeverityDotClass, getSeverityLabel } from "../utils/format";

interface SymptomTableProps {
  patientId: string;
  items: SymptomResponseDTO[];
  loading: boolean;
}

export function SymptomTable({ patientId, items, loading }: SymptomTableProps) {
  return (
    <section
      aria-labelledby="symptom-history-heading"
      className="glass-panel overflow-hidden rounded-2xl"
    >
      <div className="flex items-baseline justify-between gap-2 border-b border-slate-900/[0.06] px-5 py-4 sm:px-6">
        <div>
          <h2
            id="symptom-history-heading"
            className="text-sm font-semibold tracking-tight text-slate-900"
          >
            History
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Chronological order · latest entries at the bottom
          </p>
        </div>
        <span className="tabular text-xs font-medium text-slate-400">
          {items.length} {items.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {loading ? (
        <div className="px-6 py-10 text-center text-xs text-slate-400">
          Loading logs for {patientId}…
        </div>
      ) : items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            No symptom entries yet for {patientId}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Log a symptom on the left to start tracking progression.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/[0.05] text-[11px] font-medium uppercase tracking-wider text-slate-400">
                <th className="px-5 py-2.5 sm:px-6">When</th>
                <th className="px-4 py-2.5">Symptom</th>
                <th className="px-5 py-2.5 text-right sm:px-6">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/[0.045]">
              {items.map((item) => (
                <tr key={item.id} className="transition hover:bg-white/55">
                  <td className="tabular whitespace-nowrap px-5 py-3 text-xs text-slate-500 sm:px-6">
                    {formatTimestamp(item.timestamp)}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-slate-800">
                    {item.symptom_description}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right sm:px-6">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${getSeverityDotClass(item.severity)}`}
                        aria-hidden="true"
                      />
                      <span className="tabular font-semibold text-slate-900">{item.severity}</span>
                      <span className="text-slate-400">{getSeverityLabel(item.severity)}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
