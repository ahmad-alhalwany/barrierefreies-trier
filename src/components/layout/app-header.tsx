"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Accessibility,
  BookOpenText,
  ChevronDown,
  Contrast,
  Eye,
  HeartHandshake,
  Info,
  MapPin,
  Menu,
  Moon,
  PlusCircle,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
  X,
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
  const [toolsOpen, setToolsOpen] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const toolsTriggerRef = useRef<HTMLButtonElement>(null);
  const toolsPanelRef = useRef<HTMLDivElement>(null);
  const navMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const navMenuPanelRef = useRef<HTMLDivElement>(null);

  /** Enlarged text makes the desktop nav wrap — collapse into a menu instead. */
  const compactChrome = textScale !== "normal";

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

  const activeA11yCount =
    selectedNeeds.length +
    (highContrast ? 1 : 0) +
    (darkTheme ? 1 : 0) +
    (textScale !== "normal" ? 1 : 0) +
    (plainLanguage ? 1 : 0) +
    (calmMode ? 1 : 0);

  const a11yMenuLabel =
    locale === "ar"
      ? "إعدادات العرض"
      : locale === "en"
        ? "Display & Aid"
        : locale === "uk"
          ? "Вигляд і доступність"
          : "Ansicht & Hilfe";

  const mainMenuLabel =
    locale === "ar"
      ? "القائمة"
      : locale === "en"
        ? "Menu"
        : locale === "uk"
          ? "Меню"
          : "Menü";

  // Close accessibility dropdown on Escape or outside click
  useEffect(() => {
    if (!toolsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setToolsOpen(false);
        toolsTriggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        toolsPanelRef.current &&
        !toolsPanelRef.current.contains(target) &&
        toolsTriggerRef.current &&
        !toolsTriggerRef.current.contains(target)
      ) {
        setToolsOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [toolsOpen]);

  useEffect(() => {
    if (!navMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNavMenuOpen(false);
        navMenuTriggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        navMenuPanelRef.current &&
        !navMenuPanelRef.current.contains(target) &&
        navMenuTriggerRef.current &&
        !navMenuTriggerRef.current.contains(target)
      ) {
        setNavMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [navMenuOpen]);

  useEffect(() => {
    if (!compactChrome) setNavMenuOpen(false);
  }, [compactChrome]);

  return (
    <>
      <header className="relative z-40 border-b-2 border-[#008080] bg-[#0F2942] text-white shadow-md md:sticky md:top-0">
        {/* Single Sleek, Non-Obstructive Navigation Row (~64px) */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-4">
          {/* Brand */}
          <Link
            href="/"
            className="flex min-h-11 min-w-0 shrink-0 items-center gap-2 rounded-xl px-1 transition hover:opacity-95"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-300/80 bg-[#008080] text-white shadow-xs sm:h-10 sm:w-10">
              <Accessibility
                className="h-5 w-5 sm:h-6 sm:w-6"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-sm font-extrabold tracking-tight sm:text-base">
                {t.app.title}
              </span>
              <span className="hidden truncate text-[11px] font-medium text-teal-200 xl:block">
                {t.app.nonProfitBadge}
              </span>
            </div>
          </Link>

          {/* Desktop Main Navigation — hidden when text is enlarged (avoids multi-line wrap) */}
          <nav
            aria-label={t.app.mainNavLabel}
            className={`hidden items-center gap-1 ${compactChrome ? "" : "lg:flex"}`}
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
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition xl:text-sm ${
                    isActive
                      ? "bg-[#008080] text-white"
                      : "text-slate-100 hover:bg-white/15"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/notfall"
              aria-current={pathname.startsWith("/notfall") ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold transition ${
                pathname.startsWith("/notfall")
                  ? "border-yellow-300 bg-red-700 text-white"
                  : "border-red-400/70 bg-red-900/70 text-red-50 hover:bg-red-700"
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{emergencyLabel}</span>
              <span className="xl:hidden">112</span>
            </Link>
          </nav>

          {/* Right Controls: Menu (mobile / enlarged text) + A11y + Language + 112 */}
          <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              ref={navMenuTriggerRef}
              type="button"
              onClick={() => {
                setNavMenuOpen((v) => !v);
                setToolsOpen(false);
              }}
              aria-expanded={navMenuOpen}
              aria-controls="main-nav-menu-panel"
              aria-label={mainMenuLabel}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-extrabold transition ${
                compactChrome ? "inline-flex" : "lg:hidden"
              } ${
                navMenuOpen
                  ? "border-teal-300 bg-[#008080] text-white"
                  : "border-white/30 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden min-[380px]:inline">{mainMenuLabel}</span>
            </button>

            <button
              ref={toolsTriggerRef}
              type="button"
              onClick={() => {
                setToolsOpen((v) => !v);
                setNavMenuOpen(false);
              }}
              aria-label={a11yMenuLabel}
              aria-expanded={toolsOpen}
              aria-controls="a11y-toolbar-panel"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-extrabold transition sm:px-3 ${
                toolsOpen || activeA11yCount > 0
                  ? "border-teal-300 bg-[#008080] text-white"
                  : "border-white/30 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={`hidden ${compactChrome ? "" : "sm:inline"}`}>
                {a11yMenuLabel}
              </span>
              {activeA11yCount > 0 && (
                <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] font-black">
                  {activeA11yCount}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                  toolsOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {/* Compact Language Switcher — hide when enlarged text (moves into a11y panel) */}
            <div
              role="group"
              aria-label={t.app.languageLabel}
              className={`hidden overflow-hidden rounded-xl border border-white/30 bg-white/10 ${
                compactChrome ? "" : "sm:inline-flex"
              }`}
            >
              {SUPPORTED_LOCALES.map((item) => {
                const active = locale === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLocale(item.code)}
                    aria-pressed={active}
                    className={`min-h-[44px] min-w-[38px] px-2 text-xs font-bold transition ${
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

            {/* Compact Mobile/Tablet Emergency Link */}
            <Link
              href="/notfall"
              aria-current={pathname.startsWith("/notfall") ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-1 rounded-xl border border-red-400/80 bg-red-900/80 px-2.5 text-xs font-extrabold text-white hover:bg-red-700 ${
                compactChrome ? "" : "lg:hidden"
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>112</span>
            </Link>
          </div>
        </div>

        {/* Collapsible main navigation for mobile + enlarged text */}
        {navMenuOpen && (
          <div
            ref={navMenuPanelRef}
            id="main-nav-menu-panel"
            className="border-t border-white/15 bg-[#091A2B]"
          >
            <nav
              aria-label={t.app.mainNavLabel}
              className="mx-auto flex max-w-7xl flex-col gap-1 px-3 py-3 sm:px-4"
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
                    onClick={() => setNavMenuOpen(false)}
                    className={`inline-flex min-h-12 min-w-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${
                      isActive
                        ? "bg-[#008080] text-white"
                        : "text-slate-100 hover:bg-white/15"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="bt-wrap-words min-w-0">{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/notfall"
                aria-current={pathname.startsWith("/notfall") ? "page" : undefined}
                onClick={() => setNavMenuOpen(false)}
                className="inline-flex min-h-12 min-w-0 items-center gap-2 rounded-xl border border-red-400/70 bg-red-900/70 px-3 py-2 text-sm font-extrabold text-red-50 hover:bg-red-700"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="bt-wrap-words min-w-0">{emergencyLabel}</span>
              </Link>
            </nav>
          </div>
        )}

        {/* Clean Collapsible Accessibility & Display Popover Panel (Zero Obstruction when closed) */}
        {toolsOpen && (
          <div
            ref={toolsPanelRef}
            id="a11y-toolbar-panel"
            className="border-t border-white/15 bg-[#091A2B] shadow-2xl"
          >
            <div className="mx-auto max-w-7xl space-y-3 px-3 py-3 sm:px-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-200">
                  <HeartHandshake className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.app.nonProfitBadge}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setToolsOpen(false);
                    toolsTriggerRef.current?.focus();
                  }}
                  aria-label={t.needs.closeButton}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Meine Bedürfnisse Settings Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    setToolsOpen(false);
                    setNeedsModalOpen(true);
                  }}
                  aria-haspopup="dialog"
                  aria-expanded={needsModalOpen}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                    selectedNeeds.length > 0
                      ? "border-teal-300 bg-[#008080] text-white"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.needs.buttonLabel}</span>
                  {selectedNeeds.length > 0 && (
                    <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-extrabold">
                      {selectedNeeds.length}
                      <span className="sr-only"> {t.needs.activeCountLabel}</span>
                    </span>
                  )}
                </button>

                {/* High Contrast Toggle */}
                <button
                  type="button"
                  onClick={toggleHighContrast}
                  aria-pressed={highContrast}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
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
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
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

                {/* Text Size Toggle */}
                <button
                  type="button"
                  onClick={cycleTextScale}
                  aria-label={`${t.app.textSize}: ${textScaleBadge}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20"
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
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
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
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                    calmMode
                      ? "border-amber-300 bg-amber-600 text-white"
                      : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{plainCopy.toggleCalmLabel}</span>
                </button>
              </div>

              {/* Language switcher in panel on mobile or when enlarged text collapses the bar */}
              <div
                role="group"
                aria-label={t.app.languageLabel}
                className={`inline-flex flex-wrap overflow-hidden rounded-xl border border-white/30 bg-white/10 ${
                  compactChrome ? "" : "sm:hidden"
                }`}
              >
                {SUPPORTED_LOCALES.map((item) => {
                  const active = locale === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setLocale(item.code)}
                      aria-pressed={active}
                      className={`min-h-[44px] min-w-[44px] px-2.5 text-xs font-bold transition ${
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
        )}
      </header>

      <NeedsSettingsModal
        open={needsModalOpen}
        onClose={() => setNeedsModalOpen(false)}
        triggerRef={toolsTriggerRef}
      />
    </>
  );
}
