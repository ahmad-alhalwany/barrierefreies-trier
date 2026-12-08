"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useLocale } from "@/context/locale-context";

export function AppFooter() {
  const { t } = useLocale();

  return (
    <footer className="border-t-2 border-slate-300 bg-white pb-20 pt-4 text-sm text-[#0F2942] md:pb-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
        <p className="text-xs font-semibold text-slate-600">
          {t.app.title} — {t.home.demoDataNotice}
        </p>

        <nav
          aria-label="Rechtliches & Projektlinks"
          className="flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          <Link
            href="/impressum"
            className="inline-flex min-h-11 items-center rounded-lg px-2.5 font-bold text-[#0F2942] underline-offset-4 hover:text-[#008080] hover:underline"
          >
            {t.footer.impressum}
          </Link>
          <Link
            href="/datenschutz"
            className="inline-flex min-h-11 items-center rounded-lg px-2.5 font-bold text-[#0F2942] underline-offset-4 hover:text-[#008080] hover:underline"
          >
            {t.footer.privacy}
          </Link>
          <Link
            href="/ueber"
            className="inline-flex min-h-11 items-center rounded-lg px-2.5 font-bold text-[#0F2942] underline-offset-4 hover:text-[#008080] hover:underline"
          >
            {t.footer.about}
          </Link>
          <a
            href="https://github.com/ahmad-alhalwany/barrierefreies-trier"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2.5 font-bold text-[#0F2942] underline-offset-4 hover:text-[#008080] hover:underline"
          >
            <span>{t.footer.github}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
