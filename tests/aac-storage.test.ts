import { describe, expect, it } from "vitest";
import {
  addCustomAacPhrase,
  deleteCustomAacPhrase,
  loadCustomAacPhrases,
  loadEmergencyCardInfo,
  reorderCustomAacPhrase,
  saveCustomAacPhrases,
  saveEmergencyCardInfo,
  updateCustomAacPhrase,
  type StorageLike,
} from "../src/data/services/aac-storage";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

describe("AAC phrase local storage & CRUD helpers", () => {
  it("adds, updates, reorders, and deletes custom AAC phrases", () => {
    let list = addCustomAacPhrase([], {
      category: "behoerde",
      text: "Ich brauche einen Dolmetscher.",
      label: "Dolmetscher",
    });
    list = addCustomAacPhrase(list, {
      category: "arzt",
      text: "Ich habe Schmerzen im Arm.",
    });
    expect(list).toHaveLength(2);
    expect(list[0].category).toBe("behoerde");
    expect(list[1].category).toBe("arzt");

    // Edit second phrase
    const secondId = list[1].id;
    list = updateCustomAacPhrase(list, secondId, {
      text: "Ich habe starke Schmerzen.",
      category: "notfall",
    });
    expect(list[1].text).toBe("Ich habe starke Schmerzen.");
    expect(list[1].category).toBe("notfall");
    expect(list[1].urgent).toBe(true);

    // Reorder second phrase up
    list = reorderCustomAacPhrase(list, secondId, "up");
    expect(list[0].id).toBe(secondId);

    // Boundary check: moving first item up is a no-op
    const unchanged = reorderCustomAacPhrase(list, secondId, "up");
    expect(unchanged[0].id).toBe(secondId);

    // Delete first phrase
    list = deleteCustomAacPhrase(list, secondId);
    expect(list).toHaveLength(1);
    expect(list[0].label).toBe("Dolmetscher");
  });

  it("persists and reloads custom phrases and emergency card info safely", () => {
    const storage = createMemoryStorage();
    const list = addCustomAacPhrase([], {
      category: "bus_bahn",
      text: "Hält dieser Bus am Hauptbahnhof?",
    });

    expect(saveCustomAacPhrases(list, storage)).toBe(true);
    const reloaded = loadCustomAacPhrases(storage);
    expect(reloaded).toHaveLength(1);
    expect(reloaded[0].text).toBe("Hält dieser Bus am Hauptbahnhof?");

    expect(saveEmergencyCardInfo("Allergie: Penicillin. Kontakt: +49 170 000000", storage)).toBe(
      true
    );
    expect(loadEmergencyCardInfo(storage)).toBe(
      "Allergie: Penicillin. Kontakt: +49 170 000000"
    );
  });

  it("handles corrupt JSON and throwing storage without crashing", () => {
    const brokenStorage: StorageLike = {
      getItem: () => "{not-valid-json",
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(loadCustomAacPhrases(brokenStorage)).toEqual([]);
    expect(saveCustomAacPhrases([], brokenStorage)).toBe(false);
    expect(saveEmergencyCardInfo("Test", brokenStorage)).toBe(false);
  });
});
