/**
 * @module api/billing
 * @description Billing Integration — Stripe-based usage metering
 * 
 * Pricing tiers:
 * - Free: $0/month (5 sessions, 1 user)
 * - Starter: $49/month (50 sessions, 5 users)
 * - Growth: $199/month (200 sessions, 20 users)
 * - Enterprise: Custom (unlimited)
 * - Pay-As-You-Go: $2/session (no subscription)
 */

export interface PricingTier {
  id: string;
  name: string;
  monthlyPrice: number;
  sessionsPerMonth: number;
  teamMembers: number;
  storageGb: number;
  apiCallsPerMonth: number;
  concurrentSessions: number;
}

export const PRICING_TIERS: Record<string, PricingTier> = {
  free: {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    sessionsPerMonth: 5,
    teamMembers: 1,
    storageGb: 1,
    apiCallsPerMonth: 100,
    concurrentSessions: 1,
  },
  starter: {
    id: "starter",
    name: "Starter",
    monthlyPrice: 49,
    sessionsPerMonth: 50,
    teamMembers: 5,
    storageGb: 10,
    apiCallsPerMonth: 1000,
    concurrentSessions: 3,
  },
  growth: {
    id: "growth",
    name: "Growth",
    monthlyPrice: 199,
    sessionsPerMonth: 200,
    teamMembers: 20,
    storageGb: 50,
    apiCallsPerMonth: 10000,
    concurrentSessions: 10,
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    monthlyPrice: -1, // Custom
    sessionsPerMonth: -1, // Unlimited
    teamMembers: -1,
    storageGb: 500,
    apiCallsPerMonth: -1,
    concurrentSessions: 50,
  },
  payg: {
    id: "payg",
    name: "Pay-As-You-Go",
    monthlyPrice: 0,
    sessionsPerMonth: -1,
    teamMembers: 1,
    storageGb: 10,
    apiCallsPerMonth: -1,
    concurrentSessions: 5,
  },
};

export const PAYG_SESSION_COST = 2.00; // $2 per session

/**
 * Calculate session cost
 */
export function calculateSessionCost(
  tier: string,
  agentCount: number,
  modelUsage: Record<string, number>
): number {
  if (tier === "free" || tier === "starter" || tier === "growth" || tier === "enterprise") {
    return 0; // Included in subscription
  }

  // Pay-as-you-go: $2 per session + model costs
  let modelCost = 0;
  for (const [model, tokens] of Object.entries(modelUsage)) {
    if (model.includes("flash")) modelCost += tokens * 0.0000001;
    else if (model.includes("pro")) modelCost += tokens * 0.000005;
    else if (model.includes("sonnet")) modelCost += tokens * 0.000015;
  }

  return PAYG_SESSION_COST + modelCost;
}

/**
 * Check if org has remaining quota
 */
export function hasQuota(
  tier: string,
  sessionsUsed: number,
  apiCallsToday: number
): { allowed: boolean; reason?: string } {
  const pricing = PRICING_TIERS[tier];
  if (!pricing) return { allowed: false, reason: "Unknown tier" };

  if (pricing.sessionsPerMonth !== -1 && sessionsUsed >= pricing.sessionsPerMonth) {
    return { allowed: false, reason: "Session limit reached" };
  }

  if (pricing.apiCallsPerMonth !== -1 && apiCallsToday >= pricing.apiCallsPerMonth / 30) {
    return { allowed: false, reason: "API rate limit reached" };
  }

  return { allowed: true };
}
