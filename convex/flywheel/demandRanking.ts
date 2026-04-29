/**
 * @module flywheel/demandRanking
 * @description Demand Ranking — prioritize gaps by frequency and importance
 * 
 * Gap priority = frequency × severity weight
 * - Critical: 3x weight
 * - Warning: 2x weight
 * - Info: 1x weight
 * 
 * When demand score exceeds threshold → trigger auto skill creation
 */

import { query } from "../_generated/server";
import { v } from "convex/values";

const SEVERITY_WEIGHTS: Record<string, number> = {
  critical: 3,
  warning: 2,
  info: 1,
};

const DEMAND_THRESHOLD = 5; // Create skill after 5 occurrences

/**
 * Get ranked gaps ready for skill creation
 */
export const getRankedGaps = query({
  args: {
    domain: v.optional(v.string()),
    threshold: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const gaps = await ctx.db
      .query("gapList")
      .filter((q) => q.eq(q.field("resolvedAt"), undefined))
      .collect();

    const threshold = args.threshold || DEMAND_THRESHOLD;

    return gaps
      .map((g) => ({
        ...g,
        demandRank: (g.demandScore || 0) * (SEVERITY_WEIGHTS[g.severity] || 1),
      }))
      .filter((g) => !args.domain || g.domain === args.domain)
      .filter((g) => g.demandRank >= threshold)
      .sort((a, b) => b.demandRank - a.demandRank);
  },
});

/**
 * Update demand scores based on recent sessions
 */
export function updateDemandScores(
  gaps: Array<{ skillNeeded: string; domain: string; severity: string }>
): Array<{ skillNeeded: string; domain: string; newScore: number }> {
  const scores: Record<string, number> = {};

  for (const gap of gaps) {
    const key = `${gap.domain}:${gap.skillNeeded}`;
    scores[key] = (scores[key] || 0) + (SEVERITY_WEIGHTS[gap.severity] || 1);
  }

  return Object.entries(scores).map(([key, score]) => {
    const [domain, skillNeeded] = key.split(":");
    return { skillNeeded, domain, newScore: score };
  });
}
