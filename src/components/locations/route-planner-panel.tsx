"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  Globe,
  HelpCircle,
  MapPin,
  Navigation,
  Pause,
  Play,
  Printer,
  Radio,
  RotateCcw,
  Route,
  Search,
  Share2,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import {
  getAvailableVoices,
  pauseSpeaking,
  resumeSpeaking,
  speakText,
  stopSpeaking,
} from "@/data/services/speech-service";
import type { OrientationFeature, TrierLocation } from "@/domain/models/location";
import type { RouterProfileId } from "@/domain/models/needs";
import type { BarrierReport } from "@/domain/models/report";
import {
  calculateAccessibleRoute,
  type ComputedRoute,
  type StreetGraph,
} from "@/domain/services/accessible-router";
import {
  buildTurnByTurnInstructions,
  evaluateLiveGpsStepProgress,
  triggerHapticCue,
} from "@/domain/services/guidance-service";
import {
  searchTrierAddresses,
  type NominatimSearchResult,
} from "@/data/osm/nominatim-search";
import type { Locale } from "@/i18n/types";
import { DEAF_SUPPORT_COPY } from "@/i18n/deaf-dict";
import { POWER_FEATURES_COPY } from "@/i18n/power-features-dict";
import { ROUTE_PICKER_COPY } from "@/i18n/route-picker-dict";
import { translateOsmSurface } from "@/i18n/osm-surface";
import { ROUTING_COPY } from "@/i18n/routing-dict";
import { TRUST_COPY } from "@/i18n/trust-dict";

interface RoutePlannerPanelProps {
  locations: TrierLocation[];
  osmPlaces?: TrierLocation[];
  activeBarriers: BarrierReport[];
  activeRoute: ComputedRoute | null;
  onRouteChange: (route: ComputedRoute | null) => void;
  mapPickMode?: "from" | "to" | null;
  onSetMapPickMode?: (mode: "from" | "to" | null) => void;
  pickedEndpoint?: {
    target: "from" | "to";
    point: { name: string; lat: number; lng: number };
  } | null;
  onConsumePickedEndpoint?: () => void;
}

function makeCustomEndpointLocation(
  id: string,
  name: string,
  lat: number,
  lng: number
): TrierLocation {
  return {
    id,
    name,
    category: "Alltag & Handel",
    address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    coordinates: { lat, lng },
    hasWheelchairRamp: false,
    hasElevator: false,
    hasAccessibleRestroom: false,
    hasTactileGuidance: false,
    hasAudioSignals: false,
    pavementType: "Keine Angabe",
    accessibilityScore: 3,
    communityNotes: "",
    updatedAt: new Date().toISOString(),
  };
}

const ROUTER_PROFILES: readonly RouterProfileId[] = [
  "manual_wheelchair",
  "e_wheelchair",
  "rollator",
];

