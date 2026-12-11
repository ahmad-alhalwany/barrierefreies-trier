import { NextResponse } from "next/server";
import { fetchOverpassJson } from "@/data/osm/overpass-client";

export interface OsmPoi {
  id: string;
  kind: "toilet" | "parking";
  name: string;
  lat: number;
  lng: number;
  note?: string;
  osmUrl?: string;
}

// Verified Trier fallback POIs in case Overpass API is temporarily busy or offline
const FALLBACK_TRIER_OSM_POIS: OsmPoi[] = [
  {
    id: "osm-wc-porta",
    kind: "toilet",
    name: "Barrierefreies WC – Tourist-Info Porta Nigra",
    lat: 49.7594,
    lng: 6.6446,
    note: "Euro-Schlüssel / ebenerdig",
  },
  {
    id: "osm-wc-kornmarkt",
    kind: "toilet",
    name: "Öffentliches barrierefreies WC – Kornmarkt",
    lat: 49.7535,
    lng: 6.6391,
    note: "Rollstuhlgerecht (Innenstadt)",
  },
  {
    id: "osm-wc-viehmarkt",
    kind: "toilet",
    name: "Barrierefreies WC – Viehmarktplatz",
    lat: 49.7514,
    lng: 6.6382,
    note: "Stufenlos erreichbar",
  },
  {
    id: "osm-wc-hbf",
    kind: "toilet",
    name: "Barrierefreies WC – Trier Hauptbahnhof",
    lat: 49.7566,
    lng: 6.6522,
    note: "Bahnhofshalle Erdgeschoss",
  },
  {
    id: "osm-p-viehmarkt",
    kind: "parking",
    name: "Behindertenparkplatz – Viehmarkt / Rathaus",
    lat: 49.7506,
    lng: 6.6378,
    note: "Parkhaus & Stellplätze nahe Rathaus",
  },
  {
    id: "osm-p-porta",
    kind: "parking",
    name: "Behindertenparkplatz – Nordallee / Porta Nigra",
    lat: 49.7604,
    lng: 6.6427,
    note: "Direkt an der Fußgängerzone",
  },
  {
    id: "osm-p-klinikum",
    kind: "parking",
    name: "Behindertenparkplätze – Klinikum Mutterhaus",
    lat: 49.7539,
    lng: 6.6341,
    note: "Direkt am Haupteingang Feldstraße",
  },
  {
    id: "osm-p-hbf",
    kind: "parking",
    name: "Behindertenparkplatz – Bahnhofsplatz Trier",
    lat: 49.7572,
    lng: 6.6518,
    note: "Kurzzeit- & Behindertenstellplätze",
  },
];

export async function GET() {
  try {
    const query = `
      [out:json][timeout:25];
      area["name"="Trier"]["boundary"="administrative"]["admin_level"="6"]->.trier;
      (
        node["amenity"="toilets"]["wheelchair"="yes"](area.trier);
        node["amenity"="parking"]["capacity:disabled"](area.trier);
        way["amenity"="parking"]["capacity:disabled"](area.trier);
      );
      out center 40;
    `;

    const data = await fetchOverpassJson(query, 12_000);

    const parsed: OsmPoi[] = (data.elements ?? [])
      .map((el): OsmPoi | null => {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (typeof lat !== "number" || typeof lng !== "number") return null;

        const tags = el.tags ?? {};
        const isToilet = tags.amenity === "toilets";
        const defaultName = isToilet
          ? "Barrierefreies WC (OSM)"
          : "Behindertenparkplatz (OSM)";
        const note = isToilet
          ? tags.fee === "no"
            ? "Kostenlos • Rollstuhlgerecht"
            : "Rollstuhlgerecht (OpenStreetMap)"
          : tags["capacity:disabled"]
            ? `Stellplätze: ${tags["capacity:disabled"]}`
            : "Behindertenparkplatz (OpenStreetMap)";

        return {
          id: `osm-${el.type}-${el.id}`,
          kind: isToilet ? "toilet" : "parking",
          name: tags.name || defaultName,
          lat,
          lng,
          note,
          osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
        };
      })
      .filter((p): p is OsmPoi => p !== null);

    if (parsed.length === 0) {
      return NextResponse.json({
        source: "fallback",
        pois: FALLBACK_TRIER_OSM_POIS,
      });
    }

    return NextResponse.json({
      source: "overpass",
      pois: parsed,
    });
  } catch {
    return NextResponse.json({
      source: "fallback",
      pois: FALLBACK_TRIER_OSM_POIS,
    });
  }
}
