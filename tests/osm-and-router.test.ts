import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { mapOverpassElementToOrientation } from "@/data/osm/overpass-orientation";
import {
  buildTrierAccessiblePlacesQuery,
  isUsefulNamedOsmPlace,
  mapOverpassElementToLocation,
} from "@/data/osm/overpass-places";
import {
  computeEdgeAccessibilityWeight,
  ROUTER_PROFILE_LIMITS,
  runAccessibleDijkstra,
  type StreetGraph,
} from "@/domain/services/accessible-router";

describe("Overpass -> TrierLocation mapping", () => {
  it("maps wheelchair=yes node with optional accessibility tags", () => {
    const mapped = mapOverpassElementToLocation({
      type: "node",
      id: 130368116,
      lat: 49.75978,
      lon: 6.64356,
      tags: {
        name: "Stadtmuseum Simeonstift",
        tourism: "museum",
        wheelchair: "yes",
        "wheelchair:description:de": "Aufzug zu allen Etagen vorhanden",
        "toilets:wheelchair": "yes",
        entrance: "main",
        step_count: "0",
        "door:width": "1.10 m",
        "ramp:wheelchair": "yes",
        website: "https://museum-trier.de/",
        "addr:street": "Simeonstraße",
        "addr:housenumber": "60",
        "addr:postcode": "54290",
        "addr:city": "Trier",
      },
    });

    expect(mapped).not.toBeNull();
    expect(mapped?.id).toBe("osm-node-130368116");
    expect(mapped?.dataSource).toBe("osm");
    expect(mapped?.category).toBe("Kultur");
    expect(mapped?.accessibilityScore).toBe(5);
    expect(mapped?.hasAccessibleRestroom).toBe(true);
    expect(mapped?.hasWheelchairRamp).toBe(true);
    expect(mapped?.address).toBe("Simeonstraße 60, 54290 Trier");
    expect(mapped?.osmMeta).toEqual({
      osmType: "node",
      osmId: 130368116,
      osmUrl: "https://www.openstreetmap.org/node/130368116",
      wheelchair: "yes",
      rawCategory: "tourism=museum",
      wheelchairDescription: "Aufzug zu allen Etagen vorhanden",
      toiletsWheelchair: "yes",
      entrance: "main",
      stepCount: 0,
      doorWidth: "1.10 m",
      ramp: undefined,
      rampWheelchair: "yes",
      automaticDoor: undefined,
      elevator: undefined,
      euroKey: undefined,
      website: "https://museum-trier.de/",
    });
  });

  it("reads automatic_door and centralkey (Euroschlüssel) when tagged", () => {
    const mapped = mapOverpassElementToLocation({
      type: "node",
      id: 424242,
      lat: 49.756,
      lon: 6.642,
      tags: {
        name: "Bürgeramt Test",
        amenity: "townhall",
        wheelchair: "yes",
        automatic_door: "yes",
        centralkey: "yes",
        elevator: "yes",
      },
    });

    expect(mapped?.osmMeta?.automaticDoor).toBe("yes");
    expect(mapped?.osmMeta?.euroKey).toBe("yes");
    expect(mapped?.osmMeta?.elevator).toBe("yes");
  });

  it("maps wheelchair=limited way using out center coordinates", () => {
    const mapped = mapOverpassElementToLocation({
      type: "way",
      id: 55443322,
      center: { lat: 49.7529, lon: 6.6389 },
      tags: {
        name: "Café am Markt",
        amenity: "cafe",
        wheelchair: "limited",
        "wheelchair:description": "Eine kleine Stufe am Eingang",
        step_count: "1",
      },
    });

    expect(mapped).not.toBeNull();
    expect(mapped?.id).toBe("osm-way-55443322");
    expect(mapped?.coordinates).toEqual({ lat: 49.7529, lng: 6.6389 });
    expect(mapped?.accessibilityScore).toBe(3);
    expect(mapped?.osmMeta?.wheelchair).toBe("limited");
    expect(mapped?.osmMeta?.osmUrl).toBe(
      "https://www.openstreetmap.org/way/55443322"
    );
    expect(mapped?.osmMeta?.stepCount).toBe(1);
  });

  it("maps wheelchair=no and does not invent missing optional tags", () => {
    const mapped = mapOverpassElementToLocation({
      type: "node",
      id: 998877,
      lat: 49.755,
      lon: 6.641,
      tags: {
        name: "Bäckerei Test",
        wheelchair: "no",
        shop: "bakery",
      },
    });

    expect(mapped).not.toBeNull();
    expect(mapped?.name).toBe("Bäckerei Test");
    expect(mapped?.accessibilityScore).toBe(1);
    expect(mapped?.osmMeta?.wheelchair).toBe("no");
    expect(mapped?.address).toBe("");
    expect(mapped?.entrancePreview).toBeUndefined();
    expect(mapped?.osmMeta?.wheelchairDescription).toBeUndefined();
    expect(mapped?.osmMeta?.toiletsWheelchair).toBeUndefined();
    expect(mapped?.osmMeta?.doorWidth).toBeUndefined();
    expect(mapped?.osmMeta?.stepCount).toBeUndefined();
    expect(mapped?.osmMeta?.website).toBeUndefined();
  });

  it("skips nameless objects and clutter categories", () => {
    expect(
      mapOverpassElementToLocation({
        type: "node",
        id: 11,
        lat: 49.755,
        lon: 6.641,
        tags: { wheelchair: "yes", amenity: "bench" },
      })
    ).toBeNull();

    expect(
      mapOverpassElementToLocation({
        type: "node",
        id: 12,
        lat: 49.755,
        lon: 6.641,
        tags: { wheelchair: "yes", tourism: "artwork", name: "Statue" },
      })
    ).toBeNull();

    expect(
      mapOverpassElementToLocation({
        type: "node",
        id: 13,
        lat: 49.755,
        lon: 6.641,
        tags: { wheelchair: "yes", shop: "bakery" },
      })
    ).toBeNull();

    expect(
      isUsefulNamedOsmPlace({
        name: "Apotheke Porta",
        amenity: "pharmacy",
        wheelchair: "yes",
      })
    ).toBe(true);
  });

  it("builds Overpass query against Trier admin area, not a bbox", () => {
    const q = buildTrierAccessiblePlacesQuery();
    expect(q).toContain('area["name"="Trier"]');
    expect(q).toContain('admin_level"="6"');
    expect(q).toContain("(area.trier)");
    expect(q).not.toMatch(/49\.720,6\.590/);
  });

  it("rejects elements without valid wheelchair tag or pure highway ways", () => {
    expect(
      mapOverpassElementToLocation({
        type: "node",
        id: 1,
        lat: 49.75,
        lon: 6.64,
        tags: { name: "Ohne Tag" },
      })
    ).toBeNull();

    expect(
      mapOverpassElementToLocation({
        type: "way",
        id: 2,
        center: { lat: 49.75, lon: 6.64 },
        tags: { highway: "footway", wheelchair: "yes" },
      })
    ).toBeNull();
  });

  it("maps orientation crossings and acoustic signals", () => {
    const crossing = mapOverpassElementToOrientation({
      type: "node",
      id: 31941861,
      lat: 49.7666,
      lon: 6.6288,
      tags: { highway: "crossing", tactile_paving: "yes" },
    });
    expect(crossing?.kind).toBe("tactile_crossing");
    expect(crossing?.tactilePaving).toBe(true);

    const signal = mapOverpassElementToOrientation({
      type: "node",
      id: 206256476,
      lat: 49.7505,
      lon: 6.6312,
      tags: {
        highway: "crossing",
        "traffic_signals:sound": "yes",
        "traffic_signals:vibration": "yes",
      },
    });
    expect(signal?.kind).toBe("acoustic_signal");
    expect(signal?.soundSignal).toBe(true);
    expect(signal?.vibrationSignal).toBe(true);
  });
});

