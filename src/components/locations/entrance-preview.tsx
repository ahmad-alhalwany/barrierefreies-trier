"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowDown,
  Box,
  Camera,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  XCircle,
} from "lucide-react";
import type { WikimediaPhotoResponse } from "@/app/api/wikimedia-photo/route";
import { useLocale } from "@/context/locale-context";
import type { EntranceHotspot, TrierLocation } from "@/domain/models/location";
import { REAL_PHOTO_COPY } from "@/i18n/real-photo-dict";
import { TRUST_COPY } from "@/i18n/trust-dict";

const Building3DCanvas = dynamic(
  () => import("./building-3d-canvas").then((mod) => mod.Building3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        className="flex h-96 w-full items-center justify-center rounded-2xl border-2 border-[#0F2942] bg-slate-100 text-base font-bold text-[#0F2942] sm:h-[440px]"
      >
        3D-Gebäudemodell wird geladen...
      </div>
    ),
  }
);

const BuildingOsm3D = dynamic(
  () => import("./building-osm-3d").then((mod) => mod.BuildingOsm3D),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        className="flex h-96 w-full items-center justify-center rounded-2xl border-2 border-[#0F2942] bg-slate-100 text-base font-bold text-[#0F2942] sm:h-[440px]"
      >
        Echtes 3D-OpenStreetMap-Gebäude wird geladen...
      </div>
    ),
  }
);

interface EntrancePreviewProps {
  location: TrierLocation;
}

