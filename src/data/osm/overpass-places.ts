import type {
  LocationCategory,
  PavementType,
  TrierLocation,
  WheelchairStatus,
} from "@/domain/models/location";
import {
  isInsideTrierCityBbox,
  TRIER_AREA_FILTER,
  type OverpassElement,
} from "./overpass-client";

const OSM_PLACES_CACHE_KEY = "bt_osm_places_cache_v2";
export const OSM_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CachedOsmPlacesPayload {
  cachedAt: number;
  places: TrierLocation[];
}

export interface LoadOsmPlacesResult {
  places: TrierLocation[];
  fromCache: boolean;
  stale: boolean;
  hadError: boolean;
}

/** Street furniture / clutter categories we never want as places. */
const SKIP_AMENITY = new Set([
  "bench",
  "waste_basket",
  "vending_machine",
  "ashtray",
  "waste_disposal",
  "recycling",
  "clock",
  "post_box",
  "telephone",
  "parcel_locker",
  "charging_station",
  "atm",
]);

const SKIP_TOURISM = new Set(["artwork", "information"]);

const SKIP_LEISURE = new Set(["picnic_table", "slipway"]);

export function buildTrierAccessiblePlacesQuery(): string {
  return `
[out:json][timeout:60];
${TRIER_AREA_FILTER}
(
  node["wheelchair"~"^(yes|limited|no)$"](area.trier);
  way["wheelchair"~"^(yes|limited|no)$"](area.trier);
);
out center;
`.trim();
}

const HEALTH_VALUES = new Set([
  "hospital",
  "clinic",
  "doctors",
  "dentist",
  "pharmacy",
  "veterinary",
  "nursing_home",
  "social_facility",
  "optician",
  "hearing_aids",
  "medical_supply",
]);

const CIVIC_VALUES = new Set([
  "townhall",
  "courthouse",
  "police",
  "embassy",
  "public_building",
  "community_centre",
  "government",
  "administrative",
  "fire_station",
]);

const CULTURE_VALUES = new Set([
  "museum",
  "theatre",
  "cinema",
  "arts_centre",
  "library",
  "place_of_worship",
  "monument",
  "memorial",
  "archaeological_site",
  "castle",
  "ruins",
  "attraction",
  "gallery",
  "viewpoint",
]);

const FOOD_AMENITIES = new Set([
  "restaurant",
  "cafe",
  "fast_food",
  "bar",
  "pub",
  "biergarten",
  "ice_cream",
  "food_court",
]);

const TRANSIT_VALUES = new Set([
  "bus_station",
  "bus_stop",
  "station",
  "halt",
  "tram_stop",
  "platform",
  "ferry_terminal",
  "taxi",
  "parking",
  "bicycle_parking",
]);

const EDUCATION_VALUES = new Set([
  "university",
  "college",
  "school",
  "kindergarten",
  "music_school",
  "language_school",
  "driving_school",
  "research_institute",
]);

const USEFUL_AMENITIES = new Set([
  ...HEALTH_VALUES,
  ...CIVIC_VALUES,
  ...EDUCATION_VALUES,
  ...FOOD_AMENITIES,
  ...TRANSIT_VALUES,
  "toilets",
  "pharmacy",
  "bank",
  "post_office",
  "marketplace",
  "shelter",
]);

/**
 * Keep named, useful places only (public buildings, health, shops, food,
 * culture, transport, toilets, parking). Drop street furniture & nameless POIs.
 */
export function isUsefulNamedOsmPlace(tags: Record<string, string>): boolean {
  const name = (tags["name:de"] || tags.name || "").trim();
  if (!name) return false;

  if (tags.amenity && SKIP_AMENITY.has(tags.amenity)) return false;
  if (tags.tourism && SKIP_TOURISM.has(tags.tourism)) return false;
  if (tags.leisure && SKIP_LEISURE.has(tags.leisure)) return false;

  if (tags.shop) return true;
  if (tags.healthcare) return true;
  if (tags.office === "government" || tags.office === "ngo") return true;
  if (tags.public_transport) return true;
  if (tags.highway === "bus_stop") return true;
  if (tags.amenity && USEFUL_AMENITIES.has(tags.amenity)) return true;
  if (tags.tourism && CULTURE_VALUES.has(tags.tourism)) return true;
  if (tags.historic && CULTURE_VALUES.has(tags.historic)) return true;
  if (tags.leisure === "sports_centre" || tags.leisure === "stadium") {
    return true;
  }
  // Named building with wheelchair tag but no primary key → keep if civic-ish
  if (tags.building && (tags["addr:street"] || tags["addr:housenumber"])) {
    return true;
  }

  return false;
}

