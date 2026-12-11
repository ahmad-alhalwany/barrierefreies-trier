"use client";

import Link from "next/link";
import {
  Accessibility,
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  Bath,
  CheckCircle2,
  ExternalLink,
  Eye,
  Footprints,
  Globe,
  MapPin,
  XCircle,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import type { TrierLocation, WheelchairStatus } from "@/domain/models/location";
import { FeatureChip } from "./feature-chip";
import { ScoreBadge } from "./score-badge";

interface LocationCardProps {
  location: TrierLocation;
  isSelected?: boolean;
  onFocusOnMap?: (location: TrierLocation) => void;
  distanceMeters?: number;
}

export function LocationCard({
  location,
  isSelected,
  onFocusOnMap,
  distanceMeters,
}: LocationCardProps) {
  const { t } = useLocale();
  const osmMeta = location.osmMeta;

  const getWheelchairMeta = (status: WheelchairStatus) => {
    if (status === "yes") {
      return {
        label: t.osm.wheelchairYes,
        symbol: "✓",
        Icon: CheckCircle2,
        classes: "border-emerald-700 bg-emerald-50 text-emerald-950",
      };
    }
    if (status === "limited") {
      return {
        label: t.osm.wheelchairLimited,
        symbol: "~",
        Icon: AlertTriangle,
        classes: "border-amber-700 bg-amber-50 text-amber-950",
      };
    }
    return {
      label: t.osm.wheelchairNo,
      symbol: "✗",
      Icon: XCircle,
      classes: "border-red-700 bg-red-50 text-red-950",
    };
  };

  if (osmMeta) {
    const wc = getWheelchairMeta(osmMeta.wheelchair);
    const WcIcon = wc.Icon;
    const rampValue = osmMeta.rampWheelchair ?? osmMeta.ramp;

    return (
      <article
        className={`min-w-0 rounded-2xl border-2 bg-white p-4 shadow-sm transition sm:p-5 ${
          isSelected
            ? "border-[#008080] ring-2 ring-[#008080]/30"
            : "border-slate-300 hover:border-[#0F2942]"
        }`}
      >
        <div className="flex min-w-0 flex-col items-stretch gap-2.5">
          <div className="min-w-0 w-full">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#0F2942]">
                {t.categories[location.category]}
              </span>
              {osmMeta.rawCategory && (
                <span className="inline-block rounded-lg border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                  {osmMeta.rawCategory}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-lg border border-teal-700 bg-teal-50 px-2 py-0.5 text-[11px] font-extrabold text-teal-950">
                <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{t.osm.osmSourceBadge}</span>
              </span>
              {distanceMeters !== undefined && (
                <span className="inline-block rounded-lg border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#0F2942]">
                  ~{distanceMeters} {t.home.distanceUnitLabel}
                </span>
              )}
            </div>

            <h3 className="bt-wrap-words mt-2 text-lg font-extrabold leading-snug text-[#0F2942]">
              {location.name}
            </h3>

            {location.address && (
              <p className="mt-1 flex min-w-0 items-start gap-1.5 text-sm text-slate-700">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#008080]"
                  aria-hidden="true"
                />
                <span className="bt-wrap-words min-w-0">{location.address}</span>
              </p>
            )}
          </div>

          {/* Color-independent wheelchair status badge (icon + symbol + localized text + SR prefix) */}
          <span
            className={`inline-flex max-w-full items-center gap-1.5 self-start rounded-full border-2 px-3 py-1 text-xs font-extrabold ${wc.classes}`}
          >
            <WcIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span aria-hidden="true">{wc.symbol}</span>
            <span>
              <span className="sr-only">{t.osm.wheelchairStatusLabel}: </span>
              {wc.label}
            </span>
          </span>
        </div>

        {osmMeta.wheelchairDescription && (
          <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800">
            {osmMeta.wheelchairDescription}
          </p>
        )}

        {/* Render ONLY extra OSM tags that actually exist on this element */}
        {(osmMeta.toiletsWheelchair ||
          osmMeta.entrance ||
          osmMeta.stepCount !== undefined ||
          osmMeta.doorWidth ||
          rampValue ||
          osmMeta.website) && (
          <dl className="mt-3 flex flex-wrap gap-2 text-xs">
            {osmMeta.toiletsWheelchair && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-bold text-[#0F2942]">
                <dt>{t.osm.tagToiletsWheelchair}:</dt>
                <dd>{osmMeta.toiletsWheelchair}</dd>
              </div>
            )}
            {osmMeta.entrance && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-bold text-[#0F2942]">
                <dt>{t.osm.tagEntrance}:</dt>
                <dd>{osmMeta.entrance}</dd>
              </div>
            )}
            {osmMeta.stepCount !== undefined && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-bold text-[#0F2942]">
                <dt>{t.osm.tagSteps}:</dt>
                <dd>{osmMeta.stepCount}</dd>
              </div>
            )}
            {osmMeta.doorWidth && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-bold text-[#0F2942]">
                <dt>{t.osm.tagDoorWidth}:</dt>
                <dd>{osmMeta.doorWidth}</dd>
              </div>
            )}
            {rampValue && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-bold text-[#0F2942]">
                <dt>{t.osm.tagRamp}:</dt>
                <dd>{rampValue}</dd>
              </div>
            )}
            {osmMeta.website && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-teal-700 bg-teal-50 px-2.5 py-1 font-bold text-teal-950">
                <dt className="sr-only">{t.osm.tagWebsite}</dt>
                <dd>
                  <a
                    href={osmMeta.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={-1}
                    className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-[#008080]"
                  >
                    <span>{t.osm.tagWebsite}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs">
          <span className="font-semibold text-slate-600">
            {t.osm.sourceOdbl}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {onFocusOnMap && (
              <button
                type="button"
                onClick={() => onFocusOnMap(location)}
                aria-label={`${location.name} auf der Karte zentrieren`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0F2942] transition hover:bg-slate-100"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{location.name}</span>
              </button>
            )}
            <a
              href={osmMeta.osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={onFocusOnMap ? -1 : undefined}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-[#0F2942] transition hover:bg-slate-100"
            >
              <span>
                {t.osm.viewOsmObject} ({osmMeta.osmType}/{osmMeta.osmId})
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>
    );
  }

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
      {/* Stack meta + title full-width; score below so titles never get letter-crushed */}
      <div className="flex min-w-0 flex-col items-stretch gap-2.5">
        <div className="min-w-0 w-full">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#0F2942]">
              {t.categories[location.category]}
            </span>
            {location.dataSource === "detail_profile" && (
              <>
                <span className="inline-block rounded-lg border border-[#0F2942] bg-[#0F2942] px-2 py-0.5 text-[11px] font-extrabold text-white">
                  {t.osm.detailProfileBadge}
                </span>
                <span className="inline-block rounded-lg border border-amber-500 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-950">
                  {t.osm.exampleSourceBadge}
                </span>
              </>
            )}
            {distanceMeters !== undefined && (
              <span className="inline-block rounded-lg border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#0F2942]">
                ~{distanceMeters} {t.home.distanceUnitLabel}
              </span>
            )}
          </div>
          <h3 className="bt-wrap-words mt-2 text-lg font-extrabold leading-snug text-[#0F2942]">
            {location.name}
          </h3>
          <p className="mt-1 flex min-w-0 items-start gap-1.5 text-sm text-slate-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#008080]" aria-hidden="true" />
            <span className="bt-wrap-words min-w-0">{location.address}</span>
          </p>
        </div>

        <div className="min-w-0 w-full max-w-full">
          <ScoreBadge
            score={location.accessibilityScore}
            label={t.home.scoreLabel}
            isExample={
              location.dataSource !== "osm" && !location.isCommunityAdded
            }
            isCommunity={Boolean(location.isCommunityAdded)}
          />
        </div>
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
        <span className="bt-wrap-words min-w-0">
          {t.home.pavementLabel}: {location.pavementType}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-700">
        {location.communityNotes}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Link
          href={`/ort/${location.id}`}
          onClick={() => onFocusOnMap?.(location)}
          className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-center text-sm font-bold leading-tight text-white transition hover:bg-[#008080]"
        >
          <span>{t.home.inspectDetails}</span>
          <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
        </Link>

        {onFocusOnMap && (
          <button
            type="button"
            tabIndex={-1}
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