describe("computeEdgeAccessibilityWeight", () => {
  const defaultOpts = { avoidCobblestones: true, avoidActiveBarriers: true };

  it("heavily penalizes cobblestone, sett, gravel, and grass surfaces", () => {
    const smooth = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt" },
      defaultOpts
    );
    const cobble = computeEdgeAccessibilityWeight(
      100,
      { highway: "pedestrian", surface: "cobblestone" },
      defaultOpts
    );
    const sett = computeEdgeAccessibilityWeight(
      100,
      { highway: "pedestrian", surface: "sett" },
      defaultOpts
    );
    const gravel = computeEdgeAccessibilityWeight(
      100,
      { highway: "path", surface: "gravel" },
      defaultOpts
    );

    expect(smooth.cost).toBe(100);
    expect(smooth.isRoughSurface).toBe(false);
    expect(smooth.isConfirmedSmooth).toBe(true);
    expect(smooth.surfaceUnknown).toBe(false);

    expect(cobble.isRoughSurface).toBe(true);
    expect(cobble.cost).toBeGreaterThan(400);
    expect(sett.cost).toBeGreaterThan(400);
    expect(gravel.cost).toBeGreaterThan(400);
  });

  it("does not treat missing surface or incline tags as confirmed accessible", () => {
    const unknown = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway" },
      defaultOpts
    );
    expect(unknown.surfaceUnknown).toBe(true);
    expect(unknown.inclineUnknown).toBe(true);
    expect(unknown.isConfirmedSmooth).toBe(false);
    expect(unknown.impassable).toBe(false);
    // Unknown is traversable but not claimed as smooth/flat
    expect(unknown.slopePercent).toBe(0);
  });

  it("marks highway=steps and wheelchair=no as impassable", () => {
    const stepsWay = computeEdgeAccessibilityWeight(
      50,
      { highway: "steps" },
      defaultOpts
    );
    const wheelchairNo = computeEdgeAccessibilityWeight(
      50,
      { highway: "footway", wheelchair: "no" },
      defaultOpts
    );

    expect(stepsWay.impassable).toBe(true);
    expect(stepsWay.cost).toBe(Number.POSITIVE_INFINITY);
    expect(wheelchairNo.impassable).toBe(true);
    expect(wheelchairNo.cost).toBe(Number.POSITIVE_INFINITY);
  });

  it("penalizes raised kerbs while keeping lowered and flush kerbs penalty-free", () => {
    const lowered = computeEdgeAccessibilityWeight(
      20,
      { highway: "crossing", surface: "asphalt", kerb: "lowered" },
      defaultOpts
    );
    const flush = computeEdgeAccessibilityWeight(
      20,
      { highway: "crossing", surface: "asphalt", kerb: "flush" },
      defaultOpts
    );
    const raised = computeEdgeAccessibilityWeight(
      20,
      { highway: "crossing", surface: "asphalt", kerb: "raised" },
      defaultOpts
    );

    expect(lowered.cost).toBe(20);
    expect(flush.cost).toBe(20);
    expect(raised.cost).toBeGreaterThan(100);
  });

  it("penalizes inclines above 6% and poor smoothness", () => {
    const gentle = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", incline: "4%" },
      defaultOpts
    );
    const steep = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", incline: "9%" },
      defaultOpts
    );
    const badSmoothness = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", smoothness: "bad" },
      defaultOpts
    );

    expect(gentle.cost).toBe(100);
    expect(steep.slopePercent).toBe(9);
    expect(steep.cost).toBeGreaterThan(200);
    expect(badSmoothness.isRoughSurface).toBe(true);
    expect(badSmoothness.cost).toBeGreaterThan(200);
  });

  it("applies distinct incline, kerb, and width limits per mobility profile", () => {
    expect(ROUTER_PROFILE_LIMITS.manual_wheelchair.maxInclinePercent).toBe(6);
    expect(ROUTER_PROFILE_LIMITS.e_wheelchair.maxInclinePercent).toBe(10);
    expect(ROUTER_PROFILE_LIMITS.manual_wheelchair.maxKerbCm).toBe(3);
    expect(ROUTER_PROFILE_LIMITS.manual_wheelchair.minWidthCm).toBe(90);
    expect(ROUTER_PROFILE_LIMITS.rollator.stepsForbidden).toBe(true);

    // 8% incline: steep for manual wheelchair (>6%), acceptable for e-wheelchair (<=10%)
    const manual8 = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", incline: "8%" },
      { profile: "manual_wheelchair", avoidCobblestones: true, avoidActiveBarriers: true }
    );
    const eWheel8 = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", incline: "8%" },
      { profile: "e_wheelchair", avoidCobblestones: true, avoidActiveBarriers: true }
    );
    const eWheel12 = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", incline: "12%" },
      { profile: "e_wheelchair", avoidCobblestones: true, avoidActiveBarriers: true }
    );

    expect(manual8.inclineWarning).toBe(true);
    expect(manual8.cost).toBeGreaterThan(150);
    expect(eWheel8.inclineWarning).toBe(false);
    expect(eWheel8.cost).toBe(100);
    expect(eWheel12.inclineWarning).toBe(true);
    expect(eWheel12.cost).toBeGreaterThan(150);

    // Kerb <= 3 cm vs 6 cm, width 80 cm (< 90 cm for wheelchair, >= 75 cm for rollator)
    const kerb3cm = computeEdgeAccessibilityWeight(
      20,
      { highway: "crossing", surface: "asphalt", kerb: "3 cm" },
      { profile: "manual_wheelchair", avoidCobblestones: true, avoidActiveBarriers: true }
    );
    const kerb6cm = computeEdgeAccessibilityWeight(
      20,
      { highway: "crossing", surface: "asphalt", kerb: "6 cm" },
      { profile: "manual_wheelchair", avoidCobblestones: true, avoidActiveBarriers: true }
    );
    expect(kerb3cm.cost).toBe(20);
    expect(kerb6cm.cost).toBeGreaterThan(20);

    const narrowWheelchair = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", width: "0.80 m" },
      { profile: "manual_wheelchair", avoidCobblestones: true, avoidActiveBarriers: true }
    );
    const narrowRollator = computeEdgeAccessibilityWeight(
      100,
      { highway: "footway", surface: "asphalt", width: "0.80 m" },
      { profile: "rollator", avoidCobblestones: true, avoidActiveBarriers: true }
    );
    expect(narrowWheelchair.cost).toBeGreaterThan(150);
    expect(narrowRollator.cost).toBe(100);
  });
});

