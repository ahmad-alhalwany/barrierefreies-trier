import { describe, expect, it } from "vitest";
import { deriveDefaultsFromNeeds } from "@/domain/models/needs";

describe("deriveDefaultsFromNeeds", () => {
  it("adapts defaults for manual wheelchair users", () => {
    const prefs = deriveDefaultsFromNeeds(["wheelchair"]);
    expect(prefs.defaultFilter).toBe("wheelchair");
    expect(prefs.routerProfile).toBe("manual_wheelchair");
    expect(prefs.avoidCobblestones).toBe(true);
  });

  it("adapts defaults for e-wheelchair and rollator profiles", () => {
    expect(deriveDefaultsFromNeeds(["e_wheelchair"]).routerProfile).toBe(
      "e_wheelchair"
    );
    expect(deriveDefaultsFromNeeds(["rollator"]).routerProfile).toBe("rollator");
  });

  it("adapts defaults for blind and low-vision profiles", () => {
    const blind = deriveDefaultsFromNeeds(["blind"]);
    expect(blind.defaultFilter).toBe("visually_impaired");
    expect(blind.preferAudioGuidance).toBe(true);
    expect(blind.preferHapticFeedback).toBe(true);
    expect(blind.preferOrientationLayer).toBe(true);

    const lowVision = deriveDefaultsFromNeeds(["low_vision"]);
    expect(lowVision.recommendHighContrast).toBe(true);
    expect(lowVision.recommendedTextScale).toBe("xlarge");
  });

  it("adapts defaults for deaf, speech-impairment, and plain-language profiles", () => {
    const deaf = deriveDefaultsFromNeeds(["deaf", "blind"]);
    expect(deaf.preferCaptions).toBe(true);
    expect(deaf.preferAudioGuidance).toBe(false);
    expect(deaf.preferHapticFeedback).toBe(true);

    const speechAndPlain = deriveDefaultsFromNeeds([
      "speech_impairment",
      "plain_language",
    ]);
    expect(speechAndPlain.preferAac).toBe(true);
    expect(speechAndPlain.preferPlainLanguage).toBe(true);
    expect(speechAndPlain.recommendedTextScale).toBe("large");
  });
});
