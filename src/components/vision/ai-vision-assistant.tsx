"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Compass,
  FileText,
  Loader2,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { VisionAnalysisResponse } from "@/app/api/vision/route";
import { useLocale } from "@/context/locale-context";
import { speakText, stopSpeaking } from "@/data/services/speech-service";

export function AiVisionAssistant() {
  const { locale, t } = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedDemoLabel, setSelectedDemoLabel] = useState<string | null>(
    null
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VisionAnalysisResponse | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(0.95);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const triggerSpeak = (text: string, rate = speechRate) => {
    speakText(text, {
      lang: t.speechLang,
      rate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const analyzeImage = async (payload: {
    imageBase64?: string;
    mimeType?: string;
    demoPreset?: string;
  }) => {
    stopSpeaking();
    setIsSpeaking(false);
    setError(null);
    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, locale }),
      });

      if (!response.ok) {
        throw new Error("API error");
      }

      const data = (await response.json()) as VisionAnalysisResponse;
      setResult(data);
      // Automatically read the accessibility summary aloud in the active language
      triggerSpeak(data.spokenText);
    } catch {
      setError(t.vision.errorMessage);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedDemoLabel(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setPreviewUrl(dataUrl);
      void analyzeImage({
        imageBase64: dataUrl,
        mimeType: file.type || "image/jpeg",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDemoPreset = (preset: "sign" | "notice" | "obstacle", label: string) => {
    setPreviewUrl(null);
    setSelectedDemoLabel(label);
    void analyzeImage({ demoPreset: preset });
  };

  const handleReset = () => {
    stopSpeaking();
    setIsSpeaking(false);
    setPreviewUrl(null);
    setSelectedDemoLabel(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Ultra-High-Contrast Capture Panel */}
      <section className="rounded-2xl border-4 border-[#0F2942] bg-[#0F2942] p-4 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.vision.heading}
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-300 bg-[#008080] px-3 py-1 text-xs font-extrabold text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>
              {result?.mode === "gemini"
                ? t.vision.liveModeBadge
                : t.vision.demoModeBadge}
            </span>
          </span>
        </div>

        <p className="mt-3 max-w-3xl text-base text-slate-100">
          {t.vision.subheading}
        </p>

        {/* Massive WCAG Touch Target Button */}
        <div className="mt-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="sr-only"
            id="vision-file-upload"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isAnalyzing}
            className="flex min-h-24 w-full flex-col items-center justify-center gap-2 rounded-2xl border-4 border-yellow-300 bg-[#008080] px-6 py-5 text-center text-lg font-extrabold text-white shadow-md transition hover:bg-teal-600 disabled:opacity-70 sm:text-xl"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-9 w-9 animate-spin" aria-hidden="true" />
                <span>{t.vision.analyzing}</span>
              </>
            ) : (
              <>
                <Camera className="h-10 w-10" aria-hidden="true" />
                <span>{t.vision.captureButton}</span>
                <span className="text-xs font-semibold text-teal-100">
                  {t.vision.uploadHint}
                </span>
              </>
            )}
          </button>
        </div>

        {/* Instant Testable Trier Demo Presets */}
        <div className="mt-6 border-t border-white/20 pt-5">
          <p className="text-sm font-bold text-teal-200">
            {t.vision.demoHeading}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => handleDemoPreset("sign", t.vision.demoSign)}
              className="min-h-14 rounded-xl border-2 border-white/40 bg-white/10 px-4 py-3 text-sm font-extrabold text-white transition hover:border-yellow-300 hover:bg-white/20"
            >
              1. {t.vision.demoSign}
            </button>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => handleDemoPreset("notice", t.vision.demoNotice)}
              className="min-h-14 rounded-xl border-2 border-white/40 bg-white/10 px-4 py-3 text-sm font-extrabold text-white transition hover:border-yellow-300 hover:bg-white/20"
            >
              2. {t.vision.demoNotice}
            </button>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() =>
                handleDemoPreset("obstacle", t.vision.demoObstacle)
              }
              className="min-h-14 rounded-xl border-2 border-white/40 bg-white/10 px-4 py-3 text-sm font-extrabold text-white transition hover:border-yellow-300 hover:bg-white/20"
            >
              3. {t.vision.demoObstacle}
            </button>
          </div>
        </div>
      </section>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border-2 border-red-700 bg-red-50 p-4 font-bold text-red-950"
        >
          <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Analysis Result & German TTS Controls */}
      {(previewUrl || selectedDemoLabel || result) && (
        <section
          aria-live="polite"
          className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-[#0F2942]">
              {t.vision.resultHeading}
              {selectedDemoLabel ? ` — ${selectedDemoLabel}` : ""}
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#0F2942] px-3.5 text-sm font-bold text-[#0F2942] hover:bg-slate-100"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{t.vision.clearImage}</span>
            </button>
          </div>

          {previewUrl && (
            <div className="mt-4 overflow-hidden rounded-xl border-2 border-slate-300 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Hochgeladenes Bild zur Barrierefreiheits-Analyse"
                className="max-h-72 w-full object-contain"
              />
            </div>
          )}

          {result && (
            <div className="mt-5 space-y-5">
              {/* Prominent TTS Voice Output Controls */}
              <div className="rounded-2xl border-2 border-[#008080] bg-teal-50 p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) {
                        stopSpeaking();
                        setIsSpeaking(false);
                      } else {
                        triggerSpeak(result.spokenText);
                      }
                    }}
                    className={`inline-flex min-h-14 flex-1 items-center justify-center gap-2.5 rounded-xl px-5 text-base font-extrabold text-white transition sm:flex-initial ${
                      isSpeaking
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-[#0F2942] hover:bg-[#008080]"
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="h-6 w-6" aria-hidden="true" />
                        <span>{t.vision.stopButton}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-6 w-6" aria-hidden="true" />
                        <span>{t.vision.speakButton}</span>
                      </>
                    )}
                  </button>

                  {/* Speech Speed Control */}
                  <div
                    role="group"
                    aria-label={t.vision.speedLabel}
                    className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-xl border border-teal-700 bg-white p-1"
                  >
                    {[
                      { rate: 0.78, label: t.vision.speedSlow },
                      { rate: 0.95, label: t.vision.speedNormal },
                      { rate: 1.15, label: t.vision.speedFast },
                    ].map((opt) => (
                      <button
                        key={opt.rate}
                        type="button"
                        onClick={() => {
                          setSpeechRate(opt.rate);
                          if (isSpeaking) {
                            triggerSpeak(result.spokenText, opt.rate);
                          }
                        }}
                        aria-pressed={speechRate === opt.rate}
                        className={`min-h-11 rounded-lg px-3 text-xs font-extrabold transition ${
                          speechRate === opt.rate
                            ? "bg-[#008080] text-white"
                            : "text-[#0F2942] hover:bg-slate-100"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Structured Accessibility Cards */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border-2 border-slate-300 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F2942]">
                    <FileText className="h-5 w-5 text-[#008080]" aria-hidden="true" />
                    <span>{t.vision.extractedText}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-900">
                    {result.extractedText}
                  </p>
                </div>

                <div className="rounded-xl border-2 border-amber-700 bg-amber-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    <span>{t.vision.obstacleSummary}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-amber-950">
                    {result.obstacleSummary}
                  </p>
                </div>

                <div className="rounded-xl border-2 border-emerald-700 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                    <span>{t.vision.navigationTip}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-950">
                    {result.navigationTip}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Web Speech API ({t.speechLang}) • {result.mode === "gemini" ? "Gemini 4 Hydrogen Vision" : "Local Accessibility Demo"}</span>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
