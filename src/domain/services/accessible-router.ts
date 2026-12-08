import type { Coordinates, TrierLocation } from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";

interface GraphNode {
  id: string;
  label: string;
  coords: Coordinates;
}

interface GraphEdge {
  from: string;
  to: string;
  streetName: string;
  isCobblestone: boolean;
  slopePercent: number;
}

export interface RouteOptions {
  avoidCobblestones: boolean;
  avoidActiveBarriers: boolean;
}

export interface RouteStep {
  streetName: string;
  distanceMeters: number;
  isCobblestone: boolean;
  slopePercent: number;
}

export interface ComputedRoute {
  fromName: string;
  toName: string;
  coordinates: Coordinates[];
  steps: RouteStep[];
  totalDistanceMeters: number;
  estimatedMinutes: number;
  smoothPercentage: number;
  avoidedBarriers: string[];
}

// Realistic Trier street intersection & landmark graph
const TRIER_NODES: GraphNode[] = [
  { id: "porta-nigra", label: "Porta Nigra", coords: { lat: 49.7596, lng: 6.6441 } },
  { id: "auslaenderbehoerde-trier", label: "Ausländerbehörde Trier", coords: { lat: 49.7615, lng: 6.6472 } },
  { id: "trier-hauptbahnhof", label: "Trier Hauptbahnhof", coords: { lat: 49.7568, lng: 6.6524 } },
  { id: "rathaus-trier", label: "Rathaus Trier", coords: { lat: 49.7501, lng: 6.6373 } },
  { id: "klinikum-mutterhaus", label: "Klinikum Mutterhaus", coords: { lat: 49.7536, lng: 6.6345 } },
  { id: "universitaet-trier", label: "Universität Trier", coords: { lat: 49.7469, lng: 6.6873 } },
  // Key street intersections for realistic routing & detours
  { id: "simeon-mid", label: "Simeonstraße", coords: { lat: 49.7579, lng: 6.643 } },
  { id: "hauptmarkt", label: "Hauptmarkt", coords: { lat: 49.7567, lng: 6.6414 } },
  { id: "glockenstrasse", label: "Glockenstraße", coords: { lat: 49.7582, lng: 6.641 } },
  { id: "nordallee-west", label: "Nordallee / Feldstraße", coords: { lat: 49.7572, lng: 6.6368 } },
  { id: "kornmarkt", label: "Kornmarkt", coords: { lat: 49.7534, lng: 6.6388 } },
  { id: "theodor-heuss", label: "Theodor-Heuss-Allee", coords: { lat: 49.7594, lng: 6.6494 } },
  { id: "ostallee", label: "Ostallee / Kaiserthermen", coords: { lat: 49.7508, lng: 6.6462 } },
  { id: "petrisberg", label: "Petrisberg / Sickingenstraße", coords: { lat: 49.7525, lng: 6.6665 } },
];

