import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Barrierefreies Trier — Barrierefreie Navigation & KI-Sehhilfe",
  description:
    "Ehrenamtliche Open-Source-PWA für barrierefreie Orte, 3D-Eingangsvorschauen, KI-Sehhilfe und Hindernismeldungen in Trier.",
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
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
