"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import {
  ALL_NEEDS_PROFILES,
  type NeedsProfileId,
} from "@/domain/models/needs";
import { PLAIN_LANGUAGE_COPY } from "@/i18n/plain-language-dict";
import { UndoToastBanner } from "./undo-toast-banner";

interface NeedsSettingsModalProps {
  open: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

export function NeedsSettingsModal({
  open,
  onClose,
  triggerRef,
}: NeedsSettingsModalProps) {
  const { locale, t } = useLocale();
  const plainCopy = PLAIN_LANGUAGE_COPY[locale];
  const { selectedNeeds, toggleNeed, setSelectedNeeds, resetNeeds } =
    useAccessibility();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [liveStatus, setLiveStatus] = useState("");
  const [undoPreviousNeeds, setUndoPreviousNeeds] = useState<
    NeedsProfileId[] | null
  >(null);

  useEffect(() => {
    if (!open) return;

    const triggerEl = triggerRef.current;
    // Move focus into the dialog on open
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Restore focus to trigger button when dialog closes
      triggerEl?.focus();
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  const handleToggle = (id: NeedsProfileId) => {
    toggleNeed(id);
    setLiveStatus(t.needs.savedAnnouncement);
  };

  const handleReset = () => {
    const prev = [...selectedNeeds];
    resetNeeds();
    if (prev.length > 0) {
      setUndoPreviousNeeds(prev);
    }
    setLiveStatus(plainCopy.confirmedNeedsReset);
  };

  const handleUndoReset = () => {
    if (!undoPreviousNeeds) return;
    setSelectedNeeds(undoPreviousNeeds);
    setUndoPreviousNeeds(null);
    setLiveStatus(plainCopy.restoredNotice);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="needs-modal-title"
        aria-describedby="needs-modal-desc"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-[#0F2942] bg-white text-[#0F2942] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-slate-200 bg-[#0F2942] p-4 text-white sm:p-5">
          <div className="min-w-0">
            <h2
              id="needs-modal-title"
              className="flex items-center gap-2 text-lg font-extrabold sm:text-xl"
            >
              <SlidersHorizontal
                className="h-5 w-5 shrink-0 text-teal-300"
                aria-hidden="true"
              />
              <span>{t.needs.modalTitle}</span>
            </h2>
            <p
              id="needs-modal-desc"
              className="mt-1 text-xs leading-relaxed text-slate-200 sm:text-sm"
            >
              {t.needs.modalSubtitle}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.needs.closeButton}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border-2 border-white/40 bg-white/10 text-white transition hover:bg-white/20"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div
            role="group"
            aria-label={t.needs.modalTitle}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            {ALL_NEEDS_PROFILES.map((profileId) => {
              const selected = selectedNeeds.includes(profileId);
              const meta = t.needs.profiles[profileId];

              return (
                <button
                  key={profileId}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  onClick={() => handleToggle(profileId)}
                  className={`flex min-h-14 items-start gap-3 rounded-xl border-2 p-3.5 text-start transition ${
                    selected
                      ? "border-[#008080] bg-teal-50 text-[#0F2942]"
                      : "border-slate-300 bg-white text-[#0F2942] hover:border-[#0F2942]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      selected
                        ? "border-[#008080] bg-[#008080] text-white"
                        : "border-slate-400 bg-white text-transparent"
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold leading-snug">
                      {meta.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-slate-700">
                      {meta.hint}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-xs font-semibold text-slate-600">
            {t.needs.applyNote}
          </p>

          {undoPreviousNeeds && (
            <div className="mt-3">
              <UndoToastBanner
                message={plainCopy.confirmedNeedsReset}
                onUndo={handleUndoReset}
                onDismiss={() => setUndoPreviousNeeds(null)}
              />
            </div>
          )}

          <div role="status" aria-live="polite" className="sr-only">
            {liveStatus}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-slate-200 bg-slate-50 p-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-slate-400 bg-white px-4 text-xs font-extrabold text-[#0F2942] transition hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.needs.resetButton}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0F2942] px-5 text-sm font-extrabold text-white transition hover:bg-[#008080]"
          >
            {t.needs.closeButton}
          </button>
        </div>
      </div>
    </div>
  );
}
