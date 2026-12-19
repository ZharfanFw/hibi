export type Tier = "free" | "pro";

export const DEFAULT_TIER: Tier = "free";

export interface EntitlementChecker {
  canAccess(tier?: Tier): boolean;
}

export function normalizeTier(tier?: Tier): Tier {
  return tier === "pro" ? "pro" : DEFAULT_TIER;
}

export function createOpenEntitlementChecker(): EntitlementChecker {
  return {
    canAccess: () => true,
  };
}

export const defaultEntitlementChecker: EntitlementChecker =
  createOpenEntitlementChecker();
