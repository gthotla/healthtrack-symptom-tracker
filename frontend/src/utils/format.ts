/** Formatting helpers for timestamps, severity indicators, and trend labels. */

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
    month: "short",
    day: "numeric",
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

export function getSeverityDotClass(severity: number): string {
  if (severity <= 3) return "bg-emerald-500";
  if (severity <= 6) return "bg-amber-500";
  return "bg-rose-500";
}

export function getSeverityTextClass(severity: number): string {
  if (severity <= 3) return "text-emerald-700";
  if (severity <= 6) return "text-amber-700";
  return "text-rose-700";
}

export function getSeverityBadgeClass(severity: number): string {
  if (severity <= 3) {
    return "bg-emerald-500/10 text-emerald-800 border-emerald-500/20";
  }
  if (severity <= 6) {
    return "bg-amber-500/10 text-amber-800 border-amber-500/20";
  }
  return "bg-rose-500/10 text-rose-800 border-rose-500/20";
}

export function getSeverityLabel(severity: number): string {
  if (severity <= 3) return "Mild";
  if (severity <= 6) return "Moderate";
  return "Severe";
}

export function getTrendMeta(direction: TrendDirection): {
  label: string;
  className: string;
  dotClass: string;
} {
  switch (direction) {
    case "improving":
      return { label: "Improving", className: "text-emerald-700", dotClass: "bg-emerald-500" };
    case "worsening":
      return { label: "Worsening", className: "text-rose-700", dotClass: "bg-rose-500" };
    case "stable":
      return { label: "Stable", className: "text-amber-700", dotClass: "bg-amber-500" };
    case "insufficient_data":
      return { label: "Gathering data", className: "text-slate-500", dotClass: "bg-slate-400" };
  }
}
