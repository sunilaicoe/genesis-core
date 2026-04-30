/**
 * @module workflow/checkpoints
 * @description Checkpoint system for partial resume
 *
 * V4-037: Partial resume — resume from failed node, not restart
 * Saves execution state at each batch completion and on failure.
 */

import { mutation, query, internalMutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Save a checkpoint — called after each batch and on failure
 */
export const saveCheckpoint = internalMutation({
  args: {
    workflowId: v.string(),
    graphId: v.string(),
    batchIndex: v.number(),
    nodeStates: v.any(),
    state: v.any(),
    completedNodes: v.array(v.string()),
    failedNodes: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("workflowCheckpoints", {
      checkpointId: `cp-${Date.now()}`,
      workflowId: args.workflowId,
      graphId: args.graphId,
      batchIndex: args.batchIndex,
      nodeStates: args.nodeStates,
      state: args.state,
      completedNodes: args.completedNodes,
      failedNodes: args.failedNodes,
      createdAt: Date.now(),
    });
  },
});

/**
 * Get the latest checkpoint for a workflow
 */
export const getLatestCheckpoint = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    const checkpoints = await ctx.db
      .query("workflowCheckpoints")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .order("desc")
      .first();
    return checkpoints;
  },
});

/**
 * Get all checkpoints for a workflow
 */
export const getCheckpointsByWorkflow = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("workflowCheckpoints")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .order("desc")
      .collect();
  },
});

/**
 * Get a specific checkpoint
 */
export const getCheckpoint = query({
  args: { checkpointId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("workflowCheckpoints")
      .filter((q) => q.eq(q.field("checkpointId"), args.checkpointId))
      .first();
  },
});
