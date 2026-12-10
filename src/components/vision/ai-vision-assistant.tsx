"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Compass,
  FileText,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  VisionAnalysisMode,
  VisionAnalysisResponse,
} from "@/app/api/vision/route";
import { useLocale } from "@/context/locale-context";
import { speakText, stopSpeaking } from "@/data/services/speech-service";
import { TRUST_COPY } from "@/i18n/trust-dict";

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

export function AiVisionAssistant() {
  const { locale, t } = useLocale();
  const trustCopy = TRUST_COPY[locale];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [analysisMode, setAnalysisMode] = useState<VisionAnalysisMode>("sign");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pendingUpload, setPendingUpload] = useState<{
    dataUrl: string;
    mimeType: string;
  } | null>(null);
  const [consentGranted, setConsentGranted] = useState(false);

  const [selectedDemoPreset, setSelectedDemoPreset] = useState<
    "sign" | "notice" | "obstacle" | null
  >(null);
  const [selectedDemoLabel, setSelectedDemoLabel] = useState<string | null>(
    null
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VisionAnalysisResponse | null>(null);
  const [followUpInput, setFollowUpInput] = useState("");
  const [followUpAnswer, setFollowUpAnswer] = useState<string | null>(null);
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
    demoPreset?: "sign" | "notice" | "obstacle";
  }) => {
    stopSpeaking();
    setIsSpeaking(false);
    setError(null);
    setFollowUpAnswer(null);
    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, analysisMode, locale }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          setError(trustCopy.visionRateLimited);
          return;
        }
        if (response.status === 413) {
          setError(trustCopy.visionFileTooLarge);
          return;
        }
        if (response.status === 415) {
          setError(trustCopy.visionUnsupportedFormat);
          return;
        }
        throw new Error("API error");
      }

      const data = (await response.json()) as VisionAnalysisResponse;
      setResult(data);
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

    stopSpeaking();
    setSelectedDemoLabel(null);
    setSelectedDemoPreset(null);
    setResult(null);
    setFollowUpAnswer(null);
    setError(null);
    setConsentGranted(false);

    if (file.type && !ALLOWED_UPLOAD_MIME_TYPES.has(file.type.toLowerCase())) {
      setError(trustCopy.visionUnsupportedFormat);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setError(trustCopy.visionFileTooLarge);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      // Preview locally only; NEVER upload to Google without explicit user consent
      setPreviewUrl(dataUrl);
      setPendingUpload({
        dataUrl,
        mimeType: file.type || "image/jpeg",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmUpload = () => {
    if (!pendingUpload || !consentGranted) return;
    void analyzeImage({
      imageBase64: pendingUpload.dataUrl,
      mimeType: pendingUpload.mimeType,
    });
  };

  const handleDemoPreset = (
    preset: "sign" | "notice" | "obstacle",
    label: string
  ) => {
    setPreviewUrl(null);
    setPendingUpload(null);
    setConsentGranted(false);
    setSelectedDemoPreset(preset);
    setSelectedDemoLabel(label);
    void analyzeImage({ demoPreset: preset });
  };

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = followUpInput.trim();
    if (!q || !result) return;
    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: pendingUpload?.dataUrl,
          mimeType: pendingUpload?.mimeType,
          demoPreset: selectedDemoPreset ?? undefined,
          analysisMode,
          followUpQuestion: q,
          previousSummary: result.spokenText,
          locale,
        }),
      });
      if (!response.ok) throw new Error("API error");
      const data = (await response.json()) as VisionAnalysisResponse;
      const answer = data.followUpAnswer || data.spokenText;
      setFollowUpAnswer(answer);
      setFollowUpInput("");
      triggerSpeak(answer);
    } catch {
      setError(t.vision.errorMessage);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    stopSpeaking();
    setIsSpeaking(false);
    setPreviewUrl(null);
    setPendingUpload(null);
    setConsentGranted(false);
    setSelectedDemoLabel(null);
    setSelectedDemoPreset(null);
    setResult(null);
    setFollowUpAnswer(null);
    setFollowUpInput("");
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const modes: { id: VisionAnalysisMode; label: string }[] = [
    { id: "sign", label: t.vision.modeSign },
    { id: "document", label: t.vision.modeDocument },
    { id: "surroundings", label: t.vision.modeSurroundings },
  ];

  return (
    <div className="space-y-6">
      {/* Safety Notice Banner (always visible) */}
      <div
        role="note"
        className="space-y-1.5 rounded-2xl border-2 border-amber-700 bg-amber-50 p-4 text-sm text-amber-950"
      >
        <div className="flex items-start gap-3 font-extrabold">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{t.vision.safetyNotice}</span>
        </div>
        <p className="ps-8 text-xs font-semibold leading-relaxed text-amber-950/90">
          {trustCopy.visionCapabilitiesNote}
        </p>
      </div>

      {/* Ultra-High-Contrast Capture Panel */}
      <section className="rounded-2xl border-4 border-[#0F2942] bg-[#0F2942] p-4 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.vision.heading}
          </h2>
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

        {/* Analysis Mode Selector */}
        <div className="mt-5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-teal-200">
            {t.vision.modesLabel}
          </div>
          <div
            role="group"
            aria-label={t.vision.modesLabel}
            className="mt-2 grid gap-2 sm:grid-cols-3"
          >
            {modes.map((m) => {
              const active = analysisMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAnalysisMode(m.id)}
                  className={`min-h-12 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition sm:text-sm ${
                    active
                      ? "border-yellow-300 bg-[#008080] text-white"
                      : "border-white/30 bg-white/10 text-slate-100 hover:bg-white/20"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Massive WCAG Touch Target Upload Button */}
        <div className="mt-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            aria-label={t.vision.captureButton}
            className="sr-only"
            id="vision-file-upload"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isAnalyzing}
            className="flex min-h-24 w-full flex-col items-center justify-center gap-2 rounded-2xl border-4 border-yellow-300 bg-[#006666] px-6 py-5 text-center text-lg font-extrabold text-white shadow-md transition hover:bg-teal-700 disabled:opacity-70 sm:text-xl"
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
                <span className="text-xs font-semibold text-white">
                  {t.vision.uploadHint}
                </span>
              </>
            )}
          </button>
        </div>

        {/* Instant Testable Trier Demo Presets (offline, no Google upload) */}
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
          aria-live="assertive"
          className="flex items-center gap-3 rounded-2xl border-2 border-red-700 bg-red-50 p-4 font-bold text-red-950"
        >
          <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Preview + Explicit Google Consent Gate + Result */}
      {(previewUrl || selectedDemoLabel || result) && (
        <section
          aria-live="polite"
          className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-extrabold text-[#0F2942]">
              {t.vision.resultHeading}
              {selectedDemoLabel ? ` — ${selectedDemoLabel}` : ""}
            </h3>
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
                alt={trustCopy.visionUploadedAlt}
                className="max-h-72 w-full object-contain"
              />
            </div>
          )}

          {/* Explicit Consent Gate before uploading photo to Google Gemini */}
          {pendingUpload && !result && (
            <div className="mt-4 space-y-3 rounded-2xl border-2 border-amber-700 bg-amber-50 p-4 text-[#0F2942]">
              <h4 className="text-sm font-extrabold">{t.vision.consentTitle}</h4>
              <p className="text-xs leading-relaxed text-slate-800">
                {t.vision.consentBody}
              </p>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-xs font-extrabold">
                <input
                  type="checkbox"
                  checked={consentGranted}
                  onChange={(e) => setConsentGranted(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-[#008080]"
                />
                <span>{t.vision.consentCheckbox}</span>
              </label>
              <button
                type="button"
                disabled={!consentGranted || isAnalyzing}
                onClick={handleConfirmUpload}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#008080] px-5 text-sm font-extrabold text-white transition hover:bg-[#0F2942] disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{t.vision.sendForAnalysisBtn}</span>
              </button>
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

              {/* Large-Text Spoken Summary Box */}
              <div className="rounded-xl border-2 border-[#0F2942] bg-slate-50 p-4 text-lg font-bold leading-relaxed text-[#0F2942]">
                {result.spokenText}
              </div>

              {/* Structured Accessibility Cards */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border-2 border-slate-300 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F2942]">
                    <FileText className="h-5 w-5 text-[#008080]" aria-hidden="true" />
                    <span>{t.vision.extractedText}</span>
                  </div>
                  <p className="mt-2 text-base leading-relaxed text-slate-900">
                    {result.extractedText}
                  </p>
                </div>

                <div className="rounded-xl border-2 border-amber-700 bg-amber-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    <span>{t.vision.obstacleSummary}</span>
                  </div>
                  <p className="mt-2 text-base leading-relaxed text-amber-950">
                    {result.obstacleSummary}
                  </p>
                </div>

                <div className="rounded-xl border-2 border-emerald-700 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                    <span>{t.vision.navigationTip}</span>
                  </div>
                  <p className="mt-2 text-base leading-relaxed text-emerald-950">
                    {result.navigationTip}
                  </p>
                </div>
              </div>

              {/* Follow-up Question Form */}
              <form
                onSubmit={handleFollowUpSubmit}
                className="rounded-xl border-2 border-slate-300 bg-slate-50 p-4"
              >
                <label
                  htmlFor="vision-followup"
                  className="flex items-center gap-2 text-sm font-extrabold text-[#0F2942]"
                >
                  <MessageSquare className="h-4 w-4 text-[#008080]" aria-hidden="true" />
                  <span>{t.vision.followUpLabel}</span>
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="vision-followup"
                    type="text"
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                    placeholder={t.vision.followUpPlaceholder}
                    className="min-h-12 flex-1 rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-semibold text-[#0F2942]"
                  />
                  <button
                    type="submit"
                    disabled={!followUpInput.trim() || isAnalyzing}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-4 text-sm font-extrabold text-white hover:bg-[#008080] disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{t.vision.followUpSend}</span>
                  </button>
                </div>

                {followUpAnswer && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-3 rounded-xl border-2 border-[#008080] bg-white p-3.5 text-base font-bold text-[#0F2942]"
                  >
                    <div className="text-xs font-extrabold uppercase text-[#008080]">
                      {t.vision.followUpAnswerHeading}
                    </div>
                    <p className="mt-1">{followUpAnswer}</p>
                  </div>
                )}
              </form>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>
                  Web Speech API ({t.speechLang}) •{" "}
                  {result.mode === "gemini"
                    ? "Gemini 4 Hydrogen Vision"
                    : "Local Accessibility Demo"}
                </span>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
