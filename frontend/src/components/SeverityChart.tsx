import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DailyTrendPointDTO } from "../types/symptom";
import { formatShortDate } from "../utils/format";

interface SeverityChartProps {
  points: DailyTrendPointDTO[];
  loading: boolean;
}

export function SeverityChart({ points, loading }: SeverityChartProps) {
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
            className="text-sm font-semibold tracking-tight text-slate-900"
          >
            Severity trend
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Daily average over the last 30 days
          </p>
        </div>
        <span className="text-[11px] font-medium text-slate-400">Scale 1–10</span>
      </div>

      {loading ? (
        <div className="flex h-56 items-center justify-center text-xs text-slate-400">
          Loading trend…
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center text-center">
          <p className="text-sm font-medium text-slate-600">No entries in the last 30 days</p>
          <p className="mt-1 text-xs text-slate-400">
            Add a symptom log to plot the daily average curve.
          </p>
        </div>
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 6, right: 10, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="severityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f172a" stopOpacity={0.14} />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="2 4"
                vertical={false}
                stroke="rgba(15, 23, 42, 0.08)"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis
                domain={[1, 10]}
                ticks={[1, 3, 5, 7, 10]}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ stroke: "rgba(15, 23, 42, 0.16)", strokeWidth: 1 }}
                contentStyle={{
                  background: "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  borderRadius: "10px",
                  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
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
                stroke="#0f172a"
                strokeWidth={2}
                fill="url(#severityFill)"
                dot={{ r: 3, fill: "#0f172a", stroke: "#ffffff", strokeWidth: 1.5 }}
                activeDot={{ r: 5, fill: "#0f172a", stroke: "#ffffff", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