export function RoutePlannerPanel({
  locations,
  osmPlaces = [],
  activeBarriers,
  activeRoute,
  onRouteChange,
  mapPickMode = null,
  onSetMapPickMode,
  pickedEndpoint = null,
  onConsumePickedEndpoint,
}: RoutePlannerPanelProps) {
  const { locale, t } = useLocale();
  const {
    derivedDefaults,
    needsRevision,
    hapticsEnabled,
    toggleHapticsEnabled,
  } = useAccessibility();
  const copy = ROUTING_COPY[locale];
  const pickerCopy = ROUTE_PICKER_COPY[locale];
  const powerCopy = POWER_FEATURES_COPY[locale];
  const trustCopy = TRUST_COPY[locale];

  const [profile, setProfile] = useState<RouterProfileId>("manual_wheelchair");
  const [fromId, setFromId] = useState(locations[0]?.id ?? "porta-nigra");
  const [toId, setToId] = useState(
    locations[3]?.id ?? locations[1]?.id ?? "trier-hauptbahnhof"
  );
  const [shareCopied, setShareCopied] = useState(false);
  const [liveGpsActive, setLiveGpsActive] = useState(false);
  const [liveGpsInfo, setLiveGpsInfo] = useState<string | null>(null);
  const liveGpsWatchIdRef = React.useRef<number | null>(null);
  const activeStepIdxRef = React.useRef(0);
  const urlHydratedRef = React.useRef(false);
  const [customFromPoint, setCustomFromPoint] = useState<TrierLocation | null>(
    null
  );
  const [customToPoint, setCustomToPoint] = useState<TrierLocation | null>(
    null
  );
  const [osmFilterQuery, setOsmFilterQuery] = useState("");
  const [endpointStatus, setEndpointStatus] = useState<string | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [addressSearchTarget, setAddressSearchTarget] = useState<
    "from" | "to" | null
  >(null);
  const [addressQuery, setAddressQuery] = useState("");
  const [addressResults, setAddressResults] = useState<NominatimSearchResult[]>(
    []
  );
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [addressSearchedOnce, setAddressSearchedOnce] = useState(false);
  const [avoidSteps, setAvoidSteps] = useState(true);
  const [avoidCobblestones, setAvoidCobblestones] = useState(true);
  const [avoidBarriers, setAvoidBarriers] = useState(true);
  const [avoidSteepSlopes, setAvoidSteepSlopes] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [osmGraph, setOsmGraph] = useState<StreetGraph | null>(null);
  const [orientationFeatures, setOrientationFeatures] = useState<
    OrientationFeature[]
  >([]);

  // Turn-by-turn audio guidance state
  const [useClockFace, setUseClockFace] = useState(false);
  const [speechLangLocale, setSpeechLangLocale] = useState<Locale>(locale);
  const [speechRate, setSpeechRate] = useState<number>(0.95);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  useEffect(() => {
    setSpeechLangLocale(locale);
  }, [locale]);

  // Load available browser SpeechSynthesis voices
  useEffect(() => {
    const refreshVoices = () => {
      setVoices(getAvailableVoices(speechLangLocale));
    };
    refreshVoices();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.(
          "voiceschanged",
          refreshVoices
        );
      };
    }
  }, [speechLangLocale]);

  // Sync default router profile & clock-face preference from "Meine Bedürfnisse"
  useEffect(() => {
    if (needsRevision > 0) {
      setProfile(derivedDefaults.routerProfile);
      if (derivedDefaults.preferOrientationLayer) {
        setUseClockFace(true);
      }
    }
  }, [
    needsRevision,
    derivedDefaults.routerProfile,
    derivedDefaults.preferOrientationLayer,
  ]);

  // Lazily load the precomputed OpenStreetMap street graph after first paint
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const { loadTrierStreetGraph } = await import(
        "@/data/osm/street-graph-loader"
      );
      const graph = await loadTrierStreetGraph();
      if (!cancelled && graph) {
        setOsmGraph(graph);
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, []);

  // Load OSM orientation crossings/signals lazily when a route becomes active
  useEffect(() => {
    if (!activeRoute || orientationFeatures.length > 0) return;
    let cancelled = false;
    void import("@/data/osm/overpass-orientation")
      .then((mod) => mod.loadTrierOrientationFeatures())
      .then((res) => {
        if (!cancelled) setOrientationFeatures(res.features);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeRoute, orientationFeatures.length]);

  const turnInstructions = useMemo(() => {
    if (!activeRoute) return [];
    return buildTurnByTurnInstructions(activeRoute, {
      locale: speechLangLocale,
      useClockFace,
      orientationFeatures,
    });
  }, [activeRoute, speechLangLocale, useClockFace, orientationFeatures]);

  useEffect(() => {
    setActiveStepIdx(0);
    activeStepIdxRef.current = 0;
  }, [activeRoute?.fromName, activeRoute?.toName]);

  useEffect(() => {
    activeStepIdxRef.current = activeStepIdx;
  }, [activeStepIdx]);

  // Cleanup Live GPS watcher on unmount or when route clears
  useEffect(() => {
    if (!activeRoute && liveGpsWatchIdRef.current !== null) {
      navigator.geolocation?.clearWatch(liveGpsWatchIdRef.current);
      liveGpsWatchIdRef.current = null;
      setLiveGpsActive(false);
      setLiveGpsInfo(null);
    }
    return () => {
      if (liveGpsWatchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation?.clearWatch(liveGpsWatchIdRef.current);
        liveGpsWatchIdRef.current = null;
      }
    };
  }, [activeRoute]);

  const handleShareRoute = async () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("from", fromId);
    url.searchParams.set("to", toId);
    url.searchParams.set("profile", profile);
    try {
      await navigator.clipboard.writeText(url.toString());
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 4000);
    } catch {
      window.history.replaceState({}, "", url.toString());
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 4000);
    }
  };

  const handleToggleLiveGps = () => {
    if (liveGpsActive) {
      if (liveGpsWatchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(liveGpsWatchIdRef.current);
      }
      liveGpsWatchIdRef.current = null;
      setLiveGpsActive(false);
      setLiveGpsInfo(null);
      return;
    }

    if (
      !activeRoute ||
      typeof navigator === "undefined" ||
      !navigator.geolocation
    ) {
      setLiveGpsInfo(powerCopy.liveGpsUnavailable);
      return;
    }

    setLiveGpsActive(true);
    setLiveGpsInfo(powerCopy.liveGpsActive);

    liveGpsWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const progress = evaluateLiveGpsStepProgress(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          activeRoute,
          activeStepIdxRef.current
        );
        if (progress.arrived) {
          setLiveGpsInfo(powerCopy.liveGpsArrived);
        } else {
          setLiveGpsInfo(
            `${powerCopy.liveGpsNextIn} ${progress.distanceToTargetMeters} m`
          );
        }
        if (progress.shouldAnnounce) {
          speakInstructionAt(progress.nextStepIndex);
        }
      },
      () => {
        setLiveGpsActive(false);
        setLiveGpsInfo(powerCopy.liveGpsUnavailable);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
  };

  // Consume map-clicked or popup-selected arbitrary route endpoint
  useEffect(() => {
    if (!pickedEndpoint) return;
    const { target, point } = pickedEndpoint;
    const id = target === "from" ? "custom-from" : "custom-to";
    const loc = makeCustomEndpointLocation(
      id,
      `${pickerCopy.mapPointLabel}: ${point.name}`,
      point.lat,
      point.lng
    );
    if (target === "from") {
      setCustomFromPoint(loc);
      setFromId(id);
    } else {
      setCustomToPoint(loc);
      setToId(id);
    }
    setEndpointStatus(
      `${pickerCopy.selectedEndpointPrefix} (${
        target === "from" ? copy.fromLabel : copy.toLabel
      }): ${point.name}`
    );
    onConsumePickedEndpoint?.();
  }, [
    pickedEndpoint,
    onConsumePickedEndpoint,
    pickerCopy.mapPointLabel,
    pickerCopy.selectedEndpointPrefix,
    copy.fromLabel,
    copy.toLabel,
  ]);

  const routableOsmPlaces = useMemo(() => {
    const q = osmFilterQuery.trim().toLowerCase();
    const named = osmPlaces.filter(
      (p) => !p.name.startsWith("OSM ") && !p.name.startsWith("OSM (")
    );
    if (!q) return named.slice(0, 250);
    return named
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          (p.osmMeta?.rawCategory ?? "").toLowerCase().includes(q)
      )
      .slice(0, 250);
  }, [osmPlaces, osmFilterQuery]);

  const allLookup = useMemo(() => {
    const map = new Map<string, TrierLocation>();
    for (const l of locations) map.set(l.id, l);
    for (const p of osmPlaces) map.set(p.id, p);
    if (customFromPoint) map.set(customFromPoint.id, customFromPoint);
    if (customToPoint) map.set(customToPoint.id, customToPoint);
    return map;
  }, [locations, osmPlaces, customFromPoint, customToPoint]);

  // Hydrate shared deep-link route (?from=...&to=...&profile=...)
  useEffect(() => {
    if (urlHydratedRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qFrom = params.get("from");
    const qTo = params.get("to");
    const qProfile = params.get("profile") as RouterProfileId | null;
    if (!qFrom || !qTo) return;

    const fromLoc = allLookup.get(qFrom);
    const toLoc = allLookup.get(qTo);
    if (!fromLoc || !toLoc) return;

    urlHydratedRef.current = true;
    const nextProfile: RouterProfileId =
      qProfile && ROUTER_PROFILES.includes(qProfile) ? qProfile : profile;
    setProfile(nextProfile);
    setFromId(qFrom);
    setToId(qTo);

    const computed = calculateAccessibleRoute(
      fromLoc,
      toLoc,
      activeBarriers,
      {
        profile: nextProfile,
        avoidSteps,
        avoidCobblestones,
        avoidActiveBarriers: avoidBarriers,
        avoidSteepSlopes,
      },
      osmGraph
    );
    setRouteError(
      computed ? null : `${copy.noRouteTitle}: ${copy.noRouteBody}`
    );
    onRouteChange(computed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allLookup, osmGraph]);

  const handleUseMyLocation = (target: "from" | "to") => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setEndpointStatus(pickerCopy.gpsUnsupported);
      return;
    }
    setEndpointStatus(pickerCopy.gpsLoading);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const id = target === "from" ? "custom-from" : "custom-to";
        const loc = makeCustomEndpointLocation(
          id,
          `${pickerCopy.myLocationLabel} (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          lat,
          lng
        );
        if (target === "from") {
          setCustomFromPoint(loc);
          setFromId(id);
        } else {
          setCustomToPoint(loc);
          setToId(id);
        }
        setEndpointStatus(
          `${pickerCopy.selectedEndpointPrefix} (${
            target === "from" ? copy.fromLabel : copy.toLabel
          }): ${pickerCopy.myLocationLabel}`
        );
      },
      () => {
        setEndpointStatus(pickerCopy.gpsDenied);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAddressSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressSearchTarget || addressQuery.trim().length < 2) return;
    setIsSearchingAddress(true);
    setAddressSearchedOnce(true);
    try {
      const results = await searchTrierAddresses(addressQuery);
      setAddressResults(results);
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleSelectNominatimResult = (item: NominatimSearchResult) => {
    if (!addressSearchTarget) return;
    const id = addressSearchTarget === "from" ? "custom-from" : "custom-to";
    const shortName = item.displayName.split(",").slice(0, 2).join(", ");
    const loc = makeCustomEndpointLocation(id, shortName, item.lat, item.lng);
    if (addressSearchTarget === "from") {
      setCustomFromPoint(loc);
      setFromId(id);
    } else {
      setCustomToPoint(loc);
      setToId(id);
    }
    setEndpointStatus(
      `${pickerCopy.selectedEndpointPrefix} (${
        addressSearchTarget === "from" ? copy.fromLabel : copy.toLabel
      }): ${shortName}`
    );
    setAddressSearchTarget(null);
    setAddressResults([]);
    setAddressQuery("");
    setAddressSearchedOnce(false);
  };

  // Auto-recalculate when profile, avoid toggles, barriers, or lazy OSM graph changes
  useEffect(() => {
    if (!activeRoute) return;
    const fromLoc = allLookup.get(fromId);
    const toLoc = allLookup.get(toId);
    if (!fromLoc || !toLoc) return;
    const next = calculateAccessibleRoute(
      fromLoc,
      toLoc,
      activeBarriers,
      {
        profile,
        avoidSteps,
        avoidCobblestones,
        avoidActiveBarriers: avoidBarriers,
        avoidSteepSlopes,
      },
      osmGraph
    );
    setRouteError(
      next ? null : `${copy.noRouteTitle}: ${copy.noRouteBody}`
    );
    onRouteChange(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    profile,
    avoidSteps,
    avoidCobblestones,
    avoidBarriers,
    avoidSteepSlopes,
    activeBarriers,
    osmGraph,
  ]);

  const handleCalculate = () => {
    const fromLoc = allLookup.get(fromId);
    const toLoc = allLookup.get(toId);
    if (!fromLoc || !toLoc) return;
    const result = calculateAccessibleRoute(
      fromLoc,
      toLoc,
      activeBarriers,
      {
        profile,
        avoidSteps,
        avoidCobblestones,
        avoidActiveBarriers: avoidBarriers,
        avoidSteepSlopes,
      },
      osmGraph
    );
    if (!result) {
      setRouteError(`${copy.noRouteTitle}: ${copy.noRouteBody}`);
      onRouteChange(null);
      return;
    }
    setRouteError(null);
    onRouteChange(result);
  };

  const handleSwap = () => {
    const prevFrom = fromId;
    const prevTo = toId;
    const prevCustomFrom = customFromPoint;
    const prevCustomTo = customToPoint;

    const nextCustomFrom = prevCustomTo
      ? { ...prevCustomTo, id: "custom-from" }
      : null;
    const nextCustomTo = prevCustomFrom
      ? { ...prevCustomFrom, id: "custom-to" }
      : null;

    setCustomFromPoint(nextCustomFrom);
    setCustomToPoint(nextCustomTo);
    setFromId(prevTo === "custom-to" ? "custom-from" : prevTo);
    setToId(prevFrom === "custom-from" ? "custom-to" : prevFrom);
  };

  const speechLangCode =
    speechLangLocale === "de"
      ? "de-DE"
      : speechLangLocale === "ar"
        ? "ar-SA"
        : speechLangLocale === "uk"
          ? "uk-UA"
          : "en-US";

  const speakInstructionAt = (idx: number) => {
    const inst = turnInstructions[idx];
    if (!inst) return;
    setActiveStepIdx(idx);
    setIsPaused(false);
    triggerHapticCue(inst.hapticCue, hapticsEnabled);

    speakText(inst.spokenText, {
      lang: speechLangCode,
      voiceURI: selectedVoiceUri || undefined,
      rate: speechRate,
      onStart: () => {
        setIsSpeaking(true);
        setIsPaused(false);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setIsPaused(false);
      },
      onError: () => {
        setIsSpeaking(false);
        setIsPaused(false);
      },
    });
  };

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      setIsPaused(false);
      return;
    }
    if (!activeRoute) return;

    const spoken =
      turnInstructions.length > 0
        ? turnInstructions.map((inst) => inst.spokenText).join(" ")
        : `${activeRoute.fromName} → ${activeRoute.toName}. ${activeRoute.totalDistanceMeters} m.`;

    speakText(spoken, {
      lang: speechLangCode,
      voiceURI: selectedVoiceUri || undefined,
      rate: speechRate,
      onStart: () => {
        setIsSpeaking(true);
        setIsPaused(false);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setIsPaused(false);
      },
      onError: () => {
        setIsSpeaking(false);
        setIsPaused(false);
      },
    });
  };

  return (
    <section
      aria-labelledby="route-planner-heading"
      className="rounded-2xl border-2 border-[#008080] bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="route-planner-heading"
              className="flex items-center gap-2 text-base font-extrabold text-[#0F2942] sm:text-lg"
            >
              <Route className="h-5 w-5 shrink-0 text-[#008080]" aria-hidden="true" />
              <span>{copy.title}</span>
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${
                activeRoute?.graphSource === "fallback"
                  ? "border-amber-700 bg-amber-50 text-amber-950"
                  : "border-teal-700 bg-teal-50 text-teal-950"
              }`}
            >
              <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>
                {activeRoute?.graphSource === "fallback"
                  ? copy.fallbackGraphBadge
                  : copy.osmGraphBadge}
              </span>
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-700">{copy.subtitle}</p>
        </div>

        {activeRoute && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setIsSpeaking(false);
              setRouteError(null);
              onRouteChange(null);
            }}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border-2 border-slate-300 bg-slate-50 px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>{copy.clearBtn}</span>
          </button>
        )}
      </div>

      {/* Mobility Profile Selector */}
      <div className="mt-4">
        <div
          role="group"
          aria-label={copy.profileLabel}
          className="flex flex-wrap gap-2"
        >
          {ROUTER_PROFILES.map((id) => {
            const active = profile === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setProfile(id)}
                className={`inline-flex min-h-11 items-center justify-center rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? "border-[#0F2942] bg-[#0F2942] text-white"
                    : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#008080]"
                }`}
              >
                {copy.profiles[id]}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] font-bold text-slate-600">
          {copy.profileLimitsNote[profile]}
        </p>
      </div>

      {/* Optional OSM Place Quick Filter for all loaded Trier OSM places */}
      {osmPlaces.length > 0 && (
        <div className="mt-3">
          <label
            htmlFor="route-osm-filter"
            className="block text-xs font-extrabold text-[#0F2942]"
          >
            {pickerCopy.osmSearchLabel} ({osmPlaces.length})
          </label>
          <input
            id="route-osm-filter"
            type="search"
            value={osmFilterQuery}
            onChange={(e) => setOsmFilterQuery(e.target.value)}
            placeholder={pickerCopy.osmSearchPlaceholder}
            className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-bold text-[#0F2942]"
          />
        </div>
      )}

      {/* A -> B Selectors (Any OSM Place, GPS, Map Click, or Nominatim Address) */}
      <div className="mt-4 grid items-start gap-3 md:grid-cols-12">
        <div className="min-w-0 space-y-2 md:col-span-5">
          <label
            htmlFor="route-from"
            className="block text-xs font-extrabold text-[#0F2942]"
          >
            {copy.fromLabel}
          </label>
          <select
            id="route-from"
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="min-h-12 w-full truncate rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-bold text-[#0F2942]"
          >
            {customFromPoint && (
              <optgroup label={pickerCopy.customPointGroup}>
                <option value={customFromPoint.id}>
                  {customFromPoint.name}
                </option>
              </optgroup>
            )}
            <optgroup label={t.osm.detailProfileBadge}>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </optgroup>
            {routableOsmPlaces.length > 0 && (
              <optgroup label="OpenStreetMap">
                {routableOsmPlaces.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleUseMyLocation("from")}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs font-extrabold text-[#0F2942] hover:border-[#008080] hover:bg-teal-50"
            >
              <Crosshair className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>{pickerCopy.myLocationBtn}</span>
            </button>

            {onSetMapPickMode && (
              <button
                type="button"
                onClick={() =>
                  onSetMapPickMode(mapPickMode === "from" ? null : "from")
                }
                aria-pressed={mapPickMode === "from"}
                className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-2.5 text-xs font-extrabold ${
                  mapPickMode === "from"
                    ? "border-[#008080] bg-[#008080] text-white"
                    : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#008080]"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {mapPickMode === "from"
                    ? pickerCopy.pickOnMapCancel
                    : pickerCopy.pickOnMapBtn}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setAddressSearchTarget((cur) => (cur === "from" ? null : "from"));
                setAddressResults([]);
                setAddressSearchedOnce(false);
              }}
              aria-expanded={addressSearchTarget === "from"}
              className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-2.5 text-xs font-extrabold ${
                addressSearchTarget === "from"
                  ? "border-[#0F2942] bg-[#0F2942] text-white"
                  : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#0F2942]"
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pickerCopy.addressSearchToggle}</span>
            </button>
          </div>
        </div>

        <div className="flex justify-center pt-5 md:col-span-1">
          <button
            type="button"
            onClick={handleSwap}
            aria-label={copy.swapLabel}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-slate-50 text-[#0F2942] hover:bg-slate-100 md:h-12 md:w-12"
          >
            <ArrowLeftRight className="h-5 w-5 rotate-90 md:rotate-0" aria-hidden="true" />
          </button>
        </div>

        <div className="min-w-0 space-y-2 md:col-span-5">
          <label
            htmlFor="route-to"
            className="block text-xs font-extrabold text-[#0F2942]"
          >
            {copy.toLabel}
          </label>
          <select
            id="route-to"
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="min-h-12 w-full truncate rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-bold text-[#0F2942]"
          >
            {customToPoint && (
              <optgroup label={pickerCopy.customPointGroup}>
                <option value={customToPoint.id}>{customToPoint.name}</option>
              </optgroup>
            )}
            <optgroup label={t.osm.detailProfileBadge}>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </optgroup>
            {routableOsmPlaces.length > 0 && (
              <optgroup label="OpenStreetMap">
                {routableOsmPlaces.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleUseMyLocation("to")}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs font-extrabold text-[#0F2942] hover:border-[#008080] hover:bg-teal-50"
            >
              <Crosshair className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>{pickerCopy.myLocationBtn}</span>
            </button>

            {onSetMapPickMode && (
              <button
                type="button"
                onClick={() =>
                  onSetMapPickMode(mapPickMode === "to" ? null : "to")
                }
                aria-pressed={mapPickMode === "to"}
                className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-2.5 text-xs font-extrabold ${
                  mapPickMode === "to"
                    ? "border-[#008080] bg-[#008080] text-white"
                    : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#008080]"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {mapPickMode === "to"
                    ? pickerCopy.pickOnMapCancel
                    : pickerCopy.pickOnMapBtn}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setAddressSearchTarget((cur) => (cur === "to" ? null : "to"));
                setAddressResults([]);
                setAddressSearchedOnce(false);
              }}
              aria-expanded={addressSearchTarget === "to"}
              className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-2.5 text-xs font-extrabold ${
                addressSearchTarget === "to"
                  ? "border-[#0F2942] bg-[#0F2942] text-white"
                  : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#0F2942]"
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pickerCopy.addressSearchToggle}</span>
            </button>
          </div>
        </div>

        <div className="hidden pt-5 md:block md:col-span-1">
          <button
            type="button"
            onClick={handleCalculate}
            disabled={fromId === toId}
            aria-label={copy.calculateBtn}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#008080] px-3 font-extrabold text-white transition hover:bg-[#0F2942] disabled:opacity-40"
          >
            <Navigation className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Keyboard-Accessible Nominatim Address Search Panel (1 req/sec + OSM attribution) */}
      {addressSearchTarget && (
        <div className="mt-3 rounded-xl border-2 border-[#0F2942] bg-slate-50 p-3.5">
          <form onSubmit={handleAddressSearch} className="space-y-2">
            <label
              htmlFor="nominatim-address-input"
              className="block text-xs font-extrabold text-[#0F2942]"
            >
              {addressSearchTarget === "from"
                ? pickerCopy.addressSearchLabelFrom
                : pickerCopy.addressSearchLabelTo}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="nominatim-address-input"
                type="text"
                value={addressQuery}
                onChange={(e) => setAddressQuery(e.target.value)}
                placeholder={pickerCopy.addressSearchPlaceholder}
                className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-bold text-[#0F2942]"
              />
              <button
                type="submit"
                disabled={isSearchingAddress || addressQuery.trim().length < 2}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 text-xs font-extrabold text-white hover:bg-[#008080] disabled:opacity-40"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{pickerCopy.addressSearchBtn}</span>
              </button>
            </div>
          </form>

          <p className="mt-2 text-[11px] font-semibold text-slate-600">
            {pickerCopy.nominatimAttribution}
          </p>

          <div role="status" aria-live="polite" className="mt-2">
            {isSearchingAddress && (
              <p className="text-xs font-bold text-[#008080]">
                {pickerCopy.addressSearching}
              </p>
            )}
            {!isSearchingAddress &&
              addressSearchedOnce &&
              addressResults.length === 0 && (
                <p className="text-xs font-bold text-amber-900">
                  {pickerCopy.addressNoResults}
                </p>
              )}
            {addressResults.length > 0 && (
              <ul className="mt-1 space-y-1.5">
                {addressResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectNominatimResult(item)}
                      className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-start text-xs font-bold text-[#0F2942] hover:border-[#008080] hover:bg-teal-50"
                    >
                      {item.displayName}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Accessible Live Status for GPS / Map Pick / Address Selection */}
      {endpointStatus && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2 rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 text-xs font-extrabold text-[#0F2942]"
        >
          {endpointStatus}
        </p>
      )}

      {/* Avoid-List Toggles (Steps, Cobblestone, Construction/Barriers, Steep Slopes) */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">{copy.avoidHeading}</legend>
          <span
            aria-hidden="true"
            className="text-xs font-extrabold text-slate-700"
          >
            {copy.avoidHeading}
          </span>

          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-[#0F2942]">
            <input
              type="checkbox"
              checked={avoidSteps}
              onChange={(e) => setAvoidSteps(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[#008080]"
            />
            <span>{copy.avoidSteps}</span>
          </label>

          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-[#0F2942]">
            <input
              type="checkbox"
              checked={avoidCobblestones}
              onChange={(e) => setAvoidCobblestones(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[#008080]"
            />
            <span>{copy.avoidCobblestones}</span>
          </label>

          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-[#0F2942]">
            <input
              type="checkbox"
              checked={avoidBarriers}
              onChange={(e) => setAvoidBarriers(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[#008080]"
            />
            <span>{copy.avoidBarriers}</span>
          </label>

          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-[#0F2942]">
            <input
              type="checkbox"
              checked={avoidSteepSlopes}
              onChange={(e) => setAvoidSteepSlopes(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[#008080]"
            />
            <span>{copy.avoidSteepSlopes}</span>
          </label>
        </fieldset>

        <button
          type="button"
          onClick={handleCalculate}
          disabled={fromId === toId}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-4 text-xs font-extrabold text-white transition hover:bg-[#008080] disabled:opacity-40 sm:w-auto"
        >
          <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copy.calculateBtn}</span>
        </button>
      </div>

      {/* "Wie wird die Route berechnet?" Info Explanation (4 languages) */}
      <details className="mt-3 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 font-extrabold text-[#0F2942]">
          <HelpCircle className="h-4 w-4 shrink-0 text-[#008080]" aria-hidden="true" />
          <span>{copy.howCalculatedTitle}</span>
        </summary>
        <p className="mt-2 leading-relaxed text-slate-700">
          {copy.howCalculatedBody}
        </p>
      </details>

      {/* Accessible Route Result Summary & Structured Turn-by-Turn Text List */}
      <div aria-live="polite" aria-atomic="false">
        {routeError && !activeRoute && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border-2 border-amber-800 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-950"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
              aria-hidden="true"
            />
            <span className="font-medium">{routeError}</span>
          </div>
        )}

        {activeRoute && (
          <div className="mt-4 space-y-3 rounded-xl border-2 border-[#008080] bg-teal-50/70 p-4">
            {/* Honest Route Reliability & Uncertainty Disclaimer */}
            <div
              role="note"
              className="flex items-start gap-2 rounded-lg border border-amber-700 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
                aria-hidden="true"
              />
              <div>
                <span className="font-extrabold">
                  {trustCopy.routeDisclaimerTitle}:{" "}
                </span>
                <span className="font-medium">
                  {trustCopy.routeDisclaimerBody}
                </span>
              </div>
            </div>

            {activeRoute.graphSource === "fallback" && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-orange-800 bg-orange-50 px-3 py-2 text-xs leading-relaxed text-orange-950"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-800"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-extrabold">
                    {copy.fallbackGraphBadge}:{" "}
                  </span>
                  <span className="font-medium">{copy.fallbackGraphNotice}</span>
                </div>
              </div>
            )}

            {activeRoute.hasSignificantDataGaps && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-orange-800 bg-orange-50 px-3 py-2 text-xs leading-relaxed text-orange-950"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-800"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-extrabold">
                    {copy.dataGapsTitle}:{" "}
                  </span>
                  <span className="font-medium">{copy.dataGapsBody}</span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2 text-xs font-extrabold">
                <span className="rounded-lg bg-[#0F2942] px-2.5 py-1 text-white">
                  {copy.profiles[activeRoute.profile]}
                </span>
                <span className="rounded-lg bg-[#0F2942] px-2.5 py-1 text-white">
                  {copy.distanceLabel}: {activeRoute.totalDistanceMeters} m
                </span>
                <span className="rounded-lg bg-[#008080] px-2.5 py-1 text-white">
                  ~{activeRoute.estimatedMinutes} {copy.minUnit}
                </span>
                <span className="rounded-lg border border-emerald-700 bg-emerald-100 px-2.5 py-1 text-emerald-950">
                  {copy.smoothSurfaceLabel}: {activeRoute.smoothPercentage}%
                </span>
                {activeRoute.unknownSurfacePercentage > 0 && (
                  <span className="rounded-lg border border-amber-700 bg-amber-100 px-2.5 py-1 text-amber-950">
                    {copy.unknownSurfaceLabel}:{" "}
                    {activeRoute.unknownSurfacePercentage}%
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold text-white ${
                    isSpeaking ? "bg-amber-600" : "bg-[#0F2942] hover:bg-[#008080]"
                  }`}
                >
                  {isSpeaking ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isSpeaking ? copy.stopReadBtn : copy.readRouteBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleShareRoute()}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>{powerCopy.shareRouteBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-slate-300 bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{powerCopy.printRouteBtn}</span>
                </button>
              </div>
            </div>

            {shareCopied && (
              <p
                role="status"
                aria-live="polite"
                className="rounded-lg border border-emerald-700 bg-emerald-100 px-3 py-1.5 text-xs font-extrabold text-emerald-950"
              >
                ✓ {powerCopy.shareCopiedNotice}
              </p>
            )}

            {activeRoute.avoidedBarriers.length > 0 && (
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {copy.detourSuccess} ({activeRoute.avoidedBarriers.length})
                </span>
              </div>
            )}

            {/* Turn-by-Turn Audio Guidance & Haptics Player */}
            {turnInstructions.length > 0 && (
              <div className="rounded-xl border-2 border-[#0F2942] bg-white p-3.5 text-[#0F2942]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide">
                    <Volume2 className="h-4 w-4 text-[#008080]" aria-hidden="true" />
                    <span>{copy.audioPanelTitle}</span>
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={useClockFace}
                        onChange={(e) => setUseClockFace(e.target.checked)}
                        className="h-4 w-4 accent-[#008080]"
                      />
                      <Compass className="h-3.5 w-3.5 text-[#008080]" aria-hidden="true" />
                      <span>{copy.clockFaceToggle}</span>
                    </label>

                    <button
                      type="button"
                      onClick={toggleHapticsEnabled}
                      aria-pressed={hapticsEnabled}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold ${
                        hapticsEnabled
                          ? "border-[#008080] bg-teal-50 text-[#0F2942]"
                          : "border-slate-300 bg-slate-50 text-slate-600"
                      }`}
                    >
                      <Vibrate className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.hapticsToggle}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleLiveGps}
                      aria-pressed={liveGpsActive}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-extrabold ${
                        liveGpsActive
                          ? "border-blue-800 bg-blue-700 text-white"
                          : "border-[#0F2942] bg-white text-[#0F2942] hover:bg-blue-50"
                      }`}
                    >
                      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {liveGpsActive
                          ? powerCopy.liveGpsStop
                          : powerCopy.liveGpsStart}
                      </span>
                    </button>
                  </div>
                </div>

                {liveGpsInfo && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-2 rounded-lg border border-blue-700 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-950"
                  >
                    {liveGpsInfo}
                  </p>
                )}

                {/* Active Step Phrase with Visual + Haptic Cue (no sound-only info) */}
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-2.5 rounded-lg border-2 border-[#008080] bg-teal-50/70 p-3"
                >
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                    <span className="rounded-full bg-[#0F2942] px-2 py-0.5 text-yellow-300">
                      {DEAF_SUPPORT_COPY[locale].visualCue.activeBadge}
                    </span>
                    {hapticsEnabled && (
                      <span className="rounded-full border border-[#008080] bg-white px-2 py-0.5 text-[#0F2942]">
                        {DEAF_SUPPORT_COPY[locale].visualCue.hapticBadge}
                      </span>
                    )}
                    <span className="text-slate-600">
                      {DEAF_SUPPORT_COPY[locale].visualCue.visualOnlyHint}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold">
                    {activeStepIdx + 1}/{turnInstructions.length}:{" "}
                    {turnInstructions[activeStepIdx]?.spokenText}
                  </p>
                </div>

                {/* Step Controls + Voice / Speed / Language Selectors */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={activeStepIdx <= 0}
                    onClick={() => speakInstructionAt(activeStepIdx - 1)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[#0F2942] bg-white px-2.5 text-xs font-extrabold disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    <span>{copy.prevStep}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => speakInstructionAt(activeStepIdx)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#008080] px-3 text-xs font-extrabold text-white hover:bg-[#0F2942]"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.playGuidance}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (isPaused) {
                        resumeSpeaking();
                        setIsPaused(false);
                      } else {
                        pauseSpeaking();
                        setIsPaused(true);
                      }
                    }}
                    disabled={!isSpeaking && !isPaused}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[#0F2942] bg-white px-2.5 text-xs font-extrabold disabled:opacity-40"
                  >
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isPaused ? copy.resumeGuidance : copy.pauseGuidance}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => speakInstructionAt(activeStepIdx)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[#0F2942] bg-white px-2.5 text-xs font-extrabold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.repeatStep}</span>
                  </button>

                  <button
                    type="button"
                    disabled={activeStepIdx >= turnInstructions.length - 1}
                    onClick={() => speakInstructionAt(activeStepIdx + 1)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[#0F2942] bg-white px-2.5 text-xs font-extrabold disabled:opacity-40"
                  >
                    <span>{copy.nextStep}</span>
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>

                {/* Voice, Speed, Language pickers */}
                <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="guidance-lang"
                      className="block text-[11px] font-bold text-slate-600"
                    >
                      {copy.speechLangLabel}
                    </label>
                    <select
                      id="guidance-lang"
                      value={speechLangLocale}
                      onChange={(e) =>
                        setSpeechLangLocale(e.target.value as Locale)
                      }
                      className="mt-0.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
                    >
                      <option value="de">Deutsch (DE)</option>
                      <option value="en">English (EN)</option>
                      <option value="ar">العربية (AR)</option>
                      <option value="uk">Українська (UK)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="guidance-speed"
                      className="block text-[11px] font-bold text-slate-600"
                    >
                      {copy.speedLabel}
                    </label>
                    <select
                      id="guidance-speed"
                      value={speechRate}
                      onChange={(e) => setSpeechRate(Number(e.target.value))}
                      className="mt-0.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
                    >
                      <option value={0.78}>0.78×</option>
                      <option value={0.95}>0.95×</option>
                      <option value={1.15}>1.15×</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="guidance-voice"
                      className="block text-[11px] font-bold text-slate-600"
                    >
                      {copy.voiceLabel}
                    </label>
                    <select
                      id="guidance-voice"
                      value={selectedVoiceUri}
                      onChange={(e) => setSelectedVoiceUri(e.target.value)}
                      className="mt-0.5 min-h-11 w-full truncate rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
                    >
                      <option value="">{copy.voiceAuto}</option>
                      {voices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-xs font-extrabold text-[#0F2942]">
                {copy.stepsHeading}:
              </h3>
              <ol className="mt-2 grid gap-2 sm:grid-cols-2">
                {activeRoute.steps.map((step, idx) => (
                  <li
                    key={`${step.streetName}-${idx}`}
                    className="flex min-w-0 flex-col justify-between gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span className="bt-wrap-words min-w-0 flex-1 font-extrabold text-[#0F2942]">
                        {idx + 1}. {step.streetName} — {step.distanceMeters} m
                      </span>
                      <span
                        className={`max-w-full shrink-0 rounded px-2 py-0.5 text-[10px] font-extrabold ${
                          step.isCobblestone
                            ? "bg-amber-100 text-amber-950"
                            : "bg-emerald-100 text-emerald-950"
                        }`}
                        title={step.surface || undefined}
                      >
                        {step.isCobblestone ? copy.cobbleTag : copy.smoothTag}
                        {step.surface
                          ? ` (${translateOsmSurface(step.surface, locale) ?? step.surface})`
                          : ""}
                      </span>
                    </div>

                    {(step.inclineWarning || step.crossingType || step.kerb) && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                        {step.inclineWarning && (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-700 bg-amber-50 px-2 py-0.5 text-amber-950">
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              {copy.inclineWarningLabel}: {step.slopePercent}%
                            </span>
                          </span>
                        )}
                        {step.crossingType && (
                          <span className="rounded border border-sky-700 bg-sky-50 px-2 py-0.5 text-sky-950">
                            {copy.crossingLabel}
                          </span>
                        )}
                        {step.kerb && (
                          <span className="rounded border border-slate-400 bg-slate-100 px-2 py-0.5 text-slate-900">
                            {copy.kerbLabel}: {step.kerb}
                          </span>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
