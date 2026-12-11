import { describe, expect, it } from "vitest";
import { translateOsmSurface } from "@/i18n/osm-surface";

describe("translateOsmSurface", () => {
  it("maps common OSM tags for all locales", () => {
    expect(translateOsmSurface("paving_stones", "de")).toBe("Pflastersteine");
    expect(translateOsmSurface("asphalt", "de")).toBe("Asphalt");
    expect(translateOsmSurface("sett", "de")).toBe("Kopfsteinpflaster");
    expect(translateOsmSurface("compacted", "de")).toBe("verdichtet");
    expect(translateOsmSurface("gravel", "de")).toBe("Schotter");

    expect(translateOsmSurface("paving_stones", "en")).toBe("paving stones");
    expect(translateOsmSurface("sett", "en")).toBe("cobblestones");
    expect(translateOsmSurface("asphalt", "ar")).toBe("أسفلت");
    expect(translateOsmSurface("gravel", "uk")).toBe("щебінь");
  });

  it("humanizes unknown tags instead of leaving snake_case", () => {
    expect(translateOsmSurface("weird_custom_tag", "de")).toBe(
      "weird custom tag"
    );
  });

  it("returns undefined for empty input", () => {
    expect(translateOsmSurface(undefined, "de")).toBeUndefined();
    expect(translateOsmSurface("  ", "en")).toBeUndefined();
  });
});
