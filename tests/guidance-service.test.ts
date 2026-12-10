import { describe, expect, it } from "vitest";
import type { OrientationFeature } from "@/domain/models/location";
import type { ComputedRoute } from "@/domain/services/accessible-router";
import {
  buildTurnByTurnInstructions,
  evaluateLiveGpsStepProgress,
  getVibrationPattern,
  turnDeltaToClockHour,
  VIBRATION_PATTERNS,
} from "@/domain/services/guidance-service";

describe("guidance-service: vibration patterns & clock-face", () => {
  it("defines distinct vibration patterns for left, right, arrived, and warning", () => {
    const left = getVibrationPattern("turn_left");
    const right = getVibrationPattern("turn_right");
    const arrived = getVibrationPattern("arrived");
    const warning = getVibrationPattern("warning");

    expect(left).toEqual(VIBRATION_PATTERNS.turn_left);
    expect(new Set([left, right, arrived, warning].map((p) => p.join(","))).size).toBe(4);
    expect(left.length).toBeGreaterThan(0);
    expect(arrived.length).toBeGreaterThan(2);
  });

  it("maps relative turn deltas to clock-face hours 1..12", () => {
    expect(turnDeltaToClockHour(0)).toBe(12);
    expect(turnDeltaToClockHour(60)).toBe(2);
    expect(turnDeltaToClockHour(90)).toBe(3);
    expect(turnDeltaToClockHour(-90)).toBe(9);
  });
});

describe("buildTurnByTurnInstructions", () => {
  const sampleRoute: ComputedRoute = {
    fromName: "Porta Nigra",
    toName: "Trier Hauptbahnhof",
    profile: "manual_wheelchair",
    coordinates: [
      { lat: 49.7596, lng: 6.6441 },
      { lat: 49.7596, lng: 6.647 }, // heading East (~90 deg)
      { lat: 49.7575, lng: 6.647 }, // turning South (~180 deg, +90 right -> 3 o'clock)
    ],
    steps: [
      {
        streetName: "Theodor-Heuss-Allee",
        distanceMeters: 210,
        isCobblestone: false,
        slopePercent: 1,
        inclineWarning: false,
        surface: "asphalt",
      },
      {
        streetName: "Bahnhofsplatz",
        distanceMeters: 230,
        isCobblestone: false,
        slopePercent: 7,
        inclineWarning: true,
        surface: "paving_stones",
      },
    ],
    totalDistanceMeters: 440,
    estimatedMinutes: 7,
    smoothPercentage: 100,
    unknownSurfacePercentage: 0,
    unknownInclinePercentage: 0,
    hasSignificantDataGaps: false,
    avoidedBarriers: [],
    graphSource: "osm",
  };

  const sampleOrientation: OrientationFeature[] = [
    {
      id: "orient-node-1",
      osmType: "node",
      osmId: 1,
      osmUrl: "https://www.openstreetmap.org/node/1",
      kind: "acoustic_signal",
      lat: 49.7596,
      lng: 6.647,
      tactilePaving: true,
      soundSignal: true,
      vibrationSignal: true,
    },
  ];

  it("generates German turn-by-turn phrases with clock-face and OSM orientation cues", () => {
    const instructions = buildTurnByTurnInstructions(sampleRoute, {
      locale: "de",
      useClockFace: true,
      orientationFeatures: sampleOrientation,
    });

    expect(instructions).toHaveLength(3); // 2 steps + 1 arrival
    expect(instructions[0].spokenText).toContain("210 Meter");
    expect(instructions[0].spokenText).toContain("bei 12 Uhr");
    expect(instructions[0].orientationNotes.length).toBeGreaterThanOrEqual(2);

    expect(instructions[1].turn).toBe("right");
    expect(instructions[1].clockHour).toBe(3);
    expect(instructions[1].spokenText).toContain("Rechts abbiegen");
    expect(instructions[1].spokenText).toContain("bei 3 Uhr");
    expect(instructions[1].spokenText).toContain("Steigung 7 Prozent");
    expect(instructions[1].hapticCue).toBe("warning");

    expect(instructions[2].hapticCue).toBe("arrived");
    expect(instructions[2].spokenText).toContain("Trier Hauptbahnhof");
  });

  it("generates Arabic RTL turn-by-turn phrases", () => {
    const instructions = buildTurnByTurnInstructions(sampleRoute, {
      locale: "ar",
      useClockFace: true,
      orientationFeatures: sampleOrientation,
    });

    expect(instructions[0].spokenText).toContain("210 متر");
    expect(instructions[1].spokenText).toContain("انعطف يميناً");
    expect(instructions[1].spokenText).toContain("اتجاه الساعة 3");
    expect(instructions[2].spokenText).toContain("وصلت إلى الوجهة");
  });

  it("advances live GPS turn-by-turn steps when approaching waypoint or destination", () => {
    // At waypoint 1 (end of step 0) -> should auto-advance from step 0 to step 1
    const mid = evaluateLiveGpsStepProgress(
      { lat: 49.7596, lng: 6.647 },
      sampleRoute,
      0
    );
    expect(mid.nextStepIndex).toBe(1);
    expect(mid.shouldAnnounce).toBe(true);
    expect(mid.arrived).toBe(false);

    // At final destination -> should mark arrived (index 2)
    const end = evaluateLiveGpsStepProgress(
      { lat: 49.7575, lng: 6.647 },
      sampleRoute,
      1
    );
    expect(end.arrived).toBe(true);
    expect(end.nextStepIndex).toBe(2);
    expect(end.shouldAnnounce).toBe(true);
  });
});
