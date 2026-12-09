import type { Coordinates, TrierLocation } from "@/domain/models/location";
import type { RouterProfileId } from "@/domain/models/needs";
import type { BarrierReport } from "@/domain/models/report";

export interface StreetEdgeTags {
  highway?: string;
  surface?: string;
  smoothness?: string;
  incline?: string | number;
  kerb?: string;
  steps?: string | number;
  wheelchair?: string;
  width?: string | number;
}

export interface StreetGraphNode {
  id: string;
  lat: number;
  lng: number;
  label?: string;
  /** If false, node is on an impassable stub and should not be chosen as start/end snap */
  snap?: boolean;
}

export interface StreetGraphEdge {
  from: string;
  to: string;
  name?: string;
  /** Length in meters (if omitted, computed via Haversine between from & to) */
  dist?: number;
  tags: StreetEdgeTags;
  /** Intermediate [lat, lng] geometry coordinates from `from` toward `to` */
  pts?: [number, number][];
}

export interface StreetGraph {
  source?: string;
  nodes: StreetGraphNode[];
  edges: StreetGraphEdge[];
}

export interface RouterProfileLimits {
  /** Maximum comfortable incline (%) before steep-slope penalty applies */
  maxInclinePercent: number;
  /** Maximum kerb height in cm before crossing kerb penalty applies */
  maxKerbCm: number;
  /** Minimum comfortable path width in cm before narrow-passage penalty applies */
  minWidthCm: number;
  /** Whether highway=steps is impassable by default for this profile */
  stepsForbidden: boolean;
  /** Penalty multiplier for cobblestone / sett / gravel / grass when avoiding cobblestones */
  cobblestonePenaltyMultiplier: number;
}

/**
 * Documented mobility profile limits (DIN 18040 / practical urban accessibility):
 * - manual_wheelchair: incline <= 6%, kerb <= 3 cm, width >= 90 cm, no steps
 * - e_wheelchair:      incline <= 10%, kerb <= 3 cm, width >= 90 cm, no steps
 * - rollator:          incline <= 8%, kerb <= 4 cm, width >= 75 cm, no steps, high cobblestone penalty
 */
export const ROUTER_PROFILE_LIMITS: Record<
  RouterProfileId,
  RouterProfileLimits
> = {
  manual_wheelchair: {
    maxInclinePercent: 6,
    maxKerbCm: 3,
    minWidthCm: 90,
    stepsForbidden: true,
    cobblestonePenaltyMultiplier: 4.8,
  },
  e_wheelchair: {
    maxInclinePercent: 10,
    maxKerbCm: 3,
    minWidthCm: 90,
    stepsForbidden: true,
    cobblestonePenaltyMultiplier: 4.2,
  },
  rollator: {
    maxInclinePercent: 8,
    maxKerbCm: 4,
    minWidthCm: 75,
    stepsForbidden: true,
    cobblestonePenaltyMultiplier: 5.2,
  },
};

export interface RouteOptions {
  profile?: RouterProfileId;
  avoidSteps?: boolean;
  avoidCobblestones: boolean;
  avoidActiveBarriers: boolean;
  avoidSteepSlopes?: boolean;
}

export interface RouteStep {
  streetName: string;
  distanceMeters: number;
  isCobblestone: boolean;
  slopePercent: number;
  inclineWarning: boolean;
  surface?: string;
  crossingType?: string;
  kerb?: string;
}

export interface ComputedRoute {
  fromName: string;
  toName: string;
  profile: RouterProfileId;
  coordinates: Coordinates[];
  steps: RouteStep[];
  totalDistanceMeters: number;
  estimatedMinutes: number;
  smoothPercentage: number;
  avoidedBarriers: string[];
  graphSource: "osm" | "fallback";
}

export interface EdgeWeightEvaluation {
  cost: number;
  impassable: boolean;
  isRoughSurface: boolean;
  slopePercent: number;
  inclineWarning: boolean;
}

const HIGH_PENALTY_SURFACES = new Set([
  "sett",
  "cobblestone",
  "unhewn_cobblestone",
  "cobblestone:flattened",
  "gravel",
  "fine_gravel",
  "pebblestone",
  "grass",
  "dirt",
  "earth",
  "ground",
  "unpaved",
  "woodchips",
  "sand",
  "mud",
]);

