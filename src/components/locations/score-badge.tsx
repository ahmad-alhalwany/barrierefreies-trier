"use client";

import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

interface ScoreBadgeProps {
  score: 1 | 2 | 3 | 4 | 5;
  label?: string;
}

export function ScoreBadge({ score, label }: ScoreBadgeProps) {
  const tier =
    score >= 4
      ? {
          bg: "bg-emerald-100 border-emerald-700 text-emerald-950",
          Icon: CheckCircle2,
          ariaStatus: "Gut barrierefrei",
        }
      : score === 3
        ? {
            bg: "bg-amber-100 border-amber-700 text-amber-950",
            Icon: AlertTriangle,
            ariaStatus: "Eingeschränkt barrierefrei",
          }
        : {
            bg: "bg-red-100 border-red-700 text-red-950",
            Icon: XCircle,
            ariaStatus: "Barrieren vorhanden",
          };

  const Icon = tier.Icon;

  return (
    <span
      aria-label={`${label ?? "Score"}: ${score} von 5 (${tier.ariaStatus})`}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-extrabold ${tier.bg}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{score}/5</span>
    </span>
  );
}
