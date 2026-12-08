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
      className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5"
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
            className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2 text-center text-[11px] font-bold leading-tight transition sm:justify-start sm:gap-2 sm:px-4 sm:text-sm ${
              selected
                ? "border-[#0F2942] bg-[#0F2942] text-white shadow-sm"
                : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080] hover:bg-teal-50"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            <span>{chip.label}</span>
          </button>
        );
      })}
    </div>
  );
}
