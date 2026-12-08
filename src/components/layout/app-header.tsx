"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Accessibility,
  Contrast,
  Eye,
  HeartHandshake,
  Info,
  MapPin,
  PlusCircle,
  Type,
} from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import { SUPPORTED_LOCALES } from "@/i18n";

export function AppHeader() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLocale();
  const { highContrast, toggleHighContrast, textScale, cycleTextScale } =
    useAccessibility();

  const navItems = [
    { href: "/", label: t.nav.map, icon: MapPin },
    { href: "/sehhilfe", label: t.nav.vision, icon: Eye },
    { href: "/melden", label: t.nav.report, icon: PlusCircle },
    { href: "/ueber", label: t.nav.about, icon: Info },
  ];

  const textScaleBadge =
    textScale === "normal" ? "A" : textScale === "large" ? "A+" : "A++";

  return (
    <header className="z-40 border-b-2 border-[#008080] bg-[#0F2942] text-white shadow-md md:sticky md:top-0">
      {/* Top accessibility & civic utility bar */}
      <div className="border-b border-white/15 bg-[#091A2B]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-sm sm:px-4">
          <div className="hidden items-center gap-2 font-medium text-teal-200 sm:flex">
            <HeartHandshake className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.app.nonProfitBadge}</span>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-1.5 sm:w-auto sm:justify-end sm:gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* High Contrast Toggle */}
              <button
                type="button"
                onClick={toggleHighContrast}
                aria-pressed={highContrast}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition sm:px-3 ${
                  highContrast
                    ? "border-yellow-300 bg-yellow-300 text-black"
                    : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                <Contrast className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.app.highContrast}</span>
              </button>

              {/* Text Size Toggle */}
              <button
                type="button"
                onClick={cycleTextScale}
                aria-label={`${t.app.textSize}: ${textScaleBadge}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-white/20 sm:px-3"
              >
                <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {t.app.textSize} ({textScaleBadge})
                </span>
              </button>
            </div>

            {/* Language Switcher */}
            <div
              role="group"
              aria-label={t.app.languageLabel}
              className="inline-flex max-w-full overflow-hidden rounded-lg border border-white/30 bg-white/10"
            >
              {SUPPORTED_LOCALES.map((item) => {
                const active = locale === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLocale(item.code)}
                    aria-pressed={active}
                    className={`min-h-10 min-w-10 px-2 text-xs font-bold transition sm:min-w-11 sm:px-2.5 ${
                      active
                        ? "bg-[#008080] text-white"
                        : "text-slate-100 hover:bg-white/15"
                    }`}
                  >
                    {item.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
        <Link
          href="/"
          className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-xl px-1 transition hover:opacity-95 sm:min-h-12 sm:gap-3"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-teal-300 bg-[#008080] text-white shadow-sm sm:h-12 sm:w-12">
            <Accessibility className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-extrabold tracking-tight sm:text-xl">
              {t.app.title}
            </span>
            <span className="hidden truncate text-xs text-slate-200 lg:block">
              {t.app.subtitle}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Hauptnavigation" className="hidden flex-wrap items-center gap-1.5 md:flex lg:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/ort/")
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition lg:min-h-12 lg:gap-2 lg:px-4 lg:py-2.5 lg:text-sm ${
                  isActive
                    ? "bg-[#008080] text-white ring-2 ring-teal-200"
                    : "text-slate-100 hover:bg-white/15"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 lg:h-5 lg:w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
