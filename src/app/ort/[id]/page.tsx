"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  Footprints,
  Info,
  MapPin,
  TrainFront,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { OsmPoi } from "@/app/api/trier-osm/route";
import type { TrierTransitStatusResponse } from "@/app/api/trier-transit-status/route";
import { EntrancePreview } from "@/components/locations/entrance-preview";
import { FeatureChip } from "@/components/locations/feature-chip";
import { ScoreBadge } from "@/components/locations/score-badge";
import { useLocale } from "@/context/locale-context";
import { useLocations } from "@/context/locations-context";
import { speakText, stopSpeaking } from "@/data/services/speech-service";
import { haversineMeters } from "@/domain/services/accessible-router";
import { POWER_FEATURES_COPY } from "@/i18n/power-features-dict";
import { TRUST_COPY } from "@/i18n/trust-dict";

export default function LocationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { locale, t } = useLocale();
  const powerCopy = POWER_FEATURES_COPY[locale];
  const trustCopy = TRUST_COPY[locale];
  const { getLocationById } = useLocations();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transitStatus, setTransitStatus] =
    useState<TrierTransitStatusResponse | null>(null);
  const [nearbyParking, setNearbyParking] = useState<{
    name: string;
    distanceMeters: number;
    fromOsm: boolean;
  } | null>(null);

  const location = getLocationById(id);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Load real DB FaSta / VRT transit status on Trier Hbf / ÖPNV pages
  useEffect(() => {
    if (
      !location ||
      (location.id !== "trier-hauptbahnhof" && location.category !== "ÖPNV")
    ) {
      return;
    }
    let cancelled = false;
    fetch("/api/trier-transit-status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: TrierTransitStatusResponse | null) => {
        if (!cancelled && data) setTransitStatus(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [location]);

  // Lazily check real nearby disabled parking spaces within 350m (never inventing data)
  useEffect(() => {
    if (!location) return;
    let cancelled = false;
    fetch("/api/trier-osm")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { source?: string; pois?: OsmPoi[] } | null) => {
        if (cancelled || !json?.pois) return;
        let closest: {
          name: string;
          distanceMeters: number;
          fromOsm: boolean;
        } | null = null;
        for (const poi of json.pois) {
          if (poi.kind !== "parking") continue;
          const dist = haversineMeters(location.coordinates, {
            lat: poi.lat,
            lng: poi.lng,
          });
          if (dist <= 350 && (!closest || dist < closest.distanceMeters)) {
            closest = {
              name: poi.name,
              distanceMeters: dist,
              fromOsm: Boolean(poi.osmUrl || json.source === "overpass"),
            };
          }
        }
        setNearbyParking(closest);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [location]);

  if (!location) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border-2 border-[#0F2942] bg-white p-8 text-center">
        <h1 className="text-2xl font-extrabold text-[#0F2942]">
          {t.detail.notFoundTitle}
        </h1>
        <p className="mt-2 text-slate-700">{t.detail.notFoundBody}</p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#0F2942] px-5 font-bold text-white hover:bg-[#008080]"
        >
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
          <span>{t.detail.backToMap}</span>
        </Link>
      </div>
    );
  }

  const isOsm = Boolean(location.osmMeta);
  const baseSourceLabel = isOsm
    ? t.osm.osmSourceBadge
    : t.osm.exampleSourceBadge;

  const checklist = [
    {
      label: t.home.ramp,
      available: location.hasWheelchairRamp,
    },
    {
      label: t.home.elevator,
      available: location.hasElevator,
    },
    {
      label: t.home.restroom,
      available: location.hasAccessibleRestroom,
    },
    {
      label: t.home.tactile,
      available: location.hasTactileGuidance,
    },
  ];

  // Honest specification list: show only known values + source, or explicitly "unbekannt"
  const unknown = t.detail.unknownValue;
  const osmMeta = location.osmMeta;
  const ep = location.entrancePreview;

  const stepValue =
    osmMeta !== undefined
      ? osmMeta.stepCount !== undefined
        ? osmMeta.stepCount === 0
          ? t.detail.stepFree
          : `${osmMeta.stepCount}`
        : unknown
      : ep
        ? ep.stepCount === 0
          ? t.detail.stepFree
          : `${ep.stepCount}`
        : unknown;

  const isDemoProfile = !isOsm && !location.isCommunityAdded;
  const doorWidthValue =
    osmMeta !== undefined
      ? osmMeta.doorWidth ?? unknown
      : ep
        ? isDemoProfile
          ? `${ep.doorWidthCm} cm (${trustCopy.exampleMeasurementLabel})`
          : `${ep.doorWidthCm} cm`
        : unknown;

  const rampValue =
    osmMeta !== undefined
      ? osmMeta.rampWheelchair ?? osmMeta.ramp ?? unknown
      : location.hasWheelchairRamp
        ? t.detail.yes
        : t.detail.no;

  const autoDoorValue =
    osmMeta !== undefined
      ? osmMeta.automaticDoor ?? unknown
      : ep
        ? ep.automaticDoor
          ? t.detail.yes
          : t.detail.no
        : unknown;

  const elevatorValue =
    osmMeta !== undefined
      ? osmMeta.elevator ?? unknown
      : location.hasElevator
        ? t.detail.yes
        : t.detail.no;

  const toiletValue =
    osmMeta !== undefined
      ? osmMeta.toiletsWheelchair ?? unknown
      : location.hasAccessibleRestroom
        ? t.detail.yes
        : t.detail.no;

  const euroKeyValue =
    osmMeta !== undefined ? osmMeta.euroKey ?? unknown : unknown;

  const parkingValue = nearbyParking
    ? `${nearbyParking.name} (~${nearbyParking.distanceMeters} m)`
    : unknown;

  const parkingSource = nearbyParking
    ? nearbyParking.fromOsm
      ? t.osm.osmSourceBadge
      : t.osm.exampleSourceBadge
    : null;

  const mobilitySpecs: {
    label: string;
    value: string;
    source: string | null;
  }[] = [
    {
      label: t.detail.stepsLabel,
      value: stepValue,
      source: stepValue !== unknown ? baseSourceLabel : null,
    },
    {
      label: t.detail.doorWidthLabel,
      value: doorWidthValue,
      source: doorWidthValue !== unknown ? baseSourceLabel : null,
    },
    {
      label: t.home.ramp,
      value: rampValue,
      source: rampValue !== unknown ? baseSourceLabel : null,
    },
    {
      label: t.detail.autoDoorLabel,
      value: autoDoorValue,
      source: autoDoorValue !== unknown ? baseSourceLabel : null,
    },
    {
      label: t.home.elevator,
      value: elevatorValue,
      source: elevatorValue !== unknown ? baseSourceLabel : null,
    },
    {
      label: t.home.restroom,
      value: toiletValue,
      source: toiletValue !== unknown ? baseSourceLabel : null,
    },
    {
      label: t.detail.euroKeyLabel,
      value: euroKeyValue,
      source: euroKeyValue !== unknown ? baseSourceLabel : null,
    },
    {
      label: t.detail.disabledParkingNearbyLabel,
      value: parkingValue,
      source: parkingSource,
    },
  ];

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const summary = [
      `${location.name}${location.address ? `, ${location.address}` : ""}.`,
      `${t.home.scoreLabel}: ${location.accessibilityScore} / 5.`,
      `${t.detail.stepsLabel}: ${stepValue}.`,
      `${t.detail.doorWidthLabel}: ${doorWidthValue}.`,
      `${t.home.ramp}: ${rampValue}.`,
      `${t.home.elevator}: ${elevatorValue}.`,
      `${t.home.restroom}: ${toiletValue}.`,
      location.communityNotes,
    ]
      .filter(Boolean)
      .join(" ");

    speakText(summary, {
      lang: t.speechLang,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const osmUrl =
    osmMeta?.osmUrl ??
    `https://www.openstreetmap.org/?mlat=${location.coordinates.lat}&mlon=${location.coordinates.lng}#map=18/${location.coordinates.lat}/${location.coordinates.lng}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#0F2942] bg-white px-4 text-sm font-bold text-[#0F2942] hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
          <span>{t.detail.backToMap}</span>
        </Link>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleToggleSpeech}
            className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
              isSpeaking
                ? "bg-amber-600 text-white hover:bg-amber-700"
                : "bg-[#008080] text-white hover:bg-[#0F2942]"
            }`}
          >
            {isSpeaking ? (
              <VolumeX className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            )}
            <span>
              {isSpeaking ? t.detail.stopReading : t.detail.readAloud}
            </span>
          </button>

          <a
            href={osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#0F2942] bg-white px-4 text-sm font-bold text-[#0F2942] hover:bg-slate-100"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>{t.detail.openInOsm}</span>
          </a>
        </div>
      </div>

      {/* Honest Data Source Notice */}
      <div
        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${
          isOsm
            ? "border-teal-700 bg-teal-50 text-teal-950"
            : "border-amber-600 bg-amber-50 text-amber-950"
        }`}
      >
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          {isOsm
            ? `${t.osm.sourceOdbl} — ${t.osm.unverifiedNotice}`
            : `${t.osm.detailProfileBadge}: ${t.home.demoDataNotice}`}
        </span>
      </div>

      {/* Location Header Card */}
      <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="w-full min-w-0 sm:flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-block rounded-lg bg-teal-50 px-3 py-1 text-xs font-extrabold uppercase text-[#008080]">
                {t.categories[location.category]}
              </span>
              <span className="inline-block rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-[#0F2942]">
                {t.detail.sourceLabel}: {baseSourceLabel}
              </span>
            </div>
            <h1 className="bt-wrap-words mt-2 text-2xl font-extrabold text-[#0F2942] sm:text-3xl">
              {location.name}
            </h1>
            {location.address && (
              <p className="mt-2 flex items-start gap-2 text-base font-medium text-slate-700">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#008080]"
                  aria-hidden="true"
                />
                <span className="break-words">{location.address}</span>
              </p>
            )}
          </div>
          <ScoreBadge
            score={location.accessibilityScore}
            label={t.home.scoreLabel}
            isExample={!isOsm && !location.isCommunityAdded}
            isCommunity={Boolean(location.isCommunityAdded)}
          />
        </div>

        {/* Checklist Grid (Detailprofil / community) */}
        {!isOsm && (
          <>
            <h2 className="mt-6 text-lg font-extrabold text-[#0F2942]">
              {t.detail.checklistTitle}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {checklist.map((item) => (
                <FeatureChip
                  key={item.label}
                  label={item.label}
                  available={item.available}
                  variant="card"
                />
              ))}
            </div>
          </>
        )}

        {/* Honest Entrance & Mobility Specification Table (known + source, or "unbekannt") */}
        <h2 className="mt-6 text-lg font-extrabold text-[#0F2942]">
          {t.detail.mobilityDetailsTitle}
        </h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {mobilitySpecs.map((spec) => (
            <div
              key={spec.label}
              className="min-w-0 rounded-xl border border-slate-300 bg-slate-50 p-3"
            >
              <dt className="text-xs font-bold text-slate-600">{spec.label}</dt>
              <dd className="mt-1 break-words text-sm font-extrabold text-[#0F2942]">
                {spec.value}
              </dd>
              {spec.source && (
                <dd className="mt-1 text-[11px] font-semibold text-slate-600">
                  {t.detail.sourceLabel}: {spec.source}
                </dd>
              )}
            </div>
          ))}
        </dl>

        {/* Pavement Highlight */}
        {location.pavementType !== "Keine Angabe" && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-amber-700 bg-amber-50 p-4 text-amber-950">
            <Footprints className="h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs font-bold uppercase">
                {t.home.pavementLabel}
              </div>
              <div className="text-base font-extrabold">
                {location.pavementType}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Interactive 3D & Entrance Preview + Text Alternative */}
      {location.entrancePreview && <EntrancePreview location={location} />}

      {/* Public Transit & Live Elevator Status (Trier Hbf / VRT) */}
      {(location.id === "trier-hauptbahnhof" || location.category === "ÖPNV") &&
        transitStatus && (
          <section className="rounded-2xl border-2 border-[#008080] bg-white p-4 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F2942]">
              <TrainFront className="h-5 w-5 text-[#008080]" aria-hidden="true" />
              <span>{powerCopy.transitCardTitle}</span>
            </h2>

            {transitStatus.liveConfigured && transitStatus.elevators.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm">
                {transitStatus.elevators.map((el) => (
                  <li
                    key={el.equipmentnumber}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 font-bold ${
                      el.state === "ACTIVE"
                        ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                        : "border-red-700 bg-red-50 text-red-950"
                    }`}
                  >
                    <span>{el.description}</span>
                    <span className="text-xs font-extrabold">
                      {el.state === "ACTIVE"
                        ? `✓ ${powerCopy.transitLiveOk}`
                        : `✗ ${powerCopy.transitLiveBroken}`}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-700">
                {powerCopy.transitUnconfiguredNote}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={transitStatus.officialLinks.dbElevators}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 text-xs font-extrabold text-white hover:bg-[#008080]"
              >
                <span>{powerCopy.transitDbLink}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={transitStatus.officialLinks.vrtAccessibility}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white px-4 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
              >
                <span>{powerCopy.transitVrtLink}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </section>
        )}

      {/* Community Notes, Barrier Report & Direct OpenStreetMap Note Export */}
      <section
        id="after-entrance-3d"
        tabIndex={-1}
        className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm focus:outline-none sm:p-6"
      >
        <h2 className="text-lg font-extrabold text-[#0F2942]">
          {t.detail.communityNotesTitle}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-slate-800">
          {location.communityNotes || t.detail.unknownValue}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/melden?location=${encodeURIComponent(location.name)}&lat=${location.coordinates.lat}&lng=${location.coordinates.lng}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-amber-700 bg-amber-50 px-5 py-2.5 text-sm font-extrabold text-amber-950 transition hover:bg-amber-100"
          >
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <span>{t.detail.reportBarrierHere}</span>
          </Link>

          <a
            href={`https://www.openstreetmap.org/note/new#map=18/${location.coordinates.lat}/${location.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            title={powerCopy.osmNoteHint}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#008080] bg-teal-50 px-5 py-2.5 text-sm font-extrabold text-[#0F2942] transition hover:bg-teal-100"
          >
            <MapPin className="h-4 w-4 text-[#008080]" aria-hidden="true" />
            <span>{powerCopy.osmNoteBtn}</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
