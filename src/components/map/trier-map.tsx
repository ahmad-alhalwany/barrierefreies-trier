"use client";

import { useEffect } from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { TRIER_CENTER, type Coordinates, type TrierLocation } from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";
import { useLocale } from "@/context/locale-context";

interface TrierMapProps {
  locations: TrierLocation[];
  barrierReports: BarrierReport[];
  selectedLocationId?: string | null;
  onSelectLocation?: (location: TrierLocation) => void;
  routeCoordinates?: Coordinates[];
}

function createScoreIcon(score: number, isSelected: boolean): L.DivIcon {
  const color =
    score >= 4 ? "#15803d" : score === 3 ? "#d97706" : "#b91c1c";
  const ring = isSelected ? "0 0 0 5px #008080" : "0 2px 8px rgba(15,41,66,0.4)";

  return L.divIcon({
    className: "bt-custom-marker",
    html: `<div style="
      width: 38px;
      height: 38px;
      border-radius: 9999px;
      background: ${color};
      color: #ffffff;
      border: 3px solid #ffffff;
      box-shadow: ${ring};
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 14px;
    ">${score}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -20],
  });
}

function createBarrierIcon(severity: BarrierReport["severity"]): L.DivIcon {
  const color = severity === "critical" ? "#b91c1c" : "#d97706";
  return L.divIcon({
    className: "bt-barrier-marker",
    html: `<div style="
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: ${color};
      color: #ffffff;
      border: 2px solid #ffffff;
      box-shadow: 0 2px 6px rgba(0,0,0,0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 16px;
    ">!</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

function MapFlyController({ target }: { target?: TrierLocation }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.coordinates.lat, target.coordinates.lng], 16, {
      duration: 0.7,
    });
  }, [map, target]);
  return null;
}

export default function TrierMap({
  locations,
  barrierReports,
  selectedLocationId,
  onSelectLocation,
  routeCoordinates,
}: TrierMapProps) {
  const { t } = useLocale();
  const selectedLocation = locations.find((l) => l.id === selectedLocationId);

  return (
    <div
      role="region"
      aria-label="Interaktive OpenStreetMap-Karte von Trier"
      className="relative h-[460px] w-full overflow-hidden rounded-2xl border-2 border-[#0F2942] shadow-md lg:h-[640px]"
    >
      <MapContainer
        center={[TRIER_CENTER.lat, TRIER_CENTER.lng]}
        zoom={14}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> Mitwirkende'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapFlyController target={selectedLocation} />

        {routeCoordinates && routeCoordinates.length >= 2 && (
          <Polyline
            positions={routeCoordinates.map((c) => [c.lat, c.lng])}
            pathOptions={{
              color: "#008080",
              weight: 6,
              opacity: 0.92,
              dashArray: "10 6",
            }}
          />
        )}

        {locations.map((loc) => (
          <Marker
            key={loc.id}
            position={[loc.coordinates.lat, loc.coordinates.lng]}
            icon={createScoreIcon(
              loc.accessibilityScore,
              loc.id === selectedLocationId
            )}
            eventHandlers={{
              click: () => onSelectLocation?.(loc),
            }}
          >
            <Popup>
              <div className="min-w-[210px] space-y-2 text-[#0F2942]">
                <div className="text-xs font-bold uppercase text-[#008080]">
                  {t.categories[loc.category]} • {loc.accessibilityScore}/5
                </div>
                <div className="text-base font-extrabold">{loc.name}</div>
                <div className="text-xs text-slate-700">{loc.address}</div>
                <div className="text-xs font-semibold text-slate-800">
                  {t.home.pavementLabel}: {loc.pavementType}
                </div>
                <Link
                  href={`/ort/${loc.id}`}
                  className="mt-2 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-[#0F2942] px-3 py-2 text-xs font-bold !text-white no-underline hover:bg-[#008080]"
                >
                  {t.home.inspectDetails}
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}

        {barrierReports.map((rep) => (
          <Marker
            key={rep.id}
            position={[rep.coordinates.lat, rep.coordinates.lng]}
            icon={createBarrierIcon(rep.severity)}
          >
            <Popup>
              <div className="min-w-[200px] space-y-1.5 text-[#0F2942]">
                <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-950">
                  {t.report.severities[rep.severity]}
                </span>
                <div className="text-sm font-extrabold">{rep.title}</div>
                <div className="text-xs font-semibold text-slate-700">
                  {rep.locationName}
                </div>
                <p className="text-xs text-slate-700">{rep.description}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* High-contrast Map Legend */}
      <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] flex flex-wrap gap-2 rounded-xl border-2 border-[#0F2942] bg-white/95 px-3 py-2 text-xs font-bold text-[#0F2942] shadow">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-full bg-emerald-700" /> 4–5/5
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-full bg-amber-600" /> 3/5
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-full bg-red-700" /> 1–2/5
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-amber-600 text-[10px] text-white">
            !
          </span>
          {t.detail.mapBarrierLegend}
        </span>
      </div>
    </div>
  );
}