describe("runAccessibleDijkstra", () => {
  it("avoids highway=steps and prefers a longer smooth path over a shorter cobblestone path", () => {
    const tinyGraph: StreetGraph = {
      nodes: [
        { id: "A", lat: 49.7596, lng: 6.6441 },
        { id: "M", lat: 49.7588, lng: 6.646 },
        { id: "B", lat: 49.7568, lng: 6.6524 },
      ],
      edges: [
        // 1) Very short direct staircase (70 m) -> MUST be impassable
        {
          from: "A",
          to: "B",
          name: "Steile Treppe",
          dist: 70,
          tags: { highway: "steps", steps: 24 },
        },
        // 2) Short historic cobblestone alley (150 m) -> penalized (150 * 4.6 = 690)
        {
          from: "A",
          to: "B",
          name: "Altstadt-Kopfsteinpflaster",
          dist: 150,
          tags: { highway: "pedestrian", surface: "cobblestone" },
        },
        // 3) Longer smooth asphalt detour via node M (170 m + 170 m = 340 m) -> cost 340 < 690
        {
          from: "A",
          to: "M",
          name: "Glatter Asphaltweg Nord",
          dist: 170,
          tags: { highway: "footway", surface: "asphalt", kerb: "flush" },
        },
        {
          from: "M",
          to: "B",
          name: "Glatter Asphaltweg Ost",
          dist: 170,
          tags: { highway: "footway", surface: "asphalt", kerb: "lowered" },
        },
      ],
    };

    const route = runAccessibleDijkstra(
      tinyGraph,
      { lat: 49.7596, lng: 6.6441 },
      { lat: 49.7568, lng: 6.6524 },
      [],
      { avoidCobblestones: true, avoidActiveBarriers: true },
      { fromId: "A", toId: "B", fromName: "Start A", toName: "Ziel B" }
    );

    expect(route).not.toBeNull();
    expect(route?.totalDistanceMeters).toBe(340);
    expect(route?.smoothPercentage).toBe(100);
    expect(route?.unknownSurfacePercentage).toBe(0);
    expect(route?.hasSignificantDataGaps).toBe(false);
    expect(route?.steps.map((s) => s.streetName)).toEqual([
      "Glatter Asphaltweg Nord",
      "Glatter Asphaltweg Ost",
    ]);
  });

  it("reports significant data gaps when surface tags are missing along the path", () => {
    const sparseGraph: StreetGraph = {
      nodes: [
        { id: "A", lat: 49.76, lng: 6.64 },
        { id: "B", lat: 49.761, lng: 6.641 },
      ],
      edges: [
        {
          from: "A",
          to: "B",
          name: "Unbekannter Weg",
          dist: 200,
          tags: { highway: "footway" },
        },
      ],
    };

    const route = runAccessibleDijkstra(
      sparseGraph,
      { lat: 49.76, lng: 6.64 },
      { lat: 49.761, lng: 6.641 },
      [],
      { avoidCobblestones: true, avoidActiveBarriers: true },
      { fromId: "A", toId: "B" }
    );

    expect(route).not.toBeNull();
    expect(route!.smoothPercentage).toBe(0);
    expect(route!.unknownSurfacePercentage).toBe(100);
    expect(route!.unknownInclinePercentage).toBe(100);
    expect(route!.hasSignificantDataGaps).toBe(true);
  });

  it("does not flag significant gaps solely because incline tags are missing", () => {
    const asphaltOnly: StreetGraph = {
      nodes: [
        { id: "A", lat: 49.76, lng: 6.64 },
        { id: "B", lat: 49.761, lng: 6.641 },
      ],
      edges: [
        {
          from: "A",
          to: "B",
          name: "Asphalt ohne Steigungstag",
          dist: 200,
          tags: { highway: "footway", surface: "asphalt" },
        },
      ],
    };

    const route = runAccessibleDijkstra(
      asphaltOnly,
      { lat: 49.76, lng: 6.64 },
      { lat: 49.761, lng: 6.641 },
      [],
      { avoidCobblestones: true, avoidActiveBarriers: true },
      { fromId: "A", toId: "B" }
    );

    expect(route).not.toBeNull();
    expect(route!.smoothPercentage).toBe(100);
    expect(route!.unknownSurfacePercentage).toBe(0);
    expect(route!.unknownInclinePercentage).toBe(100);
    expect(route!.hasSignificantDataGaps).toBe(false);
  });

  it("computes a real street route from Porta Nigra to Trier Hauptbahnhof on the generated OSM graph", () => {
    const graphPath = path.resolve(
      __dirname,
      "../public/data/trier-street-graph.json"
    );
    const graphJson = JSON.parse(
      fs.readFileSync(graphPath, "utf8")
    ) as StreetGraph;

    const route = runAccessibleDijkstra(
      graphJson,
      { lat: 49.7596, lng: 6.6441 }, // Porta Nigra
      { lat: 49.7568, lng: 6.6524 }, // Trier Hauptbahnhof
      [],
      { avoidCobblestones: true, avoidActiveBarriers: true },
      { fromName: "Porta Nigra", toName: "Trier Hauptbahnhof" }
    );

    expect(route).not.toBeNull();
    expect(route!.totalDistanceMeters).toBeGreaterThan(500);
    expect(route!.totalDistanceMeters).toBeLessThan(1500);
    expect(route!.smoothPercentage).toBeGreaterThanOrEqual(85);
    expect(route!.coordinates.length).toBeGreaterThan(5);
  });
});
