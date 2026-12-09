"use client";

import React from "react";
import { Hand } from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { DEAF_SUPPORT_COPY } from "@/i18n/deaf-dict";

interface DgsVideoSlotProps {
  /** Optional URL to a verified German Sign Language (DGS) video for this page. */
  videoUrl?: string;
  /** Optional WebVTT caption track URL for the DGS video. */
  captionsVttUrl?: string;
  /** Optional page-specific title suffix for accessible labeling. */
  pageContext?: string;
}

/**
 * Reusable German Sign Language (DGS) video container.
 * When a real, verified DGS video URL is configured, it renders an accessible
 * <video> player with optional WebVTT captions. Otherwise it honestly informs
 * users that DGS videos are not yet available and does not fake DGS content.
 */
export function DgsVideoSlot({
  videoUrl,
  captionsVttUrl,
  pageContext,
}: DgsVideoSlotProps) {
  const { locale } = useLocale();
  const copy = DEAF_SUPPORT_COPY[locale].dgs;

  return (
    <section
      aria-label={
        pageContext ? `${copy.heading}: ${pageContext}` : copy.heading
      }
      className="rounded-2xl border-2 border-[#0F2942] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F2942] sm:text-xl">
          <Hand className="h-5 w-5 shrink-0 text-[#008080]" aria-hidden="true" />
          <span>{copy.heading}</span>
        </h2>

        {!videoUrl && (
          <span className="rounded-full border border-amber-700 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-950">
            {copy.statusBadge}
          </span>
        )}
      </div>

      {videoUrl ? (
        <div className="mt-4">
          <video
            controls
            preload="metadata"
            aria-label={copy.videoLabel}
            className="w-full max-w-2xl rounded-xl border-2 border-[#0F2942] bg-black"
          >
            <source src={videoUrl} />
            {captionsVttUrl && (
              <track
                kind="captions"
                src={captionsVttUrl}
                srcLang="de"
                label="Deutsch"
                default
              />
            )}
          </video>
        </div>
      ) : (
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800">
          <p>{copy.body}</p>
          <p className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
            {copy.preparedNote}
          </p>
        </div>
      )}
    </section>
  );
}
