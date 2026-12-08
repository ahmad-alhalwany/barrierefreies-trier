"use client";

import React from "react";
import { AccessibilityProvider } from "./accessibility-context";
import { LocaleProvider } from "./locale-context";
import { LocationsProvider } from "./locations-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <AccessibilityProvider>
        <LocationsProvider>{children}</LocationsProvider>
      </AccessibilityProvider>
    </LocaleProvider>
  );
}