const MODERATE_PENALTY_SURFACES = new Set(["compacted", "grass_paver", "wood"]);

const BAD_SMOOTHNESS_MULTIPLIERS: Record<string, number> = {
  bad: 2.4,
  very_bad: 3.6,
  horrible: 5.0,
  very_horrible: 6.5,
};

export function parseInclinePercent(incline?: string | number): number {
  if (incline === undefined || incline === null) return 0;
  if (typeof incline === "number") {
    return Number.isFinite(incline) ? Math.abs(incline) : 0;
  }
  const normalized = incline.trim().toLowerCase();
  if (!normalized || normalized === "no" || normalized === "0" || normalized === "0%") {
    return 0;
  }
  if (normalized === "up" || normalized === "down") return 7;
  if (normalized === "steep") return 12;

  const match = normalized.match(/-?\d+(\.\d+)?/);
  if (!match) return 0;
  const val = Number.parseFloat(match[0]);
  return Number.isFinite(val) ? Math.abs(val) : 0;
}

export function parseWidthMeters(width?: string | number): number | null {
  if (width === undefined || width === null) return null;
  if (typeof width === "number") {
    return Number.isFinite(width) && width > 0 ? width : null;
  }
  const normalized = width.trim().toLowerCase().replace(",", ".");
  const match = normalized.match(/\d+(\.\d+)?/);
  if (!match) return null;
  const val = Number.parseFloat(match[0]);
  if (!Number.isFinite(val) || val <= 0) return null;
  if (normalized.includes("cm")) return val / 100;
  return val > 25 ? val / 100 : val;
}

export function parseKerbHeightCm(kerb?: string): number | null {
  if (!kerb) return null;
  const normalized = kerb.trim().toLowerCase().replace(",", ".");
  if (normalized === "flush" || normalized === "no") return 0;
  if (normalized === "lowered") return 2;
  if (normalized === "regular") return 6;
  if (normalized === "raised" || normalized === "yes" || normalized === "high") {
    return 12;
  }
  const match = normalized.match(/\d+(\.\d+)?/);
  if (!match) return null;
  const val = Number.parseFloat(match[0]);
  if (!Number.isFinite(val) || val < 0) return null;
  if (normalized.includes("mm")) return val / 10;
  if (normalized.includes("cm")) return val;
  // Bare decimal in OSM kerb:height is usually meters (e.g. "0.06")
  return val <= 1 ? val * 100 : val;
}

/**
 * Pure accessibility edge-weight evaluator driven by OpenStreetMap tags
 * and configurable mobility profile limits (`manual_wheelchair`, `e_wheelchair`, `rollator`).
 */
