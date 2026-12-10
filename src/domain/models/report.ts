import type { Coordinates, LocationCategory, PavementType } from "./location";

export type BarrierSeverity = "info" | "warning" | "critical";

export type BarrierType =
  | "construction"
  | "broken_elevator"
  | "blocked_sidewalk"
  | "cobblestone_damage"
  | "other";

export interface BarrierReport {
  id: string;
  title: string;
  barrierType: BarrierType;
  severity: BarrierSeverity;
  locationName: string;
  locationId?: string;
  coordinates: Coordinates;
  description: string;
  photoUrl?: string;
  photoDataUrl?: string;
  /**
   * Honest photo persistence status for Spark-plan / Storage-unavailable cases.
   * Distinguishes local preview from a successful cloud upload.
   */
  photoUploadStatus?:
    | "uploaded"
    | "preview_only"
    | "upload_failed"
    | "none";
  reportedAt: string;
  status: "active" | "resolved";
  stillActiveCount?: number;
  isExample?: boolean;
  persistedTo?: "cloud" | "local_fallback" | "local_only";
}

export interface NewLocationInput {
  name: string;
  category: LocationCategory;
  address: string;
  coordinates: Coordinates;
  hasWheelchairRamp: boolean;
  hasElevator: boolean;
  hasAccessibleRestroom: boolean;
  hasTactileGuidance: boolean;
  hasAudioSignals: boolean;
  pavementType: PavementType;
  accessibilityScore: 1 | 2 | 3 | 4 | 5;
  communityNotes: string;
  stepCount: number;
  doorWidthCm: number;
  automaticDoor: boolean;
}
