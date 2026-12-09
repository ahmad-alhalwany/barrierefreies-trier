import { NextResponse } from "next/server";
import { fetchOverpassJson } from "@/data/osm/overpass-client";
import {
  buildTrierAccessiblePlacesQuery,
  mapOverpassResponseToLocations,
} from "@/data/osm/overpass-places";

export const revalidate = 86400; // 24h server cache

export async function GET() {
  try {
    const query = buildTrierAccessiblePlacesQuery();
    const data = await fetchOverpassJson(query, 18_000);
    const places = mapOverpassResponseToLocations(data.elements ?? []);

    return NextResponse.json({
      source: "overpass",
      count: places.length,
      places,
    });
  } catch (err) {
    return NextResponse.json(
      {
        source: "error",
        message: err instanceof Error ? err.message : "Overpass unavailable",
        places: [],
      },
      { status: 503 }
    );
  }
}
