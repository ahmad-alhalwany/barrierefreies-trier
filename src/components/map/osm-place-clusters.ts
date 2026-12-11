import type { TrierLocation } from "@/domain/models/location";

export const OSM_MARKER_MIN_ZOOM = 14;

export interface MapViewport {
  zoom: number;
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface OsmCluster {
  id: string;
  lat: number;
  lng: number;
  count: number;
  members: TrierLocation[];
}

function inBounds(
  lat: number,
  lng: number,
  vp: MapViewport,
  pad = 0.01
): boolean {
  return (
    lat >= vp.south - pad &&
    lat <= vp.north + pad &&
    lng >= vp.west - pad &&
    lng <= vp.east + pad
  );
}

/** Grid-cell size in degrees; coarser at lower zoom. */
function cellSizeForZoom(zoom: number): number {
  if (zoom <= 11) return 0.04;
  if (zoom <= 12) return 0.025;
  if (zoom <= 13) return 0.014;
  return 0.008;
}

/**
 * Below OSM_MARKER_MIN_ZOOM: cluster all OSM places in (or near) the viewport.
 * At/above that zoom: return empty clusters — callers render individual markers
 * for places inside the viewport only.
 */
export function buildOsmClusters(
  osmPlaces: TrierLocation[],
  vp: MapViewport | null
): { clusters: OsmCluster[]; singles: TrierLocation[] } {
  if (!vp || osmPlaces.length === 0) {
    return { clusters: [], singles: [] };
  }

  const inView = osmPlaces.filter((loc) =>
    inBounds(loc.coordinates.lat, loc.coordinates.lng, vp)
  );

  if (vp.zoom >= OSM_MARKER_MIN_ZOOM) {
    return { clusters: [], singles: inView };
  }

  const cell = cellSizeForZoom(vp.zoom);
  const buckets = new Map<string, TrierLocation[]>();

  for (const loc of inView) {
    const row = Math.floor(loc.coordinates.lat / cell);
    const col = Math.floor(loc.coordinates.lng / cell);
    const key = `${row}:${col}`;
    const list = buckets.get(key);
    if (list) list.push(loc);
    else buckets.set(key, [loc]);
  }

  const clusters: OsmCluster[] = [];
  const singles: TrierLocation[] = [];

  for (const [key, members] of buckets) {
    if (members.length === 1) {
      singles.push(members[0]);
      continue;
    }
    const lat =
      members.reduce((sum, m) => sum + m.coordinates.lat, 0) / members.length;
    const lng =
      members.reduce((sum, m) => sum + m.coordinates.lng, 0) / members.length;
    clusters.push({
      id: `cluster-${key}`,
      lat,
      lng,
      count: members.length,
      members,
    });
  }

  return { clusters, singles };
}
