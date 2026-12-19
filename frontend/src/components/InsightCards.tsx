import type { SymptomTrendSummaryDTO } from "../types/symptom";
import { formatShortDate, getTrendMeta } from "../utils/format";

interface InsightCardsProps {
  summary: SymptomTrendSummaryDTO | null;
}

export function InsightCards({ summary }: InsightCardsProps) {
  const trendMeta = getTrendMeta(summary?.trend_direction ?? "insufficient_data");

  return (
    <section
      aria-label="30-day summary metrics"
      className="glass-panel grid grid-cols-2 divide-y divide-slate-900/[0.06] rounded-2xl sm:grid-cols-4 sm:divide-x sm:divide-y-0"
    >
      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">30d Avg Severity</p>
        <div className="mt-1.5 flex items-baseline gap-1">
          <span className="tabular text-2xl font-semibold tracking-tight text-slate-900">
            {summary?.overall_average != null ? summary.overall_average : "—"}
          </span>
          {summary?.overall_average != null && (
            <span className="text-xs font-medium text-slate-400">/ 10</span>
          )}
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Peak Severity</p>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="tabular text-2xl font-semibold tracking-tight text-slate-900">
            {summary?.peak_severity != null ? summary.peak_severity : "—"}
          </span>
          {summary?.peak_date && (
            <span className="text-xs text-slate-400">{formatShortDate(summary.peak_date)}</span>
          )}
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Logged Entries</p>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="tabular text-2xl font-semibold tracking-tight text-slate-900">
            {summary?.total_entries ?? 0}
          </span>
          <span className="text-xs text-slate-400">last 30d</span>
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Trend</p>
        <div className="mt-2.5 flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${trendMeta.dotClass}`} aria-hidden="true" />
          <span className={`text-sm font-semibold ${trendMeta.className}`}>{trendMeta.label}</span>
        </div>
      </div>
    </section>
  );
}
