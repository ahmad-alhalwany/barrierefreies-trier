import type { Metadata, Viewport } from "next";
import { AppProviders } from "@/context/app-providers";
import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { PwaRegister } from "@/components/layout/pwa-register";
import { SkipLinks } from "@/components/layout/skip-links";
import "./globals.css";

export const metadata: Metadata = {
  title: "Barrierefreies Trier — Barrierefreie Navigation & KI-Sehhilfe",
  description:
    "Gemeinnützige Open-Source-PWA für barrierefreie Orte, 3D-Eingangsvorschauen, KI-Sehhilfe und Hindernismeldungen in Trier.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon-192.svg",
    apple: "/icons/icon-192.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F2942",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de-DE" dir="ltr" data-text-scale="normal">
      <body className="min-h-screen bg-[var(--civic-bg)] text-[var(--civic-text)] antialiased">
        <AppProviders>
          <PwaRegister />
          <SkipLinks />
          <div className="flex min-h-screen flex-col">
            <AppHeader />
            <main
              id="main-content"
              tabIndex={-1}
              className="mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-3 pb-8 pt-4 focus:outline-none sm:px-4 sm:pt-6 md:pb-10"
            >
              {children}
            </main>
            <AppFooter />
            <BottomNav />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
