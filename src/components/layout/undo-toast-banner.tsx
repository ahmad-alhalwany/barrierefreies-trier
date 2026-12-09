"use client";

import React from "react";
import { CheckCircle2, RotateCcw, X } from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { PLAIN_LANGUAGE_COPY } from "@/i18n/plain-language-dict";

interface UndoToastBannerProps {
  message: string;
  onUndo?: () => void;
  onDismiss: () => void;
}

export function UndoToastBanner({
  message,
  onUndo,
  onDismiss,
}: UndoToastBannerProps) {
  const { locale } = useLocale();
  const copy = PLAIN_LANGUAGE_COPY[locale];

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#008080] bg-teal-50 px-4 py-3 text-sm font-extrabold text-[#0F2942] shadow-sm"
    >
      <div className="flex items-center gap-2">
        <CheckCircle2
          className="h-5 w-5 shrink-0 text-emerald-700"
          aria-hidden="true"
        />
        <span>{message}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#0F2942] px-3.5 text-xs font-extrabold text-white hover:bg-[#008080]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{copy.undoBtn}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label={copy.dismissBtn}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-[#0F2942] hover:bg-slate-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
