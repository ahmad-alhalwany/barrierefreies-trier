"use client";

import dynamic from "next/dynamic";
import type { Coordinates, TrierLocation } from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";

const TrierCity3D = dynamic(() => import("./trier-city-3d"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="flex h-[500px] w-full items-center justify-center rounded-2xl border-2 border-[#0F2942] bg-slate-100 text-base font-bold text-[#0F2942]"
    >
      3D-Stadtmodell Trier wird geladen...
    </div>
  ),
});

interface TrierCity3DWrapperProps {
  locations: TrierLocation[];
  barrierReports: BarrierReport[];
  selectedLocationId?: string | null;
  onSelectLocation?: (location: TrierLocation) => void;
  routeCoordinates?: Coordinates[];
}

export function TrierCity3DWrapper(props: TrierCity3DWrapperProps) {
  return <TrierCity3D {...props} />;
}
