"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Crosshair,
  ExternalLink,
  MapPinPlus,
  Send,
  X,
} from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import { useLocations } from "@/context/locations-context";
import {
  TRIER_CENTER,
  type LocationCategory,
  type PavementType,
} from "@/domain/models/location";
import type { BarrierSeverity, BarrierType } from "@/domain/models/report";
import { PLAIN_LANGUAGE_COPY } from "@/i18n/plain-language-dict";
import { POWER_FEATURES_COPY } from "@/i18n/power-features-dict";
import { TRUST_COPY } from "@/i18n/trust-dict";
import { UndoToastBanner } from "@/components/layout/undo-toast-banner";

const TRIER_BOUNDS = {
  minLat: 49.65,
  maxLat: 49.85,
  minLng: 6.5,
  maxLng: 6.8,
} as const;

const SUBMIT_COOLDOWN_MS = 15_000;

function isWithinTrierBounds(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= TRIER_BOUNDS.minLat &&
    lat <= TRIER_BOUNDS.maxLat &&
    lng >= TRIER_BOUNDS.minLng &&
    lng <= TRIER_BOUNDS.maxLng
  );
}

const CATEGORIES: LocationCategory[] = [
  "Behörde",
  "Gesundheit",
  "Kultur",
  "ÖPNV",
  "Bildung",
];

const PAVEMENT_OPTIONS: PavementType[] = [
  "Glatt / Asphalt",
  "Ebene Gehwegplatten",
  "Kopfsteinpflaster / Cobblestone",
  "Gemischt (Asphalt & Kopfsteinpflaster)",
];

