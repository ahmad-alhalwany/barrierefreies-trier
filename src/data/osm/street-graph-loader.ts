import type { StreetGraph } from "@/domain/services/accessible-router";

let memoryGraph: StreetGraph | null = null;
let inflightPromise: Promise<StreetGraph | null> | null = null;

/**
 * Lazily loads the precomputed OpenStreetMap street graph for Trier
 * (`/data/trier-street-graph.json`) after first paint and caches it in memory.
 */
export async function loadTrierStreetGraph(): Promise<StreetGraph | null> {
  if (memoryGraph) return memoryGraph;
  if (inflightPromise) return inflightPromise;

  inflightPromise = fetch("/data/trier-street-graph.json", {
    cache: "force-cache",
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const json = (await res.json()) as StreetGraph;
      if (Array.isArray(json.nodes) && Array.isArray(json.edges)) {
        memoryGraph = json;
        return json;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}
