/**
 * @module memory/dashboard
 * @description Agent Execution Dashboard — debug traces, monitoring
 * 
 * Provides deep visibility into:
 * - Every agent execution (start/end, model, tokens, cost)
 * - Contract verification results (PASS/FAIL per layer)
 * - Memory hits (what past sessions were referenced)
 * - Skills loaded (which skills were active)
 * - DAG visualization (node status, batch progress)
 */

import { query } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// DASHBOARD QUERIES
// ============================================

/**
 * Get workflow execution summary
 */
export const getWorkflowSummary = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId as any);
    if (!workflow) return null;

    const traces = await ctx.db
      .query("debugTraces")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .collect();

    const totalCost = traces.reduce((sum, t) => sum + (t.cost || 0), 0);
    const totalTokens = traces.reduce(
      (sum, t) => sum + (t.inputTokens || 0) + (t.outputTokens || 0),
      0
    );

    return {
      workflow,
      traceCount: traces.length,
      totalCost,
      totalTokens,
      avgCostPerAgent: traces.length > 0 ? totalCost / traces.length : 0,
      completedAgents: traces.filter((t) => t.status === "completed").length,
      failedAgents: traces.filter((t) => t.status === "failed").length,
      runningAgents: traces.filter((t) => t.status === "running").length,
    };
  },
});

/**
 * Get agent execution trace
 */
export const getAgentTrace = query({
  args: {
    workflowId: v.string(),
    nodeId: v.string(),
  },
  handler: async (ctx, args) => {
    return ctx.db
      .query("debugTraces")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .filter((q) => q.eq(q.field("nodeId"), args.nodeId))
      .first();
  },
});

/**
 * Get cost breakdown by agent
 */
export const getCostBreakdown = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    const traces = await ctx.db
      .query("debugTraces")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .collect();

    return traces.map((t) => ({
      agentId: t.agentId,
      model: t.model,
      cost: t.cost,
      inputTokens: t.inputTokens,
      outputTokens: t.outputTokens,
      duration: t.endTime && t.startTime ? t.endTime - t.startTime : 0,
      status: t.status,
    }));
  },
});

/**
 * Get error log for a workflow
 */
export const getErrorLog = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    const traces = await ctx.db
      .query("debugTraces")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .collect();

    return traces
      .filter((t) => t.errors && t.errors.length > 0)
      .flatMap((t) =>
        (t.errors || []).map((e) => ({
          agentId: t.agentId,
          nodeId: t.nodeId,
          error: e,
          timestamp: t.startTime,
        }))
      );
  },
});
