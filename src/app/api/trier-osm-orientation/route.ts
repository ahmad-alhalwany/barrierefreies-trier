import { NextResponse } from "next/server";
import { fetchOverpassJson } from "@/data/osm/overpass-client";
import {
  buildTrierOrientationQuery,
  mapOverpassResponseToOrientation,
} from "@/data/osm/overpass-orientation";

export const revalidate = 86400; // 24h server cache

export async function GET() {
  try {
    const query = buildTrierOrientationQuery();
    const data = await fetchOverpassJson(query, 16_000);
    const features = mapOverpassResponseToOrientation(data.elements ?? []);

    return NextResponse.json({
      source: "overpass",
      count: features.length,
      features,
    });
  } catch (err) {
    return NextResponse.json(
      {
        source: "error",
        message: err instanceof Error ? err.message : "Overpass unavailable",
        features: [],
      },
      { status: 503 }
    );
  }
}