function detectCategory(tags: Record<string, string>): {
  category: LocationCategory;
  rawCategory?: string;
} {
  const primaryKey = (
    [
      "amenity",
      "shop",
      "tourism",
      "healthcare",
      "public_transport",
      "office",
      "leisure",
      "historic",
    ] as const
  ).find((k) => Boolean(tags[k]));

  const primaryVal = primaryKey ? tags[primaryKey] : undefined;
  const rawCategory =
    primaryKey && primaryVal
      ? `${primaryKey}=${primaryVal}`
      : tags.highway === "bus_stop"
        ? "highway=bus_stop"
        : undefined;

  const candidates = [
    tags.amenity,
    tags.tourism,
    tags.shop,
    tags.healthcare,
    tags.public_transport,
    tags.office,
    tags.historic,
    tags.highway,
  ].filter(Boolean);

  if (tags.healthcare || candidates.some((v) => HEALTH_VALUES.has(v))) {
    return { category: "Gesundheit", rawCategory };
  }
  if (
    tags.office === "government" ||
    candidates.some((v) => CIVIC_VALUES.has(v))
  ) {
    return { category: "Behörde", rawCategory };
  }
  if (candidates.some((v) => CULTURE_VALUES.has(v))) {
    return { category: "Kultur", rawCategory };
  }
  if (
    tags.public_transport ||
    candidates.some((v) => TRANSIT_VALUES.has(v))
  ) {
    return { category: "ÖPNV", rawCategory };
  }
  if (candidates.some((v) => EDUCATION_VALUES.has(v))) {
    return { category: "Bildung", rawCategory };
  }

  return { category: "Alltag & Handel", rawCategory };
}

function mapSurfaceToPavement(surface?: string): PavementType {
  if (!surface) return "Keine Angabe";
  const s = surface.toLowerCase();
  if (s.includes("sett") || s.includes("cobble")) {
    return "Kopfsteinpflaster / Cobblestone";
  }
  if (s === "paving_stones" || s === "concrete:plates") {
    return "Ebene Gehwegplatten";
  }
  if (s === "asphalt" || s === "concrete" || s === "paved") {
    return "Glatt / Asphalt";
  }
  return "Keine Angabe";
}

function sanitizeWebsite(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return undefined;
}

function buildAddressFromOsmTags(tags: Record<string, string>): string {
  const streetPart = [tags["addr:street"], tags["addr:housenumber"]]
    .filter(Boolean)
    .join(" ")
    .trim();
  const cityPart = [tags["addr:postcode"], tags["addr:city"]]
    .filter(Boolean)
    .join(" ")
    .trim();
  return [streetPart, cityPart].filter(Boolean).join(", ");
}

/**
 * Pure mapper from a raw Overpass element (node or way with `out center`)
 * to the domain `TrierLocation` model. Does not invent any missing data.
 */