export function computeEdgeAccessibilityWeight(
  distanceMeters: number,
  tags: StreetEdgeTags = {},
  options: RouteOptions = {
    profile: "manual_wheelchair",
    avoidSteps: true,
    avoidCobblestones: true,
    avoidActiveBarriers: true,
    avoidSteepSlopes: true,
  }
): EdgeWeightEvaluation {
  const profileId: RouterProfileId = options.profile ?? "manual_wheelchair";
  const limits = ROUTER_PROFILE_LIMITS[profileId];
  const avoidSteps = options.avoidSteps ?? limits.stepsForbidden;
  const avoidSteepSlopes = options.avoidSteepSlopes ?? true;

  const baseDist = Math.max(1, distanceMeters);
  const highway = tags.highway?.toLowerCase();
  const surface = tags.surface?.toLowerCase();
  const smoothness = tags.smoothness?.toLowerCase();
  const kerb = tags.kerb?.toLowerCase();
  const wheelchair = tags.wheelchair?.toLowerCase();
  const slopePercent = parseInclinePercent(tags.incline);
  const inclineWarning = slopePercent > limits.maxInclinePercent;

  const hasStepsTag =
    typeof tags.steps === "number"
      ? tags.steps > 0
      : typeof tags.steps === "string" &&
        tags.steps.trim() !== "" &&
        tags.steps.trim().toLowerCase() !== "no" &&
        tags.steps.trim() !== "0" &&
        (tags.steps.trim().toLowerCase() === "yes" ||
          Number.parseInt(tags.steps, 10) > 0);

  const isSteps = highway === "steps" || hasStepsTag;

  // Impassable for wheelchair/rollator profiles when avoiding steps or wheelchair=no
  if (
    (isSteps && avoidSteps) ||
    wheelchair === "no" ||
    smoothness === "impassable"
  ) {
    return {
      cost: Number.POSITIVE_INFINITY,
      impassable: true,
      isRoughSurface: true,
      slopePercent,
      inclineWarning,
    };
  }

  let cost = baseDist;
  let isRoughSurface = false;

  if (isSteps && !avoidSteps) {
    isRoughSurface = true;
    cost *= 3.5;
  }

  // Surface penalty (sett, cobblestone, unhewn_cobblestone, gravel, grass, etc.)
  if (surface && HIGH_PENALTY_SURFACES.has(surface)) {
    isRoughSurface = true;
    if (options.avoidCobblestones) {
      cost *=
        surface === "unhewn_cobblestone"
          ? limits.cobblestonePenaltyMultiplier * 1.25
          : limits.cobblestonePenaltyMultiplier;
    }
  } else if (surface && MODERATE_PENALTY_SURFACES.has(surface)) {
    if (options.avoidCobblestones) {
      cost *= 1.45;
    }
  }

  // Smoothness penalty (`bad` or worse)
  if (smoothness && smoothness in BAD_SMOOTHNESS_MULTIPLIERS) {
    isRoughSurface = true;
    const mult = BAD_SMOOTHNESS_MULTIPLIERS[smoothness];
    cost *= options.avoidCobblestones ? mult : Math.max(1.35, mult * 0.6);
  }

  // Kerb penalty at crossings against profile maxKerbCm (lowered/flush <= 3 cm -> 0 penalty)
  const kerbCm = parseKerbHeightCm(kerb);
  if (kerbCm !== null && kerbCm > limits.maxKerbCm) {
    if (kerbCm >= 8) {
      cost = cost * 1.45 + 100;
    } else {
      cost += 40;
    }
  }

  // Incline above profile maxInclinePercent (~6% manual, ~10% e-wheelchair, ~8% rollator)
  if (inclineWarning && avoidSteepSlopes) {
    const excess = slopePercent - limits.maxInclinePercent;
    const slopeMultiplier = Math.max(1.9, 1 + excess * 0.5);
    cost *= slopeMultiplier;
  }

  // Narrow width against profile minWidthCm (90 cm for wheelchairs, 75 cm for rollator)
  const widthM = parseWidthMeters(tags.width);
  if (widthM !== null && widthM * 100 < limits.minWidthCm) {
    const widthCm = widthM * 100;
    cost *= widthCm < limits.minWidthCm - 15 ? 3.2 : 1.9;
  }

  if (wheelchair === "limited") {
    cost *= 1.35;
  }

  return {
    cost,
    impassable: false,
    isRoughSurface,
    slopePercent,
    inclineWarning,
  };
}

export function haversineMeters(a: Coordinates, b: Coordinates): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

function pointToEdgeDistanceMeters(
  p: Coordinates,
  a: Coordinates,
  b: Coordinates,
  pts?: [number, number][]
): number {
  let best = Math.min(
    haversineMeters(p, a),
    haversineMeters(p, b),
    haversineMeters(p, { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 })
  );
  if (pts) {
    for (const pt of pts) {
      const d = haversineMeters(p, { lat: pt[0], lng: pt[1] });
      if (d < best) best = d;
    }
  }
  return best;
}

class MinHeap {
  private items: { id: string; cost: number }[] = [];

  get size(): number {
    return this.items.length;
  }

  push(id: string, cost: number): void {
    this.items.push({ id, cost });
    this.bubbleUp(this.items.length - 1);
  }

