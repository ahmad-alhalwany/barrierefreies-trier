"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageSquareText,
  PhoneCall,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { DEAF_SUPPORT_COPY } from "@/i18n/deaf-dict";
import { DgsVideoSlot } from "@/components/layout/dgs-video-slot";

export default function NotfallPage() {
  const { locale } = useLocale();
  const copy = DEAF_SUPPORT_COPY[locale].emergency;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 text-sm font-extrabold text-[#0F2942] hover:bg-slate-100"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        <span>{copy.backHome}</span>
      </Link>

      {/* Emergency Header */}
      <section className="rounded-2xl border-4 border-red-800 bg-red-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-8 w-8 shrink-0 text-yellow-300" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold sm:text-3xl">{copy.heading}</h1>
        </div>
        <p className="mt-2 max-w-3xl text-base text-red-50">{copy.subheading}</p>
      </section>

      {/* 112 & 110 Cards */}
      <section aria-labelledby="voice-emergency-heading" className="space-y-4">
        <h2
          id="voice-emergency-heading"
          className="text-xl font-extrabold text-[#0F2942]"
        >
          {copy.voiceEmergencyTitle}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-red-700 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-red-900">
                {copy.ambulanceTitle}
              </h3>
              <a
                href="tel:112"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-red-700 px-4 text-sm font-extrabold text-white hover:bg-red-800"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>112</span>
              </a>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-800">
              {copy.ambulanceDesc}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#0F2942] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-[#0F2942]">
                {copy.policeTitle}
              </h3>
              <a
                href="tel:110"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 text-sm font-extrabold text-white hover:bg-[#008080]"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>110</span>
              </a>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-800">
              {copy.policeDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Official German Emergency App "nora" (no voice call needed) */}
      <section className="rounded-2xl border-4 border-[#008080] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F2942]">
            <Smartphone className="h-6 w-6 shrink-0 text-[#008080]" aria-hidden="true" />
            <span>{copy.noraTitle}</span>
          </h2>
          <span className="rounded-full border border-teal-700 bg-teal-50 px-3 py-1 text-xs font-extrabold text-teal-950">
            {copy.noraBadge}
          </span>
        </div>

        <p className="mt-3 text-base leading-relaxed text-slate-800">
          {copy.noraDesc}
        </p>

        <ul className="mt-4 space-y-2">
          {copy.noraPoints.map((pt) => (
            <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-800">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <a
            href="https://www.nora-notruf.de/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#008080] px-5 text-sm font-extrabold text-white shadow transition hover:bg-[#0F2942]"
          >
            <span>{copy.noraLinkLabel}</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* On-site Assistive Hub CTA */}
      <section className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-5">
        <h2 className="text-lg font-extrabold text-[#0F2942]">
          {copy.assistiveCtaTitle}
        </h2>
        <p className="mt-1.5 text-sm text-slate-700">{copy.assistiveCtaBody}</p>
        <div className="mt-4">
          <Link
            href="/sehhilfe"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F2942] px-4 text-sm font-extrabold text-white hover:bg-[#008080]"
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span>{copy.openCaptionsBtn}</span>
          </Link>
        </div>
      </section>

      {/* Honest DGS Section */}
      <DgsVideoSlot pageContext={copy.heading} />
    </div>
  );
}
