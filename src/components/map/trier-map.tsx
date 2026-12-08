"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { Bath, Car, Crosshair } from "lucide-react";
import type { OsmPoi } from "@/app/api/trier-osm/route";
import {
  TRIER_CENTER,
  type Coordinates,
  type TrierLocation,
} from "@/domain/models/location";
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
  const color = score >= 4 ? "#15803d" : score === 3 ? "#d97706" : "#b91c1c";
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

function createOsmIcon(kind: OsmPoi["kind"]): L.DivIcon {
  const bg = kind === "toilet" ? "#0369a1" : "#4338ca";
  const label = kind === "toilet" ? "WC" : "P";
  return L.divIcon({
    className: "bt-osm-marker",
    html: `<div style="
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: ${bg};
      color: #ffffff;
      border: 2px solid #ffffff;
      box-shadow: 0 2px 6px rgba(0,0,0,0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 11px;
    ">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "bt-user-marker",
    html: `<div style="
      width: 20px;
      height: 20px;
      border-radius: 9999px;
      background: #2563eb;
      border: 3px solid #ffffff;
      box-shadow: 0 0 0 8px rgba(37,99,235,0.28);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function MapViewportController({
  locations,
  target,
  routeCoordinates,
  userPosition,
}: {
  locations: TrierLocation[];
  target?: TrierLocation;
  routeCoordinates?: Coordinates[];
  userPosition?: Coordinates | null;
}) {
  const map = useMap();
  const hasFittedInitialRef = useRef(false);

  useEffect(() => {
    if (hasFittedInitialRef.current || locations.length === 0) return;
    hasFittedInitialRef.current = true;
    const bounds = L.latLngBounds(
      locations.map(
        (loc) => [loc.coordinates.lat, loc.coordinates.lng] as [number, number]
      )
    );
    const frame = window.requestAnimationFrame(() => {
      map.invalidateSize();
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [map, locations]);

  useEffect(() => {
    if (!target) return;
    map.flyTo([target.coordinates.lat, target.coordinates.lng], 16, {
      duration: 0.7,
    });
  }, [map, target]);

  useEffect(() => {
    if (!routeCoordinates || routeCoordinates.length < 2) return;
    const bounds = L.latLngBounds(
      routeCoordinates.map((c) => [c.lat, c.lng] as [number, number])
    );
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 16 });
  }, [map, routeCoordinates]);

  useEffect(() => {
    if (!userPosition) return;
    map.flyTo([userPosition.lat, userPosition.lng], 16, { duration: 0.8 });
  }, [map, userPosition]);

  return null;
}

export default function TrierMap({
  locations,
  barrierReports,
  selectedLocationId,
  onSelectLocation,
  routeCoordinates,
}: TrierMapProps) {
  const { locale, t } = useLocale();
  const selectedLocation = locations.find((l) => l.id === selectedLocationId);

  const [osmPois, setOsmPois] = useState<OsmPoi[]>([]);
  const [showToilets, setShowToilets] = useState(false);
  const [showParking, setShowParking] = useState(false);
  const [osmLoaded, setOsmLoaded] = useState(false);
  const [userPos, setUserPos] = useState<Coordinates | null>(null);

  const ensureOsmLoaded = async () => {
    if (osmLoaded) return;
    setOsmLoaded(true);
    try {
      const res = await fetch("/api/trier-osm");
      if (res.ok) {
        const json = (await res.json()) as { pois?: OsmPoi[] };
        if (json.pois) setOsmPois(json.pois);
      }
    } catch {
      // Non-fatal
    }
  };

  const handleToggleToilets = () => {
    void ensureOsmLoaded();
    setShowToilets((v) => !v);
  };

  const handleToggleParking = () => {
    void ensureOsmLoaded();
    setShowParking((v) => !v);
  };

  const handleLocateMe = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        // Ignore denied geolocation
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const visibleOsmPois = osmPois.filter(
    (p) =>
      (p.kind === "toilet" && showToilets) ||
      (p.kind === "parking" && showParking)
  );

  const gpsLabel =
    locale === "ar"
      ? "موقعي"
      : locale === "uk"
        ? "Моє місце"
        : locale === "en"
          ? "My GPS"
          : "Mein Ort";

  return (
    <div
      role="region"
      aria-label="Interaktive OpenStreetMap-Karte von Trier"
      className="relative h-[380px] w-full overflow-hidden rounded-2xl border-2 border-[#0F2942] shadow-md sm:h-[460px] lg:h-[640px]"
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

        <MapViewportController
          locations={locations}
          target={selectedLocation}
          routeCoordinates={routeCoordinates}
          userPosition={userPos}
        />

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

        {userPos && (
          <Marker
            position={[userPos.lat, userPos.lng]}
            icon={createUserLocationIcon()}
          >
            <Popup>
              <div className="text-xs font-extrabold text-[#0F2942]">
                {gpsLabel}
              </div>
            </Popup>
          </Marker>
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
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-950">
                    {t.report.severities[rep.severity]}
                  </span>
                  {rep.isExample && (
                    <span className="inline-block rounded border border-slate-400 bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-800">
                      {t.report.exampleTag}
                    </span>
                  )}
                </div>
                <div className="text-sm font-extrabold">{rep.title}</div>
                <div className="text-xs font-semibold text-slate-700">
                  {rep.locationName}
                </div>
                <p className="text-xs text-slate-700">{rep.description}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {visibleOsmPois.map((poi) => (
          <Marker
            key={poi.id}
            position={[poi.lat, poi.lng]}
            icon={createOsmIcon(poi.kind)}
          >
            <Popup>
              <div className="min-w-[180px] space-y-1 text-[#0F2942]">
                <span className="inline-block rounded bg-sky-100 px-2 py-0.5 text-[11px] font-extrabold text-sky-950">
                  {poi.kind === "toilet" ? "WC ♿" : "P ♿"} • OpenStreetMap
                </span>
                <div className="text-sm font-extrabold">{poi.name}</div>
                {poi.note && (
                  <div className="text-xs text-slate-700">{poi.note}</div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Top-Right Quick Map Controls: GPS + Real OSM WC / Disabled Parking */}
      <div className="pointer-events-auto absolute right-3 top-3 z-[400] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleLocateMe}
          aria-label={gpsLabel}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white/95 px-2.5 text-xs font-extrabold text-[#0F2942] shadow hover:bg-slate-100"
        >
          <Crosshair className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <span>{gpsLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleToilets}
          aria-pressed={showToilets}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-extrabold shadow transition ${
            showToilets
              ? "border-sky-800 bg-sky-700 text-white"
              : "border-[#0F2942] bg-white/95 text-[#0F2942] hover:bg-sky-50"
          }`}
        >
          <Bath className="h-4 w-4" aria-hidden="true" />
          <span>WC ♿</span>
        </button>

        <button
          type="button"
          onClick={handleToggleParking}
          aria-pressed={showParking}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-extrabold shadow transition ${
            showParking
              ? "border-indigo-800 bg-indigo-700 text-white"
              : "border-[#0F2942] bg-white/95 text-[#0F2942] hover:bg-indigo-50"
          }`}
        >
          <Car className="h-4 w-4" aria-hidden="true" />
          <span>P ♿</span>
        </button>
      </div>

      {/* High-contrast Map Legend */}
      <div className="pointer-events-auto absolute bottom-6 left-2.5 right-2.5 z-[400] flex max-w-[calc(100%-1.25rem)] flex-wrap gap-x-3 gap-y-1.5 rounded-xl border-2 border-[#0F2942] bg-white/95 px-3 py-2 text-[11px] font-bold text-[#0F2942] shadow sm:bottom-3 sm:left-3 sm:right-auto sm:text-xs">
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
