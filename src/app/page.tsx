"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Cloud,
  CloudRain,
  Columns2,
  HardDrive,
  Info,
  List,
  Map as MapIcon,
  RefreshCw,
  Search,
  Sun,
} from "lucide-react";
import { FilterBar } from "@/components/locations/filter-bar";
import { LocationCard } from "@/components/locations/location-card";
import { RoutePlannerPanel } from "@/components/locations/route-planner-panel";
import { TrierCity3DWrapper } from "@/components/map/trier-city-3d-wrapper";
import { TrierMapWrapper } from "@/components/map/trier-map-wrapper";
import { useLocale } from "@/context/locale-context";
import { useLocations } from "@/context/locations-context";
import type { ComputedRoute } from "@/domain/services/accessible-router";
import { CITY_3D_COPY } from "@/i18n/city-3d-dict";

type ViewMode = "split" | "map" | "city3d" | "list";

export default function HomePage() {
  const { locale, t } = useLocale();
  const city3dCopy = CITY_3D_COPY[locale];
  const {
    locations,
    filteredLocations,
    activeBarrierReports,
    activeFilter,
    setActiveFilter,
    searchQuery,
    setSearchQuery,
    isCloudSynced,
    liveFeed,
    lastSyncedAt,
    refreshLiveData,
    markBarrierResolved,
    confirmBarrierStillActive,
  } = useLocations();

  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(
    null
  );
  const [activeRoute, setActiveRoute] = useState<ComputedRoute | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString(
        locale === "de" ? "de-DE" : locale === "ar" ? "ar-SA" : locale === "uk" ? "uk-UA" : "en-US",
        { hour: "2-digit", minute: "2-digit", second: "2-digit" }
      )
    : null;

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshLiveData();
    setIsRefreshing(false);
  };

  return (
    <div className="space-y-6">
      {/* Hero / Heading Section */}
      <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F2942] sm:text-3xl">
              {t.home.heading}
            </h1>
            <p className="mt-2 text-base text-slate-700">{t.home.subheading}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Trier Weather & Cobblestone Safety Pill */}
            {liveFeed && liveFeed.temperatureC !== null && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold ${
                  liveFeed.cobblestoneSlipRisk !== "low"
                    ? "border-amber-700 bg-amber-50 text-amber-950"
                    : "border-emerald-700 bg-emerald-50 text-emerald-950"
                }`}
              >
                {liveFeed.isRainOrSnow ? (
                  <CloudRain className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  Trier {liveFeed.temperatureC}°C
                  {liveFeed.cobblestoneSlipRisk !== "low"
                    ? locale === "ar"
                      ? " • تحذير: حصى زلق!"
                      : locale === "uk"
                        ? " • Увага: слизька бруківка!"
                        : locale === "en"
                          ? " • Slippery cobblestones!"
                          : " • Rutschiges Kopfsteinpflaster!"
                    : ""}
                </span>
              </div>
            )}

            {/* Weather Sync Timestamp + Manual Refresh (does not claim places/barriers are live) */}
            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0F2942] transition hover:border-[#008080] hover:bg-teal-50"
            >
              {isCloudSynced ? (
                <Cloud className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <HardDrive className="h-4 w-4 text-[#008080]" aria-hidden="true" />
              )}
              <span>
                {t.app.weatherUpdatedLabel}
                {formattedSyncTime ? ` • ${formattedSyncTime}` : ""}
              </span>
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Search & View Switcher */}
        <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 rtl:left-auto rtl:right-3.5"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.home.searchPlaceholder}
              aria-label={t.home.searchPlaceholder}
              className="min-h-12 w-full rounded-xl border-2 border-slate-300 bg-white pl-11 pr-4 text-base text-[#0F2942] placeholder:text-slate-500 focus:border-[#008080] rtl:pl-4 rtl:pr-11"
            />
          </div>

          <div
            role="group"
            aria-label="Ansichtsmodus"
            className="grid w-full grid-cols-2 gap-1 rounded-xl border-2 border-[#0F2942] bg-slate-50 p-1 sm:grid-cols-4 xl:inline-flex xl:w-auto"
          >
            {(
              [
                { id: "split", label: t.home.viewSplit, icon: Columns2 },
                { id: "map", label: t.home.viewMap, icon: MapIcon },
                { id: "city3d", label: city3dCopy.tabLabel, icon: Box },
                { id: "list", label: t.home.viewList, icon: List },
              ] as const
            ).map((mode) => {
              const Icon = mode.icon;
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewMode(mode.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-center text-xs font-bold leading-tight transition sm:px-3.5 sm:text-sm ${
                    active
                      ? "bg-[#0F2942] text-white"
                      : "text-[#0F2942] hover:bg-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="break-words">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessibility Filter Chips */}
        <div className="mt-4">
          <FilterBar activeFilter={activeFilter} onChange={setActiveFilter} />
        </div>
      </section>

      {/* Active Temporary Barrier Alerts Strip */}
      {activeBarrierReports.length > 0 && (
        <section
          aria-labelledby="active-barriers-heading"
          className="rounded-2xl border-2 border-amber-700 bg-amber-50 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="active-barriers-heading"
              className="flex items-center gap-2 text-base font-extrabold text-amber-950"
            >
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {t.home.activeBarriersTitle} ({activeBarrierReports.length})
              </span>
            </h2>
            <Link
              href="/melden"
              className="inline-flex min-h-11 items-center rounded-xl border-2 border-amber-800 bg-white px-3.5 text-xs font-extrabold text-amber-950 hover:bg-amber-100"
            >
              + {t.nav.report}
            </Link>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.home.demoDataNotice}</span>
          </p>
          <div className="mt-3 grid gap-2.5 md:grid-cols-2">
            {activeBarrierReports.slice(0, 4).map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col justify-between rounded-xl border border-amber-400 bg-white p-3.5 text-sm text-slate-900"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="font-extrabold text-[#0F2942]">
                      {rep.title}
                    </strong>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {rep.isExample && (
                        <span className="rounded-full border border-slate-400 bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                          {t.report.exampleTag}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          rep.severity === "critical"
                            ? "bg-red-100 text-red-900"
                            : "bg-amber-100 text-amber-950"
                        }`}
                      >
                        {t.report.severities[rep.severity]}
                      </span>
                    </div>
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-600">
                    {rep.locationName}
                  </div>
                  <p className="mt-1 text-xs text-slate-700">{rep.description}</p>
                </div>

                {/* Community Verification Actions */}
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2.5">
                  <button
                    type="button"
                    onClick={() => void markBarrierResolved(rep.id)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3 text-xs font-extrabold text-emerald-950 transition hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.report.markResolved}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void confirmBarrierStillActive(rep.id)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-700 bg-amber-50 px-3 text-xs font-extrabold text-amber-950 transition hover:bg-amber-100"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {t.report.stillActive} ({rep.stillActiveCount ?? 1})
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Barrier-Free A -> B Route Planner */}
      <RoutePlannerPanel
        locations={locations}
        activeBarriers={activeBarrierReports}
        activeRoute={activeRoute}
        onRouteChange={setActiveRoute}
      />

      {/* Results Count + Demo Data Notice */}
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-700"
      >
        <span>
          {filteredLocations.length} {t.home.resultsCount}
        </span>
        <span className="inline-flex max-w-full items-start gap-1.5 rounded-lg border border-amber-500 bg-amber-50 px-2.5 py-1.5 text-xs font-bold leading-snug text-amber-950 sm:items-center">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
          <span>{t.home.demoDataNotice}</span>
        </span>
      </div>

      {/* Main Split / Map / 3D City / List Content */}
      {viewMode === "city3d" ? (
        <TrierCity3DWrapper
          locations={filteredLocations}
          barrierReports={activeBarrierReports}
          selectedLocationId={selectedLocationId}
          onSelectLocation={(loc) => setSelectedLocationId(loc.id)}
          routeCoordinates={activeRoute?.coordinates}
        />
      ) : (
        <div
          className={
            viewMode === "split"
              ? "grid items-start gap-6 lg:grid-cols-12"
              : "space-y-6"
          }
        >
          {(viewMode === "split" || viewMode === "map") && (
            <div className={viewMode === "split" ? "min-w-0 lg:col-span-7 lg:sticky lg:top-28" : "min-w-0"}>
              <TrierMapWrapper
                locations={filteredLocations}
                barrierReports={activeBarrierReports}
                selectedLocationId={selectedLocationId}
                onSelectLocation={(loc) => setSelectedLocationId(loc.id)}
                routeCoordinates={activeRoute?.coordinates}
              />
            </div>
          )}

          {(viewMode === "split" || viewMode === "list") && (
            <div className={viewMode === "split" ? "min-w-0 space-y-4 lg:col-span-5" : "grid gap-4 md:grid-cols-2"}>
              {filteredLocations.length === 0 ? (
                <div className="rounded-2xl border-2 border-slate-300 bg-white p-8 text-center">
                  <p className="text-base font-bold text-[#0F2942]">
                    {t.home.noResults}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter("all");
                      setSearchQuery("");
                    }}
                    className="mt-4 inline-flex min-h-12 items-center rounded-xl bg-[#0F2942] px-5 text-sm font-bold text-white hover:bg-[#008080]"
                  >
                    {t.home.resetFilters}
                  </button>
                </div>
              ) : (
                filteredLocations.map((location) => (
                  <LocationCard
                    key={location.id}
                    location={location}
                    isSelected={location.id === selectedLocationId}
                    onFocusOnMap={
                      viewMode !== "list"
                        ? (loc) => setSelectedLocationId(loc.id)
                        : undefined
                    }
                  />
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
