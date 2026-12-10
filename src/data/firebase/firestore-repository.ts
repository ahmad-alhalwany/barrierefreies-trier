import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadString } from "firebase/storage";
import {
  ensureAnonymousAuth,
  getFirebaseDb,
  getFirebaseStorage,
  isFirebaseConfigured,
} from "@/data/firebase/config";
import {
  SEEDED_BARRIER_REPORTS,
  SEEDED_TRIER_LOCATIONS,
} from "@/data/seed/trier-locations";
import type { TrierLocation } from "@/domain/models/location";
import type { BarrierReport, NewLocationInput } from "@/domain/models/report";
import type { AccessibilityRepository } from "@/domain/repositories/accessibility-repository";

const LOCAL_LOCATIONS_KEY = "bt_custom_locations_v1";
const LOCAL_REPORTS_KEY = "bt_barrier_reports_v1";
const LOCAL_REPORT_OVERRIDES_KEY = "bt_barrier_overrides_v1";

function safeReadLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteLocal<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted/private browsing
  }
}

function buildLocationFromInput(
  id: string,
  input: NewLocationInput
): TrierLocation {
  const stepStatus =
    input.stepCount === 0
      ? "good"
      : input.stepCount <= 2
        ? "warning"
        : "barrier";

  return {
    id,
    name: input.name.trim(),
    category: input.category,
    address: input.address.trim(),
    coordinates: input.coordinates,
    hasWheelchairRamp: input.hasWheelchairRamp,
    hasElevator: input.hasElevator,
    hasAccessibleRestroom: input.hasAccessibleRestroom,
    hasTactileGuidance: input.hasTactileGuidance,
    hasAudioSignals: input.hasAudioSignals,
    pavementType: input.pavementType,
    accessibilityScore: input.accessibilityScore,
    communityNotes: input.communityNotes.trim(),
    isCommunityAdded: true,
    updatedAt: new Date().toISOString(),
    entrancePreview: {
      entranceType:
        input.stepCount === 0
          ? "Stufenloser Zugang (Community-Eintrag)"
          : `Eingang mit ${input.stepCount} Stufe(n)`,
      stepCount: input.stepCount,
      rampSlopePercent: input.hasWheelchairRamp ? 6 : undefined,
      doorWidthCm: input.doorWidthCm,
      automaticDoor: input.automaticDoor,
      angles: [
        {
          id: "front",
          title: "Eingangsbereich",
          caption: input.communityNotes.trim() || "Von der Trierer Community gemeldeter Ort.",
          surfaceNote: input.pavementType,
        },
      ],
      hotspots: [
        {
          id: `${id}-hs-1`,
          label:
            input.stepCount === 0
              ? "Stufenloser Eingang"
              : `${input.stepCount} Stufe(n) am Zugang`,
          status: stepStatus,
          detail: `Türbreite ca. ${input.doorWidthCm} cm (${input.automaticDoor ? "Automatik-Tür" : "manuelle Tür"}).`,
          x: 50,
          y: 46,
        },
        {
          id: `${id}-hs-2`,
          label: input.pavementType,
          status:
            input.pavementType.includes("Kopfsteinpflaster") ? "warning" : "good",
          detail: "Bodenbelag direkt vor dem Eingangsbereich.",
          x: 30,
          y: 76,
        },
      ],
    },
  };
}

class HybridAccessibilityRepository implements AccessibilityRepository {
  isCloudSynced(): boolean {
    return isFirebaseConfigured();
  }

  async getLocations(): Promise<TrierLocation[]> {
    const localAdded = safeReadLocal<TrierLocation[]>(LOCAL_LOCATIONS_KEY, []);
    const db = getFirebaseDb();

    if (db) {
      try {
        const snapshot = await getDocs(
          query(collection(db, "locations"), orderBy("updatedAt", "desc"))
        );
        const cloudLocations: TrierLocation[] = snapshot.docs.map((doc) => ({
          ...(doc.data() as Omit<TrierLocation, "id">),
          id: doc.id,
        }));
        const mergedMap = new Map<string, TrierLocation>();
        // Prefer cloud docs; keep local-only submissions that never reached Firestore
        for (const loc of [
          ...SEEDED_TRIER_LOCATIONS,
          ...localAdded,
          ...cloudLocations,
        ]) {
          mergedMap.set(loc.id, loc);
        }
        return Array.from(mergedMap.values());
      } catch {
        // Gracefully fall back to seed + localStorage if Firestore is unreachable
      }
    }

    return [...localAdded, ...SEEDED_TRIER_LOCATIONS];
  }

