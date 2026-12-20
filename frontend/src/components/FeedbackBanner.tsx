import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

import type { FeedbackState } from "../hooks/useSymptoms";

interface FeedbackBannerProps {
  feedback: FeedbackState | null;
  onDismiss: () => void;
}

const SUCCESS_AUTO_DISMISS_MS = 4000;

export function FeedbackBanner({ feedback, onDismiss }: FeedbackBannerProps) {
  useEffect(() => {
    if (!feedback || feedback.type === "error") {
      return;
    }
    const timer = window.setTimeout(onDismiss, SUCCESS_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [feedback, onDismiss]);

  if (!feedback) {
    return null;
  }

  const isError = feedback.type === "error";

  const alertContent = (
    <>
      <span
        className={`h-5 w-0.5 shrink-0 rounded-full ${isError ? "bg-rose-500" : "bg-emerald-500"}`}
        aria-hidden="true"
      />
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
      )}
      <p className="flex-1 text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
        {feedback.message}
      </p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="rounded-lg p-1 transition hover:opacity-80"
        style={{ color: "var(--text-muted)" }}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </>
  );

  return (
    <>
      {isError && (
        <div
          role="alert"
          aria-live="assertive"
          className="glass-panel flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm"
          style={{ borderColor: "rgba(225, 29, 72, 0.3)" }}
        >
          {alertContent}
        </div>
      )}

      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm justify-end sm:right-6 sm:top-6">
        <div
          role={isError ? "status" : "alert"}
          aria-live={isError ? "off" : "polite"}
          className="glass-panel pointer-events-auto flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm shadow-lg"
          style={{
            borderColor: isError ? "rgba(225, 29, 72, 0.3)" : "rgba(16, 185, 129, 0.32)",
          }}
        >
          {alertContent}
        </div>
      </div>
    </>
  );
}
