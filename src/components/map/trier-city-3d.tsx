"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as maplibregl from "maplibre-gl";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Compass,
  FileText,
  Navigation,
  Pause,
  Play,
  Route,
  Users,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import { useLocale } from "@/context/locale-context";
import { useLocations } from "@/context/locations-context";
import { speakText, stopSpeaking } from "@/data/services/speech-service";
import { triggerHapticCue } from "@/domain/services/guidance-service";
import {
  TRIER_CENTER,
  type Coordinates,
  type TrierLocation,
} from "@/domain/models/location";
import type { BarrierReport } from "@/domain/models/report";
import { CITY_3D_COPY } from "@/i18n/city-3d-dict";

interface TrierCity3DProps {
  locations: TrierLocation[];
  barrierReports: BarrierReport[];
  selectedLocationId?: string | null;
  onSelectLocation?: (location: TrierLocation) => void;
  routeCoordinates?: Coordinates[];
}

type CrowdLevel = "low" | "medium" | "high";

const INITIAL_CROWD_PERCENT: Record<string, number> = {
  "porta-nigra": 82,
  "rathaus-trier": 48,
  "auslaenderbehoerde-trier": 76,
  "trier-hauptbahnhof": 64,
  "universitaet-trier": 35,
  "klinikum-mutterhaus": 28,
};

// Real street-level accessible walking waypoints through central Trier
const TRIER_STREET_ROUTE: [number, number][] = [
  [6.6441, 49.7596], // Porta Nigra
  [6.6435, 49.7586], // Simeonstraße North
  [6.6424, 49.7574], // Simeonstraße Mid
  [6.6414, 49.7567], // Hauptmarkt
  [6.6401, 49.7556], // Fleischstraße
  [6.6386, 49.7536], // Kornmarkt
  [6.6373, 49.7501], // Rathaus Trier (Am Augustinerhof)
  [6.6352, 49.7518], // Neustraße / Feldstraße
  [6.6345, 49.7536], // Klinikum Mutterhaus
  [6.6366, 49.7568], // Nordallee West
  [6.6408, 49.7598], // Nordallee / Porta-Nigra-Platz
  [6.6472, 49.7615], // Ausländerbehörde (Thyrsusstraße)
  [6.6502, 49.7592], // Theodor-Heuss-Allee
  [6.6524, 49.7568], // Trier Hauptbahnhof
  [6.6486, 49.7582], // Bahnhofstraße back toward Porta Nigra
  [6.6441, 49.7596],
];

function getCrowdLevel(pct: number): CrowdLevel {
  if (pct >= 70) return "high";
  if (pct >= 40) return "medium";
  return "low";
}

function getCrowdColor(pct: number): string {
  if (pct >= 70) return "#dc2626";
  if (pct >= 40) return "#d97706";
  return "#16a34a";
}

function distanceMeters(a: Coordinates, b: Coordinates): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

function interpolateRoute(
  route: [number, number][],
  t: number
): [number, number] {
  const totalSegs = route.length - 1;
  const scaled = Math.max(0, Math.min(0.9999, t)) * totalSegs;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const [lng1, lat1] = route[idx];
  const [lng2, lat2] = route[idx + 1];
  return [lng1 + (lng2 - lng1) * frac, lat1 + (lat2 - lat1) * frac];
}

