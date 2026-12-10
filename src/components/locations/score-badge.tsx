"use client";

import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { useLocale } from "@/context/locale-context";

interface ScoreBadgeProps {
  score: 1 | 2 | 3 | 4 | 5;
  label?: string;
  /** Marks fictional/demonstration ratings explicitly right next to the score */
  isExample?: boolean;
}

const STATUS_LABELS = {
  de: {
    good: "Gut zugänglich",
    limited: "Eingeschränkt zugänglich",
    barrier: "Barrieren vorhanden",
    outOf: "von 5",
    examplePrefix: "Demo",
    unverifiedSuffix: "ungeprüft",
  },
  en: {
    good: "Good accessibility",
    limited: "Limited accessibility",
    barrier: "Barriers present",
    outOf: "of 5",
    examplePrefix: "Demo",
    unverifiedSuffix: "unverified",
  },
  ar: {
    good: "وصول جيد",
    limited: "وصول محدود",
    barrier: "توجد عوائق",
    outOf: "من 5",
    examplePrefix: "تجريبي",
    unverifiedSuffix: "غير مفحوص",
  },
  uk: {
    good: "Добра доступність",
    limited: "Обмежена доступність",
    barrier: "Є перешкоди",
    outOf: "з 5",
    examplePrefix: "Демо",
    unverifiedSuffix: "не перевірено",
  },
} as const;

export function ScoreBadge({ score, label, isExample = false }: ScoreBadgeProps) {
  const { locale } = useLocale();
  const copy = STATUS_LABELS[locale];

  const tier =
    score >= 4
      ? {
          bg: "bg-emerald-100 border-emerald-700 text-emerald-950",
          Icon: CheckCircle2,
          ariaStatus: copy.good,
        }
      : score === 3
        ? {
            bg: "bg-amber-100 border-amber-700 text-amber-950",
            Icon: AlertTriangle,
            ariaStatus: copy.limited,
          }
        : {
            bg: "bg-red-100 border-red-700 text-red-950",
            Icon: XCircle,
            ariaStatus: copy.barrier,
          };

  const Icon = tier.Icon;
  const exampleNote = isExample
    ? ` (${copy.examplePrefix}, ${copy.unverifiedSuffix})`
    : "";

  return (
    <span
      aria-label={`${label ?? "Score"}${exampleNote}: ${score} ${copy.outOf} (${tier.ariaStatus})`}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-extrabold ${tier.bg}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        {isExample ? `${copy.examplePrefix}: ` : ""}
        {score}/5
        {isExample ? ` (${copy.unverifiedSuffix})` : ""}
      </span>
    </span>
  );
}
