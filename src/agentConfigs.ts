import { query } from "./_generated/server";
import { v } from "convex/values";

export const getByAgentId = query({
  args: { agentId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agentConfigs")
      .withIndex("by_agent_id", (q) => q.eq("agentId", args.agentId))
      .unique();
  },
});

export const listActive = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("agentConfigs")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("asc")
      .collect();
  },
});

export const listByPhase = query({
  args: { phase: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("agentConfigs")
      .withIndex("by_phase", (q) => q.eq("phase", args.phase))
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("asc")
      .collect();
  },
});

export const countAll = query({
  handler: async (ctx) => {
    const configs = await ctx.db.query("agentConfigs").collect();
    return configs.length;
  },
});
