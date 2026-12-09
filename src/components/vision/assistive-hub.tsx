"use client";

import React, { useEffect, useState } from "react";
import { Ear, Eye, MessageSquareText } from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import { ASSISTIVE_COPY } from "@/i18n/assistive-dict";
import { PLAIN_LANGUAGE_COPY } from "@/i18n/plain-language-dict";
import { AiVisionAssistant } from "./ai-vision-assistant";
import { HearingCaptionsTool } from "./hearing-captions-tool";
import { SpeechAacTool } from "./speech-aac-tool";

type AssistiveTab = "vision" | "hearing" | "speech";

export function AssistiveHub() {
  const { locale } = useLocale();
  const { derivedDefaults, selectedNeeds, plainLanguage } = useAccessibility();
  const copy = ASSISTIVE_COPY[locale];
  const plainCopy = PLAIN_LANGUAGE_COPY[locale];
  const [activeTab, setActiveTab] = useState<AssistiveTab>("vision");

  // Auto-select the matching assistive tab from "Meine Bedürfnisse"
  useEffect(() => {
    if (selectedNeeds.includes("speech_impairment")) {
      setActiveTab("speech");
    } else if (derivedDefaults.preferCaptions) {
      setActiveTab("hearing");
    }
  }, [derivedDefaults.preferCaptions, selectedNeeds]);

  const tabs: { id: AssistiveTab; label: string; icon: typeof Eye }[] = [
    { id: "vision", label: copy.tabVision, icon: Eye },
    { id: "hearing", label: copy.tabHearing, icon: Ear },
    { id: "speech", label: copy.tabSpeech, icon: MessageSquareText },
  ];

  return (
    <div className="space-y-6">
      {/* Sensory & Communication Aid Mode Selector */}
      <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-5 shadow-sm">
        <h1 className="text-xl font-extrabold text-[#0F2942] sm:text-2xl">
          {plainLanguage ? plainCopy.assistiveHeading : copy.hubTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          {plainLanguage ? plainCopy.assistiveSubheading : copy.hubSubtitle}
        </p>

        <div
          role="tablist"
          aria-label={copy.hubTitle}
          className="mt-4 grid gap-3 sm:grid-cols-3"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-14 items-center justify-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-extrabold transition ${
                  selected
                    ? "border-[#008080] bg-[#008080] text-white shadow-sm"
                    : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#0F2942]"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === "vision" && <AiVisionAssistant />}
      {activeTab === "hearing" && <HearingCaptionsTool />}
      {activeTab === "speech" && <SpeechAacTool />}
    </div>
  );
}
