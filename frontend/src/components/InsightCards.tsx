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
      className="glass-panel grid grid-cols-2 rounded-2xl sm:grid-cols-4"
    >
      <div className="px-5 py-4" style={{ borderRight: "1px solid var(--hairline)" }}>
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          30d Avg Severity
        </p>
        <div className="mt-1.5 flex items-baseline gap-1">
          <span
            className="tabular text-2xl font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {summary?.overall_average != null ? summary.overall_average : "—"}
          </span>
          {summary?.overall_average != null && (
            <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              / 10
            </span>
          )}
        </div>
      </div>

      <div className="px-5 py-4 sm:border-r" style={{ borderColor: "var(--hairline)" }}>
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          Peak Severity
        </p>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span
            className="tabular text-2xl font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {summary?.peak_severity != null ? summary.peak_severity : "—"}
          </span>
          {summary?.peak_date && (
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {formatShortDate(summary.peak_date)}
            </span>
          )}
        </div>
      </div>

      <div
        className="border-t px-5 py-4 sm:border-r sm:border-t-0"
        style={{ borderColor: "var(--hairline)" }}
      >
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          Logged Entries
        </p>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span
            className="tabular text-2xl font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {summary?.total_entries ?? 0}
          </span>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            last 30d
          </span>
        </div>
      </div>

      <div
        className="border-l border-t px-5 py-4 sm:border-l-0 sm:border-t-0"
        style={{ borderColor: "var(--hairline)" }}
      >
        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
          Trend
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${trendMeta.dotClass}`} aria-hidden="true" />
          <span className={`text-sm font-semibold ${trendMeta.className}`}>{trendMeta.label}</span>
        </div>
      </div>
    </section>
  );
}
