import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ResolvedTheme } from "../hooks/useTheme";
import type { DailyTrendPointDTO } from "../types/symptom";
import { formatShortDate } from "../utils/format";

interface SeverityChartProps {
  points: DailyTrendPointDTO[];
  loading: boolean;
  resolvedTheme: ResolvedTheme;
}

export function SeverityChart({ points, loading, resolvedTheme }: SeverityChartProps) {
  const isDark = resolvedTheme === "dark";
  const strokeColor = isDark ? "#f4f4f5" : "#0f172a";
  const tickColor = isDark ? "#a1a1aa" : "#64748b";
  const gridColor = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.08)";

  const chartData = points.map((point) => ({
    ...point,
    label: formatShortDate(point.date),
  }));

  return (
    <section
      aria-labelledby="severity-trend-heading"
      className="glass-panel rounded-2xl p-5 sm:p-6"
    >
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <div>
          <h2
            id="severity-trend-heading"
            className="text-sm font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Severity trend
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
            Daily average over the last 30 days
          </p>
        </div>
        <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
          Scale 1–10
        </span>
      </div>

      {loading ? (
        <div
          className="flex h-56 items-center justify-center text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          Loading trend…
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center text-center">
          <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
            No entries in the last 30 days
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Add a symptom log to plot the daily average curve.
          </p>
        </div>
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 6, right: 10, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="severityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={isDark ? 0.16 : 0.12} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis
                domain={[1, 10]}
                ticks={[1, 3, 5, 7, 10]}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ stroke: strokeColor, strokeOpacity: 0.22, strokeWidth: 1 }}
                contentStyle={{
                  background: isDark ? "rgba(24, 24, 27, 0.95)" : "rgba(255, 255, 255, 0.94)",
                  backdropFilter: "blur(12px)",
                  border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)"}`,
                  borderRadius: "10px",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.18)",
                  color: isDark ? "#f4f4f5" : "#0f172a",
                  fontSize: "12px",
                  padding: "8px 12px",
                }}
                formatter={(
                  value: number,
                  _name: string,
                  props: { payload?: DailyTrendPointDTO },
                ) => [
                  `${value}/10 · ${props.payload?.entry_count ?? 1} log${
                    (props.payload?.entry_count ?? 1) === 1 ? "" : "s"
                  }`,
                  "Daily avg",
                ]}
              />
              <Area
                type="monotone"
                dataKey="average_severity"
                stroke={strokeColor}
                strokeWidth={2}
                fill="url(#severityFill)"
                dot={{ r: 3, fill: strokeColor, stroke: isDark ? "#18181b" : "#ffffff", strokeWidth: 1.5 }}
                activeDot={{ r: 5, fill: strokeColor, stroke: isDark ? "#18181b" : "#ffffff", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
