"use client";

import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { useLocale } from "@/context/locale-context";

interface ScoreBadgeProps {
  score: 1 | 2 | 3 | 4 | 5;
  label?: string;
  /** Marks fictional/demonstration ratings explicitly right next to the score */
  isExample?: boolean;
  /** Marks user-submitted community ratings as unverified (not official) */
  isCommunity?: boolean;
}

const STATUS_LABELS = {
  de: {
    good: "Gut zugänglich",
    limited: "Eingeschränkt zugänglich",
    barrier: "Barrieren vorhanden",
    outOf: "von 5",
    exampleLabel: "Beispielbewertung – nicht verifiziert",
    communityLabel: "Community-Bewertung – nicht geprüft",
    scoreFallback: "Bewertung",
  },
  en: {
    good: "Good accessibility",
    limited: "Limited accessibility",
    barrier: "Barriers present",
    outOf: "of 5",
    exampleLabel: "Example rating – unverified",
    communityLabel: "Community rating – unverified",
    scoreFallback: "Rating",
  },
  ar: {
    good: "وصول جيد",
    limited: "وصول محدود",
    barrier: "توجد عوائق",
    outOf: "من 5",
    exampleLabel: "تقييم تجريبي – غير موثّق",
    communityLabel: "تقييم مجتمعي – غير مفحوص",
    scoreFallback: "التقييم",
  },
  uk: {
    good: "Добра доступність",
    limited: "Обмежена доступність",
    barrier: "Є перешкоди",
    outOf: "з 5",
    exampleLabel: "Приклад оцінки – не перевірено",
    communityLabel: "Оцінка спільноти – не перевірено",
    scoreFallback: "Оцінка",
  },
} as const;

export function ScoreBadge({
  score,
  label,
  isExample = false,
  isCommunity = false,
}: ScoreBadgeProps) {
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
  const provenanceLabel = isExample
    ? copy.exampleLabel
    : isCommunity
      ? copy.communityLabel
      : null;
  const provenanceNote = provenanceLabel ? ` (${provenanceLabel})` : "";

  return (
    <span
      aria-label={`${label ?? copy.scoreFallback}${provenanceNote}: ${score} ${copy.outOf} (${tier.ariaStatus})`}
      className={`inline-flex w-full max-w-full items-start gap-1.5 rounded-xl border-2 px-3 py-1 text-xs font-extrabold leading-snug sm:w-auto sm:text-sm ${tier.bg}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="bt-wrap-words min-w-0">
        {score}/5
        {provenanceLabel ? ` · ${provenanceLabel}` : ""}
      </span>
    </span>
  );
}
