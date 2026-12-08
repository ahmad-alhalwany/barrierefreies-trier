"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Footprints,
  MapPin,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { EntrancePreview } from "@/components/locations/entrance-preview";
import { ScoreBadge } from "@/components/locations/score-badge";
import { useLocale } from "@/context/locale-context";
import { useLocations } from "@/context/locations-context";
import { speakText, stopSpeaking } from "@/data/services/speech-service";

export default function LocationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useLocale();
  const { getLocationById } = useLocations();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const location = getLocationById(id);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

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

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const summary = [
      `${location.name}, ${location.address}.`,
      `${t.home.scoreLabel}: ${location.accessibilityScore} / 5.`,
      `${t.home.pavementLabel}: ${location.pavementType}.`,
      `${t.home.ramp}: ${location.hasWheelchairRamp ? t.home.available : t.home.notAvailable}.`,
      `${t.home.elevator}: ${location.hasElevator ? t.home.available : t.home.notAvailable}.`,
      `${t.home.restroom}: ${location.hasAccessibleRestroom ? t.home.available : t.home.notAvailable}.`,
      location.communityNotes,
    ].join(" ");

    speakText(summary, {
      lang: t.speechLang,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const osmUrl = `https://www.openstreetmap.org/?mlat=${location.coordinates.lat}&mlon=${location.coordinates.lng}#map=18/${location.coordinates.lat}/${location.coordinates.lng}`;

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

      {/* Location Header Card */}
      <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-lg bg-teal-50 px-3 py-1 text-xs font-extrabold uppercase text-[#008080]">
              {t.categories[location.category]}
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#0F2942] sm:text-3xl">
              {location.name}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-base font-medium text-slate-700">
              <MapPin className="h-5 w-5 text-[#008080]" aria-hidden="true" />
              <span>{location.address}</span>
            </p>
          </div>
          <ScoreBadge
            score={location.accessibilityScore}
            label={t.home.scoreLabel}
          />
        </div>

        {/* Checklist Grid */}
        <h2 className="mt-6 text-lg font-extrabold text-[#0F2942]">
          {t.detail.checklistTitle}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {checklist.map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-3 rounded-xl border-2 p-4 ${
                item.available
                  ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                  : "border-red-700 bg-red-50 text-red-950"
              }`}
            >
              {item.available ? (
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
              )}
              <div>
                <div className="text-sm font-extrabold">{item.label}</div>
                <div className="text-xs font-semibold">
                  {item.available ? t.home.available : t.home.notAvailable}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pavement Highlight */}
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
      </section>

      {/* Interactive 3D & Entrance Preview */}
      <EntrancePreview location={location} />

      {/* Community Notes & Barrier Report CTA */}
      <section className="rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-[#0F2942]">
          {t.detail.communityNotesTitle}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-slate-800">
          {location.communityNotes}
        </p>

        <div className="mt-5">
          <Link
            href={`/melden?location=${encodeURIComponent(location.name)}&lat=${location.coordinates.lat}&lng=${location.coordinates.lng}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-amber-700 bg-amber-50 px-5 py-2.5 text-sm font-extrabold text-amber-950 transition hover:bg-amber-100"
          >
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <span>{t.detail.reportBarrierHere}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
