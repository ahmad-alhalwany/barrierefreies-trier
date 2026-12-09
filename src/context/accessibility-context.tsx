"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ALL_NEEDS_PROFILES,
  deriveDefaultsFromNeeds,
  type DerivedAccessibilityDefaults,
  type NeedsProfileId,
  type TextScale,
} from "@/domain/models/needs";

const CONTRAST_KEY = "bt_high_contrast_v1";
const DARK_THEME_KEY = "bt_dark_theme_v1";
const TEXT_SCALE_KEY = "bt_text_scale_v1";
const NEEDS_KEY = "bt_needs_profiles_v1";
const LARGE_MAP_KEY = "bt_large_map_elements_v1";
const HAPTICS_KEY = "bt_haptics_enabled_v1";
const PLAIN_LANG_KEY = "bt_plain_language_v1";
const CALM_MODE_KEY = "bt_calm_mode_v1";

interface AccessibilityContextValue {
  highContrast: boolean;
  setHighContrast: (value: boolean) => void;
  toggleHighContrast: () => void;
  darkTheme: boolean;
  toggleDarkTheme: () => void;
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
  cycleTextScale: () => void;
  largeMapElements: boolean;
  toggleLargeMapElements: () => void;
  hapticsEnabled: boolean;
  toggleHapticsEnabled: () => void;
  plainLanguage: boolean;
  togglePlainLanguage: () => void;
  calmMode: boolean;
  toggleCalmMode: () => void;
  selectedNeeds: NeedsProfileId[];
  toggleNeed: (profile: NeedsProfileId) => void;
  setSelectedNeeds: (profiles: NeedsProfileId[]) => void;
  resetNeeds: () => void;
  derivedDefaults: DerivedAccessibilityDefaults;
  prefersReducedMotion: boolean;
  needsRevision: number;
}

const AccessibilityContext = createContext<
  AccessibilityContextValue | undefined
>(undefined);

const VALID_SCALES: readonly TextScale[] = [
  "normal",
  "large",
  "xlarge",
  "xxlarge",
];

function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore restricted/private-mode storage failures
  }
}

