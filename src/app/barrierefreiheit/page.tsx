"use client";

import Link from "next/link";
import {
  Accessibility,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Mail,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import { A11Y_STATEMENT_COPY } from "@/i18n/a11y-statement-dict";
import { DgsVideoSlot } from "@/components/layout/dgs-video-slot";

export default function BarrierefreiheitPage() {
  const { locale } = useLocale();
  const copy = A11Y_STATEMENT_COPY[locale];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 text-sm font-extrabold text-[#0F2942] hover:bg-slate-100"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        <span>{copy.backHome}</span>
      </Link>

      {/* Header & Honest Conformance Summary */}
      <section className="rounded-2xl border-2 border-[#0F2942] bg-[#0F2942] p-6 text-white shadow-md sm:p-8">
        <div className="flex items-center gap-3">
          <Accessibility className="h-8 w-8 shrink-0 text-teal-300" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold sm:text-3xl">{copy.heading}</h1>
        </div>
        <p className="mt-3 text-base leading-relaxed text-slate-100">{copy.intro}</p>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/20 bg-white/10 p-3.5">
            <dt className="text-xs font-bold text-teal-200">{copy.standardLabel}</dt>
            <dd className="mt-1 text-sm font-extrabold">{copy.standardValue}</dd>
          </div>
          <div className="rounded-xl border border-amber-300/60 bg-amber-950/50 p-3.5">
            <dt className="text-xs font-bold text-amber-200">{copy.statusLabel}</dt>
            <dd className="mt-1 text-sm font-extrabold text-amber-100">
              {copy.statusValue}
            </dd>
          </div>
          <div className="rounded-xl border border-white/20 bg-white/10 p-3.5">
            <dt className="text-xs font-bold text-teal-200">{copy.dateLabel}</dt>
            <dd className="mt-1 text-sm font-extrabold">{copy.dateValue}</dd>
          </div>
        </dl>
      </section>

      {/* Implemented Features */}
      <section className="rounded-2xl border-2 border-[#008080] bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F2942]">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{copy.implementedTitle}</span>
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-800">
          {copy.implementedItems.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Known Issues (Honest List) */}
      <section className="rounded-2xl border-2 border-amber-700 bg-amber-50/70 p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-amber-950">
          <AlertCircle className="h-6 w-6 shrink-0 text-amber-800" aria-hidden="true" />
          <span>{copy.knownIssuesTitle}</span>
        </h2>
        <p className="mt-2 text-sm font-semibold text-amber-950">
          {copy.knownIssuesIntro}
        </p>
        <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-relaxed text-slate-900">
          {copy.knownIssues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      </section>

      {/* Assessment & Feedback */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border-2 border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F2942]">
            <ClipboardCheck className="h-5 w-5 shrink-0 text-[#008080]" aria-hidden="true" />
            <span>{copy.testingTitle}</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-800">
            {copy.testingBody}
          </p>
        </section>

        <section className="rounded-2xl border-2 border-[#0F2942] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F2942]">
            <Mail className="h-5 w-5 shrink-0 text-[#008080]" aria-hidden="true" />
            <span>{copy.feedbackTitle}</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-800">
            {copy.feedbackBody}
          </p>
          <a
            href="mailto:ahmad.s.alhalwany@gmail.com"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0F2942] px-4 text-sm font-extrabold text-white hover:bg-[#008080]"
          >
            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ahmad.s.alhalwany@gmail.com</span>
          </a>
        </section>
      </div>

      {/* Honest DGS Section */}
      <DgsVideoSlot pageContext={copy.heading} />
    </div>
  );
}
