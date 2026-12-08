"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  Navigation,
  Route,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { speakText, stopSpeaking } from "@/data/services/speech-service";
import type { TrierLocation } from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";
import {
  calculateAccessibleRoute,
  type ComputedRoute,
} from "@/domain/services/accessible-router";
import { ROUTING_COPY } from "@/i18n/routing-dict";

interface RoutePlannerPanelProps {
  locations: TrierLocation[];
  activeBarriers: BarrierReport[];
  activeRoute: ComputedRoute | null;
  onRouteChange: (route: ComputedRoute | null) => void;
}

export function RoutePlannerPanel({
  locations,
  activeBarriers,
  activeRoute,
  onRouteChange,
}: RoutePlannerPanelProps) {
  const { locale, t } = useLocale();
  const copy = ROUTING_COPY[locale];

  const [fromId, setFromId] = useState(locations[0]?.id ?? "porta-nigra");
  const [toId, setToId] = useState(locations[1]?.id ?? "rathaus-trier");
  const [avoidCobblestones, setAvoidCobblestones] = useState(true);
  const [avoidBarriers, setAvoidBarriers] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Auto-recalculate if barriers or options change while a route is active
  useEffect(() => {
    if (!activeRoute) return;
    const fromLoc = locations.find((l) => l.id === fromId);
    const toLoc = locations.find((l) => l.id === toId);
    if (!fromLoc || !toLoc) return;
    const next = calculateAccessibleRoute(fromLoc, toLoc, activeBarriers, {
      avoidCobblestones,
      avoidActiveBarriers: avoidBarriers,
    });
    onRouteChange(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBarriers, avoidCobblestones, avoidBarriers]);

  const handleCalculate = () => {
    const fromLoc = locations.find((l) => l.id === fromId);
    const toLoc = locations.find((l) => l.id === toId);
    if (!fromLoc || !toLoc) return;
    const result = calculateAccessibleRoute(fromLoc, toLoc, activeBarriers, {
      avoidCobblestones,
      avoidActiveBarriers: avoidBarriers,
    });
    onRouteChange(result);
  };

  const handleSwap = () => {
    const prevFrom = fromId;
    setFromId(toId);
    setToId(prevFrom);
  };

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    if (!activeRoute) return;

    const spoken = [
      `${activeRoute.fromName} → ${activeRoute.toName}.`,
      `${copy.distanceLabel}: ${activeRoute.totalDistanceMeters} m, ${activeRoute.estimatedMinutes} ${copy.minUnit}.`,
      `${copy.smoothSurfaceLabel}: ${activeRoute.smoothPercentage}%.`,
      ...activeRoute.steps.map(
        (s, i) => `${i + 1}: ${s.streetName} (${s.distanceMeters} m).`
      ),
    ].join(" ");

    speakText(spoken, {
      lang: t.speechLang,
      rate: 0.95,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <section
      aria-labelledby="route-planner-heading"
      className="rounded-2xl border-2 border-[#008080] bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="route-planner-heading"
            className="flex items-center gap-2 text-base font-extrabold text-[#0F2942] sm:text-lg"
          >
            <Route className="h-5 w-5 text-[#008080]" aria-hidden="true" />
            <span>{copy.title}</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-700">{copy.subtitle}</p>
        </div>

        {activeRoute && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setIsSpeaking(false);
              onRouteChange(null);
            }}
            className="inline-flex min-h-10 items-center gap-1 rounded-xl border-2 border-slate-300 bg-slate-50 px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>{copy.clearBtn}</span>
          </button>
        )}
      </div>

      {/* A -> B Selectors */}
      <div className="mt-4 grid items-end gap-3 md:grid-cols-12">
        <div className="min-w-0 md:col-span-5">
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
            className="mt-1 min-h-12 w-full truncate rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-bold text-[#0F2942]"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:col-span-1">
          <button
            type="button"
            onClick={handleSwap}
            aria-label={copy.swapLabel}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-slate-50 text-[#0F2942] hover:bg-slate-100 md:h-12 md:w-12"
          >
            <ArrowLeftRight className="h-5 w-5 rotate-90 md:rotate-0" aria-hidden="true" />
          </button>
        </div>

        <div className="min-w-0 md:col-span-5">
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
            className="mt-1 min-h-12 w-full truncate rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-bold text-[#0F2942]"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden md:block md:col-span-1">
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

      {/* Smart Accessibility Avoidance Toggles */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2.5">
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-[#0F2942]">
            <input
              type="checkbox"
              checked={avoidCobblestones}
              onChange={(e) => setAvoidCobblestones(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[#008080]"
            />
            <span>{copy.avoidCobblestones}</span>
          </label>

          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-[#0F2942]">
            <input
              type="checkbox"
              checked={avoidBarriers}
              onChange={(e) => setAvoidBarriers(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[#008080]"
            />
            <span>{copy.avoidBarriers}</span>
          </label>
        </div>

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

      {/* Calculated Route Summary & Turn-by-Turn Steps */}
      {activeRoute && (
        <div className="mt-4 space-y-3 rounded-xl border-2 border-[#008080] bg-teal-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2 text-xs font-extrabold">
              <span className="rounded-lg bg-[#0F2942] px-2.5 py-1 text-white">
                {copy.distanceLabel}: {activeRoute.totalDistanceMeters} m
              </span>
              <span className="rounded-lg bg-[#008080] px-2.5 py-1 text-white">
                ~{activeRoute.estimatedMinutes} {copy.minUnit}
              </span>
              <span className="rounded-lg border border-emerald-700 bg-emerald-100 px-2.5 py-1 text-emerald-950">
                {copy.smoothSurfaceLabel}: {activeRoute.smoothPercentage}%
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold text-white ${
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
          </div>

          {activeRoute.avoidedBarriers.length > 0 && (
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {copy.detourSuccess} ({activeRoute.avoidedBarriers.length})
              </span>
            </div>
          )}

          <div>
            <div className="text-xs font-extrabold text-[#0F2942]">
              {copy.stepsHeading}:
            </div>
            <ol className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {activeRoute.steps.map((step, idx) => (
                <li
                  key={`${step.streetName}-${idx}`}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <span className="min-w-0 flex-1 break-words font-bold text-[#0F2942]">
                    {idx + 1}. {step.streetName} ({step.distanceMeters} m)
                  </span>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-extrabold ${
                      step.isCobblestone
                        ? "bg-amber-100 text-amber-950"
                        : "bg-emerald-100 text-emerald-950"
                    }`}
                  >
                    {step.isCobblestone ? copy.cobbleTag : copy.smoothTag}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
