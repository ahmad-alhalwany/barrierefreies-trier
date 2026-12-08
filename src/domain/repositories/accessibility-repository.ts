import type { TrierLocation } from "@/domain/models/location";
import type { BarrierReport, NewLocationInput } from "@/domain/models/report";

export interface AccessibilityRepository {
  getLocations(): Promise<TrierLocation[]>;
  getLocationById(id: string): Promise<TrierLocation | undefined>;
  addLocation(input: NewLocationInput): Promise<TrierLocation>;
  getBarrierReports(): Promise<BarrierReport[]>;
  addBarrierReport(
    report: Omit<BarrierReport, "id" | "reportedAt" | "status">
  ): Promise<BarrierReport>;
  updateBarrierReport(
    id: string,
    patch: Partial<Pick<BarrierReport, "status" | "stillActiveCount">>
  ): Promise<void>;
  isCloudSynced(): boolean;
}
