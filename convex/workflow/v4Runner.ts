/**
 * @module workflow/v4Runner
 * @description V4 Pipeline Runner — The new entry point for Genesis V4
 *
 * Replaces the old flat pipeline (actions.ts) with dynamic DAG execution:
 * 1. Intent Router → classify domain + entities
 * 2. DAG Planner → compose dynamic workflow
 * 3. Human Gate → optional DAG approval
 * 4. Graph Engine → execute with contract verification
 * 5. Checkpoint → partial resume on failure
 *
 * Falls back to old pipeline if V4 features are disabled.
 */

import { action, mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { api, internal } from "../_generated/api";
// Note: api.humanGates, internal.workflow, api.skills.skillLoader types
// generated after `npx convex dev`. Use @ts-ignore for now.
import { composeDAG } from "../dagPlanner/planner";
import { classifyIntent } from "../intentRouter/router";
import { createExecutionGraph, executeGraph, resumeFromCheckpoint } from "./engine";
import type { IntentClassification } from "../intentRouter/types";
import type { ExecutionGraph } from "./types";

// ============================================
// MAIN ENTRY: Run V4 Pipeline
// ============================================

/**
 * Run the full V4 pipeline from transcript to artifacts
 *
 * This is the new entry point that replaces the old 20-agent flat pipeline.
 * It dynamically selects agents based on domain, runs them in a DAG with
 * contract verification, and supports human gates and partial resume.
 */
export const runV4Pipeline = action({
  args: {
    workflowId: v.id("workflows"),
    transcript: v.string(),
    inputMode: v.optional(v.union(v.literal("voice"), v.literal("text"), v.literal("document"))),
    forceDomain: v.optional(v.string()),
    skipGates: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const startTime = Date.now();

    // ==========================================
    // PHASE 1: INTENT CLASSIFICATION
    // ==========================================
    console.log("[V4] Phase 1: Classifying intent...");

    const intent: IntentClassification = args.forceDomain
      ? {
          domain: args.forceDomain as IntentClassification["domain"],
          problemType: "implementation",
          confidence: 1.0,
          entities: { productName: "Genesis Project" },
          recommendedSwarm: args.forceDomain,
          requiredArtifacts: [],
          suggestedSkills: [],
        }
      : await classifyIntent(args.transcript);

    console.log(`[V4] Domain: ${intent.domain} (${Math.round(intent.confidence * 100)}% confidence)`);

    // ==========================================
    // PHASE 2: DAG COMPOSITION
    // ==========================================
    console.log("[V4] Phase 2: Composing DAG...");

    // @ts-ignore — generated after npx convex dev
    const availableSkills = await ctx.runQuery(api.skills?.skillLoader?.listAvailableSkills ?? (() => []));
    const dagResult = composeDAG(intent, availableSkills || []);

    console.log(`[V4] DAG: ${dagResult.dag.nodes.length} agents, ${dagResult.dag.batches.length} batches`);
    console.log(`[V4] Gaps: ${dagResult.gaps.length}`);
    console.log(`[V4] Est. cost: $${dagResult.dag.totalEstimatedCost.toFixed(2)}, Est. time: ${Math.round(dagResult.dag.totalEstimatedDuration / 60)}min`);

    // ==========================================
    // PHASE 3: HUMAN GATE — DAG Approval
    // ==========================================
    if (!args.skipGates) {
      console.log("[V4] Phase 3: Creating DAG approval gate...");

      // @ts-ignore — generated after npx convex dev
      const gateId = await ctx.runMutation(api.humanGates.gates.createDAGApprovalGate, {
        workflowId: args.workflowId,
        graphId: `graph-${Date.now()}`,
        dagRationale: dagResult.rationale,
        agentCount: dagResult.dag.nodes.length,
        estimatedCost: dagResult.dag.totalEstimatedCost,
        estimatedDuration: dagResult.dag.totalEstimatedDuration,
        gaps: dagResult.gaps,
      });

      console.log(`[V4] DAG approval gate created: ${gateId}`);
      console.log("[V4] Workflow paused — waiting for human approval");

      // Store intent + DAG for resume after approval
      // @ts-ignore — generated after npx convex dev
      await ctx.runMutation(internal.workflow.v4Runner.storePendingExecution, {
        workflowId: args.workflowId,
        intent,
        dagResult,
        transcript: args.transcript,
        gateId,
      });

      return {
        status: "awaiting_gate",
        gateId,
        domain: intent.domain,
        agentCount: dagResult.dag.nodes.length,
        gaps: dagResult.gaps,
        rationale: dagResult.rationale,
      };
    }

    // ==========================================
    // PHASE 4: EXECUTE DAG
    // ==========================================
    console.log("[V4] Phase 4: Executing DAG...");

    const graph = createExecutionGraph(dagResult, args.workflowId);
    const result = await executeGraph(graph, args.transcript, ctx);

    const duration = Date.now() - startTime;

    console.log(`[V4] Pipeline ${result.status} in ${Math.round(duration / 1000)}s`);
    console.log(`[V4] Artifacts: ${Object.keys(result.state).length}`);
    console.log(`[V4] Cost: $${result.totalCost.toFixed(2)}`);

    // Store results
    // @ts-ignore — generated after npx convex dev
    await ctx.runMutation(internal.workflow.v4Runner.storeResults, {
      workflowId: args.workflowId,
      graph: result,
      duration,
    });

    return {
      status: result.status,
      domain: intent.domain,
      artifacts: result.state,
      contractResults: result.nodes
        .filter((n) => n.contractResult)
        .map((n) => ({
          agent: n.agentName,
          status: n.contractResult!.status,
          score: n.contractResult!.score,
        })),
      cost: result.totalCost,
      duration,
      agentCount: result.nodes.length,
    };
  },
});

// ============================================
// RESUME PIPELINE (after gate approval)
// ============================================

/**
 * Resume pipeline after human gate approval
 */
export const resumeV4Pipeline = action({
  args: {
    workflowId: v.id("workflows"),
    gateId: v.string(),
    guidance: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.log(`[V4] Resuming pipeline after gate ${args.gateId}`);

    // Load pending execution
    // @ts-ignore — generated after npx convex dev
    const pending = await ctx.runQuery(internal.workflow.v4Runner.getPendingExecution, {
      workflowId: args.workflowId,
    });

    if (!pending) {
      throw new Error("No pending execution found for this workflow");
    }

    // Load checkpoint if exists
    // @ts-ignore — generated after npx convex dev
    const checkpoint = await ctx.runQuery(api.workflow.checkpoints.getLatestCheckpoint, {
      workflowId: args.workflowId,
    });

    if (checkpoint) {
      // Resume from checkpoint
      console.log(`[V4] Resuming from checkpoint (batch ${checkpoint.batchIndex})`);
      const result = await resumeFromCheckpoint(checkpoint, ctx);
      return { status: result.status, artifacts: result.state };
    }

    // No checkpoint — start fresh execution
    const dagResult = pending.dagResult;
    const graph = createExecutionGraph(dagResult, args.workflowId);
    const result = await executeGraph(graph, pending.transcript, ctx);

    return {
      status: result.status,
      artifacts: result.state,
    };
  },
});

// ============================================
// INTERNAL MUTATIONS — State management
// ============================================

export const storePendingExecution = mutation({
  args: {
    workflowId: v.id("workflows"),
    intent: v.any(),
    dagResult: v.any(),
    transcript: v.string(),
    gateId: v.string(),
  },
  handler: async (ctx, args) => {
    // Store for resume after gate approval
    await ctx.db.insert("pendingExecutions", {
      workflowId: args.workflowId,
      intent: args.intent,
      dagResult: args.dagResult,
      transcript: args.transcript,
      gateId: args.gateId,
      createdAt: Date.now(),
    });
  },
});

export const getPendingExecution = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("pendingExecutions")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .first();
  },
});

export const storeResults = mutation({
  args: {
    workflowId: v.id("workflows"),
    graph: v.any(),
    duration: v.number(),
  },
  handler: async (ctx, args) => {
    // Update workflow with results
    await ctx.db.patch(args.workflowId, {
      status: args.graph.status === "completed" ? "completed" : "failed",
      completedAt: Date.now(),
      artifactCount: Object.keys(args.graph.state).length,
    } as any);
  },
});
