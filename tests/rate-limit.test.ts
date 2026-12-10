import { describe, expect, it, beforeEach } from "vitest";
import {
  checkRateLimit,
  resetRateLimitStoreForTests,
} from "../src/lib/rate-limit";

describe("In-memory sliding-window rate limiter", () => {
  beforeEach(() => {
    resetRateLimitStoreForTests();
  });

  it("allows requests up to the limit and blocks excess requests", () => {
    const t0 = 1_000_000;
    expect(checkRateLimit("vision:1.2.3.4", 2, 60_000, t0).allowed).toBe(true);
    expect(checkRateLimit("vision:1.2.3.4", 2, 60_000, t0 + 1000).allowed).toBe(true);
    const blocked = checkRateLimit("vision:1.2.3.4", 2, 60_000, t0 + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(58);
  });

  it("allows requests again after the window elapses", () => {
    const t0 = 2_000_000;
    expect(checkRateLimit("nom:5.6.7.8", 1, 10_000, t0).allowed).toBe(true);
    expect(checkRateLimit("nom:5.6.7.8", 1, 10_000, t0 + 5000).allowed).toBe(false);
    expect(checkRateLimit("nom:5.6.7.8", 1, 10_000, t0 + 10_001).allowed).toBe(true);
  });
});
