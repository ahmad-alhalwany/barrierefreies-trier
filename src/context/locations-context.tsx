"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { TrierLiveFeed } from "@/app/api/trier-live/route";
import { useAccessibility } from "@/context/accessibility-context";
import { accessibilityRepository } from "@/data/firebase/firestore-repository";
import {
  SEEDED_BARRIER_REPORTS,
  SEEDED_TRIER_LOCATIONS,
} from "@/data/seed/trier-locations";
import type {
  AccessibilityFilter,
  TrierLocation,
} from "@/domain/models/location";
import type { BarrierReport, NewLocationInput } from "@/domain/models/report";

export type OsmFallbackState = "none" | "cached" | "empty";

interface LocationsContextValue {
  /** Detailed landmark profiles + community-added places */
  locations: TrierLocation[];
  /** Real accessible places loaded lazily from OpenStreetMap / Overpass */
  osmPlaces: TrierLocation[];
  /** Combined & filtered locations (Detailprofil + optional OSM places) */
  filteredLocations: TrierLocation[];
  showOsmPlaces: boolean;
  setShowOsmPlaces: (show: boolean) => void;
  isOsmLoading: boolean;
  osmFallbackState: OsmFallbackState;
  barrierReports: BarrierReport[];
  activeBarrierReports: BarrierReport[];
  activeFilter: AccessibilityFilter;
  setActiveFilter: (filter: AccessibilityFilter) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  isCloudSynced: boolean;
  liveFeed: TrierLiveFeed | null;
  lastSyncedAt: string | null;
  refreshLiveData: () => Promise<void>;
  addLocation: (input: NewLocationInput) => Promise<TrierLocation>;
  addBarrierReport: (
    report: Omit<BarrierReport, "id" | "reportedAt" | "status">
  ) => Promise<BarrierReport>;
  markBarrierResolved: (id: string) => Promise<void>;
  confirmBarrierStillActive: (id: string) => Promise<void>;
  reopenBarrierReport: (id: string) => Promise<void>;
  getLocationById: (id: string) => TrierLocation | undefined;
}

const LocationsContext = createContext<LocationsContextValue | undefined>(
  undefined
);

