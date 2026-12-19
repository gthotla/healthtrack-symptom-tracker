/** Formatting helpers for timestamps, severity badges, and trend labels. */

import type { TrendDirection } from "../types/symptom";

export function toLocalDateTimeInput(date: Date = new Date()): string {
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(dateString: string): string {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

export function getSeverityBadgeClass(severity: number): string {
  if (severity <= 3) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
  }
  if (severity <= 6) {
    return "bg-amber-50 text-amber-700 ring-amber-600/20";
  }
  return "bg-rose-50 text-rose-700 ring-rose-600/20";
}

export function getSeverityLabel(severity: number): string {
  if (severity <= 3) return "Mild";
  if (severity <= 6) return "Moderate";
  return "Severe";
}

export function getTrendMeta(direction: TrendDirection): { label: string; className: string } {
  switch (direction) {
    case "improving":
      return { label: "Improving", className: "text-emerald-700" };
    case "worsening":
      return { label: "Worsening", className: "text-rose-700" };
    case "stable":
      return { label: "Stable", className: "text-amber-700" };
    case "insufficient_data":
      return { label: "Needs more data", className: "text-slate-500" };
  }
}
