"use client";

import React, { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import { RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import { useAccessibility } from "@/context/accessibility-context";
import type { TrierLocation } from "@/domain/models/location";

interface BuildingOsm3DProps {
  location: TrierLocation;
}

/**
 * Real OpenStreetMap 3D Building Explorer (MapLibre GL + OpenFreeMap 3D buildings)
 * zoomed directly onto the exact real building footprint, height, and surrounding Trier streets.
 */
export function BuildingOsm3D({ location }: BuildingOsm3DProps) {
  const { prefersReducedMotion } = useAccessibility();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

    const map = new maplibregl.Map({
      container,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [location.coordinates.lng, location.coordinates.lat],
      zoom: 18.1,
      pitch: 64,
      bearing: -28,
      canvasContextAttributes: { antialias: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "top-right"
    );

    map.on("style.load", () => {
      map.resize();
      setLoaded(true);

      const layers = map.getStyle()?.layers ?? [];
      const has3d = layers.some((l) => l.type === "fill-extrusion");
      if (!has3d) {
        const buildingLayer = layers.find(
          (l) => "source-layer" in l && l["source-layer"] === "building"
        );
        if (
          buildingLayer &&
          "source" in buildingLayer &&
          buildingLayer.source &&
          !map.getLayer("detail-3d-buildings")
        ) {
          map.addLayer({
            id: "detail-3d-buildings",
            source: String(buildingLayer.source),
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: 14,
            paint: {
              "fill-extrusion-color": "#d8cfc2",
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
              "fill-extrusion-opacity": 0.92,
            },
          });
        }
      }
    });

    // Entrance Pin Marker
    const pinEl = document.createElement("div");
    pinEl.style.cssText =
      "width:34px;height:34px;border-radius:9999px;background:#008080;color:#ffffff;border:3px solid #fde047;box-shadow:0 4px 14px rgba(15,41,66,0.55);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px;";
    pinEl.textContent = "♿";
    const marker = new maplibregl.Marker({ element: pinEl })
      .setLngLat([location.coordinates.lng, location.coordinates.lat])
      .addTo(map);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => map.resize())
        : null;
    resizeObserver?.observe(container);

    mapRef.current = map;

    return () => {
      resizeObserver?.disconnect();
      marker.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [location.coordinates.lat, location.coordinates.lng]);

  const rotateBy = (deltaDeg: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      bearing: map.getBearing() + deltaDeg,
      duration: prefersReducedMotion ? 0 : 450,
    });
  };

  const zoomBy = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      zoom: Math.max(15.5, Math.min(19.5, map.getZoom() + delta)),
      duration: prefersReducedMotion ? 0 : 350,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-lg border border-teal-700 bg-teal-50 px-3 py-1 text-xs font-extrabold text-teal-950">
          Echtes 3D-Gebäudeprofil aus OpenStreetMap ({location.name})
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => rotateBy(-45)}
            aria-label="Nach links drehen"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => rotateBy(45)}
            aria-label="Nach rechts drehen"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.7)}
            aria-label="Vergrößern"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(-0.7)}
            aria-label="Verkleinern"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white text-[#0F2942] hover:bg-slate-100"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="relative h-80 w-full overflow-hidden rounded-2xl border-2 border-[#0F2942] bg-slate-100 sm:h-[460px]">
        <div
          ref={containerRef}
          role="region"
          aria-label={`Echtes 3D-OpenStreetMap-Gebäudemodell von ${location.name}`}
          className="h-full w-full"
        />
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-100/80 text-sm font-extrabold text-[#0F2942]">
            3D-Gebäude aus OpenStreetMap wird geladen...
          </div>
        )}
      </div>
    </div>
  );
}
