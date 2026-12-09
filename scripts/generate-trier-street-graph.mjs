import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, "../public/data/trier-street-graph.json");

// Covers Central Trier (Porta Nigra, Altstadt, Rathaus, Klinikum, Hbf, Ausländerbehörde)
// and extends east across Petrisberg / Tarforst to Universität Trier (6.6873)
const GRAPH_BBOX = "49.743,6.628,49.766,6.693";

const ENDPOINTS = [
  "https://overpass.openstreetmap.fr/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

async function fetchOverpass(query) {
  for (const url of ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          "User-Agent": "BarrierefreiesTrier-GraphBuilder/0.2",
        },
        body: "data=" + encodeURIComponent(query.trim()),
      });
      const text = await res.text();
      if (res.ok && text.trim().startsWith("{")) {
        console.log("Fetched street network from:", url);
        return JSON.parse(text);
      }
    } catch (err) {
      console.warn("Mirror failed:", url, err.message);
    }
  }
  throw new Error("All Overpass mirrors failed while building street graph");
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const r1 = (lat1 * Math.PI) / 180;
  const r2 = (lat2 * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(r1) * Math.cos(r2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function round5(n) {
  return Math.round(n * 100000) / 100000;
}

function pickWorstKerb(a, b) {
  const rank = (k) => {
    if (!k) return 0;
    if (k === "raised" || k === "yes") return 3;
    if (k === "regular") return 2;
    if (k === "lowered" || k === "flush" || k === "no") return 1;
    return 0;
  };
  return rank(b) > rank(a) ? b : a;
}

async function main() {
  const query = `
[out:json][timeout:40];
(
  way["highway"~"^(footway|pedestrian|path|living_street|residential|service|steps|crossing|unclassified|tertiary|secondary|primary|cycleway)$"](${GRAPH_BBOX});
);
(._;>;);
out body;
`;

  const data = await fetchOverpass(query);
  const elements = data.elements ?? [];

  const rawNodes = new Map();
  const rawWays = [];

  for (const el of elements) {
    if (el.type === "node" && typeof el.lat === "number" && typeof el.lon === "number") {
      rawNodes.set(el.id, el);
    } else if (el.type === "way" && Array.isArray(el.nodes) && el.nodes.length >= 2) {
      const tags = el.tags ?? {};
      // Exclude ways explicitly forbidden to pedestrians or parking-lot/garage aisles
      if (
        tags.foot === "no" ||
        tags.access === "private" ||
        tags.access === "no" ||
        (tags.highway === "service" &&
          (tags.service === "parking_aisle" ||
            tags.service === "driveway" ||
            tags.service === "alley"))
      ) {
        continue;
      }
      // For cycleways, only include shared foot/cycle paths
      if (
        tags.highway === "cycleway" &&
        tags.foot !== "yes" &&
        tags.foot !== "designated" &&
        tags.segregated === undefined
      ) {
        continue;
      }
      rawWays.push(el);
    }
  }

  // Count node usage across ways to identify topological intersections
  const nodeUsage = new Map();
  for (const way of rawWays) {
    for (let i = 0; i < way.nodes.length; i++) {
      const nid = way.nodes[i];
      const isEndpoint = i === 0 || i === way.nodes.length - 1;
      nodeUsage.set(nid, (nodeUsage.get(nid) ?? 0) + (isEndpoint ? 2 : 1));
    }
  }

  const graphNodesMap = new Map();
  const ensureGraphNode = (nid) => {
    const key = String(nid);
    if (!graphNodesMap.has(key)) {
      const n = rawNodes.get(nid);
      if (!n) return null;
      graphNodesMap.set(key, {
        id: key,
        lat: round5(n.lat),
        lng: round5(n.lon),
      });
    }
    return key;
  };

  const rawEdges = [];

  for (const way of rawWays) {
    const tags = way.tags ?? {};
    const highway = tags.highway;
    const streetName =
      tags.name ||
      tags["addr:street"] ||
      (highway === "steps"
        ? "Treppe"
        : highway === "pedestrian"
          ? "Fußgängerzone"
          : highway === "crossing" || tags.footway === "crossing"
            ? "Querung / Überweg"
            : highway === "path"
              ? "Weg"
              : "Gehweg");

    let segStartIdx = 0;
    for (let i = 1; i < way.nodes.length; i++) {
      const nid = way.nodes[i];
      const isEnd = i === way.nodes.length - 1;
      const isIntersection = (nodeUsage.get(nid) ?? 0) > 1;

      if (isEnd || isIntersection) {
        const fromNid = way.nodes[segStartIdx];
        const toNid = nid;
        if (fromNid !== toNid) {
          const fromKey = ensureGraphNode(fromNid);
          const toKey = ensureGraphNode(toNid);
          if (fromKey && toKey) {
            let dist = 0;
            let segKerb = tags.kerb;
            const pts = [];

            for (let k = segStartIdx; k <= i; k++) {
              const cur = rawNodes.get(way.nodes[k]);
              if (!cur) continue;
              if (cur.tags?.kerb) {
                segKerb = pickWorstKerb(segKerb, cur.tags.kerb);
              }
              if (k > segStartIdx) {
                const prev = rawNodes.get(way.nodes[k - 1]);
                if (prev) {
                  dist += haversineMeters(prev.lat, prev.lon, cur.lat, cur.lon);
                }
              }
              if (k > segStartIdx && k < i) {
                pts.push([round5(cur.lat), round5(cur.lon)]);
              }
            }

            const edgeTags = {};
            if (highway) edgeTags.highway = highway;
            if (tags.footway === "crossing" && highway === "footway") {
              edgeTags.highway = "crossing";
            }
            if (tags.surface) edgeTags.surface = tags.surface;
            if (tags.smoothness) edgeTags.smoothness = tags.smoothness;
            if (tags.incline) edgeTags.incline = tags.incline;
            if (segKerb) edgeTags.kerb = segKerb;
            if (tags.step_count) edgeTags.steps = tags.step_count;
            if (tags.wheelchair) edgeTags.wheelchair = tags.wheelchair;
            if (tags.width) edgeTags.width = tags.width;

            const edge = {
              from: fromKey,
              to: toKey,
              dist: Math.max(1, Math.round(dist)),
              tags: edgeTags,
            };
            if (streetName && streetName !== "Gehweg") {
              edge.name = streetName;
            }
            if (pts.length > 0) {
              // Subsample dense curve geometry points (keep every point > 8m apart)
              const compactPts = [];
              let lastPt = [rawNodes.get(fromNid).lat, rawNodes.get(fromNid).lon];
              for (const pt of pts) {
                if (haversineMeters(lastPt[0], lastPt[1], pt[0], pt[1]) >= 8) {
                  compactPts.push(pt);
                  lastPt = pt;
                }
              }
              if (compactPts.length > 0) {
                edge.pts = compactPts;
              }
            }
            rawEdges.push(edge);
          }
        }
        segStartIdx = i;
      }
    }
  }

  // Keep largest wheelchair-passable connected component for snapping reliability,
  // while still retaining adjacent `steps` / `wheelchair=no` edges touching it so
  // the router actively evaluates and avoids them.
  const passableAdj = new Map();
  for (const e of rawEdges) {
    const isImpassable =
      e.tags.highway === "steps" ||
      e.tags.wheelchair === "no" ||
      (e.tags.steps && e.tags.steps !== "no" && Number(e.tags.steps) > 0);
    if (isImpassable) continue;
    if (!passableAdj.has(e.from)) passableAdj.set(e.from, []);
    if (!passableAdj.has(e.to)) passableAdj.set(e.to, []);
    passableAdj.get(e.from).push(e.to);
    passableAdj.get(e.to).push(e.from);
  }

  const visited = new Set();
  let largestComponent = new Set();
  for (const nid of passableAdj.keys()) {
    if (visited.has(nid)) continue;
    const comp = new Set();
    const queue = [nid];
    visited.add(nid);
    while (queue.length > 0) {
      const cur = queue.pop();
      comp.add(cur);
      for (const nxt of passableAdj.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    if (comp.size > largestComponent.size) {
      largestComponent = comp;
    }
  }

  // Retain edges where both endpoints belong to largestComponent OR where an impassable
  // edge connects two nodes in largestComponent
  const keptNodeIds = new Set(largestComponent);
  const keptEdges = rawEdges.filter((e) => {
    if (largestComponent.has(e.from) && largestComponent.has(e.to)) {
      return true;
    }
    const isImpassable =
      e.tags.highway === "steps" || e.tags.wheelchair === "no";
    if (isImpassable && (largestComponent.has(e.from) || largestComponent.has(e.to))) {
      keptNodeIds.add(e.from);
      keptNodeIds.add(e.to);
      return true;
    }
    return false;
  });

  const keptNodes = [];
  for (const nid of keptNodeIds) {
    const node = graphNodesMap.get(nid);
    if (node) {
      keptNodes.push({
        id: node.id,
        lat: node.lat,
        lng: node.lng,
        ...(largestComponent.has(nid) ? {} : { snap: false }),
      });
    }
  }

  const surfaceCounts = {};
  let stepsCount = 0;
  let kerbCount = 0;
  for (const e of keptEdges) {
    if (e.tags.surface) {
      surfaceCounts[e.tags.surface] = (surfaceCounts[e.tags.surface] ?? 0) + 1;
    }
    if (e.tags.highway === "steps") stepsCount++;
    if (e.tags.kerb) kerbCount++;
  }

  const output = {
    source: "OpenStreetMap contributors (ODbL)",
    generatedAt: new Date().toISOString(),
    bbox: GRAPH_BBOX,
    nodes: keptNodes,
    edges: keptEdges,
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  const serialized = JSON.stringify(output);
  await fs.writeFile(OUT_FILE, serialized, "utf8");

  console.log("Saved street graph:", OUT_FILE);
  console.log(
    `Nodes: ${keptNodes.length}, Edges: ${keptEdges.length}, Size: ${(serialized.length / 1024).toFixed(1)} KB`
  );
  console.log("Steps edges:", stepsCount, "Kerb-tagged edges:", kerbCount);
  console.log("Top surfaces:", Object.entries(surfaceCounts).sort((a, b) => b[1] - a[1]).slice(0, 10));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
