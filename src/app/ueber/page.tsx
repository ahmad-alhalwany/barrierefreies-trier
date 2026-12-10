"use client";

import Link from "next/link";
import {
  Accessibility,
  CheckCircle2,
  Code2,
  HeartHandshake,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { DgsVideoSlot } from "@/components/layout/dgs-video-slot";
import { TRUST_COPY } from "@/i18n/trust-dict";

export default function UeberPage() {
  const { locale, t } = useLocale();
  const trustCopy = TRUST_COPY[locale];

  const stack = [
    "Next.js (App Router) & TypeScript",
    "Tailwind CSS (orientiert an WCAG 2.2 AA / BITV 2.0)",
    "Leaflet + MapLibre GL + OpenStreetMap",
    "Firebase (Firestore, Anonymous Auth)",
    "Gemini Vision API + Web Speech API",
    "PWA (Installable & Offline-Ready)",
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border-2 border-[#0F2942] bg-[#0F2942] p-6 text-white shadow-md sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#008080] px-3.5 py-1 text-xs font-extrabold">
          <HeartHandshake className="h-4 w-4" aria-hidden="true" />
          <span>{t.app.nonProfitBadge}</span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          {t.about.heading}
        </h1>
        <p className="mt-2 max-w-3xl text-base text-slate-100">
          {t.about.subheading}
        </p>
      </section>

      {/* Explicit Civic Independence Disclaimer */}
      <section
        role="note"
        className="rounded-2xl border-2 border-amber-700 bg-amber-50 p-5 text-amber-950 shadow-sm"
      >
        <h2 className="text-lg font-extrabold">
          {trustCopy.aboutIndependenceTitle}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed">
          {trustCopy.aboutIndependenceBody}
        </p>
        <p className="mt-2 text-xs font-extrabold text-amber-950">
          {trustCopy.demoProfilesSummary}
        </p>
        <Link
          href="/barrierefreiheit"
          className="mt-3 inline-flex min-h-11 items-center rounded-xl border-2 border-amber-900 bg-white px-4 text-xs font-extrabold text-amber-950 hover:bg-amber-100"
        >
          {trustCopy.aboutA11yStatementLink}
        </Link>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F2942]">
            <HeartHandshake className="h-6 w-6 text-[#008080]" aria-hidden="true" />
            <span>{t.about.missionTitle}</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-800">
            {t.about.missionBody}
          </p>
        </section>

        <section className="rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F2942]">
            <Code2 className="h-6 w-6 text-[#008080]" aria-hidden="true" />
            <span>{t.about.openSourceTitle}</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-800">
            {t.about.openSourceBody}
          </p>
        </section>
      </div>

      <section className="rounded-2xl border-2 border-[#008080] bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F2942]">
          <Accessibility className="h-6 w-6 text-[#008080]" aria-hidden="true" />
          <span>{t.about.accessibilityTitle}</span>
        </h2>
        <ul className="mt-4 space-y-3">
          {t.about.accessibilityPoints.map((point) => (
            <li
              key={point}
              className="flex items-start gap-3 text-base text-slate-800"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F2942]">
            <ShieldCheck className="h-6 w-6 text-[#008080]" aria-hidden="true" />
            <span>{t.about.privacyTitle}</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-800">
            {t.about.privacyBody}
          </p>
          <p className="mt-3 rounded-xl border border-teal-700 bg-teal-50 p-3 text-xs font-bold leading-relaxed text-teal-950">
            {t.about.odblAttribution}
          </p>
        </section>

        <section className="rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-[#0F2942]">
            {t.about.techStackTitle}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {stack.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-extrabold text-[#0F2942]"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Honest German Sign Language (DGS) Section */}
      <DgsVideoSlot pageContext={t.about.heading} />

      <div className="text-center">
        <Link
          href="/melden"
          className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl bg-[#0F2942] px-6 text-base font-extrabold text-white shadow transition hover:bg-[#008080]"
        >
          <PlusCircle className="h-5 w-5" aria-hidden="true" />
          <span>{t.about.contributeCta}</span>
        </Link>
      </div>
    </div>
  );
}