  pop(): { id: string; cost: number } | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(idx: number): void {
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.items[idx].cost >= this.items[parent].cost) break;
      [this.items[idx], this.items[parent]] = [
        this.items[parent],
        this.items[idx],
      ];
      idx = parent;
    }
  }

  private sinkDown(idx: number): void {
    const len = this.items.length;
    while (true) {
      let smallest = idx;
      const left = idx * 2 + 1;
      const right = idx * 2 + 2;
      if (left < len && this.items[left].cost < this.items[smallest].cost) {
        smallest = left;
      }
      if (right < len && this.items[right].cost < this.items[smallest].cost) {
        smallest = right;
      }
      if (smallest === idx) break;
      [this.items[idx], this.items[smallest]] = [
        this.items[smallest],
        this.items[idx],
      ];
      idx = smallest;
    }
  }
}

function findNearestSnappableNodeId(
  nodes: StreetGraphNode[],
  coords: Coordinates
): string | null {
  let bestId: string | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const n of nodes) {
    if (n.snap === false) continue;
    const d = haversineMeters(coords, n);
    if (d < bestDist) {
      bestDist = d;
      bestId = n.id;
    }
  }
  return bestId;
}

/**
 * Runs Dijkstra accessible shortest-cost routing over an arbitrary `StreetGraph`
 * (either the full precomputed OpenStreetMap Trier graph or a unit-test graph).
 */
