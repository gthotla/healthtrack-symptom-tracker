import type { SymptomResponseDTO } from "../types/symptom";
import { getSeverityDotClass, getSeverityLabel } from "../utils/format";

interface SymptomTableProps {
  patientId: string;
  items: SymptomResponseDTO[];
  loading: boolean;
}

function splitTimestamp(isoString: string): { date: string; time: string } {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return { date: isoString, time: "" };
  }
  return {
    date: new Intl.DateTimeFormat(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsed),
    time: new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsed),
  };
}

export function SymptomTable({ patientId, items, loading }: SymptomTableProps) {
  return (
    <section
      aria-labelledby="symptom-history-heading"
      className="glass-panel overflow-hidden rounded-2xl"
    >
      <div
        className="flex items-center justify-between gap-2 px-5 py-4 sm:px-6"
        style={{ borderBottom: "1px solid var(--hairline)" }}
      >
        <div>
          <h2
            id="symptom-history-heading"
            className="text-sm font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            History
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
            Chronological order · latest entry at the bottom
          </p>
        </div>
        <span
          className="tabular rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{ background: "var(--surface-subtle)", color: "var(--text-secondary)" }}
        >
          {items.length} {items.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {loading ? (
        <div
          className="px-6 py-10 text-center text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          Loading logs for {patientId}…
        </div>
      ) : items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
            No symptom entries yet for {patientId}
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
            Log a symptom on the left to start tracking progression.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className="text-[11px] font-medium uppercase tracking-wider"
                style={{
                  background: "var(--surface-elevated)",
                  borderBottom: "1px solid var(--hairline)",
                  color: "var(--text-muted)",
                }}
              >
                <th className="w-12 py-2.5 pl-5 pr-2 text-center sm:pl-6">#</th>
                <th className="w-36 px-3 py-2.5">Date &amp; Time</th>
                <th className="px-4 py-2.5">Symptom</th>
                <th className="w-44 py-2.5 pl-3 pr-5 text-right sm:pr-6">Severity</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const { date, time } = splitTimestamp(item.timestamp);
                const isLatest = idx === items.length - 1;
                const fillClass = getSeverityDotClass(item.severity);

                return (
                  <tr
                    key={item.id}
                    className="transition"
                    style={{
                      borderTop: idx > 0 ? "1px solid var(--hairline)" : undefined,
                      background: isLatest ? "var(--surface-elevated)" : "transparent",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--surface-hover)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isLatest
                        ? "var(--surface-elevated)"
                        : "transparent";
                    }}
                  >
                    <td
                      className="tabular py-3.5 pl-5 pr-2 text-center text-xs sm:pl-6"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5">
                      <div
                        className="tabular text-xs font-medium"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {date}
                      </div>
                      <div
                        className="tabular mt-0.5 text-[11px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {time}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-[13px] leading-snug"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {item.symptom_description}
                        </span>
                        {isLatest && (
                          <span
                            className="rounded-md px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide"
                            style={{
                              background: "var(--surface-subtle)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            Latest
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right sm:pr-6">
                      <div className="flex flex-col items-end gap-1.5">
                        <div className="inline-flex items-baseline gap-1.5 text-xs">
                          <span
                            className="tabular font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {item.severity}
                            <span
                              className="font-normal"
                              style={{ color: "var(--text-muted)" }}
                            >
                              /10
                            </span>
                          </span>
                          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {getSeverityLabel(item.severity)}
                          </span>
                        </div>
                        <div
                          className="h-1.5 w-24 overflow-hidden rounded-full"
                          style={{ background: "var(--meter-track)" }}
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full rounded-full ${fillClass}`}
                            style={{ width: `${item.severity * 10}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
