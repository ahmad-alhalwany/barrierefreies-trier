import type { Coordinates, OrientationFeature } from "@/domain/models/location";
import type { Locale } from "@/i18n/types";
import { haversineMeters, type ComputedRoute } from "./accessible-router";

export type HapticCue = "turn_left" | "turn_right" | "arrived" | "warning";

/**
 * Distinct tactile vibration patterns (durations in ms: [vibrate, pause, vibrate, ...])
 */
export const VIBRATION_PATTERNS: Record<HapticCue, number[]> = {
  turn_left: [70, 60, 70],
  turn_right: [160],
  arrived: [90, 60, 90, 60, 220],
  warning: [220, 90, 220, 90, 220],
};

export function getVibrationPattern(cue: HapticCue): number[] {
  return [...VIBRATION_PATTERNS[cue]];
}

export function isVibrationSupported(): boolean {
  return (
    typeof navigator !== "undefined" && typeof navigator.vibrate === "function"
  );
}

export function triggerHapticCue(cue: HapticCue, enabled: boolean): boolean {
  if (!enabled || !isVibrationSupported()) return false;
  try {
    return navigator.vibrate(VIBRATION_PATTERNS[cue]);
  } catch {
    return false;
  }
}

export function computeBearingDegrees(a: Coordinates, b: Coordinates): number {
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return (deg + 360) % 360;
}

export function normalizeTurnDelta(fromBearing: number, toBearing: number): number {
  let diff = ((toBearing - fromBearing + 540) % 360) - 180;
  if (diff === -180) diff = 180;
  return diff;
}

/**
 * Converts a relative turn angle (-180..+180 deg, 0 = straight ahead)
 * into a 1..12 clock-face hour (12 = straight, 3 = 90° right, 9 = 90° left).
 */
export function turnDeltaToClockHour(deltaDegrees: number): number {
  const normalized = ((deltaDegrees % 360) + 360) % 360;
  const rawHour = Math.round(normalized / 30) % 12;
  return rawHour === 0 ? 12 : rawHour;
}

export type TurnDirection = "straight" | "left" | "right";

export function classifyTurn(deltaDegrees: number): TurnDirection {
  if (deltaDegrees <= -25) return "left";
  if (deltaDegrees >= 25) return "right";
  return "straight";
}

export interface TurnInstruction {
  index: number;
  streetName: string;
  distanceMeters: number;
  turn: TurnDirection;
  clockHour: number;
  hapticCue: HapticCue;
  orientationNotes: string[];
  spokenText: string;
}

const PHRASES: Record<
  Locale,
  {
    follow: (street: string, m: number) => string;
    turnLeft: (street: string, m: number) => string;
    turnRight: (street: string, m: number) => string;
    clockAt: (hour: number) => string;
    cobbleWarn: string;
    slopeWarn: (pct: number) => string;
    tactileNote: string;
    soundNote: string;
    vibrationNote: string;
    arrived: (dest: string) => string;
  }
