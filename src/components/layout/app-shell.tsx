"use client";

import React from "react";
import { AppProviders } from "@/context/app-providers";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { PwaRegister } from "@/components/layout/pwa-register";
import { SkipLinks } from "@/components/layout/skip-links";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <PwaRegister />
      <SkipLinks />
      <div className="flex min-h-screen flex-col">
        <AppHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-3 pb-28 pt-4 focus:outline-none sm:px-4 sm:pt-6 md:pb-12"
        >
          {children}
        </main>
        <AppFooter />
        <BottomNav />
      </div>
    </AppProviders>
  );
}
