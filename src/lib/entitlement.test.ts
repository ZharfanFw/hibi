import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIER,
  createOpenEntitlementChecker,
  normalizeTier,
} from "./entitlement";

describe("entitlement hook (MVP always open)", () => {
  it("defaults omitted tier to free", () => {
    expect(DEFAULT_TIER).toBe("free");
    expect(normalizeTier(undefined)).toBe("free");
    expect(normalizeTier("free")).toBe("free");
    expect(normalizeTier("pro")).toBe("pro");
  });

  it("grants access to free, pro, and undefined tiers during MVP", () => {
    const checker = createOpenEntitlementChecker();
    expect(checker.canAccess(undefined)).toBe(true);
    expect(checker.canAccess("free")).toBe(true);
    expect(checker.canAccess("pro")).toBe(true);
  });
});
