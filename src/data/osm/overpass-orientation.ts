import type { OrientationFeature } from "@/domain/models/location";
import {
  isInsideTrierCityBbox,
  TRIER_AREA_FILTER,
  type OverpassElement,
} from "./overpass-client";
import { OSM_CACHE_TTL_MS } from "./overpass-places";

const ORIENTATION_CACHE_KEY = "bt_osm_orientation_cache_v2";

interface CachedOrientationPayload {
  cachedAt: number;
  features: OrientationFeature[];
}

export function buildTrierOrientationQuery(): string {
  return `
[out:json][timeout:40];
${TRIER_AREA_FILTER}
(
  node["highway"="crossing"]["tactile_paving"="yes"](area.trier);
  way["highway"="crossing"]["tactile_paving"="yes"](area.trier);
  node["tactile_paving"="yes"]["highway"](area.trier);
  node["traffic_signals:sound"="yes"](area.trier);
  node["traffic_signals:vibration"="yes"](area.trier);
);
out center;
`.trim();
}

export function mapOverpassElementToOrientation(
  el: OverpassElement
): OrientationFeature | null {
  if (el.type !== "node" && el.type !== "way") return null;
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng)
  ) {
    return null;
  }

  if (!isInsideTrierCityBbox(lat, lng)) {
    return null;
  }

  const tags = el.tags ?? {};
  const hasSound = tags["traffic_signals:sound"] === "yes";
  const hasVibration = tags["traffic_signals:vibration"] === "yes";
  const hasTactile = tags.tactile_paving === "yes";

  if (!hasSound && !hasVibration && !hasTactile) return null;

  const kind: OrientationFeature["kind"] =
    hasSound || hasVibration ? "acoustic_signal" : "tactile_crossing";

  return {
    id: `orient-${el.type}-${el.id}`,
    osmType: el.type,
    osmId: el.id,
    osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    kind,
    lat,
    lng,
    name: tags["name:de"]?.trim() || tags.name?.trim() || undefined,
    tactilePaving: hasTactile,
    soundSignal: hasSound,
    vibrationSignal: hasVibration,
    crossingType: tags.crossing || undefined,
  };
}

export function mapOverpassResponseToOrientation(
  elements: OverpassElement[]
): OrientationFeature[] {
  const seen = new Set<string>();
  const list: OrientationFeature[] = [];
  for (const el of elements) {
    const mapped = mapOverpassElementToOrientation(el);
    if (!mapped || seen.has(mapped.id)) continue;
    seen.add(mapped.id);
    list.push(mapped);
  }
  return list;
}

export async function loadTrierOrientationFeatures(): Promise<{
  features: OrientationFeature[];
  hadError: boolean;
}> {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(ORIENTATION_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CachedOrientationPayload;
        if (
          parsed &&
          Array.isArray(parsed.features) &&
          Date.now() - parsed.cachedAt < OSM_CACHE_TTL_MS &&
          parsed.features.length > 0
        ) {
          return { features: parsed.features, hadError: false };
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  try {
    const res = await fetch("/api/trier-osm-orientation");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { features?: OrientationFeature[] };
    const features = Array.isArray(json.features) ? json.features : [];
    if (typeof window !== "undefined" && features.length > 0) {
      try {
        window.localStorage.setItem(
          ORIENTATION_CACHE_KEY,
          JSON.stringify({ cachedAt: Date.now(), features })
        );
      } catch {
        // Ignore storage errors
      }
    }
    return { features, hadError: false };
  } catch {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(ORIENTATION_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CachedOrientationPayload;
          if (parsed && Array.isArray(parsed.features)) {
            return { features: parsed.features, hadError: true };
          }
        }
      } catch {
        // Ignore
      }
    }
    return { features: [], hadError: true };
  }
}
