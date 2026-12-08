"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Maximize2,
  MessageSquareText,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { speakText, stopSpeaking } from "@/data/services/speech-service";
import { ASSISTIVE_COPY, type AacPhrase } from "@/i18n/assistive-dict";

export function SpeechAacTool() {
  const { locale } = useLocale();
  const copy = ASSISTIVE_COPY[locale].speech;

  const [customText, setCustomText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [bigCardText, setBigCardText] = useState<{
    german: string;
    sub?: string;
    urgent?: boolean;
  } | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const speakGermanPhrase = (text: string) => {
    if (!text.trim()) return;
    speakText(text, {
      lang: "de-DE",
      rate: 0.92,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleCardClick = (phrase: AacPhrase) => {
    setBigCardText({
      german: phrase.germanText,
      sub: phrase.translation,
      urgent: phrase.urgent,
    });
    speakGermanPhrase(phrase.germanText);
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border-4 border-[#0F2942] bg-[#0F2942] p-4 text-white shadow-lg sm:p-8">
        <h2 className="flex items-center gap-2.5 text-2xl font-extrabold">
          <MessageSquareText className="h-7 w-7 text-teal-300" aria-hidden="true" />
          <span>{copy.title}</span>
        </h2>
        <p className="mt-2 max-w-3xl text-base text-slate-100">{copy.subtitle}</p>
      </div>

      {/* Giant High-Contrast Full-Width Display Card (Hold up to clerk/doctor) */}
      {bigCardText && (
        <div
          role="dialog"
          aria-label="Großanzeige"
          className={`rounded-2xl border-4 p-6 shadow-xl sm:p-8 ${
            bigCardText.urgent
              ? "border-red-700 bg-red-700 text-white"
              : "border-yellow-400 bg-slate-950 text-yellow-300"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-extrabold uppercase tracking-wide opacity-90">
              {copy.bigCardHint}
            </span>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setIsSpeaking(false);
                setBigCardText(null);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-white/60 bg-black/30 px-3.5 text-xs font-extrabold text-white hover:bg-black/50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>{copy.closeBigCard}</span>
            </button>
          </div>

          <p
            dir="ltr"
            className="mt-4 break-words text-2xl font-black leading-snug sm:text-4xl"
          >
            {bigCardText.german}
          </p>

          {bigCardText.sub && (
            <p className="mt-3 text-base font-bold text-white/90">
              {bigCardText.sub}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => speakGermanPhrase(bigCardText.german)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#008080] px-5 text-sm font-extrabold text-white hover:bg-teal-600"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              <span>{copy.speakGerman} (DE)</span>
            </button>
            {isSpeaking && (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsSpeaking(false);
                }}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-extrabold text-white"
              >
                <VolumeX className="h-5 w-5" aria-hidden="true" />
                <span>{copy.stopSpeaking}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick Trier AAC Phrase Board */}
      <div className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <h3 className="text-lg font-extrabold text-[#0F2942]">
          {copy.quickPhrasesTitle}
        </h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {copy.phrases.map((phrase) => (
            <button
              key={phrase.id}
              type="button"
              onClick={() => handleCardClick(phrase)}
              className={`flex min-h-28 min-w-0 flex-col justify-between rounded-2xl border-2 p-4 text-start transition ${
                phrase.urgent
                  ? "border-red-700 bg-red-50 text-red-950 hover:bg-red-100"
                  : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#008080] hover:bg-teal-50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-extrabold leading-snug">
                  {phrase.translation}
                </span>
                {phrase.urgent ? (
                  <AlertTriangle
                    className="h-5 w-5 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                ) : (
                  <Volume2
                    className="h-5 w-5 shrink-0 text-[#008080]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <span
                dir="ltr"
                className="mt-3 block rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-bold text-slate-800"
              >
                {phrase.germanText}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Type-to-Speak & Giant Card Box */}
      <div className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm sm:p-6">
        <label
          htmlFor="aac-custom-input"
          className="block text-lg font-extrabold text-[#0F2942]"
        >
          {copy.customTitle}
        </label>
        <textarea
          id="aac-custom-input"
          rows={3}
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder={copy.customPlaceholder}
          className="mt-3 w-full rounded-xl border-2 border-slate-300 p-4 text-lg font-semibold text-[#0F2942]"
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!customText.trim()}
            onClick={() => speakGermanPhrase(customText)}
            className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-5 text-base font-extrabold text-white transition hover:bg-[#008080] disabled:opacity-50"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            <span>{copy.speakGerman}</span>
          </button>

          <button
            type="button"
            disabled={!customText.trim()}
            onClick={() => setBigCardText({ german: customText.trim() })}
            className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#0F2942] bg-white px-5 text-base font-extrabold text-[#0F2942] transition hover:bg-slate-100 disabled:opacity-50"
          >
            <Maximize2 className="h-5 w-5" aria-hidden="true" />
            <span>{copy.showBigCard}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