export function mapOverpassElementToLocation(
  el: OverpassElement
): TrierLocation | null {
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

  const tags = el.tags ?? {};
  const wheelchairRaw = tags.wheelchair;
  if (
    wheelchairRaw !== "yes" &&
    wheelchairRaw !== "limited" &&
    wheelchairRaw !== "no"
  ) {
    return null;
  }
  const wheelchair: WheelchairStatus = wheelchairRaw;

  // Exclude pure road/footway/steps geometry ways that are not places or stops
  const isHighwayGeometry =
    Boolean(tags.highway) &&
    tags.highway !== "bus_stop" &&
    tags.highway !== "elevator" &&
    !tags.amenity &&
    !tags.shop &&
    !tags.tourism &&
    !tags.office &&
    !tags.healthcare &&
    !tags.leisure &&
    !tags.historic;

  if (isHighwayGeometry) {
    return null;
  }

  if (!isUsefulNamedOsmPlace(tags)) {
    return null;
  }

  if (!isInsideTrierCityBbox(lat, lng)) {
    return null;
  }

  const { category, rawCategory } = detectCategory(tags);

  const name = (tags["name:de"] || tags.name || "").trim();
  if (!name) return null;

  const wheelchairDescription =
    tags["wheelchair:description:de"]?.trim() ||
    tags["wheelchair:description"]?.trim() ||
    undefined;

  const parsedSteps =
    tags.step_count !== undefined && tags.step_count.trim() !== ""
      ? Number.parseInt(tags.step_count, 10)
      : Number.NaN;
  const stepCount =
    Number.isFinite(parsedSteps) && parsedSteps >= 0 ? parsedSteps : undefined;

  const doorWidth = tags["door:width"]?.trim() || undefined;
  const toiletsWheelchair = tags["toilets:wheelchair"]?.trim() || undefined;
  const entrance = tags.entrance?.trim() || undefined;
  const ramp = tags.ramp?.trim() || undefined;
  const rampWheelchair = tags["ramp:wheelchair"]?.trim() || undefined;
  const automaticDoor =
    tags.automatic_door?.trim() ||
    (tags.door === "automatic" ? "yes" : undefined);
  const elevator =
    tags.elevator?.trim() || (tags.highway === "elevator" ? "yes" : undefined);
  const euroKey =
    tags.centralkey?.trim() ||
    tags["toilets:wheelchair:key"]?.trim() ||
    tags.eurokey?.trim() ||
    undefined;
  const website = sanitizeWebsite(tags.website || tags["contact:website"]);

  const osmUrl = `https://www.openstreetmap.org/${el.type}/${el.id}`;
  const accessibilityScore: 1 | 2 | 3 | 4 | 5 =
    wheelchair === "yes" ? 5 : wheelchair === "limited" ? 3 : 1;

  const hasWheelchairRamp =
    rampWheelchair === "yes" ||
    ramp === "yes" ||
    (wheelchair === "yes" && stepCount === 0);

  const hasAccessibleRestroom =
    toiletsWheelchair === "yes" ||
    (tags.amenity === "toilets" && wheelchair === "yes");

  return {
    id: `osm-${el.type}-${el.id}`,
    name,
    category,
    address: buildAddressFromOsmTags(tags),
    coordinates: { lat, lng },
    hasWheelchairRamp,
    hasElevator: tags.elevator === "yes" || tags.highway === "elevator",
    hasAccessibleRestroom,
    hasTactileGuidance: tags.tactile_paving === "yes",
    hasAudioSignals: tags["traffic_signals:sound"] === "yes",
    pavementType: mapSurfaceToPavement(tags.surface),
    accessibilityScore,
    communityNotes: wheelchairDescription ?? "",
    updatedAt: tags.check_date || "",
    dataSource: "osm",
    osmMeta: {
      osmType: el.type,
      osmId: el.id,
      osmUrl,
      wheelchair,
      rawCategory,
      wheelchairDescription,
      toiletsWheelchair,
      entrance,
      stepCount,
      doorWidth,
      ramp,
      rampWheelchair,
      automaticDoor,
      elevator,
      euroKey,
      website,
    },
  };
}

export function mapOverpassResponseToLocations(
  elements: OverpassElement[]
): TrierLocation[] {
  const seen = new Set<string>();
  const result: TrierLocation[] = [];

  for (const el of elements) {
    const loc = mapOverpassElementToLocation(el);
    if (!loc || seen.has(loc.id)) continue;
    seen.add(loc.id);
    result.push(loc);
  }

  result.sort((a, b) => a.name.localeCompare(b.name, "de"));

  return result;
}

export function readOsmPlacesCache(allowStale = false): {
  places: TrierLocation[];
  stale: boolean;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(OSM_PLACES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedOsmPlacesPayload;
    if (
      !parsed ||
      typeof parsed.cachedAt !== "number" ||
      !Array.isArray(parsed.places)
    ) {
      return null;
    }
    const age = Date.now() - parsed.cachedAt;
    const isStale = age > OSM_CACHE_TTL_MS;
    if (isStale && !allowStale) return null;
    return { places: parsed.places, stale: isStale };
  } catch {
    return null;
  }
}

export function writeOsmPlacesCache(places: TrierLocation[]): void {
  if (typeof window === "undefined") return;
  try {
    const payload: CachedOsmPlacesPayload = {
      cachedAt: Date.now(),
      places,
    };
    window.localStorage.setItem(OSM_PLACES_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export async function loadTrierOsmPlaces(
  forceRefresh = false
): Promise<LoadOsmPlacesResult> {
  if (!forceRefresh) {
    const fresh = readOsmPlacesCache(false);
    if (fresh && fresh.places.length > 0) {
      return {
        places: fresh.places,
        fromCache: true,
        stale: false,
        hadError: false,
      };
    }
  }

  try {
    const res = await fetch("/api/trier-osm-places");
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as { places?: TrierLocation[] };
    const places = Array.isArray(json.places) ? json.places : [];
    if (places.length > 0) {
      writeOsmPlacesCache(places);
      return {
        places,
        fromCache: false,
        stale: false,
        hadError: false,
      };
    }
    throw new Error("Empty Overpass places payload");
  } catch {
    const fallbackCache = readOsmPlacesCache(true);
    if (fallbackCache && fallbackCache.places.length > 0) {
      return {
        places: fallbackCache.places,
        fromCache: true,
        stale: true,
        hadError: true,
      };
    }
    return {
      places: [],
      fromCache: false,
      stale: false,
      hadError: true,
    };
  }
}
