export const TRIER_CITY_BBOX = "49.720,6.590,49.805,6.715";

/**
 * Official administrative boundary for kreisfreie Stadt Trier (admin_level=6).
 * Prefer this over a bounding box so results stay inside the city polygon.
 */
export const TRIER_AREA_FILTER = `
area["name"="Trier"]["boundary"="administrative"]["admin_level"="6"]->.trier;
`.trim();

/** Soft bbox used only as a post-filter safety net after area queries. */
export function isInsideTrierCityBbox(lat: number, lng: number): boolean {
  const [south, west, north, east] = TRIER_CITY_BBOX.split(",").map(Number);
  return lat >= south && lat <= north && lng >= west && lng <= east;
}

export const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.openstreetmap.fr/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
] as const;

export interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  nodes?: number[];
  tags?: Record<string, string>;
}

export interface OverpassResponse {
  elements?: OverpassElement[];
}

export async function fetchOverpassJson(
  query: string,
  timeoutMs = 14_000
): Promise<OverpassResponse> {
  const trimmed = query.trim();
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          "User-Agent":
            "BarrierefreiesTrier/0.2 (https://github.com/ahmad-alhalwany/barrierefreies-trier)",
        },
        body: `data=${encodeURIComponent(trimmed)}`,
        signal: controller.signal,
      });

      if (!res.ok) {
        lastError = new Error(`Overpass HTTP ${res.status} (${endpoint})`);
        continue;
      }

      const text = await res.text();
      if (!text.trim().startsWith("{")) {
        lastError = new Error(`Non-JSON Overpass response (${endpoint})`);
        continue;
      }

      const parsed = JSON.parse(text) as OverpassResponse;
      if (Array.isArray(parsed.elements)) {
        return parsed;
      }
      lastError = new Error(`Missing elements array (${endpoint})`);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError ?? new Error("Overpass API unavailable");
}
