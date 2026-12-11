const CACHE_NAME = "barrierefreies-trier-v5";
const APP_SHELL = [
  "/",
  "/notfall",
  "/sehhilfe",
  "/barrierefreiheit",
  "/melden",
  "/ueber",
  "/manifest.webmanifest",
  "/captions/trier-audio-tour-de.vtt",
];

const PLACE_DATA_URLS = ["/api/trier-osm-places", "/api/trier-osm"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        [...APP_SHELL, ...PLACE_DATA_URLS].map(async (url) => {
          try {
            const res = await fetch(url, { cache: "reload" });
            if (res.ok) await cache.put(url, res);
          } catch {
            // Skip individual failures so install still completes
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isPlaceData = PLACE_DATA_URLS.some((path) => url.pathname === path);
  const isAppShell = APP_SHELL.includes(url.pathname) || url.pathname === "/";

  if (isPlaceData || isAppShell) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((hit) => hit || caches.match("/")))
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok && url.pathname.startsWith("/_next/static/")) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
