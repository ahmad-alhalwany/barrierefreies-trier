"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Accessibility,
  BookOpenText,
  Contrast,
  Eye,
  HeartHandshake,
  Info,
  MapPin,
  Moon,
  PlusCircle,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
} from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import { SUPPORTED_LOCALES } from "@/i18n";
import { DEAF_SUPPORT_COPY } from "@/i18n/deaf-dict";
import { PLAIN_LANGUAGE_COPY } from "@/i18n/plain-language-dict";
import { NeedsSettingsModal } from "./needs-settings-modal";

export function AppHeader() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLocale();
  const {
    highContrast,
    toggleHighContrast,
    darkTheme,
    toggleDarkTheme,
    textScale,
    cycleTextScale,
    plainLanguage,
    togglePlainLanguage,
    calmMode,
    toggleCalmMode,
    selectedNeeds,
  } = useAccessibility();
  const plainCopy = PLAIN_LANGUAGE_COPY[locale];

  const [needsModalOpen, setNeedsModalOpen] = useState(false);
  const needsTriggerRef = useRef<HTMLButtonElement>(null);

  const navItems = [
    { href: "/", label: t.nav.map, icon: MapPin },
    { href: "/sehhilfe", label: t.nav.vision, icon: Eye },
    { href: "/melden", label: t.nav.report, icon: PlusCircle },
    { href: "/ueber", label: t.nav.about, icon: Info },
  ];
  const emergencyLabel = DEAF_SUPPORT_COPY[locale].emergency.navLabel;

  const textScaleBadge =
    textScale === "normal"
      ? "100%"
      : textScale === "large"
        ? "125%"
        : textScale === "xlarge"
          ? "150%"
          : "200%";

  return (
    <>
      <header className="z-40 border-b-2 border-[#008080] bg-[#0F2942] text-white shadow-md md:sticky md:top-0">
        {/* Top accessibility & civic utility bar */}
        <div className="border-b border-white/15 bg-[#091A2B]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-sm sm:px-4">
            <div className="hidden items-center gap-2 font-medium text-teal-200 lg:flex">
              <HeartHandshake
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{t.app.nonProfitBadge}</span>
            </div>

            <div className="flex w-full flex-wrap items-center justify-between gap-2 lg:w-auto lg:justify-end">
              <div className="flex flex-wrap items-center gap-2">
                {/* Meine Bedürfnisse Settings Trigger */}
                <button
                  ref={needsTriggerRef}
                  type="button"
                  onClick={() => setNeedsModalOpen(true)}
                  aria-haspopup="dialog"
                  aria-expanded={needsModalOpen}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition sm:px-3 ${
                    selectedNeeds.length > 0
                      ? "border-teal-300 bg-[#008080] text-white"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <SlidersHorizontal
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t.needs.buttonLabel}</span>
                  {selectedNeeds.length > 0 && (
                    <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-extrabold">
                      {selectedNeeds.length}
                      <span className="sr-only">
                        {" "}
                        {t.needs.activeCountLabel}
                      </span>
                    </span>
                  )}
                </button>

                {/* High Contrast Toggle */}
                <button
                  type="button"
                  onClick={toggleHighContrast}
                  aria-pressed={highContrast}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition sm:px-3 ${
                    highContrast
                      ? "border-yellow-300 bg-yellow-300 text-black"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Contrast className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.app.highContrast}</span>
                </button>

                {/* Dark Theme Toggle */}
                <button
                  type="button"
                  onClick={toggleDarkTheme}
                  aria-pressed={darkTheme}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition sm:px-3 ${
                    darkTheme
                      ? "border-teal-300 bg-slate-950 text-yellow-200"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {darkTheme ? (
                    <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{t.app.darkTheme}</span>
                </button>

                {/* Text Size Toggle (100% -> 125% -> 150% -> 200%) */}
                <button
                  type="button"
                  onClick={cycleTextScale}
                  aria-label={`${t.app.textSize}: ${textScaleBadge}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-white/20 sm:px-3"
                >
                  <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {t.app.textSize} ({textScaleBadge})
                  </span>
                </button>

                {/* Einfache Sprache Toggle */}
                <button
                  type="button"
                  onClick={togglePlainLanguage}
                  aria-pressed={plainLanguage}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition sm:px-3 ${
                    plainLanguage
                      ? "border-emerald-300 bg-emerald-700 text-white"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <BookOpenText className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{plainCopy.togglePlainLabel}</span>
                </button>

                {/* Calm Mode Toggle */}
                <button
                  type="button"
                  onClick={toggleCalmMode}
                  aria-pressed={calmMode}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition sm:px-3 ${
                    calmMode
                      ? "border-amber-300 bg-amber-600 text-white"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{plainCopy.toggleCalmLabel}</span>
                </button>
              </div>

              {/* Language Switcher */}
              <div
                role="group"
                aria-label={t.app.languageLabel}
                className="inline-flex max-w-full flex-wrap overflow-hidden rounded-lg border border-white/30 bg-white/10"
              >
                {SUPPORTED_LOCALES.map((item) => {
                  const active = locale === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setLocale(item.code)}
                      aria-pressed={active}
                      className={`min-h-[44px] min-w-[44px] px-2 text-xs font-bold transition sm:px-2.5 ${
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
              <Accessibility
                className="h-6 w-6 sm:h-7 sm:w-7"
                aria-hidden="true"
              />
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
          <nav
            aria-label={t.app.mainNavLabel}
            className="hidden flex-wrap items-center gap-2 md:flex"
          >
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
                  <Icon
                    className="h-4 w-4 shrink-0 lg:h-5 lg:w-5"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/notfall"
              aria-current={pathname.startsWith("/notfall") ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition lg:min-h-12 lg:px-3.5 lg:text-sm ${
                pathname.startsWith("/notfall")
                  ? "border-yellow-300 bg-red-700 text-white ring-2 ring-yellow-300"
                  : "border-red-400/70 bg-red-900/70 text-red-50 hover:bg-red-700"
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{emergencyLabel}</span>
            </Link>
          </nav>

          {/* Compact Mobile Emergency Link */}
          <Link
            href="/notfall"
            aria-current={pathname.startsWith("/notfall") ? "page" : undefined}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-400/80 bg-red-900/80 px-3 text-xs font-extrabold text-white hover:bg-red-700 md:hidden"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>112</span>
          </Link>
        </div>
      </header>

      <NeedsSettingsModal
        open={needsModalOpen}
        onClose={() => setNeedsModalOpen(false)}
        triggerRef={needsTriggerRef}
      />
    </>
  );
}