const TRIER_EDGES: GraphEdge[] = [
  // Historic center cobblestone axis (Simeonstraße -> Hauptmarkt)
  { from: "porta-nigra", to: "simeon-mid", streetName: "Simeonstraße (Nord)", isCobblestone: true, slopePercent: 1 },
  { from: "simeon-mid", to: "hauptmarkt", streetName: "Simeonstraße (Süd)", isCobblestone: true, slopePercent: 1 },
  { from: "hauptmarkt", to: "kornmarkt", streetName: "Fleischstraße", isCobblestone: true, slopePercent: 1 },
  // Smooth detour via Glockenstraße & Nordallee (avoids cobblestones & Simeonstraße construction!)
  { from: "porta-nigra", to: "glockenstrasse", streetName: "Glockenstraße (glatter Seitenweg)", isCobblestone: false, slopePercent: 1 },
  { from: "glockenstrasse", to: "nordallee-west", streetName: "Nordallee (Asphalt)", isCobblestone: false, slopePercent: 1 },
  { from: "glockenstrasse", to: "hauptmarkt", streetName: "Brotstraße / Seitenweg", isCobblestone: false, slopePercent: 1 },
  { from: "nordallee-west", to: "klinikum-mutterhaus", streetName: "Feldstraße (Asphalt)", isCobblestone: false, slopePercent: 2 },
  { from: "klinikum-mutterhaus", to: "rathaus-trier", streetName: "Feldstraße → Am Augustinerhof", isCobblestone: false, slopePercent: 2 },
  { from: "kornmarkt", to: "rathaus-trier", streetName: "Stresemannstraße", isCobblestone: false, slopePercent: 1 },
  { from: "kornmarkt", to: "klinikum-mutterhaus", streetName: "Metzelstraße", isCobblestone: false, slopePercent: 1 },
  // North-East axis (Porta Nigra <-> Ausländerbehörde <-> Hauptbahnhof)
  { from: "porta-nigra", to: "auslaenderbehoerde-trier", streetName: "Paulinstraße → Thyrsusstraße", isCobblestone: false, slopePercent: 1 },
  { from: "auslaenderbehoerde-trier", to: "theodor-heuss", streetName: "Thyrsusstraße → Theodor-Heuss-Allee", isCobblestone: false, slopePercent: 1 },
  { from: "porta-nigra", to: "theodor-heuss", streetName: "Theodor-Heuss-Allee (Asphalt)", isCobblestone: false, slopePercent: 1 },
  { from: "theodor-heuss", to: "trier-hauptbahnhof", streetName: "Bahnhofsplatz", isCobblestone: false, slopePercent: 1 },
  // South-East ring (Rathaus <-> Ostallee <-> Hauptbahnhof <-> Uni Trier)
  { from: "rathaus-trier", to: "ostallee", streetName: "Kaiserstraße (Asphalt)", isCobblestone: false, slopePercent: 2 },
  { from: "ostallee", to: "trier-hauptbahnhof", streetName: "Ostallee (ebener Gehweg)", isCobblestone: false, slopePercent: 2 },
  { from: "trier-hauptbahnhof", to: "petrisberg", streetName: "Kürenz / Aveler Tal (Busspur & Weg)", isCobblestone: false, slopePercent: 5 },
  { from: "ostallee", to: "petrisberg", streetName: "Sickingenstraße → Petrisberg", isCobblestone: false, slopePercent: 6 },
  { from: "petrisberg", to: "universitaet-trier", streetName: "Universitätsring (Campus I)", isCobblestone: false, slopePercent: 5 },
];