  async getLocationById(id: string): Promise<TrierLocation | undefined> {
    const all = await this.getLocations();
    return all.find((loc) => loc.id === id);
  }

  async addLocation(input: NewLocationInput): Promise<TrierLocation> {
    const tempId = `loc-${Date.now()}`;
    const newLocation = buildLocationFromInput(tempId, input);
    const db = getFirebaseDb();

    let cloudFailed = false;
    if (db) {
      try {
        const uid = await ensureAnonymousAuth();
        const payload = { ...newLocation };
        delete (payload as Partial<TrierLocation>).id;
        delete (payload as Partial<TrierLocation>).persistedTo;
        const docRef = await addDoc(collection(db, "locations"), {
          ...payload,
          createdBy: uid ?? "anonymous",
        });
        return { ...newLocation, id: docRef.id, persistedTo: "cloud" };
      } catch {
        cloudFailed = true;
      }
    }

    const persisted: TrierLocation = {
      ...newLocation,
      persistedTo: cloudFailed ? "local_fallback" : "local_only",
    };
    const existing = safeReadLocal<TrierLocation[]>(LOCAL_LOCATIONS_KEY, []);
    safeWriteLocal(LOCAL_LOCATIONS_KEY, [persisted, ...existing]);
    return persisted;
  }

  async getBarrierReports(): Promise<BarrierReport[]> {
    const localReports = safeReadLocal<BarrierReport[]>(LOCAL_REPORTS_KEY, []);
    const overrides = safeReadLocal<
      Record<string, Partial<Pick<BarrierReport, "status" | "stillActiveCount">>>
    >(LOCAL_REPORT_OVERRIDES_KEY, {});
    const applyOverrides = (list: BarrierReport[]) =>
      list.map((rep) => ({ ...rep, ...(overrides[rep.id] ?? {}) }));

    const db = getFirebaseDb();

    if (db) {
      try {
        const snapshot = await getDocs(
          query(collection(db, "barrierReports"), orderBy("reportedAt", "desc"))
        );
        const cloudReports: BarrierReport[] = snapshot.docs.map((doc) => ({
          ...(doc.data() as Omit<BarrierReport, "id">),
          id: doc.id,
        }));
        // Keep local-only / fallback reports that were never published to cloud
        const merged = new Map<string, BarrierReport>();
        for (const rep of [
          ...SEEDED_BARRIER_REPORTS,
          ...localReports,
          ...cloudReports,
        ]) {
          merged.set(rep.id, rep);
        }
        return applyOverrides(Array.from(merged.values()));
      } catch {
        // Fallback to local
      }
    }

    return applyOverrides([...localReports, ...SEEDED_BARRIER_REPORTS]);
  }

  async updateBarrierReport(
    id: string,
    patch: Partial<Pick<BarrierReport, "status" | "stillActiveCount">>
  ): Promise<void> {
    const overrides = safeReadLocal<
      Record<string, Partial<Pick<BarrierReport, "status" | "stillActiveCount">>>
    >(LOCAL_REPORT_OVERRIDES_KEY, {});
    overrides[id] = { ...(overrides[id] ?? {}), ...patch };
    safeWriteLocal(LOCAL_REPORT_OVERRIDES_KEY, overrides);

    const db = getFirebaseDb();
    if (db && patch.status) {
      try {
        await updateDoc(doc(db, "barrierReports", id), {
          status: patch.status,
        });
      } catch {
        // Seeded or non-owned cloud doc stays updated locally
      }
    }
  }

