"use client";

import dynamic from "next/dynamic";
import type { Coordinates, TrierLocation } from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";

const TrierMap = dynamic(() => import("./trier-map"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="flex h-[460px] w-full items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-100 text-base font-bold text-[#0F2942] lg:h-[640px]"
    >
      OpenStreetMap Trier wird geladen...
    </div>
  ),
});

interface TrierMapWrapperProps {
  locations: TrierLocation[];
  barrierReports: BarrierReport[];
  selectedLocationId?: string | null;
  onSelectLocation?: (location: TrierLocation) => void;
  routeCoordinates?: Coordinates[];
  mapPickMode?: "from" | "to" | null;
  onMapPickPoint?: (point: { name?: string; lat: number; lng: number }) => void;
  onCancelMapPick?: () => void;
  onSelectRouteEndpoint?: (
    target: "from" | "to",
    point: { name: string; lat: number; lng: number }
  ) => void;
}

export function TrierMapWrapper(props: TrierMapWrapperProps) {
  return <TrierMap {...props} />;
}
