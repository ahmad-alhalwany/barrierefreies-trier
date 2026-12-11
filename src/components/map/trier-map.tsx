"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import L from "leaflet";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Bath, Car, Compass, Crosshair, ExternalLink, Maximize2, X } from "lucide-react";
import type { OsmPoi } from "@/app/api/trier-osm/route";
import {
  buildOsmClusters,
  OSM_MARKER_MIN_ZOOM,
  type MapViewport,
} from "@/components/map/osm-place-clusters";
import {
  TRIER_CENTER,
  type Coordinates,
  type OrientationFeature,
  type TrierLocation,
  type WheelchairStatus,
} from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import { ROUTE_PICKER_COPY } from "@/i18n/route-picker-dict";

interface TrierMapProps {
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

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createScoreIcon(
  score: number,
  isSelected: boolean,
  large: boolean
): L.DivIcon {
  const color = score >= 4 ? "#15803d" : score === 3 ? "#d97706" : "#b91c1c";
  const ring = isSelected ? "0 0 0 5px #008080" : "0 2px 8px rgba(15,41,66,0.4)";
  const size = large ? 48 : 38;
  const fontSize = large ? 17 : 14;

  return L.divIcon({
    className: "bt-custom-marker",
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: ${color};
      color: #ffffff;
      border: 3px solid #ffffff;
      box-shadow: ${ring};
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: ${fontSize}px;
    ">${score}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createClusterIcon(count: number, label: string, large: boolean): L.DivIcon {
  const size = large ? 48 : 40;
  const fontSize = count >= 100 ? 11 : count >= 10 ? 13 : 15;
  return L.divIcon({
    className: "bt-osm-cluster-marker",
    html: `<div role="button" aria-label="${escapeHtml(label)}" style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: #0f2942;
      color: #fef08a;
      border: 3px solid #ffffff;
      box-shadow: 0 2px 8px rgba(15,41,66,0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: ${fontSize}px;
      line-height: 1;
      cursor: pointer;
    ">${count}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function wheelchairCircleColor(status: WheelchairStatus): string {
  if (status === "yes") return "#0f766e";
  if (status === "limited") return "#b45309";
  return "#b91c1c";
}

function createOrientationIcon(
  kind: OrientationFeature["kind"],
  srLabel: string
): L.DivIcon {
  const isSignal = kind === "acoustic_signal";
  const bg = isSignal ? "#6d28d9" : "#0f2942";
  const symbol = isSignal ? "♪" : "≡";

  return L.divIcon({
    className: "bt-orientation-marker",
    html: `<div style="
      width: 24px;
      height: 24px;
      border-radius: 9999px;
      background: ${bg};
      color: #fef08a;
      border: 2px solid #ffffff;
      box-shadow: 0 2px 5px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 12px;
    "><span aria-hidden="true">${symbol}</span><span class="sr-only">${escapeHtml(
      srLabel
    )}</span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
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
  reducedMotion,
}: {
  locations: TrierLocation[];
  target?: TrierLocation;
  routeCoordinates?: Coordinates[];
  userPosition?: Coordinates | null;
  reducedMotion: boolean;
}) {
  const map = useMap();
  const hasFittedInitialRef = useRef(false);

  useEffect(() => {
    if (hasFittedInitialRef.current || locations.length === 0) return;
    hasFittedInitialRef.current = true;
    const coreAnchors = locations.filter((l) => !l.osmMeta);
    const fitTargets = coreAnchors.length > 0 ? coreAnchors : locations;
    const bounds = L.latLngBounds(
      fitTargets.map(
        (loc) => [loc.coordinates.lat, loc.coordinates.lng] as [number, number]
      )
    );
    const frame = window.requestAnimationFrame(() => {
      map.invalidateSize();
      // Non-animated so we can clamp zoom synchronously (clusters only below z14)
      map.fitBounds(bounds, {
        padding: [36, 36],
        maxZoom: 15,
        animate: false,
      });
      if (map.getZoom() < OSM_MARKER_MIN_ZOOM) {
        map.setZoom(OSM_MARKER_MIN_ZOOM, { animate: false });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [map, locations, reducedMotion]);

  useEffect(() => {
    if (!target) return;
    if (reducedMotion) {
      map.setView([target.coordinates.lat, target.coordinates.lng], 17, {
        animate: false,
      });
    } else {
      map.flyTo([target.coordinates.lat, target.coordinates.lng], 17, {
        duration: 0.7,
      });
    }
  }, [map, target, reducedMotion]);

  useEffect(() => {
    if (!routeCoordinates || routeCoordinates.length < 2) return;
    const bounds = L.latLngBounds(
      routeCoordinates.map((c) => [c.lat, c.lng] as [number, number])
    );
    map.fitBounds(bounds, {
      padding: [44, 44],
      maxZoom: 16,
      animate: !reducedMotion,
    });
  }, [map, routeCoordinates, reducedMotion]);

  useEffect(() => {
    if (!userPosition) return;
    if (reducedMotion) {
      map.setView([userPosition.lat, userPosition.lng], 16, { animate: false });
    } else {
      map.flyTo([userPosition.lat, userPosition.lng], 16, { duration: 0.8 });
    }
  }, [map, userPosition, reducedMotion]);

  return null;
}

function MapClickPicker({
  active,
  onPick,
}: {
  active: boolean;
  onPick?: (point: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e) {
      if (active && onPick) {
        onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}

function MapViewportTracker({
  onChange,
}: {
  onChange: (vp: MapViewport) => void;
}) {
  const map = useMap();

  const emit = () => {
    const b = map.getBounds();
    onChange({
      zoom: map.getZoom(),
      south: b.getSouth(),
      west: b.getWest(),
      north: b.getNorth(),
      east: b.getEast(),
    });
  };

  useMapEvents({
    moveend: emit,
    zoomend: emit,
  });

  useEffect(() => {
    const b = map.getBounds();
    onChange({
      zoom: map.getZoom(),
      south: b.getSouth(),
      west: b.getWest(),
      north: b.getNorth(),
      east: b.getEast(),
    });
  }, [map, onChange]);

  return null;
}

function ZoomOnClusterClick({
  lat,
  lng,
  children,
  ariaLabel,
  large,
  count,
}: {
  lat: number;
  lng: number;
  children?: ReactNode;
  ariaLabel: string;
  large: boolean;
  count: number;
}) {
  const map = useMap();
  return (
    <Marker
      position={[lat, lng]}
      zIndexOffset={300}
      title={ariaLabel}
      alt={ariaLabel}
      icon={createClusterIcon(count, ariaLabel, large)}
      eventHandlers={{
        click: () => {
          const nextZoom = Math.min(
            Math.max(map.getZoom() + 2, OSM_MARKER_MIN_ZOOM),
            18
          );
          map.setView([lat, lng], nextZoom, { animate: true });
        },
      }}
    >
      {children}
    </Marker>
  );
}

export default function TrierMap({
  locations,
  barrierReports,
  selectedLocationId,
  onSelectLocation,
  routeCoordinates,
  mapPickMode = null,
  onMapPickPoint,
  onCancelMapPick,
  onSelectRouteEndpoint,
}: TrierMapProps) {
  const { locale, t } = useLocale();
  const pickerCopy = ROUTE_PICKER_COPY[locale];
  const {
    prefersReducedMotion,
    derivedDefaults,
    needsRevision,
    largeMapElements,
    toggleLargeMapElements,
  } = useAccessibility();
  const selectedLocation = locations.find((l) => l.id === selectedLocationId);

  const [viewport, setViewport] = useState<MapViewport | null>(null);
  const [osmPois, setOsmPois] = useState<OsmPoi[]>([]);
  const [showToilets, setShowToilets] = useState(false);
  const [showParking, setShowParking] = useState(false);
  const [osmLoaded, setOsmLoaded] = useState(false);

  const detailLocations = useMemo(
    () => locations.filter((loc) => !loc.osmMeta),
    [locations]
  );
  const osmLocations = useMemo(
    () => locations.filter((loc) => Boolean(loc.osmMeta)),
    [locations]
  );
  const { clusters: osmClusters, singles: osmSingles } = useMemo(
    () => buildOsmClusters(osmLocations, viewport),
    [osmLocations, viewport]
  );

  const selectedOsmOutsideView = useMemo(() => {
    if (!selectedLocation?.osmMeta) return null;
    if (osmSingles.some((l) => l.id === selectedLocation.id)) return null;
    if (osmClusters.some((c) => c.members.some((m) => m.id === selectedLocation.id))) {
      return null;
    }
    return selectedLocation;
  }, [selectedLocation, osmSingles, osmClusters]);

  const [showOrientation, setShowOrientation] = useState(false);
  const [orientationLoaded, setOrientationLoaded] = useState(false);
  const [orientationFeatures, setOrientationFeatures] = useState<
    OrientationFeature[]
  >([]);

  // Auto-enable Orientierung layer when user picks Blind or Low-Vision in "Meine Bedürfnisse"
  useEffect(() => {
    if (needsRevision > 0 && derivedDefaults.preferOrientationLayer) {
      setShowOrientation(true);
      if (!orientationLoaded) {
        setOrientationLoaded(true);
        void import("@/data/osm/overpass-orientation")
          .then((mod) => mod.loadTrierOrientationFeatures())
          .then((res) => setOrientationFeatures(res.features))
          .catch(() => {});
      }
    }
  }, [needsRevision, derivedDefaults.preferOrientationLayer, orientationLoaded]);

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

  const handleToggleOrientation = async () => {
    const next = !showOrientation;
    setShowOrientation(next);
    if (next && !orientationLoaded) {
      setOrientationLoaded(true);
      try {
        const { loadTrierOrientationFeatures } = await import(
          "@/data/osm/overpass-orientation"
        );
        const res = await loadTrierOrientationFeatures();
        setOrientationFeatures(res.features);
      } catch {
        // Non-fatal
      }
    }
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

  const wheelchairText = (status: WheelchairStatus) =>
    status === "yes"
      ? t.osm.wheelchairYes
      : status === "limited"
        ? t.osm.wheelchairLimited
        : t.osm.wheelchairNo;

  const wheelchairSymbol = (status: WheelchairStatus) =>
    status === "yes" ? "✓" : status === "limited" ? "~" : "✗";

  const clusterLabel = (count: number) =>
    locale === "ar"
      ? `${count} أماكن في هذه المنطقة – تكبير`
      : locale === "uk"
        ? `${count} місць у цій зоні – збільшити`
        : locale === "en"
          ? `${count} places in this area – zoom in`
          : `${count} Orte in diesem Bereich – vergrößern`;

  const renderOsmPopup = (loc: TrierLocation) => {
    const osmMeta = loc.osmMeta;
    if (!osmMeta) return null;
    const statusLabel = wheelchairText(osmMeta.wheelchair);
    const rampVal = osmMeta.rampWheelchair ?? osmMeta.ramp;
    return (
      <Popup>
        <div className="min-w-[220px] max-w-[270px] space-y-2 text-[#0F2942]">
          <div className="flex flex-wrap items-center gap-1 text-[11px] font-bold">
            <span className="rounded bg-slate-100 px-1.5 py-0.5 uppercase text-[#0F2942]">
              {t.categories[loc.category]}
            </span>
            {osmMeta.rawCategory && (
              <span className="rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                {osmMeta.rawCategory}
              </span>
            )}
            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-teal-950">
              {t.osm.osmSourceBadge}
            </span>
          </div>

          <div className="text-sm font-extrabold leading-snug">{loc.name}</div>

          {loc.address && (
            <div className="text-xs text-slate-700">{loc.address}</div>
          )}

          <div
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${
              osmMeta.wheelchair === "yes"
                ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                : osmMeta.wheelchair === "limited"
                  ? "border-amber-700 bg-amber-50 text-amber-950"
                  : "border-red-700 bg-red-50 text-red-950"
            }`}
          >
            <span aria-hidden="true">{wheelchairSymbol(osmMeta.wheelchair)}</span>
            <span>
              <span className="sr-only">{t.osm.wheelchairStatusLabel}: </span>
              {statusLabel}
            </span>
          </div>

          {osmMeta.wheelchairDescription && (
            <div className="rounded-lg bg-slate-50 p-2 text-xs text-slate-800">
              {osmMeta.wheelchairDescription}
            </div>
          )}

          <div className="space-y-0.5 text-xs text-slate-800">
            {osmMeta.toiletsWheelchair && (
              <div>
                <strong>{t.osm.tagToiletsWheelchair}:</strong>{" "}
                {osmMeta.toiletsWheelchair}
              </div>
            )}
            {osmMeta.entrance && (
              <div>
                <strong>{t.osm.tagEntrance}:</strong> {osmMeta.entrance}
              </div>
            )}
            {osmMeta.stepCount !== undefined && (
              <div>
                <strong>{t.osm.tagSteps}:</strong> {osmMeta.stepCount}
              </div>
            )}
            {osmMeta.doorWidth && (
              <div>
                <strong>{t.osm.tagDoorWidth}:</strong> {osmMeta.doorWidth}
              </div>
            )}
            {rampVal && (
              <div>
                <strong>{t.osm.tagRamp}:</strong> {rampVal}
              </div>
            )}
            {osmMeta.website && (
              <div>
                <a
                  href={osmMeta.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#008080] underline"
                >
                  <span>{t.osm.tagWebsite}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-1.5 text-[11px] text-slate-600">
            {onSelectRouteEndpoint && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onSelectRouteEndpoint("from", {
                      name: loc.name,
                      lat: loc.coordinates.lat,
                      lng: loc.coordinates.lng,
                    })
                  }
                  className="min-h-9 rounded-lg bg-[#008080] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#0F2942]"
                >
                  {pickerCopy.setAsStart}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSelectRouteEndpoint("to", {
                      name: loc.name,
                      lat: loc.coordinates.lat,
                      lng: loc.coordinates.lng,
                    })
                  }
                  className="min-h-9 rounded-lg bg-[#0F2942] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#008080]"
                >
                  {pickerCopy.setAsDest}
                </button>
              </div>
            )}
            <div>{t.osm.sourceOdbl}</div>
            <a
              href={osmMeta.osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 font-extrabold text-[#0F2942] underline hover:text-[#008080]"
            >
              <span>
                {t.osm.viewOsmObject} ({osmMeta.osmType}/{osmMeta.osmId})
              </span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Popup>
    );
  };

  return (
    <div
      role="region"
      aria-label={t.home.mapRegionLabel}
      className="relative h-[380px] w-full overflow-hidden rounded-2xl border-2 border-[#0F2942] shadow-md sm:h-[460px] lg:h-[640px]"
    >
      <MapContainer
        center={[TRIER_CENTER.lat, TRIER_CENTER.lng]}
        zoom={14}
        scrollWheelZoom
        preferCanvas
        keyboard={false}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors (ODbL)'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewportController
          locations={detailLocations.length > 0 ? detailLocations : locations}
          target={selectedLocation}
          routeCoordinates={routeCoordinates}
          userPosition={userPos}
          reducedMotion={prefersReducedMotion}
        />
        <MapViewportTracker onChange={setViewport} />
        <MapClickPicker
          active={Boolean(mapPickMode)}
          onPick={(pt) => onMapPickPoint?.(pt)}
        />

        {routeCoordinates && routeCoordinates.length >= 2 && (
          <Polyline
            positions={routeCoordinates.map((c) => [c.lat, c.lng])}
            pathOptions={{
              color: "#008080",
              weight: largeMapElements ? 10 : 6,
              opacity: 0.94,
              dashArray: largeMapElements ? undefined : "10 6",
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

        {/* Detailed / community example places — keep keyboard-focusable */}
        {detailLocations.map((loc) => (
          <Marker
            key={loc.id}
            position={[loc.coordinates.lat, loc.coordinates.lng]}
            zIndexOffset={350}
            title={loc.name}
            alt={loc.name}
            icon={createScoreIcon(
              loc.accessibilityScore,
              loc.id === selectedLocationId,
              largeMapElements
            )}
            eventHandlers={{
              click: () => onSelectLocation?.(loc),
            }}
          >
            <Popup>
              <div className="min-w-[215px] space-y-2 text-[#0F2942]">
                <div className="flex flex-wrap items-center gap-1 text-[11px] font-bold">
                  <span className="uppercase text-[#008080]">
                    {t.categories[loc.category]} •{" "}
                    {loc.dataSource === "detail_profile" && !loc.isCommunityAdded
                      ? `Demo: ${loc.accessibilityScore}/5`
                      : `${loc.accessibilityScore}/5`}
                  </span>
                  {loc.dataSource === "detail_profile" && (
                    <>
                      <span className="rounded bg-[#0F2942] px-1.5 py-0.5 text-[10px] text-white">
                        {t.osm.detailProfileBadge}
                      </span>
                      <span className="rounded border border-amber-500 bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-950">
                        {t.osm.exampleSourceBadge}
                      </span>
                    </>
                  )}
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

        {/* Accessible cluster buttons (focusable) below zoom ~14 */}
        {osmClusters.map((cluster) => {
          const label = clusterLabel(cluster.count);
          return (
            <ZoomOnClusterClick
              key={cluster.id}
              lat={cluster.lat}
              lng={cluster.lng}
              count={cluster.count}
              ariaLabel={label}
              large={largeMapElements}
            >
              <Popup>
                <div className="text-xs font-extrabold text-[#0F2942]">
                  {label}
                </div>
              </Popup>
            </ZoomOnClusterClick>
          );
        })}

        {/* OSM places as canvas CircleMarkers — not in Tab order */}
        {[...osmSingles, ...(selectedOsmOutsideView ? [selectedOsmOutsideView] : [])].map(
          (loc) => {
            const status = loc.osmMeta?.wheelchair ?? "limited";
            const isSelected = loc.id === selectedLocationId;
            return (
              <CircleMarker
                key={loc.id}
                center={[loc.coordinates.lat, loc.coordinates.lng]}
                radius={largeMapElements ? (isSelected ? 12 : 9) : isSelected ? 9 : 6}
                pathOptions={{
                  color: "#ffffff",
                  weight: isSelected ? 3 : 2,
                  fillColor: wheelchairCircleColor(status),
                  fillOpacity: 0.92,
                }}
                eventHandlers={{
                  click: () => onSelectLocation?.(loc),
                }}
              >
                {renderOsmPopup(loc)}
              </CircleMarker>
            );
          }
        )}

        {showOrientation &&
          orientationFeatures.map((feat) => {
            const label =
              feat.kind === "acoustic_signal"
                ? t.osm.acousticSignal
                : t.osm.tactileCrossing;
            const symbol = feat.kind === "acoustic_signal" ? "♪" : "≡";
            return (
              <Marker
                key={feat.id}
                position={[feat.lat, feat.lng]}
                keyboard={false}
                interactive
                zIndexOffset={220}
                icon={createOrientationIcon(feat.kind, label)}
              >
                <Popup>
                  <div className="min-w-[210px] space-y-1.5 text-[#0F2942]">
                    <div className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-yellow-200">
                      <span aria-hidden="true">{symbol}</span>
                      <span>{label}</span>
                    </div>
                    {feat.name && (
                      <div className="text-sm font-extrabold">{feat.name}</div>
                    )}
                    <ul className="space-y-0.5 text-xs font-bold text-slate-800">
                      {feat.tactilePaving && <li>✓ {t.osm.tactileYes}</li>}
                      {feat.soundSignal && <li>✓ {t.osm.soundYes}</li>}
                      {feat.vibrationSignal && <li>✓ {t.osm.vibrationYes}</li>}
                    </ul>
                    <div className="border-t border-slate-200 pt-1.5 text-[11px] text-slate-600">
                      {onSelectRouteEndpoint && (
                        <div className="mb-2 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectRouteEndpoint("from", {
                                name: feat.name ?? t.osm.tactileCrossing,
                                lat: feat.lat,
                                lng: feat.lng,
                              })
                            }
                            className="min-h-9 rounded-lg bg-[#008080] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#0F2942]"
                          >
                            {pickerCopy.setAsStart}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onSelectRouteEndpoint("to", {
                                name: feat.name ?? t.osm.tactileCrossing,
                                lat: feat.lat,
                                lng: feat.lng,
                              })
                            }
                            className="min-h-9 rounded-lg bg-[#0F2942] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#008080]"
                          >
                            {pickerCopy.setAsDest}
                          </button>
                        </div>
                      )}
                      <div>{t.osm.sourceOdbl}</div>
                      <a
                        href={feat.osmUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 font-extrabold text-[#0F2942] underline"
                      >
                        <span>
                          {t.osm.viewOsmObject} ({feat.osmType}/{feat.osmId})
                        </span>
                        <ExternalLink
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

        {barrierReports.map((rep) => (
          <Marker
            key={rep.id}
            position={[rep.coordinates.lat, rep.coordinates.lng]}
            keyboard={false}
            zIndexOffset={400}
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
                      {t.report.exampleTag} ({t.osm.exampleSourceBadge})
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
            keyboard={false}
            zIndexOffset={260}
            icon={createOsmIcon(poi.kind)}
          >
            <Popup>
              <div className="min-w-[190px] space-y-1 text-[#0F2942]">
                <span className="inline-block rounded bg-sky-100 px-2 py-0.5 text-[11px] font-extrabold text-sky-950">
                  {poi.kind === "toilet" ? "WC ♿" : "P ♿"} •{" "}
                  {poi.osmUrl ? "OpenStreetMap" : t.osm.exampleSourceBadge}
                </span>
                <div className="text-sm font-extrabold">{poi.name}</div>
                {poi.note && (
                  <div className="text-xs text-slate-700">{poi.note}</div>
                )}
                {poi.osmUrl && (
                  <div className="border-t border-slate-200 pt-1 text-[11px] text-slate-600">
                    <div>{t.osm.sourceOdbl}</div>
                    <a
                      href={poi.osmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-extrabold text-[#0F2942] underline"
                    >
                      <span>{t.osm.viewOsmObject}</span>
                      <ExternalLink
                        className="h-3 w-3 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Active Map-Pick Banner (Start A / Destination B) */}
      {mapPickMode && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto absolute left-14 right-3 top-3 z-[450] flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-yellow-300 bg-[#0F2942]/95 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg"
        >
          <span>
            {mapPickMode === "from"
              ? pickerCopy.pickOnMapActiveFrom
              : pickerCopy.pickOnMapActiveTo}
          </span>
          {onCancelMapPick && (
            <button
              type="button"
              onClick={onCancelMapPick}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-white/15 px-2.5 text-xs font-extrabold text-white hover:bg-white/25"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pickerCopy.pickOnMapCancel}</span>
            </button>
          )}
        </div>
      )}

      {/* Top-Right Quick Map Controls: GPS + Orientierung (Blind/Low-Vision) + OSM WC / Disabled Parking */}
      <div className="pointer-events-auto absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={handleLocateMe}
          aria-label={gpsLabel}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white/95 px-2.5 text-xs font-extrabold text-[#0F2942] shadow hover:bg-slate-100"
        >
          <Crosshair className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <span>{gpsLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleToggleOrientation()}
          aria-pressed={showOrientation}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-extrabold shadow transition ${
            showOrientation
              ? "border-purple-900 bg-purple-800 text-yellow-200"
              : "border-[#0F2942] bg-white/95 text-[#0F2942] hover:bg-purple-50"
          }`}
        >
          <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.osm.orientationToggle}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleToilets}
          aria-pressed={showToilets}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-extrabold shadow transition ${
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
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-extrabold shadow transition ${
            showParking
              ? "border-indigo-800 bg-indigo-700 text-white"
              : "border-[#0F2942] bg-white/95 text-[#0F2942] hover:bg-indigo-50"
          }`}
        >
          <Car className="h-4 w-4" aria-hidden="true" />
          <span>P ♿</span>
        </button>

        <button
          type="button"
          onClick={toggleLargeMapElements}
          aria-pressed={largeMapElements}
          title={t.home.largeMapElements}
          aria-label={t.home.largeMapElements}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-extrabold shadow transition ${
            largeMapElements
              ? "border-[#0F2942] bg-[#0F2942] text-yellow-300"
              : "border-[#0F2942] bg-white/95 text-[#0F2942] hover:bg-slate-100"
          }`}
        >
          <Maximize2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">
            {locale === "ar"
              ? "كبير"
              : locale === "en"
                ? "Large"
                : locale === "uk"
                  ? "Великі"
                  : "Groß"}
          </span>
          <span className="hidden sm:inline">{t.home.largeMapElements}</span>
        </button>
      </div>

      {/* High-contrast Color-Independent Map Legend + ODbL Attribution */}
      <div className="pointer-events-auto absolute bottom-6 left-2.5 right-2.5 z-[400] flex max-w-[calc(100%-1.25rem)] flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border-2 border-[#0F2942] bg-white/95 px-3 py-2 text-[11px] font-bold text-[#0F2942] shadow sm:bottom-3 sm:left-3 sm:right-auto sm:max-w-[78%] sm:text-xs">
        <span className="inline-flex items-center gap-1">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-700 text-[9px] font-black text-white"
          >
            5
          </span>
          <span>{t.osm.detailProfileBadge}</span>
        </span>

        <span className="inline-flex items-center gap-1">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded bg-teal-700 text-[10px] font-black text-white"
          >
            ✓
          </span>
          <span>OSM: {t.osm.wheelchairYes}</span>
        </span>

        <span className="inline-flex items-center gap-1">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded bg-amber-700 text-[10px] font-black text-white"
          >
            ~
          </span>
          <span>{t.osm.wheelchairLimited}</span>
        </span>

        <span className="inline-flex items-center gap-1">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded bg-red-700 text-[10px] font-black text-white"
          >
            ✗
          </span>
          <span>{t.osm.wheelchairNo}</span>
        </span>

        {showOrientation && (
          <span className="inline-flex items-center gap-1">
            <span
              aria-hidden="true"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-purple-800 text-[10px] font-black text-yellow-200"
            >
              ♪
            </span>
            <span
              aria-hidden="true"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#0F2942] text-[10px] font-black text-yellow-200"
            >
              ≡
            </span>
            <span>{t.osm.orientationToggle}</span>
          </span>
        )}

        <span className="inline-flex items-center gap-1">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded bg-amber-600 text-[10px] font-black text-white"
          >
            !
          </span>
          <span>{t.detail.mapBarrierLegend}</span>
        </span>

        <span className="text-[10px] font-semibold text-slate-600">
          © OpenStreetMap (ODbL)
        </span>
      </div>
    </div>
  );
}