> = {
  de: {
    follow: (street, m) => `Geradeaus auf ${street} für ${m} Meter`,
    turnLeft: (street, m) => `Links abbiegen auf ${street} für ${m} Meter`,
    turnRight: (street, m) => `Rechts abbiegen auf ${street} für ${m} Meter`,
    clockAt: (h) => `bei ${h} Uhr`,
    cobbleWarn: "Hinweis: unebener Belag oder Pflaster",
    slopeWarn: (pct) => `Achtung: Steigung ${pct} Prozent`,
    tactileNote: "Querung mit taktilem Bodenleitsystem auf diesem Abschnitt",
    soundNote: "Ampel mit akustischem Signal auf diesem Abschnitt",
    vibrationNote: "Ampel mit Vibrationssignal auf diesem Abschnitt",
    arrived: (dest) => `Ziel erreicht: ${dest}`,
  },
  en: {
    follow: (street, m) => `Continue straight on ${street} for ${m} metres`,
    turnLeft: (street, m) => `Turn left onto ${street} for ${m} metres`,
    turnRight: (street, m) => `Turn right onto ${street} for ${m} metres`,
    clockAt: (h) => `at ${h} o'clock`,
    cobbleWarn: "Caution: rough or cobblestone surface",
    slopeWarn: (pct) => `Caution: ${pct} percent incline`,
    tactileNote: "Crossing with tactile paving along this segment",
    soundNote: "Traffic signal with acoustic sound along this segment",
    vibrationNote: "Traffic signal with tactile vibration along this segment",
    arrived: (dest) => `Destination reached: ${dest}`,
  },
  ar: {
    follow: (street, m) => `تابع مباشرةً في ${street} لمسافة ${m} متر`,
    turnLeft: (street, m) => `انعطف يساراً إلى ${street} لمسافة ${m} متر`,
    turnRight: (street, m) => `انعطف يميناً إلى ${street} لمسافة ${m} متر`,
    clockAt: (h) => `اتجاه الساعة ${h}`,
    cobbleWarn: "تنبيه: أرضية غير مستوية أو مرصوفة بالحصى",
    slopeWarn: (pct) => `تحذير: انحدار بنسبة ${pct} بالمئة`,
    tactileNote: "يوجد معبر بأرضية بارزة للمكفوفين في هذا المقطع",
    soundNote: "توجد إشارة مرور صوتية في هذا المقطع",
    vibrationNote: "توجد إشارة مرور اهتزازية في هذا المقطع",
    arrived: (dest) => `وصلت إلى الوجهة: ${dest}`,
  },
  uk: {
    follow: (street, m) => `Прямо по ${street} ${m} метрів`,
    turnLeft: (street, m) => `Поверніть ліворуч на ${street}, ${m} метрів`,
    turnRight: (street, m) => `Поверніть праворуч на ${street}, ${m} метрів`,
    clockAt: (h) => `на ${h} годину`,
    cobbleWarn: "Увага: нерівне покриття або бруківка",
    slopeWarn: (pct) => `Увага: ухил ${pct} відсотків`,
    tactileNote: "Перехід із тактильною плиткою на цій ділянці",
    soundNote: "Світлофор зі звуковим сигналом на цій ділянці",
    vibrationNote: "Світлофор із вібросигналом на цій ділянці",
    arrived: (dest) => `Ви прибули до місця призначення: ${dest}`,
  },
};

/**
 * Builds step-by-step spoken & visual turn instructions with distances in metres,
 * optional clock-face directions ("bei 2 Uhr"), haptic cues, and OSM orientation announcements.
 */
export function buildTurnByTurnInstructions(
  route: ComputedRoute,
  options: {
    locale: Locale;
    useClockFace?: boolean;
    orientationFeatures?: OrientationFeature[];
  }
): TurnInstruction[] {
  const { locale, useClockFace = false, orientationFeatures = [] } = options;
  const copy = PHRASES[locale];
  const instructions: TurnInstruction[] = [];

  // Approximate coordinate slices along route.coordinates proportional to step distances
  const coords = route.coordinates;
  const totalMeters = Math.max(1, route.totalDistanceMeters);
  let cumulativeMeters = 0;
  let prevBearing: number | null = null;

  for (let i = 0; i < route.steps.length; i++) {
    const step = route.steps[i];
    const startFrac = cumulativeMeters / totalMeters;
    cumulativeMeters += step.distanceMeters;
    const endFrac = Math.min(1, cumulativeMeters / totalMeters);

    const startIdx = Math.min(
      coords.length - 1,
      Math.round(startFrac * Math.max(1, coords.length - 1))
    );
    const endIdx = Math.min(
      coords.length - 1,
      Math.max(
        startIdx + 1,
        Math.round(endFrac * Math.max(1, coords.length - 1))
      )
    );

    const segStart = coords[startIdx] ?? coords[0];
    const segEnd = coords[Math.min(coords.length - 1, endIdx)] ?? segStart;
    const curBearing: number =
      segStart && segEnd && (segStart.lat !== segEnd.lat || segStart.lng !== segEnd.lng)
        ? computeBearingDegrees(segStart, segEnd)
        : prevBearing ?? 0;

    const delta =
      prevBearing !== null ? normalizeTurnDelta(prevBearing, curBearing) : 0;
    prevBearing = curBearing;

    const turn = i === 0 ? "straight" : classifyTurn(delta);
    const clockHour = i === 0 ? 12 : turnDeltaToClockHour(delta);

    const basePhrase =
      turn === "left"
        ? copy.turnLeft(step.streetName, step.distanceMeters)
        : turn === "right"
          ? copy.turnRight(step.streetName, step.distanceMeters)
          : copy.follow(step.streetName, step.distanceMeters);

    const parts: string[] = [
      useClockFace ? `${basePhrase} (${copy.clockAt(clockHour)}).` : `${basePhrase}.`,
    ];

    if (step.isCobblestone) {
      parts.push(`${copy.cobbleWarn}.`);
    }
    if (step.inclineWarning) {
      parts.push(`${copy.slopeWarn(step.slopePercent)}.`);
    }

    // Check OSM orientation crossings / signals within 40m of this segment's coordinates
    const orientationNotes: string[] = [];
    if (orientationFeatures.length > 0 && coords.length > 0) {
      let foundTactile = false;
      let foundSound = false;
      let foundVibration = false;
      for (let cIdx = startIdx; cIdx <= Math.min(coords.length - 1, endIdx); cIdx++) {
        const pt = coords[cIdx];
        for (const feat of orientationFeatures) {
          if (haversineMeters(pt, feat) <= 40) {
            if (feat.tactilePaving) foundTactile = true;
            if (feat.soundSignal) foundSound = true;
            if (feat.vibrationSignal) foundVibration = true;
          }
        }
      }
      if (foundTactile) orientationNotes.push(copy.tactileNote);
      if (foundSound) orientationNotes.push(copy.soundNote);
      if (foundVibration) orientationNotes.push(copy.vibrationNote);
      for (const note of orientationNotes) {
        parts.push(`${note}.`);
      }
    }

    const hapticCue: HapticCue =
      step.inclineWarning || step.isCobblestone
        ? "warning"
        : turn === "left"
          ? "turn_left"
          : "turn_right";

    instructions.push({
      index: i + 1,
      streetName: step.streetName,
      distanceMeters: step.distanceMeters,
      turn,
      clockHour,
      hapticCue,
      orientationNotes,
      spokenText: parts.join(" "),
    });
  }

  // Final arrival instruction
  const arrivedText = `${copy.arrived(route.toName)}.`;
  instructions.push({
    index: route.steps.length + 1,
    streetName: route.toName,
    distanceMeters: 0,
    turn: "straight",
    clockHour: 12,
    hapticCue: "arrived",
    orientationNotes: [],
    spokenText: arrivedText,
  });

  return instructions;
}