export function EntrancePreview({ location }: EntrancePreviewProps) {
  const { locale, t } = useLocale();
  const photoCopy = REAL_PHOTO_COPY[locale];
  const trustCopy = TRUST_COPY[locale];
  const { entrancePreview } = location;
  const isDemoProfile =
    location.dataSource !== "osm" && !location.isCommunityAdded;

  const [activeTab, setActiveTab] = useState<"real" | "3d" | "gallery">("real");
  const [threeDMode, setThreeDMode] = useState<"osm3d" | "schematic">("osm3d");
  const [realPhoto, setRealPhoto] = useState<WikimediaPhotoResponse | null>(
    null
  );
  const [loadingPhoto, setLoadingPhoto] = useState(true);
  const [selectedHotspot, setSelectedHotspot] =
    useState<EntranceHotspot | null>(entrancePreview?.hotspots[0] ?? null);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoadingPhoto(true);
    fetch(
      `/api/wikimedia-photo?id=${encodeURIComponent(
        location.id
      )}&name=${encodeURIComponent(location.name)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WikimediaPhotoResponse | null) => {
        if (!cancelled) {
          setRealPhoto(data);
          setLoadingPhoto(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRealPhoto(null);
          setLoadingPhoto(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [location.id, location.name]);

  if (!entrancePreview) return null;

  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${location.coordinates.lat},${location.coordinates.lng}`;
  const mapillaryUrl = `https://www.mapillary.com/app/?lat=${location.coordinates.lat}&lng=${location.coordinates.lng}&z=18`;

  const statusMeta = (status: EntranceHotspot["status"]) => {
    if (status === "good") {
      return {
        card: "border-emerald-700 bg-emerald-50 text-emerald-950",
        label: t.detail.statusGood,
        Icon: CheckCircle2,
      };
    }
    if (status === "warning") {
      return {
        card: "border-amber-700 bg-amber-50 text-amber-950",
        label: t.detail.statusWarning,
        Icon: AlertTriangle,
      };
    }
    return {
      card: "border-red-700 bg-red-50 text-red-950",
      label: t.detail.statusBarrier,
      Icon: XCircle,
    };
  };

  const currentAngle =
    entrancePreview.angles[activeAngleIdx] ?? entrancePreview.angles[0];

  return (
    <section
      aria-labelledby="entrance-preview-heading"
      className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2
            id="entrance-preview-heading"
            className="text-xl font-extrabold text-[#0F2942]"
          >
            {t.detail.entrancePreviewTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            {t.detail.entrancePreviewSubtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.detail.entrancePreviewTitle}
          className="grid w-full grid-cols-1 gap-1 rounded-xl border-2 border-[#0F2942] p-1 sm:inline-flex sm:w-auto sm:flex-wrap"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "real"}
            onClick={() => setActiveTab("real")}
            className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-center text-xs font-bold leading-tight transition sm:gap-2 sm:px-3.5 sm:text-sm ${
              activeTab === "real"
                ? "bg-[#008080] text-white"
                : "text-[#0F2942] hover:bg-slate-100"
            }`}
          >
            <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{photoCopy.tabRealPhoto}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "3d"}
            onClick={() => setActiveTab("3d")}
            className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-center text-xs font-bold leading-tight transition sm:gap-2 sm:px-3.5 sm:text-sm ${
              activeTab === "3d"
                ? "bg-[#0F2942] text-white"
                : "text-[#0F2942] hover:bg-slate-100"
            }`}
          >
            <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{photoCopy.tabSchematic3d}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "gallery"}
            onClick={() => setActiveTab("gallery")}
            className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-center text-xs font-bold leading-tight transition sm:gap-2 sm:px-3.5 sm:text-sm ${
              activeTab === "gallery"
                ? "bg-[#0F2942] text-white"
                : "text-[#0F2942] hover:bg-slate-100"
            }`}
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.detail.galleryTab}</span>
          </button>
        </div>
      </div>

      {/* Key Geometric Specs — demo profiles show explicit unverified measurement labels */}
      {isDemoProfile && (
        <p
          role="note"
          className="mt-4 rounded-lg border border-amber-700 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950"
        >
          {trustCopy.exampleMeasurementLabel}
        </p>
      )}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-300 bg-slate-50 p-3">
          <div className="text-xs font-bold text-slate-600">
            {t.detail.stepsLabel}
          </div>
          <div className="mt-1 text-base font-extrabold text-[#0F2942]">
            {entrancePreview.stepCount === 0
              ? t.detail.stepFree
              : `${entrancePreview.stepCount}`}
          </div>
        </div>

        <div className="rounded-xl border border-slate-300 bg-slate-50 p-3">
          <div className="text-xs font-bold text-slate-600">
            {t.detail.doorWidthLabel}
          </div>
          <div className="mt-1 text-base font-extrabold text-[#0F2942]">
            {isDemoProfile
              ? `${entrancePreview.doorWidthCm} cm*`
              : `${entrancePreview.doorWidthCm} cm`}
          </div>
        </div>

        <div className="rounded-xl border border-slate-300 bg-slate-50 p-3">
          <div className="text-xs font-bold text-slate-600">
            {t.detail.slopeLabel}
          </div>
          <div className="mt-1 text-base font-extrabold text-[#0F2942]">
            {entrancePreview.rampSlopePercent !== undefined
              ? isDemoProfile
                ? `${entrancePreview.rampSlopePercent} %*`
                : `${entrancePreview.rampSlopePercent} %`
              : "—"}
          </div>
        </div>

        <div className="rounded-xl border border-slate-300 bg-slate-50 p-3">
          <div className="text-xs font-bold text-slate-600">
            {t.detail.autoDoorLabel}
          </div>
          <div className="mt-1 text-base font-extrabold text-[#0F2942]">
            {entrancePreview.automaticDoor ? t.detail.yes : t.detail.no}
          </div>
        </div>
      </div>

      {/* Text Alternative for Entrance (always accessible without WebGL / 3D) */}
      <div className="mt-4 rounded-xl border-2 border-slate-300 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0F2942]">
            <FileText className="h-4 w-4 shrink-0 text-[#008080]" aria-hidden="true" />
            <span>{t.detail.entranceTextAltTitle}</span>
          </h3>
          <a
            href="#after-entrance-3d"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
          >
            <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.detail.skip3dButton}</span>
          </a>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-800">
          <strong>{entrancePreview.entranceType}.</strong>{" "}
          {t.detail.stepsLabel}:{" "}
          {entrancePreview.stepCount === 0
            ? t.detail.stepFree
            : entrancePreview.stepCount}
          ; {t.detail.doorWidthLabel}: {entrancePreview.doorWidthCm} cm
          {isDemoProfile ? ` (${trustCopy.exampleMeasurementLabel})` : ""};{" "}
          {t.detail.autoDoorLabel}:{" "}
          {entrancePreview.automaticDoor ? t.detail.yes : t.detail.no}
          {entrancePreview.rampSlopePercent !== undefined
            ? `; ${t.detail.slopeLabel}: ${entrancePreview.rampSlopePercent} %${
                isDemoProfile
                  ? ` (${trustCopy.exampleMeasurementLabel})`
                  : ""
              }`
            : ""}
          ; {t.home.pavementLabel}: {location.pavementType}.
        </p>
        {entrancePreview.hotspots.length > 0 && (
          <ul className="mt-2 list-disc space-y-1 ps-5 text-xs text-slate-800">
            {entrancePreview.hotspots.map((spot) => (
              <li key={spot.id}>
                <strong>{spot.label}</strong> ({statusMeta(spot.status).label}):{" "}
                {spot.detail}
              </li>
            ))}
          </ul>
        )}
      </div>

      {activeTab === "real" ? (
        <div className="mt-5 space-y-4">
          {/* Real Wikimedia Commons Photograph of the actual Trier landmark */}
          {loadingPhoto ? (
            <div
              role="status"
              className="flex h-72 w-full items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-100 text-sm font-bold text-[#0F2942] sm:h-96"
            >
              {photoCopy.loadingPhoto}
            </div>
          ) : realPhoto?.available && realPhoto.imageUrl ? (
            <figure className="overflow-hidden rounded-2xl border-2 border-[#0F2942] bg-slate-950 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={realPhoto.imageUrl}
                alt={`${location.name} — ${location.address}`}
                className="max-h-[460px] w-full object-cover"
              />
              <figcaption className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200">
                <span>{realPhoto.attribution}</span>
                {realPhoto.pageUrl && (
                  <a
                    href={realPhoto.pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-extrabold text-teal-300 underline hover:text-white"
                  >
                    <span>{photoCopy.sourceWikiLink}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </figcaption>
            </figure>
          ) : (
            <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-5 text-sm font-bold text-slate-700">
              {photoCopy.noPhotoFallback}
            </div>
          )}

          {/* Direct 360° Real Street-Level Views (Google Street View + Open-Source Mapillary) */}
          <div className="rounded-2xl border-2 border-[#008080] bg-teal-50/70 p-4">
            <p className="text-xs font-bold leading-relaxed text-[#0F2942]">
              {photoCopy.streetViewHint}
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a
                href={streetViewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#0F2942] px-4 text-xs font-extrabold text-white transition hover:bg-[#008080] sm:text-sm"
              >
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{photoCopy.openStreetView360}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={mapillaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#0F2942] bg-white px-4 text-xs font-extrabold text-[#0F2942] transition hover:bg-slate-100 sm:text-sm"
              >
                <Camera className="h-4 w-4 shrink-0 text-[#008080]" aria-hidden="true" />
                <span>{photoCopy.openMapillary360}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      ) : activeTab === "3d" ? (
        <div className="mt-5 space-y-4">
          {/* Sub-toggle: Real OpenStreetMap 3D Building Footprint vs Schematic Entrance Diagram */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setThreeDMode("osm3d")}
              aria-pressed={threeDMode === "osm3d"}
              className={`min-h-11 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
                threeDMode === "osm3d"
                  ? "border-[#008080] bg-[#008080] text-white"
                  : "border-slate-300 bg-white text-[#0F2942] hover:border-[#008080]"
              }`}
            >
              Echtes 3D-Gebäude (OpenStreetMap)
            </button>
            <button
              type="button"
              onClick={() => setThreeDMode("schematic")}
              aria-pressed={threeDMode === "schematic"}
              className={`min-h-11 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
                threeDMode === "schematic"
                  ? "border-[#0F2942] bg-[#0F2942] text-white"
                  : "border-slate-300 bg-white text-[#0F2942] hover:border-[#0F2942]"
              }`}
            >
              {photoCopy.tabSchematic3d}
            </button>
          </div>

          {threeDMode === "osm3d" ? (
            <BuildingOsm3D location={location} />
          ) : (
            <>
              <p className="rounded-xl border border-amber-600 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950">
                {photoCopy.schematicNotice}
              </p>
              <Building3DCanvas
                location={location}
                selectedHotspotId={selectedHotspot?.id}
                onSelectHotspot={setSelectedHotspot}
                dragHint={t.detail.dragHint}
              />
            </>
          )}

          {/* Selected Hotspot Details Card */}
          {selectedHotspot && (
            <div
              role="region"
              aria-live="polite"
              className={`rounded-xl border-2 p-4 ${
                statusMeta(selectedHotspot.status).card
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold">
                {React.createElement(statusMeta(selectedHotspot.status).Icon, {
                  className: "h-5 w-5 shrink-0",
                  "aria-hidden": true,
                })}
                <span>
                  {selectedHotspot.label} —{" "}
                  {statusMeta(selectedHotspot.status).label}
                </span>
              </div>
              <p className="mt-1.5 text-sm">{selectedHotspot.detail}</p>
            </div>
          )}

          {/* Accessible Hotspot List for Screen Readers / Quick Tap */}
          <div className="flex flex-wrap gap-2">
            {entrancePreview.hotspots.map((spot, idx) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => setSelectedHotspot(spot)}
                className={`min-h-11 rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition ${
                  selectedHotspot?.id === spot.id
                    ? "border-[#0F2942] bg-[#0F2942] text-white"
                    : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#008080]"
                }`}
              >
                {idx + 1}. {spot.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Multi-angle entrance inspection gallery */
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {entrancePreview.angles.map((angle, index) => (
              <button
                key={angle.id}
                type="button"
                onClick={() => setActiveAngleIdx(index)}
                aria-pressed={activeAngleIdx === index}
                className={`min-h-12 rounded-xl border-2 px-4 py-2 text-sm font-bold transition ${
                  activeAngleIdx === index
                    ? "border-[#008080] bg-[#008080] text-white"
                    : "border-slate-300 bg-white text-[#0F2942] hover:bg-slate-50"
                }`}
              >
                {index + 1}. {angle.title}
              </button>
            ))}
          </div>

          {currentAngle && (
            <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#008080]">
                {entrancePreview.entranceType}
              </div>
              <h3 className="mt-1 text-lg font-extrabold text-[#0F2942]">
                {currentAngle.title}
              </h3>
              <p className="mt-2 text-base text-slate-800">
                {currentAngle.caption}
              </p>
              <div className="mt-4 rounded-xl border border-slate-300 bg-white p-3 text-sm font-semibold text-[#0F2942]">
                {t.home.pavementLabel}: {currentAngle.surfaceNote}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
