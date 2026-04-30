/**
 * @module humanGates/gates
 * @description Human Gates — Convex mutations and queries for HITL gates
 *
 * GEN-031: DAG Approval Gate (before execution)
 * GEN-032: Contract Escalation Gate (after 3 failures)
 * GEN-033: Mid-Execution Checkpoint (at phase transitions)
 * GEN-034: Gate resolution UI integration
 */

import { mutation, query, action } from "../_generated/server";
import { v } from "convex/values";
import { api } from "../_generated/api";

// ============================================
// CREATE GATE
// ============================================

/**
 * Create a new human gate — pauses workflow execution
 */
export const createGate = mutation({
  args: {
    workflowId: v.string(),
    graphId: v.string(),
    gateType: v.union(
      v.literal("dag_approval"),
      v.literal("contract_escalation"),
      v.literal("mid_checkpoint")
    ),
    nodeId: v.optional(v.string()),
    agentId: v.optional(v.string()),
    reason: v.string(),
    context: v.any(),
  },
  handler: async (ctx, args) => {
    const gateId = `gate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    await ctx.db.insert("humanGates", {
      gateId,
      workflowId: args.workflowId,
      graphId: args.graphId,
      gateType: args.gateType,
      nodeId: args.nodeId,
      agentId: args.agentId,
      reason: args.reason,
      context: args.context,
      status: "pending",
      createdAt: Date.now(),
    });

    // Create notification for the user
    const workflow = await ctx.db
      .query("workflows")
      .filter((q) => q.eq(q.field("_id"), args.workflowId))
      .first();

    if (workflow) {
      await ctx.db.insert("notifications", {
        userId: workflow.userId,
        type: "system_announcement" as const,
        title: getGateTitle(args.gateType),
        message: args.reason,
        workflowId: workflow._id,
        read: false,
        createdAt: Date.now(),
      } as any);
    }

    return gateId;
  },
});

// ============================================
// RESOLVE GATE
// ============================================

/**
 * Resolve a human gate — allows workflow to continue
 */
export const resolveGate = mutation({
  args: {
    gateId: v.string(),
    action: v.union(
      v.literal("approve"),
      v.literal("reject"),
      v.literal("skip"),
      v.literal("modify")
    ),
    guidance: v.optional(v.string()),
    modifications: v.optional(v.any()),
    resolvedBy: v.string(),
  },
  handler: async (ctx, args) => {
    const gate = await ctx.db
      .query("humanGates")
      .filter((q) => q.eq(q.field("gateId"), args.gateId))
      .first();

    if (!gate) throw new Error(`Gate not found: ${args.gateId}`);
    if (gate.status !== "pending") throw new Error(`Gate already ${gate.status}`);

    const status = args.action === "approve" || args.action === "modify"
      ? "approved"
      : args.action === "skip"
        ? "skipped"
        : "rejected";

    await ctx.db.patch(gate._id, {
      status,
      resolvedAt: Date.now(),
      resolvedBy: args.resolvedBy,
      resolution: args.action,
      userGuidance: args.guidance,
    });

    // If approved, resume the workflow
    if (status === "approved") {
      // @ts-ignore — available after npx convex dev
    await ctx.scheduler.runAfter(0, api.humanGates.gates.resumeAfterGate, {
        gateId: args.gateId,
        guidance: args.guidance,
      });
    }

    return { gateId: args.gateId, status };
  },
});

// ============================================
// RESUME AFTER GATE
// ============================================

/**
 * Resume workflow execution after gate approval
 */
export const resumeAfterGate = action({
  args: {
    gateId: v.string(),
    guidance: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Load the gate
    // Load checkpoint for the workflow
    // Resume execution from the checkpoint
    console.log(`Resuming workflow after gate ${args.gateId}`);
    // Implementation: calls workflow/engine.resumeFromCheckpoint
  },
});

// ============================================
// QUERIES
// ============================================

/**
 * Get all pending gates for a workflow
 */
export const getPendingGates = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("humanGates")
      .filter((q) =>
        q.and(
          q.eq(q.field("workflowId"), args.workflowId),
          q.eq(q.field("status"), "pending")
        )
      )
      .collect();
  },
});

/**
 * Get gate by ID
 */
export const getGate = query({
  args: { gateId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("humanGates")
      .filter((q) => q.eq(q.field("gateId"), args.gateId))
      .first();
  },
});

/**
 * Get all gates for a workflow (all statuses)
 */
export const getGatesByWorkflow = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("humanGates")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .order("desc")
      .collect();
  },
});

/**
 * Get gate count by status
 */
export const getGateStats = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    const gates = await ctx.db
      .query("humanGates")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .collect();

    return {
      total: gates.length,
      pending: gates.filter((g) => g.status === "pending").length,
      approved: gates.filter((g) => g.status === "approved").length,
      rejected: gates.filter((g) => g.status === "rejected").length,
      skipped: gates.filter((g) => g.status === "skipped").length,
    };
  },
});

// ============================================
// HELPER: DAG APPROVAL GATE
// ============================================

/**
 * Create a DAG approval gate — called before execution starts
 */
export const createDAGApprovalGate = mutation({
  args: {
    workflowId: v.string(),
    graphId: v.string(),
    dagRationale: v.string(),
    agentCount: v.number(),
    estimatedCost: v.number(),
    estimatedDuration: v.number(),
    gaps: v.any(),
  },
  handler: async (ctx, args) => {
    const gateId = `gate-dag-${Date.now()}`;

    await ctx.db.insert("humanGates", {
      gateId,
      workflowId: args.workflowId,
      graphId: args.graphId,
      gateType: "dag_approval",
      reason: `Review planned workflow: ${args.agentCount} agents, ~$${args.estimatedCost.toFixed(2)} cost, ~${Math.round(args.estimatedDuration / 60)}min`,
      context: {
        rationale: args.dagRationale,
        agentCount: args.agentCount,
        estimatedCost: args.estimatedCost,
        estimatedDuration: args.estimatedDuration,
        gaps: args.gaps,
      },
      status: "pending",
      createdAt: Date.now(),
    });

    return gateId;
  },
});

// ============================================
// HELPERS
// ============================================

function getGateTitle(gateType: string): string {
  switch (gateType) {
    case "dag_approval": return "Workflow Approval Required";
    case "contract_escalation": return "Quality Check Failed — Review Required";
    case "mid_checkpoint": return "Checkpoint Review — Continue?";
    default: return "Action Required";
  }
}