export interface LiveGpsProgress {
  nextStepIndex: number;
  distanceToTargetMeters: number;
  arrived: boolean;
  shouldAnnounce: boolean;
}

/**
 * Evaluates live walking GPS progress along a computed route.
 * Automatically advances to the next instruction when within 18m of the step waypoint,
 * or marks arrived when within 20m of the final destination.
 */
export function evaluateLiveGpsStepProgress(
  userCoords: Coordinates,
  route: ComputedRoute,
  currentStepIdx: number
): LiveGpsProgress {
  const coords = route.coordinates;
  const totalSteps = route.steps.length;
  const arrivedIdx = totalSteps;

  if (coords.length === 0 || totalSteps === 0) {
    return {
      nextStepIndex: 0,
      distanceToTargetMeters: 0,
      arrived: true,
      shouldAnnounce: false,
    };
  }

  const dest = coords[coords.length - 1];
  const distToDest = Math.round(haversineMeters(userCoords, dest));
  if (distToDest <= 20) {
    return {
      nextStepIndex: arrivedIdx,
      distanceToTargetMeters: distToDest,
      arrived: true,
      shouldAnnounce: currentStepIdx !== arrivedIdx,
    };
  }

  const totalDist = Math.max(1, route.totalDistanceMeters);
  let cumulative = 0;
  let targetStepIdx = Math.min(currentStepIdx, totalSteps - 1);
  let targetDist = distToDest;

  for (let i = 0; i < totalSteps; i++) {
    cumulative += route.steps[i].distanceMeters;
    const endFrac = Math.min(1, cumulative / totalDist);
    const wpIdx = Math.min(
      coords.length - 1,
      Math.round(endFrac * Math.max(1, coords.length - 1))
    );
    const wp = coords[wpIdx];
    const d = Math.round(haversineMeters(userCoords, wp));

    if (i === targetStepIdx) {
      targetDist = d;
      if (d <= 18 && i + 1 <= arrivedIdx) {
        targetStepIdx = i + 1;
        return {
          nextStepIndex: targetStepIdx,
          distanceToTargetMeters: d,
          arrived: targetStepIdx === arrivedIdx,
          shouldAnnounce: true,
        };
      }
      break;
    }
  }

  return {
    nextStepIndex: targetStepIdx,
    distanceToTargetMeters: targetDist,
    arrived: false,
    shouldAnnounce: false,
  };
}