export function LocationsProvider({ children }: { children: React.ReactNode }) {
  const { derivedDefaults, needsRevision } = useAccessibility();
  const [locations, setLocations] = useState<TrierLocation[]>(
    SEEDED_TRIER_LOCATIONS
  );
  const [osmPlaces, setOsmPlaces] = useState<TrierLocation[]>([]);
  const [showOsmPlaces, setShowOsmPlaces] = useState<boolean>(true);
  const [isOsmLoading, setIsOsmLoading] = useState<boolean>(false);
  const [osmFallbackState, setOsmFallbackState] =
    useState<OsmFallbackState>("none");

  const [barrierReports, setBarrierReports] = useState<BarrierReport[]>(
    SEEDED_BARRIER_REPORTS
  );
  const [activeFilter, setActiveFilter] = useState<AccessibilityFilter>("all");

  // Adapt default filter whenever user updates "Meine Bedürfnisse" profiles
  useEffect(() => {
    if (needsRevision > 0) {
      setActiveFilter(derivedDefaults.defaultFilter);
    }
  }, [needsRevision, derivedDefaults.defaultFilter]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [liveFeed, setLiveFeed] = useState<TrierLiveFeed | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const isCloudSynced = accessibilityRepository.isCloudSynced();

  const refreshLiveData = useCallback(async () => {
    try {
      const [loadedLocations, loadedReports, liveRes] = await Promise.all([
        accessibilityRepository.getLocations(),
        accessibilityRepository.getBarrierReports(),
        fetch("/api/trier-live").catch(() => null),
      ]);
      setLocations(loadedLocations);
      setBarrierReports(loadedReports);
      if (liveRes && liveRes.ok) {
        const feed = (await liveRes.json()) as TrierLiveFeed;
        setLiveFeed(feed);
        setLastSyncedAt(feed.syncedAt);
      } else {
        setLastSyncedAt(new Date().toISOString());
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load Overpass OSM places lazily after first paint (not blocking initial render)
  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setIsOsmLoading(true);
      try {
        const { loadTrierOsmPlaces } = await import(
          "@/data/osm/overpass-places"
        );
        const res = await loadTrierOsmPlaces(false);
        if (cancelled) return;
        setOsmPlaces(res.places);
        if (res.hadError) {
          setOsmFallbackState(res.places.length > 0 ? "cached" : "empty");
        } else {
          setOsmFallbackState("none");
        }
      } catch {
        if (!cancelled) {
          setOsmFallbackState("empty");
        }
      } finally {
        if (!cancelled) {
          setIsOsmLoading(false);
        }
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    void refreshLiveData();

    const unsubscribe = accessibilityRepository.subscribeToLiveUpdates({
      onLocations: (nextLocs) => {
        setLocations(nextLocs);
        setLastSyncedAt(new Date().toISOString());
      },
      onBarriers: (nextReps) => {
        setBarrierReports(nextReps);
        setLastSyncedAt(new Date().toISOString());
      },
    });

    const intervalId = window.setInterval(() => {
      void refreshLiveData();
    }, 60_000);

    return () => {
      unsubscribe();
      window.clearInterval(intervalId);
    };
  }, [refreshLiveData]);

  const combinedLocations = useMemo(() => {
    if (!showOsmPlaces || osmPlaces.length === 0) return locations;
    return [...locations, ...osmPlaces];
  }, [locations, osmPlaces, showOsmPlaces]);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedLocations.filter((loc) => {
      if (activeFilter === "wheelchair") {
        const isWheelchairOk = loc.osmMeta
          ? loc.osmMeta.wheelchair === "yes"
          : loc.hasWheelchairRamp;
        if (!isWheelchairOk) return false;
      }
      if (activeFilter === "elevator" && !loc.hasElevator) return false;
      if (activeFilter === "restroom" && !loc.hasAccessibleRestroom) return false;
      if (activeFilter === "automatic_door") {
        const hasAuto = loc.osmMeta
          ? loc.osmMeta.automaticDoor === "yes"
          : Boolean(loc.entrancePreview?.automaticDoor);
        if (!hasAuto) return false;
      }
      if (
        activeFilter === "visually_impaired" &&
        !(loc.hasTactileGuidance || loc.hasAudioSignals)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.address.toLowerCase().includes(q) ||
        loc.category.toLowerCase().includes(q) ||
        (loc.osmMeta?.rawCategory?.toLowerCase().includes(q) ?? false) ||
        loc.pavementType.toLowerCase().includes(q) ||
        loc.communityNotes.toLowerCase().includes(q)
      );
    });
  }, [combinedLocations, activeFilter, searchQuery]);

  const addLocation = useCallback(async (input: NewLocationInput) => {
    const created = await accessibilityRepository.addLocation(input);
    setLocations((prev) => [created, ...prev]);
    return created;
  }, []);

  const addBarrierReport = useCallback(
    async (report: Omit<BarrierReport, "id" | "reportedAt" | "status">) => {
      const created = await accessibilityRepository.addBarrierReport(report);
      setBarrierReports((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const activeBarrierReports = useMemo(
    () => barrierReports.filter((rep) => rep.status === "active"),
    [barrierReports]
  );

  const markBarrierResolved = useCallback(async (id: string) => {
    setBarrierReports((prev) =>
      prev.map((rep) => (rep.id === id ? { ...rep, status: "resolved" } : rep))
    );
    await accessibilityRepository.updateBarrierReport(id, {
      status: "resolved",
    });
  }, []);

  const reopenBarrierReport = useCallback(async (id: string) => {
    setBarrierReports((prev) =>
      prev.map((rep) => (rep.id === id ? { ...rep, status: "active" } : rep))
    );
    await accessibilityRepository.updateBarrierReport(id, {
      status: "active",
    });
  }, []);

  const confirmBarrierStillActive = useCallback(
    async (id: string) => {
      let nextCount = 1;
      setBarrierReports((prev) =>
        prev.map((rep) => {
          if (rep.id !== id) return rep;
          nextCount = (rep.stillActiveCount ?? 1) + 1;
          return { ...rep, status: "active", stillActiveCount: nextCount };
        })
      );
      await accessibilityRepository.updateBarrierReport(id, {
        status: "active",
        stillActiveCount: nextCount,
      });
    },
    []
  );

  const getLocationById = useCallback(
    (id: string) =>
      locations.find((loc) => loc.id === id) ??
      osmPlaces.find((loc) => loc.id === id),
    [locations, osmPlaces]
  );

  return (
    <LocationsContext.Provider
      value={{
        locations,
        osmPlaces,
        filteredLocations,
        showOsmPlaces,
        setShowOsmPlaces,
        isOsmLoading,
        osmFallbackState,
        barrierReports,
        activeBarrierReports,
        activeFilter,
        setActiveFilter,
        searchQuery,
        setSearchQuery,
        isLoading,
        isCloudSynced,
        liveFeed,
        lastSyncedAt,
        refreshLiveData,
        addLocation,
        addBarrierReport,
        markBarrierResolved,
        confirmBarrierStillActive,
        reopenBarrierReport,
        getLocationById,
      }}
    >
      {children}
    </LocationsContext.Provider>
  );
}

export function useLocations(): LocationsContextValue {
  const ctx = useContext(LocationsContext);
  if (!ctx) {
    throw new Error("useLocations must be used inside LocationsProvider");
  }
  return ctx;
}
