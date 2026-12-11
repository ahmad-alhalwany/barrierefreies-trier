import type { NextConfig } from "next";

/**
 * Security headers currently enforced in production.
 *
 * CSP note (staged): A strict Content-Security-Policy is not enforced yet
 * because Leaflet/MapLibre tiles, OpenStreetMap, OpenFreeMap, Wikimedia thumbs,
 * Firebase, and Gemini-backed /api/vision need carefully allow-listed hosts.
 * Recommended next step (manual, after staging): add
 * Content-Security-Policy-Report-Only with connect-src/img-src/script-src for
 * those origins, review violation reports, then promote to enforce.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(self), geolocation=(self)",
  },
];

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          ...securityHeaders,
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
