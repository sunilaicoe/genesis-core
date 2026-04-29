/**
 * @module flywheel/gapDetection
 * @description Gap Detection Engine — detect missing skills during workflow execution
 * 
 * When an agent needs a skill that doesn't exist:
 * 1. Gap is logged with context (domain, agent, what was needed)
 * 2. Gap is compared against existing gaps (deduplication)
 * 3. Gap is stored in the gapList table
 * 4. Demand ranking triggers skill creation when threshold met
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// GAP DETECTION
// ============================================

export interface GapEntry {
  workflowId: string;
  agentId: string;
  domain: string;
  skillNeeded: string;
  description: string;
  severity: "critical" | "warning" | "info";
  detectedAt: number;
  resolvedAt?: number;
  demandScore: number;
}

/**
 * Log a detected gap
 */
export const logGap = mutation({
  args: {
    workflowId: v.string(),
    agentId: v.string(),
    domain: v.string(),
    skillNeeded: v.string(),
    description: v.string(),
    severity: v.union(v.literal("critical"), v.literal("warning"), v.literal("info")),
  },
  handler: async (ctx, args) => {
    // Check for existing gap (deduplication)
    const existing = await ctx.db
      .query("gapList")
      .filter((q) => q.eq(q.field("skillNeeded"), args.skillNeeded))
      .filter((q) => q.eq(q.field("domain"), args.domain))
      .filter((q) => q.eq(q.field("resolvedAt"), undefined))
      .first();

    if (existing) {
      // Increment demand score
      await ctx.db.patch(existing._id, {
        demandScore: (existing.demandScore || 0) + 1,
      });
      return existing._id;
    }

    // New gap
    return ctx.db.insert("gapList", {
      workflowId: args.workflowId,
      agentId: args.agentId,
      domain: args.domain,
      skillNeeded: args.skillNeeded,
      description: args.description,
      severity: args.severity,
      detectedAt: Date.now(),
      demandScore: 1,
    });
  },
});

/**
 * Get unresolved gaps
 */
export const getUnresolvedGaps = query({
  args: {
    domain: v.optional(v.string()),
    minDemand: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db
      .query("gapList")
      .filter((q) => q.eq(q.field("resolvedAt"), undefined));

    if (args.domain) {
      q = q.filter((q) => q.eq(q.field("domain"), args.domain));
    }

    const gaps = await q.collect();

    return gaps
      .filter((g) => !args.minDemand || (g.demandScore || 0) >= args.minDemand)
      .sort((a, b) => (b.demandScore || 0) - (a.demandScore || 0));
  },
});

/**
 * Resolve a gap (when skill is created)
 */
export const resolveGap = mutation({
  args: { gapId: v.string(), skillId: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.gapId as any, {
      resolvedAt: Date.now(),
      resolvedSkillId: args.skillId,
    });
  },
});
