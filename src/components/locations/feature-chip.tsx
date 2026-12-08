"use client";

import type { LucideIcon } from "lucide-react";
import { Check, CheckCircle2, X, XCircle } from "lucide-react";
import { useLocale } from "@/context/locale-context";

interface FeatureChipProps {
  label: string;
  available: boolean;
  icon?: LucideIcon;
  variant?: "pill" | "card";
  tone?: "emerald" | "teal";
}

export function FeatureChip({
  label,
  available,
  icon: FeatureIcon,
  variant = "pill",
  tone = "emerald",
}: FeatureChipProps) {
  const { t } = useLocale();
  const stateText = available ? t.home.available : t.home.notAvailable;

  if (variant === "card") {
    return (
      <div
        className={`flex min-w-0 items-center gap-3 rounded-xl border-2 p-3.5 sm:p-4 ${
          available
            ? "border-emerald-700 bg-emerald-50 text-emerald-950"
            : "border-red-700 bg-red-50 text-red-950"
        }`}
      >
        {available ? (
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
        ) : (
          <XCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <div className="break-words text-sm font-extrabold leading-snug">
            {label}
            <span className="sr-only">: </span>
          </div>
          <div className="text-xs font-semibold">
            <span aria-hidden="true">{available ? "✓ " : "✗ "}</span>
            {stateText}
          </div>
        </div>
      </div>
    );
  }

  const availableClasses =
    tone === "teal"
      ? "border-teal-700 bg-teal-50 text-teal-950"
      : "border-emerald-700 bg-emerald-50 text-emerald-950";

  return (
    <li
      className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
        available
          ? availableClasses
          : "border-red-300 bg-red-50 text-red-900"
      }`}
    >
      {FeatureIcon && (
        <FeatureIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="break-words leading-snug">
        {label}
        <span className="sr-only">: {stateText}</span>
      </span>
      {available ? (
        <Check
          className="h-3.5 w-3.5 shrink-0 stroke-[3]"
          aria-hidden="true"
        />
      ) : (
        <X className="h-3.5 w-3.5 shrink-0 stroke-[3]" aria-hidden="true" />
      )}
    </li>
  );
}