export function runAccessibleDijkstra(
  graph: StreetGraph,
  fromCoords: Coordinates,
  toCoords: Coordinates,
  activeBarriers: BarrierReport[],
  options: RouteOptions,
  meta?: {
    fromName?: string;
    toName?: string;
    fromId?: string;
    toId?: string;
    graphSource?: "osm" | "fallback";
  }
): ComputedRoute | null {
  if (graph.nodes.length === 0) return null;

  const profileId: RouterProfileId = options.profile ?? "manual_wheelchair";
  const nodeMap = new Map<string, StreetGraphNode>();
  for (const n of graph.nodes) {
    nodeMap.set(n.id, n);
  }

  const startId =
    meta?.fromId && nodeMap.has(meta.fromId)
      ? meta.fromId
      : findNearestSnappableNodeId(graph.nodes, fromCoords);
  const endId =
    meta?.toId && nodeMap.has(meta.toId)
      ? meta.toId
      : findNearestSnappableNodeId(graph.nodes, toCoords);

  if (!startId || !endId || startId === endId) return null;

  const isFineOsmGraph = graph.nodes.length > 200;
  const barrierRadiusMeters = isFineOsmGraph ? 48 : 105;

  interface AdjEntry {
    to: string;
    edge: StreetGraphEdge;
    reversed: boolean;
    distance: number;
    cost: number;
    isRoughSurface: boolean;
    slopePercent: number;
    inclineWarning: boolean;
  }

  const adj = new Map<string, AdjEntry[]>();
  const activeReps = activeBarriers.filter((r) => r.status === "active");

  const barrierBboxes = activeReps.map((rep) => ({
    rep,
    minLat: rep.coordinates.lat - 0.0015,
    maxLat: rep.coordinates.lat + 0.0015,
    minLng: rep.coordinates.lng - 0.002,
    maxLng: rep.coordinates.lng + 0.002,
  }));

  for (const edge of graph.edges) {
    const nA = nodeMap.get(edge.from);
    const nB = nodeMap.get(edge.to);
    if (!nA || !nB) continue;

    const dist =
      typeof edge.dist === "number" && edge.dist > 0
        ? edge.dist
        : Math.max(1, haversineMeters(nA, nB));

    const evalRes = computeEdgeAccessibilityWeight(dist, edge.tags, options);
    if (evalRes.impassable || !Number.isFinite(evalRes.cost)) {
      continue;
    }

    let totalCost = evalRes.cost;

    if (options.avoidActiveBarriers && barrierBboxes.length > 0) {
      const eMinLat = Math.min(nA.lat, nB.lat);
      const eMaxLat = Math.max(nA.lat, nB.lat);
      const eMinLng = Math.min(nA.lng, nB.lng);
      const eMaxLng = Math.max(nA.lng, nB.lng);

      for (const b of barrierBboxes) {
        if (
          eMaxLat < b.minLat ||
          eMinLat > b.maxLat ||
          eMaxLng < b.minLng ||
          eMinLng > b.maxLng
        ) {
          continue;
        }
        const prox = pointToEdgeDistanceMeters(
          b.rep.coordinates,
          nA,
          nB,
          edge.pts
        );
        if (prox < barrierRadiusMeters) {
          totalCost += b.rep.severity === "critical" ? 8500 : 4500;
        }
      }
    }

    if (!adj.has(edge.from)) adj.set(edge.from, []);
    if (!adj.has(edge.to)) adj.set(edge.to, []);

    adj.get(edge.from)!.push({
      to: edge.to,
      edge,
      reversed: false,
      distance: dist,
      cost: totalCost,
      isRoughSurface: evalRes.isRoughSurface,
      slopePercent: evalRes.slopePercent,
      inclineWarning: evalRes.inclineWarning,
    });

    adj.get(edge.to)!.push({
      to: edge.from,
      edge,
      reversed: true,
      distance: dist,
      cost: totalCost,
      isRoughSurface: evalRes.isRoughSurface,
      slopePercent: evalRes.slopePercent,
      inclineWarning: evalRes.inclineWarning,
    });
  }

  const distCost = new Map<string, number>();
  const prev = new Map<string, { nodeId: string; entry: AdjEntry }>();
  const settled = new Set<string>();
  const heap = new MinHeap();

  distCost.set(startId, 0);
  heap.push(startId, 0);

  while (heap.size > 0) {
    const top = heap.pop()!;
    if (settled.has(top.id)) continue;
    settled.add(top.id);
    if (top.id === endId) break;

    const neighbors = adj.get(top.id);
    if (!neighbors) continue;

    for (const nb of neighbors) {
      if (settled.has(nb.to)) continue;
      const alt = top.cost + nb.cost;
      if (alt < (distCost.get(nb.to) ?? Number.POSITIVE_INFINITY)) {
        distCost.set(nb.to, alt);
        prev.set(nb.to, { nodeId: top.id, entry: nb });
        heap.push(nb.to, alt);
      }
    }
  }

  if (!prev.has(endId)) {
    return null;
  }

  const chosenSegments: { fromId: string; toId: string; entry: AdjEntry }[] = [];
  let cursor = endId;
  while (cursor !== startId) {
    const p = prev.get(cursor);
    if (!p) break;
    chosenSegments.push({ fromId: p.nodeId, toId: cursor, entry: p.entry });
    cursor = p.nodeId;
  }
  chosenSegments.reverse();

  const coordinates: Coordinates[] = [];
  const firstNode = nodeMap.get(startId);
  if (firstNode) {
    coordinates.push({ lat: firstNode.lat, lng: firstNode.lng });
  }

  for (const seg of chosenSegments) {
    const pts = seg.entry.edge.pts;
    if (pts && pts.length > 0) {
      const orderedPts = seg.entry.reversed ? [...pts].reverse() : pts;
      for (const pt of orderedPts) {
        coordinates.push({ lat: pt[0], lng: pt[1] });
      }
    }
    const targetNode = nodeMap.get(seg.toId);
    if (targetNode) {
      coordinates.push({ lat: targetNode.lat, lng: targetNode.lng });
    }
  }

  const mergedSteps: RouteStep[] = [];
  let totalDistanceMeters = 0;
  let smoothMeters = 0;

  for (const seg of chosenSegments) {
    const d = seg.entry.distance;
    totalDistanceMeters += d;
    if (!seg.entry.isRoughSurface) {
      smoothMeters += d;
    }

    const isCrossing = seg.entry.edge.tags.highway === "crossing";
    const rawName =
      seg.entry.edge.name ||
      (isCrossing
        ? "Querung / Überweg"
        : seg.entry.edge.tags.highway === "pedestrian"
          ? "Fußgängerzone"
          : "Gehweg");
    const surfaceTag = seg.entry.edge.tags.surface;
    const kerbTag = seg.entry.edge.tags.kerb;
    const crossingType = isCrossing ? "crossing" : undefined;
    const prevStep = mergedSteps[mergedSteps.length - 1];

    if (
      prevStep &&
      prevStep.streetName === rawName &&
      prevStep.isCobblestone === seg.entry.isRoughSurface &&
      prevStep.inclineWarning === seg.entry.inclineWarning &&
      prevStep.crossingType === crossingType
    ) {
      prevStep.distanceMeters += d;
      prevStep.slopePercent = Math.max(
        prevStep.slopePercent,
        seg.entry.slopePercent
      );
      if (!prevStep.surface && surfaceTag) {
        prevStep.surface = surfaceTag;
      }
      if (!prevStep.kerb && kerbTag) {
        prevStep.kerb = kerbTag;
      }
    } else {
      mergedSteps.push({
        streetName: rawName,
        distanceMeters: d,
        isCobblestone: seg.entry.isRoughSurface,
        slopePercent: seg.entry.slopePercent,
        inclineWarning: seg.entry.inclineWarning,
        surface: surfaceTag,
        crossingType,
        kerb: kerbTag,
      });
    }
  }

  const smoothPercentage =
    totalDistanceMeters > 0
      ? Math.round((smoothMeters / totalDistanceMeters) * 100)
      : 100;

  const avoidedBarriers = options.avoidActiveBarriers
    ? activeReps
        .filter((rep) => {
          const nearChosenPath = coordinates.some(
            (c) => haversineMeters(c, rep.coordinates) < barrierRadiusMeters
          );
          if (nearChosenPath) return false;
          const corridorLen = Math.max(
            400,
            haversineMeters(fromCoords, toCoords) * 1.35
          );
          const distSum =
            haversineMeters(fromCoords, rep.coordinates) +
            haversineMeters(rep.coordinates, toCoords);
          return distSum <= corridorLen;
        })
        .map((r) => r.title)
    : [];

  const speedMetersPerMin =
    profileId === "e_wheelchair" ? 85 : profileId === "rollator" ? 55 : 65;

  return {
    fromName: meta?.fromName ?? startId,
    toName: meta?.toName ?? endId,
    profile: profileId,
    coordinates,
    steps: mergedSteps,
    totalDistanceMeters,
    estimatedMinutes: Math.max(
      1,
      Math.round(totalDistanceMeters / speedMetersPerMin)
    ),
    smoothPercentage,
    avoidedBarriers,
    graphSource: meta?.graphSource ?? "osm",
  };
}

