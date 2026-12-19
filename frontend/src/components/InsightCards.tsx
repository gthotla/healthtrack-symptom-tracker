import { Activity, AlertTriangle, BarChart3, TrendingUp } from "lucide-react";

import type { SymptomTrendSummaryDTO } from "../types/symptom";
import { formatShortDate, getTrendMeta } from "../utils/format";

interface InsightCardsProps {
  summary: SymptomTrendSummaryDTO | null;
}

export function InsightCards({ summary }: InsightCardsProps) {
  const trendMeta = getTrendMeta(summary?.trend_direction ?? "insufficient_data");

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>30-Day Avg Severity</span>
          <Activity className="h-4 w-4 text-brand-600" aria-hidden="true" />
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {summary?.overall_average != null ? `${summary.overall_average}/10` : "—"}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Peak Severity</span>
          <AlertTriangle className="h-4 w-4 text-rose-500" aria-hidden="true" />
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {summary?.peak_severity != null ? `${summary.peak_severity}/10` : "—"}
        </p>
        {summary?.peak_date && (
          <p className="mt-0.5 text-xs text-slate-500">{formatShortDate(summary.peak_date)}</p>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Entries (30d)</span>
          <BarChart3 className="h-4 w-4 text-slate-500" aria-hidden="true" />
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">{summary?.total_entries ?? 0}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Trend Direction</span>
          <TrendingUp className="h-4 w-4 text-brand-600" aria-hidden="true" />
        </div>
        <p className={`mt-2 text-lg font-bold ${trendMeta.className}`}>{trendMeta.label}</p>
      </div>
    </div>
  );
}
