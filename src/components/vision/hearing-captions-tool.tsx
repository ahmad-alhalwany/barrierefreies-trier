"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Ear,
  Mic,
  MicOff,
  Sparkles,
  Trash2,
  Type,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { ASSISTIVE_COPY } from "@/i18n/assistive-dict";

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function HearingCaptionsTool() {
  const { locale } = useLocale();
  const copy = ASSISTIVE_COPY[locale].hearing;

  const [isListening, setIsListening] = useState(false);
  const [listenLang, setListenLang] = useState("de-DE");
  const [transcript, setTranscript] = useState("");
  const [interimText, setInterimText] = useState("");
  const [largeFont, setLargeFont] = useState(true);
  const [supported, setSupported] = useState(true);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setSupported(false);
    }
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }

    const recognition = new Ctor();
    recognition.lang = listenLang;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalChunk += `${res[0].transcript} `;
        } else {
          interimChunk += res[0].transcript;
        }
      }
      if (finalChunk) {
        setTranscript((prev) => `${prev}${finalChunk}`.trim() + " ");
      }
      setInterimText(interimChunk);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText("");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const handleSimulateDemo = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setInterimText("");
    setTranscript(copy.demoTranscript);
  };

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border-4 border-[#0F2942] bg-[#0F2942] p-4 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-2xl font-extrabold">
            <Ear className="h-7 w-7 text-teal-300" aria-hidden="true" />
            <span>{copy.title}</span>
          </h2>

          <div className="flex items-center gap-2">
            <label htmlFor="listen-lang" className="text-xs font-bold text-teal-200">
              {copy.listenLangLabel}:
            </label>
            <select
              id="listen-lang"
              value={listenLang}
              onChange={(e) => setListenLang(e.target.value)}
              className="min-h-10 rounded-xl border border-white/40 bg-[#091A2B] px-3 text-xs font-extrabold text-white"
            >
              <option value="de-DE">Deutsch (de-DE)</option>
              <option value="ar-SA">العربية (ar-SA)</option>
              <option value="en-US">English (en-US)</option>
              <option value="uk-UA">Українська (uk-UA)</option>
            </select>
          </div>
        </div>

        <p className="mt-2 max-w-3xl text-base text-slate-100">{copy.subtitle}</p>

        {!supported && (
          <div
            role="alert"
            className="mt-4 rounded-xl border-2 border-amber-400 bg-amber-950/70 p-3.5 text-sm font-bold text-amber-100"
          >
            {copy.unsupported}
          </div>
        )}

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={toggleListening}
            disabled={!supported}
            className={`inline-flex min-h-14 min-w-0 flex-1 items-center justify-center gap-3 rounded-2xl border-4 px-4 py-3 text-base font-extrabold transition disabled:opacity-50 sm:min-h-16 sm:px-6 sm:text-lg ${
              isListening
                ? "border-yellow-300 bg-red-600 text-white hover:bg-red-700"
                : "border-yellow-300 bg-[#008080] text-white hover:bg-teal-600"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-7 w-7 animate-pulse" aria-hidden="true" />
                <span>{copy.stopListening}</span>
              </>
            ) : (
              <>
                <Mic className="h-7 w-7" aria-hidden="true" />
                <span>{copy.startListening}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSimulateDemo}
            className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl border-2 border-white/40 bg-white/10 px-5 text-sm font-extrabold text-white hover:bg-white/20"
          >
            <Sparkles className="h-5 w-5 text-yellow-300" aria-hidden="true" />
            <span>{copy.simulateDemo}</span>
          </button>
        </div>
      </div>

      {/* Giant High-Contrast Live Caption Display */}
      <div className="rounded-2xl border-4 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F2942]">
            {isListening && (
              <span className="inline-block h-3.5 w-3.5 animate-ping rounded-full bg-red-600" />
            )}
            <span>{isListening ? copy.listeningNow : "Live-Untertitel"}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLargeFont((v) => !v)}
              aria-pressed={largeFont}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-extrabold ${
                largeFont
                  ? "border-[#0F2942] bg-[#0F2942] text-white"
                  : "border-slate-300 bg-white text-[#0F2942]"
              }`}
            >
              <Type className="h-4 w-4" aria-hidden="true" />
              <span>{copy.largeCaptions}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTranscript("");
                setInterimText("");
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-slate-300 bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{copy.clear}</span>
            </button>
          </div>
        </div>

        <div
          role="log"
          aria-live="polite"
          className={`mt-4 min-h-48 break-words rounded-xl bg-slate-950 p-4 font-extrabold leading-relaxed text-yellow-300 sm:p-6 ${
            largeFont ? "text-xl sm:text-3xl" : "text-base sm:text-xl"
          }`}
        >
          {transcript || interimText ? (
            <>
              <span>{transcript}</span>
              <span className="text-teal-300">{interimText}</span>
            </>
          ) : (
            <span className="text-slate-400">{copy.placeholder}</span>
          )}
        </div>
      </div>
    </section>
  );
}
