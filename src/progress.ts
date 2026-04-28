import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// PROGRESS QUERIES
// ============================================

export const getByWorkflow = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("progress")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .first();
  },
});

export const getActiveByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const allProgress = await ctx.db
      .query("progress")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    return allProgress.filter((p) => p.percentage < 100);
  },
});

// ============================================
// PROGRESS MUTATIONS
// ============================================

export const upsertProgress = internalMutation({
  args: {
    workflowId: v.id("workflows"),
    userId: v.string(),
    currentStep: v.number(),
    totalSteps: v.number(),
    currentAgent: v.string(),
    message: v.string(),
    percentage: v.number(),
    dependencies: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    console.log("[upsertProgress] Updating:", {
      agent: args.currentAgent,
      step: args.currentStep,
      percentage: args.percentage,
      dependencies: args.dependencies,
    });
    const existing = await ctx.db
      .query("progress")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        currentStep: args.currentStep,
        totalSteps: args.totalSteps,
        currentAgent: args.currentAgent,
        message: args.message,
        percentage: args.percentage,
        dependencies: args.dependencies,
        updatedAt: now,
      });
      console.log("[upsertProgress] Updated existing progress:", existing._id);
      return existing._id;
    } else {
      const newId = await ctx.db.insert("progress", {
        workflowId: args.workflowId,
        userId: args.userId,
        currentStep: args.currentStep,
        totalSteps: args.totalSteps,
        currentAgent: args.currentAgent,
        message: args.message,
        percentage: args.percentage,
        dependencies: args.dependencies,
        updatedAt: now,
      });
      console.log("[upsertProgress] Created new progress:", newId);
      return newId;
    }
  },
});

export const updateMessage = internalMutation({
  args: {
    workflowId: v.id("workflows"),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const progress = await ctx.db
      .query("progress")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .first();

    if (progress) {
      await ctx.db.patch(progress._id, {
        message: args.message,
        updatedAt: Date.now(),
      });
    }
  },
});