export function CommunityReportForm() {
  const { locale, t } = useLocale();
  const { plainLanguage } = useAccessibility();
  const plainCopy = PLAIN_LANGUAGE_COPY[locale];
  const powerCopy = POWER_FEATURES_COPY[locale];
  const trustCopy = TRUST_COPY[locale];
  const lastSubmitAtRef = React.useRef<number>(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [barrierUndo, setBarrierUndo] = useState<{
    id: string;
    action: "resolved" | "reopened";
  } | null>(null);
  const {
    addBarrierReport,
    addLocation,
    barrierReports,
    markBarrierResolved,
    confirmBarrierStillActive,
    reopenBarrierReport,
  } = useLocations();
  const searchParams = useSearchParams();

  const initialLocName = searchParams.get("location") ?? "";
  const initialLat = Number(searchParams.get("lat")) || TRIER_CENTER.lat;
  const initialLng = Number(searchParams.get("lng")) || TRIER_CENTER.lng;

  const [tab, setTab] = useState<"barrier" | "place">("barrier");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [cloudWarningMsg, setCloudWarningMsg] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Barrier form state
  const [barrierTitle, setBarrierTitle] = useState("");
  const [barrierType, setBarrierType] = useState<BarrierType>("construction");
  const [severity, setSeverity] = useState<BarrierSeverity>("warning");
  const [locationName, setLocationName] = useState(initialLocName);
  const [description, setDescription] = useState("");
  const [barrierPhotoDataUrl, setBarrierPhotoDataUrl] = useState<string | null>(
    null
  );
  const barrierPhotoInputRef = React.useRef<HTMLInputElement>(null);
  const [lat, setLat] = useState(initialLat);
  const [lng, setLng] = useState(initialLng);

  // New place form state
  const [placeName, setPlaceName] = useState("");
  const [category, setCategory] = useState<LocationCategory>("Behörde");
  const [address, setAddress] = useState("");
  const [pavementType, setPavementType] =
    useState<PavementType>("Glatt / Asphalt");
  const [score, setScore] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [hasRamp, setHasRamp] = useState(true);
  const [hasElevator, setHasElevator] = useState(false);
  const [hasRestroom, setHasRestroom] = useState(true);
  const [hasTactile, setHasTactile] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);
  const [stepCount, setStepCount] = useState(0);
  const [doorWidthCm, setDoorWidthCm] = useState(110);
  const [autoDoor, setAutoDoor] = useState(false);
  const [communityNotes, setCommunityNotes] = useState("");

  const handleUseGeolocation = () => {
    setGeoNotice(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoNotice(trustCopy.reportGeoDenied);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLng = Number(pos.coords.longitude.toFixed(5));
        if (!isWithinTrierBounds(nextLat, nextLng)) {
          setGeoNotice(trustCopy.reportGeoOutsideTrier);
          return;
        }
        setLat(nextLat);
        setLng(nextLng);
      },
      () => {
        setGeoNotice(trustCopy.reportGeoDenied);
      }
    );
  };

  const handleBarrierPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubmitError(null);

    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (file.type && !allowed.has(file.type.toLowerCase())) {
      setSubmitError(trustCopy.visionUnsupportedFormat);
      if (barrierPhotoInputRef.current) barrierPhotoInputRef.current.value = "";
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setSubmitError(trustCopy.visionFileTooLarge);
      if (barrierPhotoInputRef.current) barrierPhotoInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setBarrierPhotoDataUrl(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  const handleBarrierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errors: Record<string, string> = {};
    const titleTrim = barrierTitle.trim();
    const locTrim = locationName.trim();
    const descTrim = description.trim();

    if (!titleTrim) errors.barrierTitle = t.report.errorTitleRequired;
    else if (titleTrim.length < 3) errors.barrierTitle = trustCopy.reportMinTitleError;
    if (!locTrim) errors.locationName = t.report.errorLocationRequired;
    else if (locTrim.length < 2) errors.locationName = trustCopy.reportMinTitleError;
    if (!descTrim) errors.description = t.report.errorDescriptionRequired;
    else if (descTrim.length < 5) errors.description = trustCopy.reportMinDescError;

    if (!isWithinTrierBounds(lat, lng)) {
      setSubmitError(trustCopy.reportOutOfTrierError);
      return;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setSuccessMsg(null);
      const firstId = errors.barrierTitle
        ? "barrier-title"
        : errors.locationName
          ? "barrier-location"
          : "barrier-desc";
      document.getElementById(firstId)?.focus();
      return;
    }

    const now = Date.now();
    if (now - lastSubmitAtRef.current < SUBMIT_COOLDOWN_MS) {
      setSubmitError(trustCopy.reportCooldownError);
      return;
    }

    // Duplicate guard: prevent identical active barrier reports
    const normTitle = titleTrim.toLowerCase();
    const normLoc = locTrim.toLowerCase();
    const isDuplicate = barrierReports.some(
      (r) =>
        r.status === "active" &&
        r.title.trim().toLowerCase() === normTitle &&
        r.locationName.trim().toLowerCase() === normLoc
    );
    if (isDuplicate) {
      setSubmitError(trustCopy.reportDuplicateError);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    setSuccessMsg(null);
    setCloudWarningMsg(null);
    try {
      const created = await addBarrierReport({
        title: titleTrim.slice(0, 140),
        barrierType,
        severity,
        locationName: locTrim.slice(0, 160),
        coordinates: { lat, lng },
        description: descTrim.slice(0, 1200),
        photoDataUrl: barrierPhotoDataUrl ?? undefined,
      });
      lastSubmitAtRef.current = Date.now();
      setBarrierTitle("");
      setDescription("");
      setBarrierPhotoDataUrl(null);
      if (barrierPhotoInputRef.current) barrierPhotoInputRef.current.value = "";
      if (created.persistedTo === "local_fallback") {
        setCloudWarningMsg(trustCopy.reportCloudFallbackWarning);
      } else if (created.persistedTo === "local_only") {
        setSuccessMsg(`${t.report.successBarrier} ${trustCopy.reportLocalOnlyNote}`);
      } else {
        setSuccessMsg(t.report.successBarrier);
      }
    } catch {
      setSubmitError(trustCopy.reportSubmitError);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errors: Record<string, string> = {};
    const nameTrim = placeName.trim();
    const addrTrim = address.trim();

    if (!nameTrim) errors.placeName = t.report.errorPlaceNameRequired;
    else if (nameTrim.length < 2) errors.placeName = trustCopy.reportMinTitleError;
    if (!addrTrim) errors.address = t.report.errorAddressRequired;
    else if (addrTrim.length < 3) errors.address = trustCopy.reportMinTitleError;

    if (!isWithinTrierBounds(lat, lng)) {
      setSubmitError(trustCopy.reportOutOfTrierError);
      return;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setSuccessMsg(null);
      const firstId = errors.placeName ? "place-name" : "place-address";
      document.getElementById(firstId)?.focus();
      return;
    }

    const now = Date.now();
    if (now - lastSubmitAtRef.current < SUBMIT_COOLDOWN_MS) {
      setSubmitError(trustCopy.reportCooldownError);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    setSuccessMsg(null);
    setCloudWarningMsg(null);
    try {
      const created = await addLocation({
        name: nameTrim.slice(0, 120),
        category,
        address: addrTrim.slice(0, 180),
        coordinates: { lat, lng },
        hasWheelchairRamp: hasRamp,
        hasElevator,
        hasAccessibleRestroom: hasRestroom,
        hasTactileGuidance: hasTactile,
        hasAudioSignals: hasAudio,
        pavementType,
        accessibilityScore: score,
        communityNotes: communityNotes.trim().slice(0, 1000),
        stepCount,
        doorWidthCm,
        automaticDoor: autoDoor,
      });
      lastSubmitAtRef.current = Date.now();
      setPlaceName("");
      setAddress("");
      setCommunityNotes("");
      if (created.persistedTo === "local_fallback") {
        setCloudWarningMsg(trustCopy.reportCloudFallbackWarning);
      } else if (created.persistedTo === "local_only") {
        setSuccessMsg(`${t.report.successPlace} ${trustCopy.reportLocalOnlyNote}`);
      } else {
        setSuccessMsg(t.report.successPlace);
      }
    } catch {
      setSubmitError(trustCopy.reportSubmitError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <h1 className="text-2xl font-extrabold text-[#0F2942] sm:text-3xl">
          {plainLanguage ? plainCopy.reportHeading : t.report.heading}
        </h1>
        <p className="mt-2 text-base text-slate-700">
          {plainLanguage ? plainCopy.reportSubheading : t.report.subheading}
        </p>

        {/* Accessible Mode Tabs */}
        <div
          role="tablist"
          aria-label={t.report.heading}
          className="mt-5 grid gap-3 sm:grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "barrier"}
            onClick={() => {
              setTab("barrier");
              setSuccessMsg(null);
              setFormErrors({});
            }}
            className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-extrabold transition ${
              tab === "barrier"
                ? "border-amber-900 bg-amber-800 text-white"
                : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-amber-700"
            }`}
          >
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <span>{t.report.tabBarrier}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "place"}
            onClick={() => {
              setTab("place");
              setSuccessMsg(null);
              setFormErrors({});
            }}
            className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-extrabold transition ${
              tab === "place"
                ? "border-[#008080] bg-[#008080] text-white"
                : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#008080]"
            }`}
          >
            <MapPinPlus className="h-5 w-5" aria-hidden="true" />
            <span>{t.report.tabNewPlace}</span>
          </button>
        </div>

        {/* Honest Non-Official & Privacy Notice */}
        <div
          role="note"
          className="mt-4 rounded-xl border-2 border-amber-700 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950"
        >
          <p className="font-extrabold">{trustCopy.reportNonOfficialTitle}</p>
          <p className="mt-1 font-medium">{trustCopy.reportNonOfficialBody}</p>
        </div>

        {geoNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-[#0F2942]"
          >
            {geoNotice}
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            aria-live="assertive"
            className="mt-5 flex items-start gap-3 rounded-xl border-2 border-red-700 bg-red-50 p-4 text-sm font-bold text-red-950"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        {cloudWarningMsg && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex items-start gap-3 rounded-xl border-2 border-amber-700 bg-amber-50 p-4 text-sm font-bold text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{cloudWarningMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 flex items-center gap-3 rounded-xl border-2 border-emerald-700 bg-emerald-50 p-4 font-bold text-emerald-950"
          >
            <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        {Object.keys(formErrors).length > 0 && (
          <div
            role="alert"
            aria-live="assertive"
            className="mt-5 flex items-start gap-3 rounded-xl border-2 border-red-700 bg-red-50 p-4 text-sm font-bold text-red-950"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t.report.validationSummary}</span>
          </div>
        )}

        {tab === "barrier" ? (
          <form onSubmit={handleBarrierSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="barrier-title"
                className="block text-sm font-extrabold text-[#0F2942]"
              >
                {t.report.barrierTitleLabel} *
              </label>
              <input
                id="barrier-title"
                type="text"
                required
                aria-invalid={Boolean(formErrors.barrierTitle)}
                aria-describedby={
                  formErrors.barrierTitle ? "barrier-title-error" : undefined
                }
                value={barrierTitle}
                onChange={(e) => {
                  setBarrierTitle(e.target.value);
                  if (formErrors.barrierTitle) {
                    setFormErrors((prev) => {
                      const next = { ...prev };
                      delete next.barrierTitle;
                      return next;
                    });
                  }
                }}
                placeholder={t.report.barrierTitlePlaceholder}
                className={`mt-1.5 min-h-12 w-full rounded-xl border-2 px-4 text-base text-[#0F2942] ${
                  formErrors.barrierTitle ? "border-red-700" : "border-slate-300"
                }`}
              />
              {formErrors.barrierTitle && (
                <p
                  id="barrier-title-error"
                  className="mt-1 text-xs font-extrabold text-red-800"
                >
                  {formErrors.barrierTitle}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="barrier-type"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.report.barrierTypeLabel}
                </label>
                <select
                  id="barrier-type"
                  value={barrierType}
                  onChange={(e) => setBarrierType(e.target.value as BarrierType)}
                  className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0F2942]"
                >
                  {(Object.keys(t.report.barrierTypes) as BarrierType[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {t.report.barrierTypes[key]}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="barrier-severity"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.report.severityLabel}
                </label>
                <select
                  id="barrier-severity"
                  value={severity}
                  onChange={(e) =>
                    setSeverity(e.target.value as BarrierSeverity)
                  }
                  className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0F2942]"
                >
                  {(Object.keys(t.report.severities) as BarrierSeverity[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {t.report.severities[key]}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="barrier-location"
                className="block text-sm font-extrabold text-[#0F2942]"
              >
                {t.report.locationNameLabel} *
              </label>
              <input
                id="barrier-location"
                type="text"
                required
                aria-invalid={Boolean(formErrors.locationName)}
                aria-describedby={
                  formErrors.locationName ? "barrier-location-error" : undefined
                }
                value={locationName}
                onChange={(e) => {
                  setLocationName(e.target.value);
                  if (formErrors.locationName) {
                    setFormErrors((prev) => {
                      const next = { ...prev };
                      delete next.locationName;
                      return next;
                    });
                  }
                }}
                placeholder={t.report.locationNamePlaceholder}
                className={`mt-1.5 min-h-12 w-full rounded-xl border-2 px-4 text-base text-[#0F2942] ${
                  formErrors.locationName ? "border-red-700" : "border-slate-300"
                }`}
              />
              {formErrors.locationName && (
                <p
                  id="barrier-location-error"
                  className="mt-1 text-xs font-extrabold text-red-800"
                >
                  {formErrors.locationName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="barrier-desc"
                className="block text-sm font-extrabold text-[#0F2942]"
              >
                {t.report.descriptionLabel} *
              </label>
              <textarea
                id="barrier-desc"
                required
                rows={4}
                aria-invalid={Boolean(formErrors.description)}
                aria-describedby={
                  formErrors.description ? "barrier-desc-error" : undefined
                }
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (formErrors.description) {
                    setFormErrors((prev) => {
                      const next = { ...prev };
                      delete next.description;
                      return next;
                    });
                  }
                }}
                placeholder={t.report.descriptionPlaceholder}
                className={`mt-1.5 w-full rounded-xl border-2 p-4 text-base text-[#0F2942] ${
                  formErrors.description ? "border-red-700" : "border-slate-300"
                }`}
              />
              {formErrors.description && (
                <p
                  id="barrier-desc-error"
                  className="mt-1 text-xs font-extrabold text-red-800"
                >
                  {formErrors.description}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#0F2942]">
                  {t.report.coordinatesLabel}
                </span>
                <button
                  type="button"
                  onClick={handleUseGeolocation}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
                >
                  <Crosshair className="h-4 w-4" aria-hidden="true" />
                  <span>{t.report.useCurrentLocation}</span>
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  aria-label="Breitengrad (Latitude)"
                  className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                />
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  aria-label="Längengrad (Longitude)"
                  className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
            </div>

            {/* Optional Barrier Photo Upload */}
            <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
              <label
                htmlFor="barrier-photo"
                className="flex items-center gap-2 text-sm font-extrabold text-[#0F2942]"
              >
                <Camera className="h-4 w-4 text-[#008080]" aria-hidden="true" />
                <span>{trustCopy.reportPhotoLabel}</span>
              </label>
              <p className="mt-1 text-xs text-slate-700">
                {trustCopy.reportPhotoHint}
              </p>
              <input
                ref={barrierPhotoInputRef}
                id="barrier-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handleBarrierPhotoChange}
                className="mt-2.5 block min-h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-2 text-xs text-[#0F2942] file:me-3 file:rounded-lg file:border-0 file:bg-[#0F2942] file:px-3 file:py-2 file:text-xs file:font-extrabold file:text-white hover:file:bg-[#008080]"
              />
              {barrierPhotoDataUrl && (
                <div className="mt-3 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={barrierPhotoDataUrl}
                    alt={trustCopy.reportPhotoAlt}
                    className="max-h-48 w-full rounded-lg border border-slate-300 object-contain bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setBarrierPhotoDataUrl(null);
                      if (barrierPhotoInputRef.current) {
                        barrierPhotoInputRef.current.value = "";
                      }
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-red-700 bg-red-50 px-3 text-xs font-extrabold text-red-900 hover:bg-red-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{trustCopy.reportPhotoRemove}</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-6 text-base font-extrabold text-white transition hover:bg-[#008080] disabled:opacity-60"
            >
              <Send className="h-5 w-5" aria-hidden="true" />
              <span>{t.report.submitBarrier}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handlePlaceSubmit} noValidate className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="place-name"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.report.placeNameLabel} *
                </label>
                <input
                  id="place-name"
                  type="text"
                  required
                  aria-invalid={Boolean(formErrors.placeName)}
                  aria-describedby={
                    formErrors.placeName ? "place-name-error" : undefined
                  }
                  value={placeName}
                  onChange={(e) => {
                    setPlaceName(e.target.value);
                    if (formErrors.placeName) {
                      setFormErrors((prev) => {
                        const next = { ...prev };
                        delete next.placeName;
                        return next;
                      });
                    }
                  }}
                  placeholder={t.report.placeNamePlaceholder}
                  className={`mt-1.5 min-h-12 w-full rounded-xl border-2 px-4 text-base text-[#0F2942] ${
                    formErrors.placeName ? "border-red-700" : "border-slate-300"
                  }`}
                />
                {formErrors.placeName && (
                  <p
                    id="place-name-error"
                    className="mt-1 text-xs font-extrabold text-red-800"
                  >
                    {formErrors.placeName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="place-category"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.report.categoryLabel}
                </label>
                <select
                  id="place-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as LocationCategory)
                  }
                  className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0F2942]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="place-address"
                className="block text-sm font-extrabold text-[#0F2942]"
              >
                {t.report.addressLabel} *
              </label>
              <input
                id="place-address"
                type="text"
                required
                aria-invalid={Boolean(formErrors.address)}
                aria-describedby={
                  formErrors.address ? "place-address-error" : undefined
                }
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (formErrors.address) {
                    setFormErrors((prev) => {
                      const next = { ...prev };
                      delete next.address;
                      return next;
                    });
                  }
                }}
                placeholder={t.report.addressPlaceholder}
                className={`mt-1.5 min-h-12 w-full rounded-xl border-2 px-4 text-base text-[#0F2942] ${
                  formErrors.address ? "border-red-700" : "border-slate-300"
                }`}
              />
              {formErrors.address && (
                <p
                  id="place-address-error"
                  className="mt-1 text-xs font-extrabold text-red-800"
                >
                  {formErrors.address}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="place-pavement"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.report.pavementLabel}
                </label>
                <select
                  id="place-pavement"
                  value={pavementType}
                  onChange={(e) =>
                    setPavementType(e.target.value as PavementType)
                  }
                  className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0F2942]"
                >
                  {PAVEMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="place-score"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.report.scoreLabel}
                </label>
                <select
                  id="place-score"
                  value={score}
                  onChange={(e) =>
                    setScore(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                  }
                  className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0F2942]"
                >
                  <option value={5}>5 / 5 — Vollständig barrierefrei</option>
                  <option value={4}>4 / 5 — Gut zugänglich</option>
                  <option value={3}>3 / 5 — Eingeschränkt zugänglich</option>
                  <option value={2}>2 / 5 — Deutliche Barrieren</option>
                  <option value={1}>1 / 5 — Schwer zugänglich</option>
                </select>
              </div>
            </div>

            <fieldset className="rounded-xl border-2 border-slate-300 p-4">
              <legend className="px-2 text-sm font-extrabold text-[#0F2942]">
                {t.report.featuresLabel}
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { label: t.home.ramp, checked: hasRamp, set: setHasRamp },
                  {
                    label: t.home.elevator,
                    checked: hasElevator,
                    set: setHasElevator,
                  },
                  {
                    label: t.home.restroom,
                    checked: hasRestroom,
                    set: setHasRestroom,
                  },
                  {
                    label: t.home.tactile,
                    checked: hasTactile,
                    set: setHasTactile,
                  },
                  {
                    label: t.detail.autoDoorLabel,
                    checked: autoDoor,
                    set: setAutoDoor,
                  },
                  {
                    label: t.report.audioSignalsLabel,
                    checked: hasAudio,
                    set: setHasAudio,
                  },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-bold text-[#0F2942]"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.set(e.target.checked)}
                      className="h-5 w-5 accent-[#008080]"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="place-steps"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.detail.stepsLabel}
                </label>
                <input
                  id="place-steps"
                  type="number"
                  min={0}
                  max={200}
                  value={stepCount}
                  onChange={(e) => setStepCount(Number(e.target.value))}
                  className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-slate-300 px-4 text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="place-door-width"
                  className="block text-sm font-extrabold text-[#0F2942]"
                >
                  {t.detail.doorWidthLabel} (cm)
                </label>
                <input
                  id="place-door-width"
                  type="number"
                  min={60}
                  max={400}
                  value={doorWidthCm}
                  onChange={(e) => setDoorWidthCm(Number(e.target.value))}
                  className="mt-1.5 min-h-12 w-full rounded-xl border-2 border-slate-300 px-4 text-base"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="place-notes"
                className="block text-sm font-extrabold text-[#0F2942]"
              >
                {t.report.notesLabel}
              </label>
              <textarea
                id="place-notes"
                rows={3}
                value={communityNotes}
                onChange={(e) => setCommunityNotes(e.target.value)}
                placeholder={t.report.notesPlaceholder}
                className="mt-1.5 w-full rounded-xl border-2 border-slate-300 p-4 text-base text-[#0F2942]"
              />
            </div>

            {/* Optional Barrier Photo Upload */}
            <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
              <label
                htmlFor="barrier-photo"
                className="flex items-center gap-2 text-sm font-extrabold text-[#0F2942]"
              >
                <Camera className="h-4 w-4 text-[#008080]" aria-hidden="true" />
                <span>{trustCopy.reportPhotoLabel}</span>
              </label>
              <p className="mt-1 text-xs text-slate-700">
                {trustCopy.reportPhotoHint}
              </p>
              <input
                ref={barrierPhotoInputRef}
                id="barrier-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handleBarrierPhotoChange}
                className="mt-2.5 block min-h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-2 text-xs text-[#0F2942] file:me-3 file:rounded-lg file:border-0 file:bg-[#0F2942] file:px-3 file:py-2 file:text-xs file:font-extrabold file:text-white hover:file:bg-[#008080]"
              />
              {barrierPhotoDataUrl && (
                <div className="mt-3 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={barrierPhotoDataUrl}
                    alt={trustCopy.reportPhotoAlt}
                    className="max-h-48 w-full rounded-lg border border-slate-300 object-contain bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setBarrierPhotoDataUrl(null);
                      if (barrierPhotoInputRef.current) {
                        barrierPhotoInputRef.current.value = "";
                      }
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-red-700 bg-red-50 px-3 text-xs font-extrabold text-red-900 hover:bg-red-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{trustCopy.reportPhotoRemove}</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#008080] px-6 text-base font-extrabold text-white transition hover:bg-[#0F2942] disabled:opacity-60"
            >
              <MapPinPlus className="h-5 w-5" aria-hidden="true" />
              <span>{t.report.submitPlace}</span>
            </button>
          </form>
        )}
      </section>

      {/* Community Barrier Feed */}
      <section className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#0F2942]">
            {t.report.recentReportsTitle} ({barrierReports.length})
          </h2>
          <span className="max-w-full rounded-lg border border-amber-500 bg-amber-50 px-2.5 py-1 text-xs font-bold leading-snug text-amber-950">
            {t.home.demoDataNotice}
          </span>
        </div>
        <div className="mt-4 space-y-3">
          {barrierReports.map((rep) => {
            const isResolved = rep.status === "resolved";
            return (
              <article
                key={rep.id}
                className={`rounded-xl border-2 p-4 ${
                  isResolved
                    ? "border-emerald-300 bg-emerald-50/50 opacity-85"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-[#0F2942]">
                    {rep.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {rep.isExample && (
                      <span className="rounded-full border border-slate-400 bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                        {t.report.exampleTag}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
                        isResolved
                          ? "bg-emerald-100 text-emerald-950"
                          : rep.severity === "critical"
                            ? "bg-red-100 text-red-950"
                            : "bg-amber-100 text-amber-950"
                      }`}
                    >
                      {isResolved
                        ? t.report.resolvedBadge
                        : t.report.severities[rep.severity]}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-xs font-bold text-[#008080]">
                  {rep.locationName} • {t.report.barrierTypes[rep.barrierType]}
                </p>
                <p className="mt-2 text-sm text-slate-800">{rep.description}</p>
                {(rep.photoUrl || rep.photoDataUrl) && (
                  <div className="mt-3 overflow-hidden rounded-lg border border-slate-300 bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rep.photoUrl || rep.photoDataUrl}
                      alt={`${trustCopy.reportPhotoAlt}: ${rep.title}`}
                      className="max-h-56 w-full object-contain"
                    />
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {isResolved ? (
                    <button
                      type="button"
                      onClick={() => {
                        void reopenBarrierReport(rep.id);
                        setBarrierUndo({ id: rep.id, action: "reopened" });
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border-2 border-[#0F2942] bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
                    >
                      <span>{t.report.reopenReport}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          void markBarrierResolved(rep.id);
                          setBarrierUndo({ id: rep.id, action: "resolved" });
                        }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-50 px-3 text-xs font-extrabold text-emerald-950 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>{t.report.markResolved}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void confirmBarrierStillActive(rep.id)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border-2 border-amber-700 bg-amber-50 px-3 text-xs font-extrabold text-amber-950 hover:bg-amber-100"
                      >
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {t.report.stillActive} ({rep.stillActiveCount ?? 1})
                        </span>
                      </button>
                    </>
                  )}
                  <a
                    href={`https://www.openstreetmap.org/note/new#map=18/${rep.coordinates.lat}/${rep.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border-2 border-[#008080] bg-teal-50 px-3 text-xs font-extrabold text-[#0F2942] hover:bg-teal-100"
                  >
                    <span>{powerCopy.osmNoteBtn}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {barrierUndo && (
          <div className="mt-4">
            <UndoToastBanner
              message={
                barrierUndo.action === "resolved"
                  ? plainCopy.confirmedBarrierResolved
                  : plainCopy.confirmedBarrierReopened
              }
              onUndo={() => {
                if (barrierUndo.action === "resolved") {
                  void reopenBarrierReport(barrierUndo.id);
                } else {
                  void markBarrierResolved(barrierUndo.id);
                }
                setBarrierUndo(null);
              }}
              onDismiss={() => setBarrierUndo(null)}
            />
          </div>
        )}
      </section>
    </div>
  );
}
