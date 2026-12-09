import type { AccessibilityFilter } from "./location";

export type NeedsProfileId =
  | "wheelchair"
  | "e_wheelchair"
  | "rollator"
  | "blind"
  | "low_vision"
  | "deaf"
  | "hard_of_hearing"
  | "speech_impairment"
  | "plain_language";

export const ALL_NEEDS_PROFILES: readonly NeedsProfileId[] = [
  "wheelchair",
  "e_wheelchair",
  "rollator",
  "blind",
  "low_vision",
  "deaf",
  "hard_of_hearing",
  "speech_impairment",
  "plain_language",
] as const;

export type RouterProfileId =
  | "manual_wheelchair"
  | "e_wheelchair"
  | "rollator";

export type TextScale = "normal" | "large" | "xlarge" | "xxlarge";

export interface DerivedAccessibilityDefaults {
  defaultFilter: AccessibilityFilter;
  routerProfile: RouterProfileId;
  avoidCobblestones: boolean;
  preferAudioGuidance: boolean;
  preferHapticFeedback: boolean;
  preferCaptions: boolean;
  preferAac: boolean;
  preferOrientationLayer: boolean;
  preferPlainLanguage: boolean;
  recommendedTextScale: TextScale | null;
  recommendHighContrast: boolean;
}

/**
 * Pure mapping from one or more selected user needs profiles to sensible
 * app defaults across filters, routing, audio/haptics, captions, and text scale.
 */
export function deriveDefaultsFromNeeds(
  profiles: NeedsProfileId[]
): DerivedAccessibilityDefaults {
  const set = new Set(profiles);

  const hasWheelchair = set.has("wheelchair");
  const hasEWheelchair = set.has("e_wheelchair");
  const hasRollator = set.has("rollator");
  const hasBlind = set.has("blind");
  const hasLowVision = set.has("low_vision");
  const hasDeaf = set.has("deaf");
  const hasHardOfHearing = set.has("hard_of_hearing");
  const hasSpeech = set.has("speech_impairment");
  const hasPlain = set.has("plain_language");

  let defaultFilter: AccessibilityFilter = "all";
  if (hasWheelchair || hasEWheelchair || hasRollator) {
    defaultFilter = "wheelchair";
  } else if (hasBlind || hasLowVision) {
    defaultFilter = "visually_impaired";
  }

  let routerProfile: RouterProfileId = "manual_wheelchair";
  if (hasWheelchair) {
    routerProfile = "manual_wheelchair";
  } else if (hasEWheelchair) {
    routerProfile = "e_wheelchair";
  } else if (hasRollator) {
    routerProfile = "rollator";
  }

  const preferCaptions = hasDeaf || hasHardOfHearing;
  const preferAudioGuidance = (hasBlind || hasLowVision) && !hasDeaf;
  const preferHapticFeedback = hasBlind || hasDeaf || hasHardOfHearing;

  return {
    defaultFilter,
    routerProfile,
    avoidCobblestones: true,
    preferAudioGuidance,
    preferHapticFeedback,
    preferCaptions,
    preferAac: hasSpeech,
    preferOrientationLayer: hasBlind || hasLowVision,
    preferPlainLanguage: hasPlain,
    recommendedTextScale: hasLowVision ? "xlarge" : hasPlain ? "large" : null,
    recommendHighContrast: hasLowVision,
  };
}
