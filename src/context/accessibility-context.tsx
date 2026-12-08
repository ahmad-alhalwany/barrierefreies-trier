"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type TextScale = "normal" | "large" | "xlarge";

interface AccessibilityContextValue {
  highContrast: boolean;
  toggleHighContrast: () => void;
  textScale: TextScale;
  cycleTextScale: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(
  undefined
);

export function AccessibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [highContrast, setHighContrast] = useState(false);
  const [textScale, setTextScale] = useState<TextScale>("normal");

  useEffect(() => {
    try {
      const savedContrast = window.localStorage.getItem("bt_high_contrast_v1");
      const savedScale = window.localStorage.getItem(
        "bt_text_scale_v1"
      ) as TextScale | null;
      if (savedContrast === "true") setHighContrast(true);
      if (savedScale && ["normal", "large", "xlarge"].includes(savedScale)) {
        setTextScale(savedScale);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("high-contrast", highContrast);
    root.dataset.textScale = textScale;
  }, [highContrast, textScale]);

  const toggleHighContrast = () => {
    setHighContrast((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("bt_high_contrast_v1", String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const cycleTextScale = () => {
    setTextScale((prev) => {
      const next: TextScale =
        prev === "normal" ? "large" : prev === "large" ? "xlarge" : "normal";
      try {
        window.localStorage.setItem("bt_text_scale_v1", next);
      } catch {
        // Ignore
      }
      return next;
    });
  };

  return (
    <AccessibilityContext.Provider
      value={{ highContrast, toggleHighContrast, textScale, cycleTextScale }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error("useAccessibility must be used inside AccessibilityProvider");
  }
  return ctx;
}
