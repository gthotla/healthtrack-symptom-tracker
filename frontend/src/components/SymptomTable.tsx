import { ClipboardList } from "lucide-react";

import type { SymptomResponseDTO } from "../types/symptom";
import { formatTimestamp, getSeverityBadgeClass, getSeverityLabel } from "../utils/format";

interface SymptomTableProps {
  patientId: string;
  items: SymptomResponseDTO[];
  loading: boolean;
}

export function SymptomTable({ patientId, items, loading }: SymptomTableProps) {
  return (
    <section
      aria-labelledby="symptom-history-heading"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:px-6">
        <div>
          <h2 id="symptom-history-heading" className="text-base font-semibold text-slate-900">
            Symptom Log History
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Sorted chronologically (oldest at top, latest entries at bottom).
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {items.length} {items.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {loading ? (
        <div className="px-6 py-12 text-center text-sm text-slate-500">
          Loading symptom logs for <span className="font-semibold text-slate-700">{patientId}</span>...
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <ClipboardList className="mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">
            No symptom logs found for {patientId}.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Submit a new symptom entry using the form to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 sm:px-6">Timestamp</th>
                <th className="px-5 py-3">Symptom Description</th>
                <th className="px-5 py-3 text-right sm:px-6">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="transition hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-600 sm:px-6">
                    {formatTimestamp(item.timestamp)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-800">{item.symptom_description}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right sm:px-6">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getSeverityBadgeClass(
                        item.severity,
                      )}`}
                    >
                      {item.severity}/10 · {getSeverityLabel(item.severity)}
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
