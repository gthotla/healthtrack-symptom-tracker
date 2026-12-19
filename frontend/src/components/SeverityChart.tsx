import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";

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
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="severity-trend-heading" className="text-base font-semibold text-slate-900">
            30-Day Average Severity Trend
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Daily mean severity score across the last 30 days (1 = mild, 10 = severe).
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          Loading trend chart...
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <LineChartIcon className="mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">No trend data for the last 30 days.</p>
          <p className="mt-1 text-xs text-slate-500">
            Log symptoms within the last 30 days to visualize severity progression.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <YAxis
                domain={[1, 10]}
                ticks={[1, 2, 4, 6, 8, 10]}
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.75rem",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                  fontSize: "12px",
                }}
                formatter={(value: number, _name: string, props: { payload?: DailyTrendPointDTO }) => [
                  `${value}/10 (${props.payload?.entry_count ?? 1} log${
                    (props.payload?.entry_count ?? 1) === 1 ? "" : "s"
                  })`,
                  "Avg Severity",
                ]}
              />
              <Line
                type="monotone"
                dataKey="average_severity"
                stroke="#0b7f8a"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#0b7f8a", stroke: "#ffffff", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: "#096670" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
