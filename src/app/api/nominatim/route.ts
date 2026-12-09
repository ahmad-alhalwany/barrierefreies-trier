import { NextResponse } from "next/server";

let lastNominatimCallMs = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (q.length < 2) {
    return NextResponse.json({ results: [] }, { status: 200 });
  }

  // Enforce Nominatim 1 request / second policy on the server
  const now = Date.now();
  const waitMs = 1000 - (now - lastNominatimCallMs);
  if (waitMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
  lastNominatimCallMs = Date.now();

  try {
    const params = new URLSearchParams({
      q: q.toLowerCase().includes("trier") ? q : `${q}, Trier`,
      format: "jsonv2",
      limit: "6",
      countrycodes: "de",
      viewbox: "6.54,49.81,6.76,49.69",
      bounded: "1",
      addressdetails: "1",
    });

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      {
        headers: {
          "User-Agent":
            "Barrierefreies-Trier/1.0 (https://github.com/ahmad-alhalwany/barrierefreies-trier)",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { results: [], error: `Nominatim HTTP ${res.status}` },
        { status: 502 }
      );
    }

    const raw = (await res.json()) as Array<{
      place_id: number;
      display_name: string;
      lat: string;
      lon: string;
    }>;

    const results = raw
      .map((item) => ({
        id: `nom-${item.place_id}`,
        displayName: item.display_name,
        lat: Number(item.lat),
        lng: Number(item.lon),
      }))
      .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng));

    return NextResponse.json({
      results,
      attribution: "© OpenStreetMap contributors (Nominatim)",
    });
  } catch {
    return NextResponse.json(
      { results: [], error: "Nominatim request failed" },
      { status: 502 }
    );
  }
}
