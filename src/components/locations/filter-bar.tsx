"use client";

import { Accessibility, ArrowUpDown, Eye, Layers } from "lucide-react";
import { useLocale } from "@/context/locale-context";
import type { AccessibilityFilter } from "@/domain/models/location";

interface FilterBarProps {
  activeFilter: AccessibilityFilter;
  onChange: (filter: AccessibilityFilter) => void;
}

export function FilterBar({ activeFilter, onChange }: FilterBarProps) {
  const { t } = useLocale();

  const chips: {
    id: AccessibilityFilter;
    label: string;
    icon: typeof Layers;
  }[] = [
    { id: "all", label: t.home.filterAll, icon: Layers },
    { id: "wheelchair", label: t.home.filterWheelchair, icon: Accessibility },
    { id: "elevator", label: t.home.filterElevator, icon: ArrowUpDown },
    {
      id: "visually_impaired",
      label: t.home.filterVisuallyImpaired,
      icon: Eye,
    },
  ];

  return (
    <div
      role="group"
      aria-label={t.home.filtersLabel}
      className="flex flex-wrap gap-2.5"
    >
      {chips.map((chip) => {
        const Icon = chip.icon;
        const selected = activeFilter === chip.id;

        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => onChange(chip.id)}
            aria-pressed={selected}
            className={`inline-flex min-h-12 items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-bold transition ${
              selected
                ? "border-[#0F2942] bg-[#0F2942] text-white shadow-sm"
                : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080] hover:bg-teal-50"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{chip.label}</span>
          </button>
        );
      })}
    </div>
  );
}
