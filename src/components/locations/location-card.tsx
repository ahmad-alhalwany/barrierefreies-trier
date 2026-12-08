"use client";

import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  ArrowUpDown,
  Bath,
  Eye,
  Footprints,
  MapPin,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import type { TrierLocation } from "@/domain/models/location";
import { FeatureChip } from "./feature-chip";
import { ScoreBadge } from "./score-badge";

interface LocationCardProps {
  location: TrierLocation;
  isSelected?: boolean;
  onFocusOnMap?: (location: TrierLocation) => void;
}

export function LocationCard({
  location,
  isSelected,
  onFocusOnMap,
}: LocationCardProps) {
  const { t } = useLocale();
  const isCobblestone = location.pavementType
    .toLowerCase()
    .includes("kopfsteinpflaster");

  return (
    <article
      className={`min-w-0 rounded-2xl border-2 bg-white p-4 shadow-sm transition sm:p-5 ${
        isSelected
          ? "border-[#008080] ring-2 ring-[#008080]/30"
          : "border-slate-300 hover:border-[#0F2942]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#0F2942]">
            {t.categories[location.category]}
          </span>
          <h3 className="mt-2 break-words text-lg font-extrabold leading-snug text-[#0F2942]">
            {location.name}
          </h3>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#008080]" aria-hidden="true" />
            <span className="break-words">{location.address}</span>
          </p>
        </div>

        <ScoreBadge
          score={location.accessibilityScore}
          label={t.home.scoreLabel}
        />
      </div>

      {/* Accessibility Feature Pills */}
      <ul
        aria-label={t.detail.checklistTitle}
        className="mt-4 flex flex-wrap gap-2 text-xs font-bold"
      >
        <FeatureChip
          label={t.home.ramp}
          available={location.hasWheelchairRamp}
          icon={Accessibility}
        />
        <FeatureChip
          label={t.home.elevator}
          available={location.hasElevator}
          icon={ArrowUpDown}
        />
        <FeatureChip
          label={t.home.restroom}
          available={location.hasAccessibleRestroom}
          icon={Bath}
        />
        <FeatureChip
          label={t.home.tactile}
          available={location.hasTactileGuidance}
          icon={Eye}
          tone="teal"
        />
      </ul>

      {/* Pavement Badge */}
      <div
        className={`mt-3 inline-flex max-w-full items-start gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold leading-snug sm:items-center ${
          isCobblestone
            ? "border-amber-700 bg-amber-50 text-amber-950"
            : "border-slate-300 bg-slate-50 text-slate-900"
        }`}
      >
        <Footprints className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" aria-hidden="true" />
        <span className="break-words">
          {t.home.pavementLabel}: {location.pavementType}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-700">
        {location.communityNotes}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Link
          href={`/ort/${location.id}`}
          className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-center text-sm font-bold leading-tight text-white transition hover:bg-[#008080]"
        >
          <span>{t.home.inspectDetails}</span>
          <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
        </Link>

        {onFocusOnMap && (
          <button
            type="button"
            onClick={() => onFocusOnMap(location)}
            aria-label={`${location.name} auf der Karte zentrieren`}
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white px-3 text-[#0F2942] transition hover:bg-slate-100"
          >
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
