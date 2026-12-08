export type LocationCategory =
  | "Behörde"
  | "Gesundheit"
  | "Kultur"
  | "ÖPNV"
  | "Bildung";

export type PavementType =
  | "Glatt / Asphalt"
  | "Ebene Gehwegplatten"
  | "Kopfsteinpflaster / Cobblestone"
  | "Gemischt (Asphalt & Kopfsteinpflaster)";

export type AccessibilityFilter =
  | "all"
  | "wheelchair"
  | "elevator"
  | "visually_impaired";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface EntranceHotspot {
  id: string;
  label: string;
  status: "good" | "warning" | "barrier";
  detail: string;
  /** Position in 3D/Entrance preview space (0-100%) */
  x: number;
  y: number;
}

export interface EntrancePreviewData {
  entranceType: string;
  stepCount: number;
  rampSlopePercent?: number;
  doorWidthCm: number;
  automaticDoor: boolean;
  /** Optional external .glb 3D model URL for model-viewer integration */
  model3dUrl?: string;
  /** Simulated multi-angle architectural views for interactive inspection */
  angles: {
    id: string;
    title: string;
    caption: string;
    surfaceNote: string;
  }[];
  hotspots: EntranceHotspot[];
}

export interface TrierLocation {
  id: string;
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
  /** 1 (schwer zugänglich) to 5 (vollständig barrierefrei) */
  accessibilityScore: 1 | 2 | 3 | 4 | 5;
  communityNotes: string;
  entrancePreview: EntrancePreviewData;
  updatedAt: string;
  isCommunityAdded?: boolean;
}

export const TRIER_CENTER: Coordinates = {
  lat: 49.7596,
  lng: 6.6441,
};