  async addBarrierReport(
    report: Omit<BarrierReport, "id" | "reportedAt" | "status">
  ): Promise<BarrierReport> {
    const newReport: BarrierReport = {
      ...report,
      id: `rep-${Date.now()}`,
      reportedAt: new Date().toISOString(),
      status: "active",
    };

    const db = getFirebaseDb();
    let cloudFailed = false;
    if (db) {
      try {
        const uid = await ensureAnonymousAuth();
        let uploadedPhotoUrl: string | undefined;
        let photoUploadStatus: BarrierReport["photoUploadStatus"] = "none";
        if (newReport.photoDataUrl) {
          photoUploadStatus = "upload_failed";
          if (uid) {
            const storage = getFirebaseStorage();
            if (storage) {
              try {
                const storageRef = ref(
                  storage,
                  `barrier-reports/${uid}/${Date.now()}.jpg`
                );
                await uploadString(
                  storageRef,
                  newReport.photoDataUrl,
                  "data_url"
                );
                uploadedPhotoUrl = await getDownloadURL(storageRef);
                photoUploadStatus = "uploaded";
              } catch {
                // Spark plan / Storage not enabled: keep text report, flag photo failure
                photoUploadStatus = "upload_failed";
              }
            }
          }
        }
        const payload: Record<string, unknown> = {
          title: newReport.title,
          barrierType: newReport.barrierType,
          severity: newReport.severity,
          locationName: newReport.locationName,
          coordinates: newReport.coordinates,
          description: newReport.description,
          status: newReport.status,
          reportedAt: newReport.reportedAt,
          createdBy: uid ?? "anonymous",
        };
        if (newReport.locationId) payload.locationId = newReport.locationId;
        if (uploadedPhotoUrl) payload.photoUrl = uploadedPhotoUrl;

        const docRef = await addDoc(collection(db, "barrierReports"), payload);
        return {
          ...newReport,
          id: docRef.id,
          photoUrl: uploadedPhotoUrl,
          photoUploadStatus,
          // Drop inline preview once cloud text save succeeded without upload
          photoDataUrl:
            photoUploadStatus === "uploaded"
              ? undefined
              : newReport.photoDataUrl,
          persistedTo: "cloud",
        };
      } catch {
        cloudFailed = true;
      }
    }

    const persisted: BarrierReport = {
      ...newReport,
      photoUploadStatus: newReport.photoDataUrl ? "preview_only" : "none",
      persistedTo: cloudFailed ? "local_fallback" : "local_only",
    };
    const existing = safeReadLocal<BarrierReport[]>(LOCAL_REPORTS_KEY, []);
    safeWriteLocal(LOCAL_REPORTS_KEY, [persisted, ...existing]);
    return persisted;
  }
}

export const accessibilityRepository: AccessibilityRepository & {
  subscribeToLiveUpdates: (callbacks: {
    onLocations: (locations: TrierLocation[]) => void;
    onBarriers: (reports: BarrierReport[]) => void;
  }) => () => void;
} = Object.assign(new HybridAccessibilityRepository(), {
  subscribeToLiveUpdates(callbacks: {
    onLocations: (locations: TrierLocation[]) => void;
    onBarriers: (reports: BarrierReport[]) => void;
  }) {
    const unsubs: (() => void)[] = [];
    const db = getFirebaseDb();

    if (db) {
      const unsubLoc = onSnapshot(
        query(collection(db, "locations"), orderBy("updatedAt", "desc")),
        (snap) => {
          const cloudLocs: TrierLocation[] = snap.docs.map((d) => ({
            ...(d.data() as Omit<TrierLocation, "id">),
            id: d.id,
          }));
          const merged = new Map<string, TrierLocation>();
          for (const loc of [...SEEDED_TRIER_LOCATIONS, ...cloudLocs]) {
            merged.set(loc.id, loc);
          }
          callbacks.onLocations(Array.from(merged.values()));
        },
        () => {
          // Ignore transient offline listener errors
        }
      );
      const unsubRep = onSnapshot(
        query(collection(db, "barrierReports"), orderBy("reportedAt", "desc")),
        (snap) => {
          const cloudReps: BarrierReport[] = snap.docs.map((d) => ({
            ...(d.data() as Omit<BarrierReport, "id">),
            id: d.id,
          }));
          const overrides = safeReadLocal<
            Record<
              string,
              Partial<Pick<BarrierReport, "status" | "stillActiveCount">>
            >
          >(LOCAL_REPORT_OVERRIDES_KEY, {});
          callbacks.onBarriers(
            [...cloudReps, ...SEEDED_BARRIER_REPORTS].map((r) => ({
              ...r,
              ...(overrides[r.id] ?? {}),
            }))
          );
        },
        () => {
          // Ignore transient offline listener errors
        }
      );
      unsubs.push(unsubLoc, unsubRep);
    } else if (typeof window !== "undefined") {
      // Real-time cross-tab sync in local mode
      const onStorage = (e: StorageEvent) => {
        if (
          e.key === LOCAL_LOCATIONS_KEY ||
          e.key === LOCAL_REPORTS_KEY ||
          e.key === LOCAL_REPORT_OVERRIDES_KEY
        ) {
          void accessibilityRepository
            .getLocations()
            .then(callbacks.onLocations);
          void accessibilityRepository
            .getBarrierReports()
            .then(callbacks.onBarriers);
        }
      };
      window.addEventListener("storage", onStorage);
      unsubs.push(() => window.removeEventListener("storage", onStorage));
    }

    return () => {
      for (const fn of unsubs) fn();
    };
  },
});
