export type LocationCategory =
  | "Behörde"
  | "Gesundheit"
  | "Kultur"
  | "ÖPNV"
  | "Bildung"
  | "Alltag & Handel";

export type PavementType =
  | "Glatt / Asphalt"
  | "Ebene Gehwegplatten"
  | "Kopfsteinpflaster / Cobblestone"
  | "Gemischt (Asphalt & Kopfsteinpflaster)"
  | "Keine Angabe";

export type AccessibilityFilter =
  | "all"
  | "wheelchair"
  | "elevator"
  | "restroom"
  | "automatic_door"
  | "visually_impaired";

export type WheelchairStatus = "yes" | "limited" | "no";

export type PlaceDataSource = "detail_profile" | "osm" | "community";

export interface OsmPlaceMetadata {
  osmType: "node" | "way";
  osmId: number;
  osmUrl: string;
  wheelchair: WheelchairStatus;
  rawCategory?: string;
  wheelchairDescription?: string;
  toiletsWheelchair?: string;
  entrance?: string;
  stepCount?: number;
  doorWidth?: string;
  ramp?: string;
  rampWheelchair?: string;
  automaticDoor?: string;
  elevator?: string;
  euroKey?: string;
  website?: string;
}

export interface OrientationFeature {
  id: string;
  osmType: "node" | "way";
  osmId: number;
  osmUrl: string;
  kind: "tactile_crossing" | "acoustic_signal";
  lat: number;
  lng: number;
  name?: string;
  tactilePaving?: boolean;
  soundSignal?: boolean;
  vibrationSignal?: boolean;
  crossingType?: string;
}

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
  entrancePreview?: EntrancePreviewData;
  updatedAt: string;
  isCommunityAdded?: boolean;
  persistedTo?: "cloud" | "local_fallback" | "local_only";
  dataSource?: PlaceDataSource;
  osmMeta?: OsmPlaceMetadata;
}

export const TRIER_CENTER: Coordinates = {
  lat: 49.7596,
  lng: 6.6441,
};
