import { AlertCircle, CheckCircle2, X } from "lucide-react";

import type { FeedbackState } from "../hooks/useSymptoms";

interface FeedbackBannerProps {
  feedback: FeedbackState | null;
  onDismiss: () => void;
}

export function FeedbackBanner({ feedback, onDismiss }: FeedbackBannerProps) {
  if (!feedback) {
    return null;
  }

  const isError = feedback.type === "error";

  return (
    <div
      role="alert"
      aria-live={isError ? "assertive" : "polite"}
      className={`glass-panel flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm ${
        isError ? "border-rose-300/60 text-rose-900" : "border-emerald-300/60 text-emerald-900"
      }`}
    >
      <span
        className={`h-5 w-0.5 shrink-0 rounded-full ${isError ? "bg-rose-500" : "bg-emerald-500"}`}
        aria-hidden="true"
      />
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
      )}
      <p className="flex-1 text-[13px] font-medium">{feedback.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