function haversineMeters(a: Coordinates, b: Coordinates): number {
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

function pointToSegmentDistanceMeters(
  p: Coordinates,
  a: Coordinates,
  b: Coordinates
): number {
  const mid: Coordinates = {
    lat: (a.lat + b.lat) / 2,
    lng: (a.lng + b.lng) / 2,
  };
  return Math.min(
    haversineMeters(p, a),
    haversineMeters(p, b),
    haversineMeters(p, mid)
  );
}

function findNearestNodeId(coords: Coordinates): string {
  let bestId = TRIER_NODES[0].id;
  let bestDist = Infinity;
  for (const node of TRIER_NODES) {
    const d = haversineMeters(coords, node.coords);
    if (d < bestDist) {
      bestDist = d;
      bestId = node.id;
    }
  }
  return bestId;
}

export function calculateAccessibleRoute(
  fromLoc: TrierLocation,
  toLoc: TrierLocation,
  activeBarriers: BarrierReport[],
  options: RouteOptions
): ComputedRoute | null {
  if (fromLoc.id === toLoc.id) return null;

  const nodeMap = new Map<string, GraphNode>(TRIER_NODES.map((n) => [n.id, n]));
  const startId = nodeMap.has(fromLoc.id)
    ? fromLoc.id
    : findNearestNodeId(fromLoc.coordinates);
  const endId = nodeMap.has(toLoc.id)
    ? toLoc.id
    : findNearestNodeId(toLoc.coordinates);

  // Build bidirectional adjacency list with dynamic accessibility cost
  const adj = new Map<
    string,
    {
      to: string;
      edge: GraphEdge;
      distance: number;
      cost: number;
      blockingBarriers: string[];
    }[]
  >();

  for (const n of TRIER_NODES) adj.set(n.id, []);

  for (const edge of TRIER_EDGES) {
    const nA = nodeMap.get(edge.from);
    const nB = nodeMap.get(edge.to);
    if (!nA || !nB) continue;

    const dist = Math.max(80, haversineMeters(nA.coords, nB.coords));
    let cost = dist;

    if (options.avoidCobblestones && edge.isCobblestone) {
      cost *= 4.8;
    }

    const blockingBarriers: string[] = [];
    if (options.avoidActiveBarriers) {
      for (const rep of activeBarriers) {
        if (rep.status !== "active") continue;
        const prox = pointToSegmentDistanceMeters(
          rep.coordinates,
          nA.coords,
          nB.coords
        );
        if (prox < 110) {
          blockingBarriers.push(rep.title);
          cost += rep.severity === "critical" ? 6500 : 4200;
        }
      }
    }

    adj.get(edge.from)?.push({
      to: edge.to,
      edge,
      distance: dist,
      cost,
      blockingBarriers,
    });
    adj.get(edge.to)?.push({
      to: edge.from,
      edge,
      distance: dist,
      cost,
      blockingBarriers,
    });
  }

  // Dijkstra shortest-cost path
  const distCost = new Map<string, number>();
  const prev = new Map<
    string,
    { nodeId: string; edge: GraphEdge; distance: number }
  >();
  const unvisited = new Set<string>(TRIER_NODES.map((n) => n.id));

  for (const n of TRIER_NODES) distCost.set(n.id, Infinity);
  distCost.set(startId, 0);

  while (unvisited.size > 0) {
    let curr: string | null = null;
    let currBest = Infinity;
    for (const id of unvisited) {
      const d = distCost.get(id) ?? Infinity;
      if (d < currBest) {
        currBest = d;
        curr = id;
      }
    }
    if (!curr || curr === endId) break;
    unvisited.delete(curr);

    for (const neighbor of adj.get(curr) ?? []) {
      if (!unvisited.has(neighbor.to)) continue;
      const alt = currBest + neighbor.cost;
      if (alt < (distCost.get(neighbor.to) ?? Infinity)) {
        distCost.set(neighbor.to, alt);
        prev.set(neighbor.to, {
          nodeId: curr,
          edge: neighbor.edge,
          distance: neighbor.distance,
        });
      }
    }
  }

  // Reconstruct path
  const pathNodeIds: string[] = [];
  const steps: RouteStep[] = [];
  let cursor: string | undefined = endId;

  while (cursor) {
    pathNodeIds.unshift(cursor);
    const p = prev.get(cursor);
    if (!p) break;
    steps.unshift({
      streetName: p.edge.streetName,
      distanceMeters: p.distance,
      isCobblestone: p.edge.isCobblestone,
      slopePercent: p.edge.slopePercent,
    });
    cursor = p.nodeId;
  }

  const coordinates: Coordinates[] = pathNodeIds
    .map((id) => nodeMap.get(id)?.coords)
    .filter((c): c is Coordinates => Boolean(c));

  if (coordinates.length < 2) {
    coordinates.push(fromLoc.coordinates, toLoc.coordinates);
  }

  const totalDistanceMeters = steps.reduce((sum, s) => sum + s.distanceMeters, 0);
  const smoothMeters = steps
    .filter((s) => !s.isCobblestone)
    .reduce((sum, s) => sum + s.distanceMeters, 0);
  const smoothPercentage =
    totalDistanceMeters > 0
      ? Math.round((smoothMeters / totalDistanceMeters) * 100)
      : 100;

  // Determine which active barriers were successfully avoided by detouring
  const avoidedBarriers = options.avoidActiveBarriers
    ? activeBarriers
        .filter((rep) => {
          if (rep.status !== "active") return false;
          const nearRoute = coordinates.some(
            (c) => haversineMeters(c, rep.coordinates) < 95
          );
          return !nearRoute;
        })
        .map((r) => r.title)
    : [];

  return {
    fromName: fromLoc.name,
    toName: toLoc.name,
    coordinates,
    steps,
    totalDistanceMeters,
    estimatedMinutes: Math.max(2, Math.round(totalDistanceMeters / 65)),
    smoothPercentage,
    avoidedBarriers,
  };
}
