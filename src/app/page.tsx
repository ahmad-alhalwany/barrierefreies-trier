"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpDown,
  Box,
  CheckCircle2,
  Cloud,
  CloudRain,
  Columns2,
  Globe,
  HardDrive,
  Info,
  List,
  Loader2,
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
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import { useLocations } from "@/context/locations-context";
import { TRIER_CENTER } from "@/domain/models/location";
import {
  haversineMeters,
  type ComputedRoute,
} from "@/domain/services/accessible-router";
import { CITY_3D_COPY } from "@/i18n/city-3d-dict";
import { PLAIN_LANGUAGE_COPY } from "@/i18n/plain-language-dict";
import { ROUTING_COPY } from "@/i18n/routing-dict";
import { TRUST_COPY } from "@/i18n/trust-dict";

type ViewMode = "split" | "map" | "city3d" | "list";
const INITIAL_LIST_LIMIT = 8;
const LIST_PAGE_SIZE = 30;

export default function HomePage() {
  const { locale, t } = useLocale();
  const { plainLanguage, calmMode, textScale } = useAccessibility();
  const stackHomeSplit = textScale !== "normal";
  const city3dCopy = CITY_3D_COPY[locale];
  const plainCopy = PLAIN_LANGUAGE_COPY[locale];
  const trustCopy = TRUST_COPY[locale];
  const {
    locations,
    osmPlaces,
    filteredLocations,
    showOsmPlaces,
    setShowOsmPlaces,
    isOsmLoading,
    osmFallbackState,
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
  const [mapPickMode, setMapPickMode] = useState<"from" | "to" | null>(null);
  const [pickedEndpoint, setPickedEndpoint] = useState<{
    target: "from" | "to";
    point: { name: string; lat: number; lng: number };
  } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [visibleListLimit, setVisibleListLimit] = useState(INITIAL_LIST_LIMIT);
  const [sortByDistance, setSortByDistance] = useState(false);
  const [routePlannerOpen, setRoutePlannerOpen] = useState(false);

  useEffect(() => {
    if (mapPickMode || activeRoute) {
      setRoutePlannerOpen(true);
    }
  }, [mapPickMode, activeRoute]);

  useEffect(() => {
    setVisibleListLimit(INITIAL_LIST_LIMIT);
  }, [activeFilter, searchQuery, showOsmPlaces, sortByDistance]);

  const sortedOrFilteredLocations = useMemo(() => {
    if (!sortByDistance) {
      return filteredLocations.map((loc) => ({
        location: loc,
        distanceMeters: undefined as number | undefined,
      }));
    }
    return [...filteredLocations]
      .map((loc) => ({
        location: loc,
        distanceMeters: haversineMeters(TRIER_CENTER, loc.coordinates),
      }))
      .sort((a, b) => a.distanceMeters - b.distanceMeters);
  }, [filteredLocations, sortByDistance]);

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString(
        locale === "de"
          ? "de-DE"
          : locale === "ar"
            ? "ar-SA"
            : locale === "uk"
              ? "uk-UA"
              : "en-US",
        { hour: "2-digit", minute: "2-digit", second: "2-digit" }
      )
    : null;

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshLiveData();
    setIsRefreshing(false);
  };

  const visibleListLocations = sortedOrFilteredLocations.slice(
    0,
    visibleListLimit
  );
  const remainingListCount = Math.max(
    0,
    sortedOrFilteredLocations.length - visibleListLocations.length
  );

  return (
    <div className="space-y-6">
      {/* Active Plain Language / Calm Mode Banner */}
      {(plainLanguage || calmMode) && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-emerald-700 bg-emerald-50 px-4 py-3 text-sm font-extrabold text-emerald-950"
        >
          {plainLanguage && <span>{plainCopy.activeBanner}</span>}
          {plainLanguage && calmMode && <span aria-hidden="true">·</span>}
          {calmMode && <span>{plainCopy.calmActiveBanner}</span>}
        </div>
      )}

      {/* Hero / Heading Section */}
      <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F2942] sm:text-3xl">
              {plainLanguage ? plainCopy.homeHeading : t.home.heading}
            </h1>
            <p className="mt-2 text-base text-slate-700">
              {plainLanguage ? plainCopy.homeSubheading : t.home.subheading}
            </p>
          </div>

          <div className="calm-hide flex flex-wrap items-center gap-2">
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

            {/* Weather Sync Timestamp + Manual Refresh */}
            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0F2942] transition hover:border-[#008080] hover:bg-teal-50"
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
            aria-label={t.home.viewModeGroupLabel}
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

        {/* Accessibility Filter Chips + OSM-Daten Toggle */}
        <div className="mt-4">
          <FilterBar
            activeFilter={activeFilter}
            onChange={setActiveFilter}
            showOsmPlaces={showOsmPlaces}
            onToggleOsmPlaces={setShowOsmPlaces}
            osmCount={osmPlaces.length}
          />
        </div>

        {/* Friendly non-blocking Overpass loading / fallback message */}
        {isOsmLoading && (
          <p
            role="status"
            className="mt-3 flex items-center gap-2 text-xs font-bold text-[#008080]"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
            <span>{t.osm.loadingOsm}</span>
          </p>
        )}
        {!isOsmLoading && osmFallbackState === "cached" && (
          <p
            role="status"
            className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950"
          >
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.osm.overpassFallbackCached}</span>
          </p>
        )}
        {!isOsmLoading && osmFallbackState === "empty" && (
          <p
            role="status"
            className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950"
          >
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.osm.overpassFallbackEmpty}</span>
          </p>
        )}
      </section>

      {/* Active Temporary Barrier Alerts Strip */}
      {activeBarrierReports.length > 0 && (
        <details className="group rounded-2xl border-2 border-amber-700 bg-amber-50 open:shadow-sm">
          <summary className="cursor-pointer list-none px-4 py-3 marker:content-none [&::-webkit-details-marker]:hidden">
            <span className="inline-flex min-h-11 w-full flex-wrap items-center justify-between gap-2">
              <span
                id="active-barriers-heading"
                className="inline-flex items-center gap-2 text-base font-extrabold text-amber-950"
              >
                <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {t.home.activeBarriersTitle} ({activeBarrierReports.length})
                </span>
              </span>
              <span className="text-xs font-bold text-amber-900 group-open:hidden">
                {locale === "ar"
                  ? "فتح"
                  : locale === "uk"
                    ? "Відкрити"
                    : locale === "en"
                      ? "Open"
                      : "Öffnen"}
              </span>
            </span>
          </summary>
          <div className="border-t border-amber-300 px-4 pb-4 pt-2 sm:px-5">
          <div className="flex flex-wrap items-center justify-end gap-2">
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
                          {t.report.exampleTag} ({t.osm.exampleSourceBadge})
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
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3 text-xs font-extrabold text-emerald-950 transition hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.report.markResolved}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void confirmBarrierStillActive(rep.id)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-amber-700 bg-amber-50 px-3 text-xs font-extrabold text-amber-950 transition hover:bg-amber-100"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {t.report.stillActive} ({rep.stillActiveCount ?? 1})
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          </div>
        </details>
      )}

      {/* Route planner collapsed by default so Tab can reach the footer quickly */}
      <details
        className="group rounded-2xl border-2 border-[#0F2942] bg-white open:shadow-sm"
        open={routePlannerOpen}
        onToggle={(e) =>
          setRoutePlannerOpen((e.target as HTMLDetailsElement).open)
        }
      >
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-extrabold text-[#0F2942] marker:content-none [&::-webkit-details-marker]:hidden">
          <span className="inline-flex min-h-11 w-full items-center justify-between gap-3">
            <span>{ROUTING_COPY[locale].title}</span>
            <span className="text-xs font-bold text-slate-600 group-open:hidden">
              {locale === "ar"
                ? "فتح"
                : locale === "uk"
                  ? "Відкрити"
                  : locale === "en"
                    ? "Open"
                    : "Öffnen"}
            </span>
          </span>
        </summary>
        <div className="border-t border-slate-200 px-1 pb-2 pt-1 sm:px-2">
          <RoutePlannerPanel
            locations={locations}
            osmPlaces={osmPlaces}
            activeBarriers={activeBarrierReports}
            activeRoute={activeRoute}
            onRouteChange={setActiveRoute}
            mapPickMode={mapPickMode}
            onSetMapPickMode={(mode) => {
              setMapPickMode(mode);
              if (mode) {
                if (viewMode === "list" || viewMode === "city3d") {
                  setViewMode("split");
                }
                setTimeout(() => {
                  document
                    .getElementById("map-section")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                }, 60);
              }
            }}
            pickedEndpoint={pickedEndpoint}
            onConsumePickedEndpoint={() => setPickedEndpoint(null)}
          />
        </div>
      </details>

      {/* Results Count + Sort by Distance + Honest Data Source Labels */}
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-700"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span>
            {filteredLocations.length} {t.home.resultsCount}
          </span>
          <button
            type="button"
            onClick={() => setSortByDistance((v) => !v)}
            aria-pressed={sortByDistance}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-3 py-1 text-xs font-extrabold transition ${
              sortByDistance
                ? "border-[#0F2942] bg-[#0F2942] text-white"
                : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080]"
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.home.sortByDistance}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showOsmPlaces && osmPlaces.length > 0 && (
            <span className="inline-flex max-w-full items-start gap-1.5 rounded-lg border border-teal-700 bg-teal-50 px-2.5 py-1.5 text-xs font-bold leading-snug text-teal-950 sm:items-center">
              <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
              <span>{t.osm.unverifiedNotice}</span>
            </span>
          )}
          <span className="inline-flex max-w-full items-start gap-1.5 rounded-lg border border-amber-500 bg-amber-50 px-2.5 py-1.5 text-xs font-bold leading-snug text-amber-950 sm:items-center">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
            <span>{trustCopy.demoProfilesSummary}</span>
          </span>
        </div>
      </div>

      {/* Keep skip-link targets (#map-section / #places-list) always in the DOM */}
      {viewMode === "list" && (
        <div id="map-section" tabIndex={-1} className="sr-only focus:not-sr-only focus:rounded-xl focus:border-2 focus:border-[#0F2942] focus:bg-white focus:p-3">
          <p className="text-sm font-bold text-[#0F2942]">
            {t.home.viewModeMapHint}
          </p>
          <button
            type="button"
            className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-[#0F2942] px-4 text-sm font-extrabold text-white"
            onClick={() => setViewMode("map")}
          >
            {t.home.viewMap}
          </button>
        </div>
      )}
      {(viewMode === "map" || viewMode === "city3d") && (
        <div id="places-list" tabIndex={-1} className="sr-only focus:not-sr-only focus:rounded-xl focus:border-2 focus:border-[#0F2942] focus:bg-white focus:p-3">
          <p className="text-sm font-bold text-[#0F2942]">
            {t.home.viewModeListHint}
          </p>
          <button
            type="button"
            className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-[#0F2942] px-4 text-sm font-extrabold text-white"
            onClick={() => setViewMode("list")}
          >
            {t.home.viewList}
          </button>
        </div>
      )}

      {/* Main Split / Map / 3D City / List Content */}
      {viewMode === "city3d" ? (
        <div id="map-section" tabIndex={-1} className="focus:outline-none">
          <TrierCity3DWrapper
            locations={locations}
            barrierReports={activeBarrierReports}
            selectedLocationId={selectedLocationId}
            onSelectLocation={(loc) => setSelectedLocationId(loc.id)}
            routeCoordinates={activeRoute?.coordinates}
          />
        </div>
      ) : (
        <div
          className={
            viewMode === "split"
              ? stackHomeSplit
                ? "bt-home-split flex flex-col items-stretch gap-6"
                : "bt-home-split grid items-start gap-6 lg:grid-cols-12"
              : "space-y-6"
          }
        >
          {(viewMode === "split" || viewMode === "map") && (
            <div
              id="map-section"
              tabIndex={-1}
              className={
                viewMode === "split"
                  ? stackHomeSplit
                    ? "min-w-0 w-full focus:outline-none"
                    : "min-w-0 focus:outline-none lg:col-span-7 lg:sticky lg:top-28"
                  : "min-w-0 focus:outline-none"
              }
            >
              <a
                href="#places-list"
                className="mb-3 inline-flex min-h-11 items-center rounded-xl border-2 border-[#0F2942] bg-white px-4 text-sm font-extrabold text-[#0F2942] underline-offset-2 hover:bg-slate-100 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008080]"
              >
                {t.home.skipMapToList}
              </a>
              <TrierMapWrapper
                locations={filteredLocations}
                barrierReports={activeBarrierReports}
                selectedLocationId={selectedLocationId}
                onSelectLocation={(loc) => setSelectedLocationId(loc.id)}
                routeCoordinates={activeRoute?.coordinates}
                mapPickMode={mapPickMode}
                onMapPickPoint={(pt) => {
                  if (!mapPickMode) return;
                  setPickedEndpoint({
                    target: mapPickMode,
                    point: {
                      name:
                        pt.name ??
                        `${pt.lat.toFixed(5)}, ${pt.lng.toFixed(5)}`,
                      lat: pt.lat,
                      lng: pt.lng,
                    },
                  });
                  setMapPickMode(null);
                }}
                onCancelMapPick={() => setMapPickMode(null)}
                onSelectRouteEndpoint={(target, pt) => {
                  setPickedEndpoint({ target, point: pt });
                  setMapPickMode(null);
                }}
              />
            </div>
          )}

          {(viewMode === "split" || viewMode === "list") && (
            <div
              id="places-list"
              tabIndex={-1}
              className={
                viewMode === "split"
                  ? stackHomeSplit
                    ? "min-w-0 w-full space-y-4 focus:outline-none"
                    : "min-w-0 space-y-4 focus:outline-none lg:col-span-5"
                  : "min-w-0 space-y-4 focus:outline-none"
              }
            >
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
                <>
                  <div
                    className={
                      viewMode === "list" && !stackHomeSplit
                        ? "grid gap-4 md:grid-cols-2"
                        : "space-y-4"
                    }
                  >
                    {visibleListLocations.map((entry) => (
                      <LocationCard
                        key={entry.location.id}
                        location={entry.location}
                        distanceMeters={entry.distanceMeters}
                        isSelected={entry.location.id === selectedLocationId}
                        onFocusOnMap={
                          viewMode !== "list"
                            ? (loc) => setSelectedLocationId(loc.id)
                            : undefined
                        }
                      />
                    ))}
                  </div>

                  {remainingListCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleListLimit((prev) => prev + LIST_PAGE_SIZE)
                      }
                      className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0F2942] transition hover:bg-slate-100"
                    >
                      {t.osm.showMorePlaces} (+
                      {Math.min(LIST_PAGE_SIZE, remainingListCount)} /{" "}
                      {remainingListCount})
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