export function AccessibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [highContrast, setHighContrastState] = useState(false);
  const [darkTheme, setDarkThemeState] = useState(false);
  const [textScale, setTextScaleState] = useState<TextScale>("normal");
  const [largeMapElements, setLargeMapElementsState] = useState(false);
  const [hapticsEnabled, setHapticsEnabledState] = useState(true);
  const [plainLanguage, setPlainLanguageState] = useState(false);
  const [calmMode, setCalmModeState] = useState(false);
  const [selectedNeeds, setSelectedNeedsState] = useState<NeedsProfileId[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [needsRevision, setNeedsRevision] = useState(0);

  // Hydrate saved local settings + OS prefers-reduced-motion / prefers-contrast
  useEffect(() => {
    try {
      const savedContrast = window.localStorage.getItem(CONTRAST_KEY);
      const savedDark = window.localStorage.getItem(DARK_THEME_KEY);
      const savedScale = window.localStorage.getItem(
        TEXT_SCALE_KEY
      ) as TextScale | null;
      const savedLargeMap = window.localStorage.getItem(LARGE_MAP_KEY);
      const savedHaptics = window.localStorage.getItem(HAPTICS_KEY);
      const savedPlainLang = window.localStorage.getItem(PLAIN_LANG_KEY);
      const savedCalm = window.localStorage.getItem(CALM_MODE_KEY);
      const savedNeedsRaw = window.localStorage.getItem(NEEDS_KEY);

      if (savedContrast === "true") {
        setHighContrastState(true);
      } else if (
        savedContrast === null &&
        window.matchMedia?.("(prefers-contrast: more)").matches
      ) {
        setHighContrastState(true);
      }

      if (savedDark === "true") setDarkThemeState(true);
      if (savedLargeMap === "true") setLargeMapElementsState(true);
      if (savedHaptics !== null) setHapticsEnabledState(savedHaptics === "true");
      if (savedPlainLang === "true") setPlainLanguageState(true);
      if (savedCalm === "true") setCalmModeState(true);

      if (savedScale && VALID_SCALES.includes(savedScale)) {
        setTextScaleState(savedScale);
      }

      if (savedNeedsRaw) {
        const parsed = JSON.parse(savedNeedsRaw) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((id): id is NeedsProfileId =>
            (ALL_NEEDS_PROFILES as readonly string[]).includes(String(id))
          );
          if (valid.length > 0) {
            setSelectedNeedsState(valid);
            setNeedsRevision(1);
          }
        }
      }
    } catch {
      // Ignore storage errors
    }

    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) =>
        setPrefersReducedMotion(e.matches);
      mq.addEventListener?.("change", onChange);
      return () => mq.removeEventListener?.("change", onChange);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("high-contrast", highContrast);
    root.classList.toggle("dark-theme", darkTheme && !highContrast);
    root.classList.toggle("calm-mode", calmMode);
    root.dataset.textScale = textScale;
  }, [highContrast, darkTheme, calmMode, textScale]);

  const setHighContrast = useCallback((value: boolean) => {
    setHighContrastState(value);
    safeSetStorage(CONTRAST_KEY, String(value));
  }, []);

  const toggleHighContrast = useCallback(() => {
    setHighContrastState((prev) => {
      const next = !prev;
      safeSetStorage(CONTRAST_KEY, String(next));
      return next;
    });
  }, []);

  const toggleDarkTheme = useCallback(() => {
    setDarkThemeState((prev) => {
      const next = !prev;
      safeSetStorage(DARK_THEME_KEY, String(next));
      if (next) {
        setHighContrastState(false);
        safeSetStorage(CONTRAST_KEY, "false");
      }
      return next;
    });
  }, []);

  const toggleLargeMapElements = useCallback(() => {
    setLargeMapElementsState((prev) => {
      const next = !prev;
      safeSetStorage(LARGE_MAP_KEY, String(next));
      return next;
    });
  }, []);

  const toggleHapticsEnabled = useCallback(() => {
    setHapticsEnabledState((prev) => {
      const next = !prev;
      safeSetStorage(HAPTICS_KEY, String(next));
      return next;
    });
  }, []);

  const togglePlainLanguage = useCallback(() => {
    setPlainLanguageState((prev) => {
      const next = !prev;
      safeSetStorage(PLAIN_LANG_KEY, String(next));
      return next;
    });
  }, []);

  const toggleCalmMode = useCallback(() => {
    setCalmModeState((prev) => {
      const next = !prev;
      safeSetStorage(CALM_MODE_KEY, String(next));
      return next;
    });
  }, []);

  const setTextScale = useCallback((scale: TextScale) => {
    setTextScaleState(scale);
    safeSetStorage(TEXT_SCALE_KEY, scale);
  }, []);

  const cycleTextScale = useCallback(() => {
    setTextScaleState((prev) => {
      const idx = VALID_SCALES.indexOf(prev);
      const next = VALID_SCALES[(idx + 1) % VALID_SCALES.length];
      safeSetStorage(TEXT_SCALE_KEY, next);
      return next;
    });
  }, []);

  const applyNeedsAdaptation = useCallback((nextProfiles: NeedsProfileId[]) => {
    const derived = deriveDefaultsFromNeeds(nextProfiles);
    if (derived.recommendedTextScale) {
      setTextScaleState(derived.recommendedTextScale);
      safeSetStorage(TEXT_SCALE_KEY, derived.recommendedTextScale);
    }
    if (derived.recommendHighContrast) {
      setHighContrastState(true);
      safeSetStorage(CONTRAST_KEY, "true");
      setLargeMapElementsState(true);
      safeSetStorage(LARGE_MAP_KEY, "true");
    }
    if (derived.preferHapticFeedback) {
      setHapticsEnabledState(true);
      safeSetStorage(HAPTICS_KEY, "true");
    }
    if (derived.preferPlainLanguage) {
      setPlainLanguageState(true);
      safeSetStorage(PLAIN_LANG_KEY, "true");
      setCalmModeState(true);
      safeSetStorage(CALM_MODE_KEY, "true");
    }
  }, []);

  const setSelectedNeeds = useCallback(
    (profiles: NeedsProfileId[]) => {
      setSelectedNeedsState(profiles);
      safeSetStorage(NEEDS_KEY, JSON.stringify(profiles));
      applyNeedsAdaptation(profiles);
      setNeedsRevision((r) => r + 1);
    },
    [applyNeedsAdaptation]
  );

  const toggleNeed = useCallback(
    (profile: NeedsProfileId) => {
      setSelectedNeedsState((prev) => {
        const next = prev.includes(profile)
          ? prev.filter((p) => p !== profile)
          : [...prev, profile];
        safeSetStorage(NEEDS_KEY, JSON.stringify(next));
        applyNeedsAdaptation(next);
        return next;
      });
      setNeedsRevision((r) => r + 1);
    },
    [applyNeedsAdaptation]
  );

  const resetNeeds = useCallback(() => {
    setSelectedNeedsState([]);
    safeSetStorage(NEEDS_KEY, JSON.stringify([]));
    setHighContrastState(false);
    safeSetStorage(CONTRAST_KEY, "false");
    setDarkThemeState(false);
    safeSetStorage(DARK_THEME_KEY, "false");
    setLargeMapElementsState(false);
    safeSetStorage(LARGE_MAP_KEY, "false");
    setPlainLanguageState(false);
    safeSetStorage(PLAIN_LANG_KEY, "false");
    setCalmModeState(false);
    safeSetStorage(CALM_MODE_KEY, "false");
    setTextScaleState("normal");
    safeSetStorage(TEXT_SCALE_KEY, "normal");
    setNeedsRevision((r) => r + 1);
  }, []);

  const derivedDefaults = useMemo(
    () => deriveDefaultsFromNeeds(selectedNeeds),
    [selectedNeeds]
  );

  return (
    <AccessibilityContext.Provider
      value={{
        highContrast,
        setHighContrast,
        toggleHighContrast,
        darkTheme,
        toggleDarkTheme,
        textScale,
        setTextScale,
        cycleTextScale,
        largeMapElements,
        toggleLargeMapElements,
        hapticsEnabled,
        toggleHapticsEnabled,
        plainLanguage,
        togglePlainLanguage,
        calmMode,
        toggleCalmMode,
        selectedNeeds,
        toggleNeed,
        setSelectedNeeds,
        resetNeeds,
        derivedDefaults,
        prefersReducedMotion: prefersReducedMotion || calmMode,
        needsRevision,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error(
      "useAccessibility must be used inside AccessibilityProvider"
    );
  }
  return ctx;
}