export default function TrierCity3D({
  locations,
  barrierReports,
  selectedLocationId,
  onSelectLocation,
  routeCoordinates,
}: TrierCity3DProps) {
  const { locale, t } = useLocale();
  const { prefersReducedMotion, derivedDefaults, needsRevision, hapticsEnabled } =
    useAccessibility();
  const { liveFeed } = useLocations();
  const copy = CITY_3D_COPY[locale];

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const routeEndpointMarkersRef = useRef<maplibregl.Marker[]>([]);
  const walkerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const buildingLayerIdsRef = useRef<string[]>([]);
  const routeCoordinatesRef = useRef<Coordinates[] | undefined>(routeCoordinates);
  const fallbackAppliedRef = useRef(false);

  const [isTourRunning, setIsTourRunning] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [showBarriersLayer, setShowBarriersLayer] = useState(true);
  const [show3dBuildings, setShow3dBuildings] = useState(true);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Respect "Meine Bedürfnisse" (e.g. deaf profile disables sound-only assumptions)
  useEffect(() => {
    if (needsRevision > 0) {
      setAudioEnabled(!derivedDefaults.preferCaptions);
    }
  }, [needsRevision, derivedDefaults.preferCaptions]);
  const [followCamera, setFollowCamera] = useState(true);
  const [showCrowdLayer, setShowCrowdLayer] = useState(true);
  const [crowdMap, setCrowdMap] = useState<Record<string, number>>(
    INITIAL_CROWD_PERCENT
  );
  const [userEditedCrowd, setUserEditedCrowd] = useState(false);

  // Sync live time-of-day Trier crowd feed automatically until user manually overrides
  useEffect(() => {
    if (!userEditedCrowd && liveFeed?.crowdByLocation) {
      setCrowdMap((prev) => ({ ...prev, ...liveFeed.crowdByLocation }));
    }
  }, [liveFeed, userEditedCrowd]);
  const [gpsActive, setGpsActive] = useState(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);
  const [activeNarration, setActiveNarration] = useState<{
    title: string;
    detail: string;
    isBarrier?: boolean;
    isExample?: boolean;
    locationId?: string;
    distance?: number;
  } | null>(null);

  const tourRunningRef = useRef(isTourRunning);
  const audioEnabledRef = useRef(audioEnabled);
  const followCamRef = useRef(followCamera);
  const crowdMapRef = useRef(crowdMap);
  const lastSpokenKeyRef = useRef<string>("");
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    tourRunningRef.current = isTourRunning;
  }, [isTourRunning]);

  useEffect(() => {
    audioEnabledRef.current = audioEnabled;
    if (!audioEnabled) stopSpeaking();
  }, [audioEnabled]);

  useEffect(() => {
    followCamRef.current = followCamera;
  }, [followCamera]);

  useEffect(() => {
    crowdMapRef.current = crowdMap;
  }, [crowdMap]);

  useEffect(() => {
    routeCoordinatesRef.current = routeCoordinates;
  }, [routeCoordinates]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (watchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation?.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const crowdLabelText = (pct: number) => {
    const lvl = getCrowdLevel(pct);
    if (lvl === "high") return copy.crowdHigh;
    if (lvl === "medium") return copy.crowdMedium;
    return copy.crowdLow;
  };

  const announceLocation = (loc: TrierLocation, dist?: number) => {
    const key = `loc-${loc.id}`;
    if (lastSpokenKeyRef.current === key) return;
    lastSpokenKeyRef.current = key;

    const pct = crowdMapRef.current[loc.id] ?? 45;
    const summary = [
      `${copy.approachingPrefix} ${loc.name}.`,
      `${t.home.scoreLabel}: ${loc.accessibilityScore} / 5.`,
      `${copy.crowdSpokenPrefix} ${crowdLabelText(pct)} (${pct}%).`,
      `${t.home.pavementLabel}: ${loc.pavementType}.`,
      `${t.home.ramp}: ${loc.hasWheelchairRamp ? t.home.available : t.home.notAvailable}.`,
    ].join(" ");

    setActiveNarration({
      title: loc.name,
      detail: summary,
      locationId: loc.id,
      distance: dist,
    });

    if (audioEnabledRef.current) {
      speakText(summary, { lang: t.speechLang, rate: 0.96 });
    }
    triggerHapticCue("arrived", hapticsEnabled);
  };

  const announceBarrier = (rep: BarrierReport, dist?: number) => {
    const key = `bar-${rep.id}`;
    if (lastSpokenKeyRef.current === key) return;
    lastSpokenKeyRef.current = key;

    const summary = `${copy.barrierWarningPrefix} ${rep.title}. ${rep.locationName}. ${rep.description}`;
    setActiveNarration({
      title: rep.title,
      detail: summary,
      isBarrier: true,
      isExample: rep.isExample,
      distance: dist,
    });

    if (audioEnabledRef.current) {
      speakText(summary, { lang: t.speechLang, rate: 0.96 });
    }
    triggerHapticCue("warning", hapticsEnabled);
  };

  const crowdGeoJson = useMemo(() => {
    return {
      type: "FeatureCollection" as const,
      features: locations.map((loc) => {
        const pct = crowdMap[loc.id] ?? 45;
        return {
          type: "Feature" as const,
          properties: {
            id: loc.id,
            pct,
            color: getCrowdColor(pct),
            radius: 26 + (pct / 100) * 34,
          },
          geometry: {
            type: "Point" as const,
            coordinates: [loc.coordinates.lng, loc.coordinates.lat],
          },
        };
      }),
    };
  }, [locations, crowdMap]);

  const barrierGeoJson = useMemo(() => {
    return {
      type: "FeatureCollection" as const,
      features: barrierReports.map((rep) => ({
        type: "Feature" as const,
        properties: {
          id: rep.id,
          color: rep.severity === "critical" ? "#dc2626" : "#d97706",
          radius: rep.severity === "critical" ? 30 : 22,
        },
        geometry: {
          type: "Point" as const,
          coordinates: [rep.coordinates.lng, rep.coordinates.lat],
        },
      })),
    };
  }, [barrierReports]);

  // Initialize Real 3D OpenFreeMap / MapLibre GL City of Trier
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

    const map = new maplibregl.Map({
      container,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [TRIER_CENTER.lng, TRIER_CENTER.lat - 0.0028],
      zoom: 15.2,
      pitch: 60,
      bearing: -22,
      canvasContextAttributes: { antialias: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "top-right"
    );

    const setupCustomLayers = () => {
      map.resize();
      setMapLoaded(true);

      const initialRoute = routeCoordinatesRef.current;
      const hasCustomRoute = Boolean(initialRoute && initialRoute.length >= 2);

      if (hasCustomRoute && initialRoute) {
        const routeBounds = new maplibregl.LngLatBounds();
        for (const c of initialRoute) routeBounds.extend([c.lng, c.lat]);
        map.fitBounds(routeBounds, {
          padding: 64,
          maxZoom: 16.5,
          pitch: 58,
          bearing: -22,
          duration: 0,
        });
      } else if (locations.length > 0) {
        const initialBounds = new maplibregl.LngLatBounds();
        for (const loc of locations) {
          initialBounds.extend([loc.coordinates.lng, loc.coordinates.lat]);
        }
        map.fitBounds(initialBounds, {
          padding: 56,
          maxZoom: 15.5,
          pitch: 58,
          bearing: -22,
          duration: 0,
        });
      }

      // Enhance 3D extruded buildings from OpenStreetMap building data
      const layers = map.getStyle()?.layers ?? [];
      const extrusionIds = layers
        .filter((l) => l.type === "fill-extrusion")
        .map((l) => l.id);

      if (extrusionIds.length === 0) {
        const buildingSource = layers.find(
          (l) => "source-layer" in l && l["source-layer"] === "building"
        );
        if (
          buildingSource &&
          "source" in buildingSource &&
          buildingSource.source &&
          !map.getLayer("trier-3d-buildings")
        ) {
          map.addLayer({
            id: "trier-3d-buildings",
            source: String(buildingSource.source),
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: 13,
            paint: {
              "fill-extrusion-color": "#e2d9cb",
              "fill-extrusion-height": [
                "coalesce",
                ["get", "render_height"],
                12,
              ],
              "fill-extrusion-base": [
                "coalesce",
                ["get", "render_min_height"],
                0,
              ],
              "fill-extrusion-opacity": 0.88,
            },
          });
          extrusionIds.push("trier-3d-buildings");
        }
      }
      buildingLayerIdsRef.current = extrusionIds;

      // Add real street-following accessible route line (uses active A->B route immediately if present)
      const routeCoords =
        hasCustomRoute && initialRoute
          ? initialRoute.map((c) => [c.lng, c.lat])
          : TRIER_STREET_ROUTE;

      if (!map.getSource("trier-accessible-route")) {
        map.addSource("trier-accessible-route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: routeCoords,
            },
          },
        });
      }

      if (!map.getLayer("trier-accessible-route-casing")) {
        map.addLayer({
          id: "trier-accessible-route-casing",
          type: "line",
          source: "trier-accessible-route",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": "#ffffff",
            "line-width": hasCustomRoute ? 10 : 8,
            "line-opacity": 0.95,
          },
        });
      }

      if (!map.getLayer("trier-accessible-route-line")) {
        map.addLayer({
          id: "trier-accessible-route-line",
          type: "line",
          source: "trier-accessible-route",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": "#008080",
            "line-width": hasCustomRoute ? 6 : 4.5,
            ...(hasCustomRoute ? {} : { "line-dasharray": [2, 1.2] }),
          },
        });
      }

      // Add live Crowd / Congestion Density Circle Heatmap Layer
      if (!map.getSource("trier-crowd-zones")) {
        map.addSource("trier-crowd-zones", {
          type: "geojson",
          data: crowdGeoJson,
        });
      }

      if (!map.getLayer("trier-crowd-zones-halo")) {
        map.addLayer({
          id: "trier-crowd-zones-halo",
          type: "circle",
          source: "trier-crowd-zones",
          paint: {
            "circle-radius": ["get", "radius"],
            "circle-color": ["get", "color"],
            "circle-opacity": 0.28,
            "circle-blur": 0.45,
            "circle-stroke-width": 2,
            "circle-stroke-color": ["get", "color"],
            "circle-stroke-opacity": 0.75,
          },
        });
      }

      // Add Hazard / Barrier Danger Zone Halos
      if (!map.getSource("trier-barrier-zones")) {
        map.addSource("trier-barrier-zones", {
          type: "geojson",
          data: barrierGeoJson,
        });
      }

      if (!map.getLayer("trier-barrier-zones-halo")) {
        map.addLayer({
          id: "trier-barrier-zones-halo",
          type: "circle",
          source: "trier-barrier-zones",
          paint: {
            "circle-radius": ["get", "radius"],
            "circle-color": ["get", "color"],
            "circle-opacity": 0.26,
            "circle-stroke-width": 2.5,
            "circle-stroke-color": ["get", "color"],
            "circle-stroke-opacity": 0.85,
          },
        });
      }
    };

    map.on("style.load", setupCustomLayers);

    // Automatic OSM raster fallback if OpenFreeMap vector tiles fail to load
    map.on("error", () => {
      if (!fallbackAppliedRef.current && !map.isStyleLoaded()) {
        fallbackAppliedRef.current = true;
        map.setStyle({
          version: 8,
          sources: {
            osm: {
              type: "raster",
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              tileSize: 256,
              attribution: "© OpenStreetMap contributors (ODbL)",
            },
          },
          layers: [{ id: "osm-raster", type: "raster", source: "osm" }],
        });
      }
    });

    // Ensure WebGL canvas resizes properly on mobile / tab switch
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            map.resize();
          })
        : null;
    resizeObserver?.observe(container);

    // Live Blue User / Walker Marker
    const walkerEl = document.createElement("div");
    walkerEl.style.cssText =
      "width:22px;height:22px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 8px rgba(37,99,235,0.28);";
    const walkerMarker = new maplibregl.Marker({ element: walkerEl })
      .setLngLat(TRIER_STREET_ROUTE[0])
      .addTo(map);
    walkerMarkerRef.current = walkerMarker;

    mapRef.current = map;

    return () => {
      resizeObserver?.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      routeEndpointMarkersRef.current.forEach((m) => m.remove());
      routeEndpointMarkersRef.current = [];
      walkerMarker.remove();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update Crowd GeoJSON, Hazard Halos, 3D Buildings, & custom A->B shortest accessible route
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const src = map.getSource("trier-crowd-zones") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (src) {
      src.setData(crowdGeoJson);
    }

    const barrierSrc = map.getSource("trier-barrier-zones") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (barrierSrc) {
      barrierSrc.setData(barrierGeoJson);
    }

    const routeSrc = map.getSource("trier-accessible-route") as
      | maplibregl.GeoJSONSource
      | undefined;
    const hasCustomRoute = Boolean(
      routeCoordinates && routeCoordinates.length >= 2
    );
    if (routeSrc) {
      const coords =
        hasCustomRoute && routeCoordinates
          ? routeCoordinates.map((c) => [c.lng, c.lat])
          : TRIER_STREET_ROUTE;
      routeSrc.setData({
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: coords,
        },
      });
      if (map.getLayer("trier-accessible-route-line")) {
        map.setPaintProperty(
          "trier-accessible-route-line",
          "line-width",
          hasCustomRoute ? 6 : 4.5
        );
      }
      if (hasCustomRoute && routeCoordinates) {
        const bounds = new maplibregl.LngLatBounds();
        for (const c of routeCoordinates) bounds.extend([c.lng, c.lat]);
        map.fitBounds(bounds, {
          padding: 64,
          pitch: 58,
          maxZoom: 16.5,
          duration: prefersReducedMotion ? 0 : 900,
        });
      }
    }

    // Start (A) & Destination (B) markers for active A->B route
    routeEndpointMarkersRef.current.forEach((m) => m.remove());
    routeEndpointMarkersRef.current = [];
    if (hasCustomRoute && routeCoordinates) {
      const first = routeCoordinates[0];
      const last = routeCoordinates[routeCoordinates.length - 1];
      const makeBadge = (letter: string, bg: string) => {
        const el = document.createElement("div");
        el.style.cssText = `width:32px;height:32px;border-radius:9999px;background:${bg};color:#fff;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.45);font-weight:900;font-size:14px;display:flex;align-items:center;justify-content:center;`;
        el.textContent = letter;
        return el;
      };
      routeEndpointMarkersRef.current.push(
        new maplibregl.Marker({ element: makeBadge("A", "#008080") })
          .setLngLat([first.lng, first.lat])
          .addTo(map),
        new maplibregl.Marker({ element: makeBadge("B", "#0F2942") })
          .setLngLat([last.lng, last.lat])
          .addTo(map)
      );
    }

    if (map.getLayer("trier-crowd-zones-halo")) {
      map.setLayoutProperty(
        "trier-crowd-zones-halo",
        "visibility",
        showCrowdLayer ? "visible" : "none"
      );
    }

    if (map.getLayer("trier-barrier-zones-halo")) {
      map.setLayoutProperty(
        "trier-barrier-zones-halo",
        "visibility",
        showBarriersLayer ? "visible" : "none"
      );
    }

    for (const id of buildingLayerIdsRef.current) {
      if (map.getLayer(id)) {
        map.setLayoutProperty(
          id,
          "visibility",
          show3dBuildings ? "visible" : "none"
        );
      }
    }
  }, [
    crowdGeoJson,
    barrierGeoJson,
    showCrowdLayer,
    showBarriersLayer,
    show3dBuildings,
    routeCoordinates,
    prefersReducedMotion,
    mapLoaded,
  ]);

  // Render crisp, non-overlapping interactive markers for landmarks & barriers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    for (const loc of locations) {
      const pct = crowdMap[loc.id] ?? 45;
      const scoreBg =
        loc.accessibilityScore >= 4
          ? "#15803d"
          : loc.accessibilityScore === 3
            ? "#d97706"
            : "#b91c1c";
      const isSelected = loc.id === selectedLocationId;

      const demoPrefix =
        loc.dataSource !== "osm" && !loc.isCommunityAdded ? "Demo: " : "";
      const el = document.createElement("button");
      el.type = "button";
      el.title = `${loc.name} (${demoPrefix}${loc.accessibilityScore}/5 • Demo ${pct}%)`;
      el.style.cssText = `
        width: ${isSelected ? "42px" : "36px"};
        height: ${isSelected ? "42px" : "36px"};
        border-radius: 9999px;
        background: ${scoreBg};
        color: #ffffff;
        border: 3px solid ${isSelected ? "#fde047" : "#ffffff"};
        box-shadow: 0 3px 10px rgba(15,41,66,0.45);
        font-weight: 800;
        font-size: 13px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      `;
      el.textContent = `${loc.accessibilityScore}`;
      el.onclick = () => flyToLocation(loc);

      const popupHtml = `
        <div style="font-family:system-ui,sans-serif;max-width:230px;color:#0F2942;line-height:1.4;">
          <div style="font-weight:800;font-size:13px;">${loc.name}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${loc.address}</div>
          <div style="margin-top:6px;font-size:11px;font-weight:700;">
            ${t.home.scoreLabel}: ${demoPrefix}${loc.accessibilityScore}/5 • ${crowdLabelText(pct)} (${pct}% Demo)
          </div>
          <div style="margin-top:4px;font-size:11px;">
            ${loc.hasWheelchairRamp ? "✓" : "✗"} ${t.home.ramp} ·
            ${loc.hasElevator ? "✓" : "✗"} ${t.home.elevator} ·
            ${loc.hasAccessibleRestroom ? "✓" : "✗"} ${t.home.restroom}
          </div>
          <a href="/ort/${loc.id}" style="display:inline-block;margin-top:8px;padding:4px 10px;border-radius:8px;background:#0F2942;color:#fff;font-size:11px;font-weight:800;text-decoration:none;">
            ${copy.openDetails} →
          </a>
        </div>
      `;

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([loc.coordinates.lng, loc.coordinates.lat])
        .setPopup(new maplibregl.Popup({ offset: 22 }).setHTML(popupHtml))
        .addTo(map);
      markersRef.current.push(marker);
    }

    if (showBarriersLayer) {
      for (const rep of barrierReports) {
        const el = document.createElement("button");
        el.type = "button";
        el.title = rep.title;
        el.style.cssText = `
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: ${rep.severity === "critical" ? "#b91c1c" : "#d97706"};
          color: #ffffff;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 8px rgba(0,0,0,0.45);
          font-weight: 900;
          font-size: 15px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        `;
        el.textContent = "!";
        el.onclick = () => {
          lastSpokenKeyRef.current = "";
          announceBarrier(rep);
          map.flyTo({
            center: [rep.coordinates.lng, rep.coordinates.lat],
            zoom: 16.5,
            pitch: 62,
            duration: prefersReducedMotion ? 0 : 900,
          });
        };

        const hazardPopupHtml = `
          <div style="font-family:system-ui,sans-serif;max-width:230px;color:#0F2942;line-height:1.4;">
            <div style="font-weight:900;font-size:13px;color:#991b1b;">⚠ ${rep.title}</div>
            <div style="font-size:11px;font-weight:700;color:#008080;margin-top:2px;">${rep.locationName}</div>
            <div style="font-size:11px;margin-top:4px;color:#334155;">${rep.description}</div>
          </div>
        `;

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([rep.coordinates.lng, rep.coordinates.lat])
          .setPopup(
            new maplibregl.Popup({ offset: 18 }).setHTML(hazardPopupHtml)
          )
          .addTo(map);
        markersRef.current.push(marker);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locations, barrierReports, selectedLocationId, crowdMap, showBarriersLayer]);

  // Smooth Animated Street-Level 3D Walking Tour
  useEffect(() => {
    if (!isTourRunning) return;
    let progress = 0;
    let frameId = 0;

    const step = () => {
      if (!tourRunningRef.current) return;
      progress = (progress + 0.00045) % 1;
      const [lng, lat] = interpolateRoute(TRIER_STREET_ROUTE, progress);

      walkerMarkerRef.current?.setLngLat([lng, lat]);

      if (followCamRef.current && mapRef.current) {
        mapRef.current.easeTo({
          center: [lng, lat],
          zoom: 16.3,
          pitch: 62,
          duration: 120,
        });
      }

      const walkerCoords: Coordinates = { lat, lng };
      for (const rep of barrierReports) {
        const d = distanceMeters(walkerCoords, rep.coordinates);
        if (d < 85) {
          announceBarrier(rep, d);
          break;
        }
      }
      for (const loc of locations) {
        const d = distanceMeters(walkerCoords, loc.coordinates);
        if (d < 95) {
          announceLocation(loc, d);
          break;
        }
      }

      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTourRunning, locations, barrierReports]);

  const toggleGps = () => {
    if (gpsActive) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      watchIdRef.current = null;
      setGpsActive(false);
      setGpsStatusMsg(null);
      return;
    }

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatusMsg(copy.gpsUnavailable);
      return;
    }

    setIsTourRunning(false);
    setGpsActive(true);
    setGpsStatusMsg(copy.gpsTrackingActive);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: Coordinates = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        const inTrier =
          coords.lat >= 49.72 &&
          coords.lat <= 49.79 &&
          coords.lng >= 6.59 &&
          coords.lng <= 6.72;

        if (!inTrier) {
          setGpsStatusMsg(copy.gpsOutsideTrier);
          return;
        }

        walkerMarkerRef.current?.setLngLat([coords.lng, coords.lat]);
        if (followCamRef.current && mapRef.current) {
          mapRef.current.flyTo({
            center: [coords.lng, coords.lat],
            zoom: 16.5,
            pitch: 62,
          });
        }
        setGpsStatusMsg(copy.gpsTrackingActive);

        for (const rep of barrierReports) {
          const d = distanceMeters(coords, rep.coordinates);
          if (d <= 200) {
            announceBarrier(rep, d);
            return;
          }
        }
        for (const loc of locations) {
          const d = distanceMeters(coords, loc.coordinates);
          if (d <= 220) {
            announceLocation(loc, d);
            return;
          }
        }
      },
      () => {
        setGpsActive(false);
        setGpsStatusMsg(copy.gpsUnavailable);
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  };

  const flyToLocation = (loc: TrierLocation) => {
    onSelectLocation?.(loc);
    lastSpokenKeyRef.current = "";
    announceLocation(loc);

    mapRef.current?.flyTo({
      center: [loc.coordinates.lng, loc.coordinates.lat],
      zoom: 16.8,
      pitch: 64,
      bearing: -18,
      duration: prefersReducedMotion ? 0 : 1100,
    });
  };

  const updateCrowd = (locId: string, pct: number) => {
    setUserEditedCrowd(true);
    setCrowdMap((prev) => ({ ...prev, [locId]: pct }));
  };

  return (
    <section className="space-y-4 rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-md sm:p-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F2942] sm:text-xl">
          <Compass className="h-6 w-6 text-[#008080]" aria-hidden="true" />
          <span>{copy.title}</span>
        </h2>
        <p className="mt-1 text-sm text-slate-700">{copy.subtitle}</p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (!isTourRunning && gpsActive) toggleGps();
            setIsTourRunning((v) => !v);
          }}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white transition sm:min-h-12 sm:justify-start sm:px-4 sm:text-sm ${
            isTourRunning
              ? "bg-amber-600 hover:bg-amber-700"
              : "bg-[#008080] hover:bg-[#0F2942]"
          }`}
        >
          {isTourRunning ? (
            <>
              <Pause className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
              <span>{copy.pauseTour}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
              <span>{copy.startTour}</span>
            </>
          )}
        </button>

        <div className="grid grid-cols-2 gap-2 sm:contents">
          <button
            type="button"
            onClick={toggleGps}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-center text-xs font-extrabold leading-tight transition sm:min-h-12 sm:justify-start sm:gap-2 sm:px-4 sm:text-sm ${
              gpsActive
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
            }`}
          >
            <Navigation className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            <span>{gpsActive ? copy.stopGps : copy.startGps}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBarriersLayer((v) => !v)}
            aria-pressed={showBarriersLayer}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-center text-xs font-extrabold leading-tight transition sm:min-h-12 sm:justify-start sm:gap-2 sm:px-4 sm:text-sm ${
              showBarriersLayer
                ? "border-red-700 bg-red-50 text-red-950"
                : "border-slate-300 bg-white text-slate-700"
            }`}
          >
            <AlertTriangle className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            <span>
              {showBarriersLayer ? copy.barriersLayerOn : copy.barriersLayerOff}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShow3dBuildings((v) => !v)}
            aria-pressed={show3dBuildings}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-center text-xs font-extrabold leading-tight transition sm:min-h-12 sm:justify-start sm:gap-2 sm:px-4 sm:text-sm ${
              show3dBuildings
                ? "border-[#008080] bg-teal-50 text-[#0F2942]"
                : "border-slate-300 bg-white text-slate-700"
            }`}
          >
            <Building2 className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            <span>
              {show3dBuildings ? copy.buildings3dOn : copy.buildings3dOff}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowCrowdLayer((v) => !v)}
            aria-pressed={showCrowdLayer}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-center text-xs font-extrabold leading-tight transition sm:min-h-12 sm:justify-start sm:gap-2 sm:px-4 sm:text-sm ${
              showCrowdLayer
                ? "border-amber-700 bg-amber-50 text-amber-950"
                : "border-slate-300 bg-white text-slate-700"
            }`}
          >
            <Users className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            <span>{showCrowdLayer ? copy.crowdLayerOn : copy.crowdLayerOff}</span>
          </button>

          <button
            type="button"
            onClick={() => setAudioEnabled((v) => !v)}
            aria-pressed={audioEnabled}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-center text-xs font-extrabold leading-tight transition sm:min-h-12 sm:justify-start sm:gap-2 sm:px-4 sm:text-sm ${
              audioEnabled
                ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                : "border-slate-300 bg-slate-100 text-slate-700"
            }`}
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            )}
            <span>{audioEnabled ? copy.audioOn : copy.audioOff}</span>
          </button>

          <button
            type="button"
            onClick={() => setFollowCamera((v) => !v)}
            aria-pressed={followCamera}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-center text-xs font-extrabold leading-tight transition sm:min-h-12 sm:justify-start sm:gap-2 sm:px-3.5 ${
              followCamera
                ? "border-[#0F2942] bg-[#0F2942] text-white"
                : "border-slate-300 bg-white text-[#0F2942]"
            }`}
          >
            <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.followCam}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("route-from");
              el?.scrollIntoView({ behavior: "smooth", block: "center" });
              el?.focus();
            }}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-[#008080] bg-[#008080] px-3 py-2 text-center text-xs font-extrabold leading-tight text-white transition hover:bg-[#0F2942] sm:min-h-12 sm:justify-start sm:gap-2 sm:px-3.5"
          >
            <Route className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.planRouteCta}</span>
          </button>
        </div>
      </div>

      {gpsStatusMsg && (
        <div
          role="status"
          className="rounded-xl border-2 border-blue-700 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-950"
        >
          {gpsStatusMsg}
        </div>
      )}

      {/* Real 3D OpenStreetMap City Viewport (MapLibre GL) */}
      <div className="relative h-[380px] w-full overflow-hidden rounded-2xl border-2 border-[#0F2942] bg-slate-100 sm:h-[480px] lg:h-[560px]">
        <div
          ref={mapContainerRef}
          role="region"
          className="h-full w-full"
          aria-label={copy.title}
        />

        <div className="pointer-events-none absolute left-3 right-14 top-3 z-10 flex flex-wrap gap-2">
          <span className="max-w-full rounded-lg bg-[#0F2942]/90 px-3 py-1.5 text-xs font-bold leading-snug text-white shadow">
            {!mapLoaded
              ? copy.loading3dMap
              : isTourRunning
                ? copy.tourRunning
                : copy.osmModelBadge}
          </span>
          {routeCoordinates && routeCoordinates.length >= 2 && (
            <span className="rounded-lg border border-teal-300 bg-[#008080]/95 px-3 py-1.5 text-xs font-extrabold text-white shadow">
              ✓ {copy.activeRouteBadge}
            </span>
          )}
        </div>
      </div>

      {/* Color-Independent 3D Map Legend */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-[#0F2942]">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-black text-white">
            5
          </span>
          <span>{copy.legendPlaces}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-red-700 text-[11px] font-black text-white">
            !
          </span>
          <span>{copy.legendHazards}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-6 rounded-full bg-[#008080]" />
          <span>{copy.legendRoute}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-amber-600 bg-amber-400/40" />
          <span>{copy.legendCrowd}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-600 shadow" />
          <span>{copy.legendWalker}</span>
        </span>
      </div>

      {/* Live Audio Narration Banner */}
      {activeNarration && (
        <div
          role="region"
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-4 ${
            activeNarration.isBarrier
              ? "border-amber-700 bg-amber-50 text-amber-950"
              : "border-[#008080] bg-teal-50 text-[#0F2942]"
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
              {activeNarration.isBarrier ? (
                <AlertTriangle
                  className="h-5 w-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
              ) : (
                <Volume2
                  className="h-5 w-5 shrink-0 text-[#008080]"
                  aria-hidden="true"
                />
              )}
              <span>{activeNarration.title}</span>
              <span className="rounded-full border border-[#0F2942] bg-[#0F2942] px-2 py-0.5 text-[11px] font-extrabold text-yellow-300">
                {copy.visualCaptionBadge}
              </span>
              {activeNarration.isExample && (
                <span className="rounded-full border border-slate-400 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-800">
                  {t.report.exampleTag}
                </span>
              )}
              {activeNarration.distance !== undefined && (
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-extrabold">
                  ~{activeNarration.distance} {copy.metersAway}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm leading-relaxed">
              {activeNarration.detail}
            </p>
          </div>

          {activeNarration.locationId && (
            <Link
              href={`/ort/${activeNarration.locationId}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 text-xs font-extrabold text-white hover:bg-[#008080]"
            >
              <span>{copy.openDetails}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}

      {/* Full Text Transcript & WebVTT Captions for Deaf & Hard-of-Hearing Users */}
      <details
        open={derivedDefaults.preferCaptions}
        className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-xs sm:p-5"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-extrabold text-[#0F2942]">
          <FileText className="h-5 w-5 shrink-0 text-[#008080]" aria-hidden="true" />
          <span>{copy.transcriptTitle}</span>
        </summary>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-700">
            {copy.transcriptHint}
          </p>
          <a
            href="/captions/trier-audio-tour-de.vtt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-xl border border-[#008080] bg-teal-50 px-3 text-xs font-extrabold text-[#0F2942] hover:bg-teal-100"
          >
            {copy.vttDownloadLabel}
          </a>
        </div>
        <ol className="mt-3 space-y-2 text-xs leading-relaxed text-slate-800">
          {locations.map((loc, idx) => (
            <li
              key={loc.id}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <span className="font-extrabold text-[#0F2942]">
                {idx + 1}. {loc.name} ({loc.address}):
              </span>{" "}
              {t.home.scoreLabel}{" "}
              {loc.dataSource !== "osm" && !loc.isCommunityAdded ? "Demo: " : ""}
              {loc.accessibilityScore}/5 · {t.home.pavementLabel}:{" "}
              {loc.pavementType} · {t.home.ramp}:{" "}
              {loc.hasWheelchairRamp ? t.home.available : t.home.notAvailable}.{" "}
              {loc.communityNotes}
            </li>
          ))}
        </ol>
      </details>

      {/* Live Crowd / Congestion Meter Panel */}
      <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-3.5 sm:p-5">
        <div>
          <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0F2942]">
            <Users className="h-5 w-5 shrink-0 text-[#008080]" aria-hidden="true" />
            <span>{copy.crowdPanelTitle}</span>
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {copy.crowdPanelSubtitle}
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {locations.map((loc) => {
            const pct = crowdMap[loc.id] ?? 45;
            const lvl = getCrowdLevel(pct);
            const barColor =
              lvl === "high"
                ? "bg-red-600"
                : lvl === "medium"
                  ? "bg-amber-500"
                  : "bg-emerald-600";
            const badgeColor =
              lvl === "high"
                ? "bg-red-100 text-red-950 border-red-700"
                : lvl === "medium"
                  ? "bg-amber-100 text-amber-950 border-amber-700"
                  : "bg-emerald-100 text-emerald-950 border-emerald-700";

            return (
              <div
                key={loc.id}
                className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-300 bg-white p-3.5 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => flyToLocation(loc)}
                      className="min-w-0 flex-1 break-words text-start text-sm font-extrabold leading-snug text-[#0F2942] hover:text-[#008080]"
                    >
                      {loc.name}
                    </button>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${badgeColor}`}
                    >
                      {crowdLabelText(pct)} ({pct}%)
                    </span>
                  </div>

                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px]">
                  <span className="font-bold text-slate-600">
                    {copy.crowdUpdatePrompt}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateCrowd(loc.id, 22)}
                      className="min-h-11 rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-1 font-extrabold text-emerald-950 transition hover:bg-emerald-100"
                    >
                      {copy.crowdLow}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCrowd(loc.id, 55)}
                      className="min-h-11 rounded-lg border border-amber-700 bg-amber-50 px-3 py-1 font-extrabold text-amber-950 transition hover:bg-amber-100"
                    >
                      {copy.crowdMedium}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCrowd(loc.id, 88)}
                      className="min-h-11 rounded-lg border border-red-700 bg-red-50 px-3 py-1 font-extrabold text-red-950 transition hover:bg-red-100"
                    >
                      {copy.crowdHigh}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
