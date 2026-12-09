export interface NominatimSearchResult {
  id: string;
  displayName: string;
  lat: number;
  lng: number;
}

let lastClientRequestAt = 0;

/**
 * Search Trier addresses via OpenStreetMap Nominatim (proxied through /api/nominatim)
 * enforcing a strict 1 request/second rate limit.
 */
export async function searchTrierAddresses(
  query: string,
  signal?: AbortSignal
): Promise<NominatimSearchResult[]> {
  const cleaned = query.trim();
  if (cleaned.length < 2) return [];

  const now = Date.now();
  const remaining = 1000 - (now - lastClientRequestAt);
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
  if (signal?.aborted) return [];
  lastClientRequestAt = Date.now();

  const res = await fetch(
    `/api/nominatim?q=${encodeURIComponent(cleaned)}`,
    { signal }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: NominatimSearchResult[] };
  return Array.isArray(data.results) ? data.results : [];
}
