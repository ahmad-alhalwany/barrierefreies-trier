import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Barrierefreies Trier — Barrierefreie Navigation & KI-Sehhilfe",
  description:
    "Ehrenamtliche Open-Source-PWA für barrierefreie Orte, 3D-Eingangsvorschauen, KI-Sehhilfe und Hindernismeldungen in Trier.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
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