const FALLBACK_GRAPH: StreetGraph = {
  source: "Fallback Trier Core Graph (OSM tags)",
  nodes: [
    { id: "porta-nigra", label: "Porta Nigra", lat: 49.7596, lng: 6.6441 },
    { id: "auslaenderbehoerde-trier", label: "Ausländerbehörde Trier", lat: 49.7615, lng: 6.6472 },
    { id: "trier-hauptbahnhof", label: "Trier Hauptbahnhof", lat: 49.7568, lng: 6.6524 },
    { id: "rathaus-trier", label: "Rathaus Trier", lat: 49.7501, lng: 6.6373 },
    { id: "klinikum-mutterhaus", label: "Klinikum Mutterhaus", lat: 49.7536, lng: 6.6345 },
    { id: "universitaet-trier", label: "Universität Trier", lat: 49.7469, lng: 6.6873 },
    { id: "simeon-mid", label: "Simeonstraße", lat: 49.7579, lng: 6.643 },
    { id: "hauptmarkt", label: "Hauptmarkt", lat: 49.7567, lng: 6.6414 },
    { id: "glockenstrasse", label: "Glockenstraße", lat: 49.7582, lng: 6.641 },
    { id: "nordallee-west", label: "Nordallee / Feldstraße", lat: 49.7572, lng: 6.6368 },
    { id: "kornmarkt", label: "Kornmarkt", lat: 49.7534, lng: 6.6388 },
    { id: "theodor-heuss", label: "Theodor-Heuss-Allee", lat: 49.7594, lng: 6.6494 },
    { id: "ostallee", label: "Ostallee / Kaiserthermen", lat: 49.7508, lng: 6.6462 },
    { id: "petrisberg", label: "Petrisberg / Sickingenstraße", lat: 49.7525, lng: 6.6665 },
  ],
  edges: [
    { from: "porta-nigra", to: "simeon-mid", name: "Simeonstraße", tags: { highway: "pedestrian", surface: "sett" } },
    { from: "simeon-mid", to: "hauptmarkt", name: "Simeonstraße", tags: { highway: "pedestrian", surface: "sett" } },
    { from: "hauptmarkt", to: "kornmarkt", name: "Fleischstraße", tags: { highway: "pedestrian", surface: "sett" } },
    { from: "porta-nigra", to: "glockenstrasse", name: "Glockenstraße", tags: { highway: "pedestrian", surface: "paving_stones" } },
    { from: "glockenstrasse", to: "nordallee-west", name: "Nordallee", tags: { highway: "footway", surface: "asphalt" } },
    { from: "glockenstrasse", to: "hauptmarkt", name: "Brotstraße", tags: { highway: "pedestrian", surface: "paving_stones" } },
    { from: "nordallee-west", to: "klinikum-mutterhaus", name: "Feldstraße", tags: { highway: "footway", surface: "asphalt" } },
    { from: "klinikum-mutterhaus", to: "rathaus-trier", name: "Am Augustinerhof", tags: { highway: "footway", surface: "paving_stones" } },
    { from: "kornmarkt", to: "rathaus-trier", name: "Stresemannstraße", tags: { highway: "footway", surface: "asphalt" } },
    { from: "kornmarkt", to: "klinikum-mutterhaus", name: "Metzelstraße", tags: { highway: "residential", surface: "asphalt" } },
    { from: "porta-nigra", to: "auslaenderbehoerde-trier", name: "Paulinstraße → Thyrsusstraße", tags: { highway: "footway", surface: "asphalt" } },
    { from: "auslaenderbehoerde-trier", to: "theodor-heuss", name: "Thyrsusstraße", tags: { highway: "footway", surface: "asphalt" } },
    { from: "porta-nigra", to: "theodor-heuss", name: "Theodor-Heuss-Allee", tags: { highway: "footway", surface: "asphalt", kerb: "lowered" } },
    { from: "theodor-heuss", to: "trier-hauptbahnhof", name: "Bahnhofsplatz", tags: { highway: "pedestrian", surface: "paving_stones", kerb: "flush" } },
    { from: "rathaus-trier", to: "ostallee", name: "Kaiserstraße", tags: { highway: "footway", surface: "asphalt" } },
    { from: "ostallee", to: "trier-hauptbahnhof", name: "Ostallee", tags: { highway: "footway", surface: "asphalt" } },
    { from: "trier-hauptbahnhof", to: "petrisberg", name: "Aveler Tal", tags: { highway: "footway", surface: "asphalt", incline: "5%" } },
    { from: "ostallee", to: "petrisberg", name: "Sickingenstraße", tags: { highway: "footway", surface: "asphalt", incline: "6%" } },
    { from: "petrisberg", to: "universitaet-trier", name: "Universitätsring", tags: { highway: "footway", surface: "asphalt", incline: "5%" } },
  ],
};

export function calculateAccessibleRoute(
  fromLoc: TrierLocation,
  toLoc: TrierLocation,
  activeBarriers: BarrierReport[],
  options: RouteOptions,
  precomputedOsmGraph?: StreetGraph | null
): ComputedRoute | null {
  if (fromLoc.id === toLoc.id) return null;

  if (precomputedOsmGraph && precomputedOsmGraph.nodes.length > 0) {
    const osmRoute = runAccessibleDijkstra(
      precomputedOsmGraph,
      fromLoc.coordinates,
      toLoc.coordinates,
      activeBarriers,
      options,
      {
        fromName: fromLoc.name,
        toName: toLoc.name,
        graphSource: "osm",
      }
    );
    if (osmRoute) return osmRoute;
  }

  return runAccessibleDijkstra(
    FALLBACK_GRAPH,
    fromLoc.coordinates,
    toLoc.coordinates,
    activeBarriers,
    options,
    {
      fromName: fromLoc.name,
      toName: toLoc.name,
      fromId: fromLoc.id,
      toId: toLoc.id,
      graphSource: "fallback",
    }
  );
}
