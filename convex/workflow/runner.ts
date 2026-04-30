/**
 * @module workflow/runner
 * @description Pipeline Runner — The new entry point for Genesis
 *
 * Replaces the old flat pipeline (actions.ts) with dynamic DAG execution:
 * 1. Intent Router → classify domain + entities
 * 2. DAG Planner → compose dynamic workflow
 * 3. Human Gate → optional DAG approval
 * 4. Graph Engine → execute with contract verification
 * 5. Checkpoint → partial resume on failure
 *
 * Falls back to old pipeline if features are disabled.
 */

import { action, mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { api, internal } from "../_generated/api";
// Note: api.humanGates, internal.workflow, api.skills.skillLoader types
// generated after `npx convex dev`. Use @ts-ignore for now.
import { composeDAG } from "./planner";
import { classifyIntent } from "../intentRouter/router";
import { createExecutionGraph, executeGraph, resumeFromCheckpoint } from "./engine";
import type { IntentClassification } from "../intentRouter/types";
import type { ExecutionGraph } from "./types";

// ============================================
// MAIN ENTRY: Run Pipeline
// ============================================

/**
 * Run the full pipeline from transcript to artifacts
 *
 * This is the new entry point that replaces the old 20-agent flat pipeline.
 * It dynamically selects agents based on domain, runs them in a DAG with
 * contract verification, and supports human gates and partial resume.
 */
export const runPipeline = action({
  args: {
    workflowId: v.id("workflows"),
    transcript: v.optional(v.string()),  // optional — reads from workflow if not provided
    contextId: v.optional(v.string()),   // backward compat with old pipeline calls
    inputMode: v.optional(v.union(v.literal("voice"), v.literal("text"), v.literal("document"))),
    forceDomain: v.optional(v.string()),
    skipGates: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const startTime = Date.now();

    // ==========================================
    // LOAD CONTENT FROM WORKFLOW IF NOT PROVIDED
    // ==========================================
    let transcript = args.transcript || "";
    if (!transcript) {
      // Read from workflow record (backward compat with old frontend calls)
      const workflow: any = await ctx.runQuery(api.workflows.getWorkflow, {
        workflowId: args.workflowId,
      });
      if (!workflow) throw new Error("Workflow not found");

      const voiceTranscript = workflow?.transcript || "";
      const documentText = workflow?.uploadedDocumentText || "";
      transcript = documentText.length > voiceTranscript.length ? documentText : voiceTranscript;

      if (!transcript || transcript.length < 50) {
        throw new Error("Insufficient content — need at least 50 characters from voice or document");
      }
    }

    // Detect input mode from data source
    const inputMode = args.inputMode || (
      transcript.length > 5000 ? "document" : "text"
    );

    // ==========================================
    // PHASE 1: INTENT CLASSIFICATION
    // ==========================================
    console.log("[Genesis] Phase 1: Classifying intent...");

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
      : await classifyIntent(transcript);

    console.log(`[Genesis] Domain: ${intent.domain} (${Math.round(intent.confidence * 100)}% confidence)`);

    // ==========================================
    // PHASE 2: DAG COMPOSITION
    // ==========================================
    console.log("[Genesis] Phase 2: Composing DAG...");

    // @ts-ignore — generated after npx convex dev
    const availableSkills = await ctx.runQuery(api.skills?.skillLoader?.listAvailableSkills ?? (() => []));
    const dagResult = composeDAG(intent, availableSkills || []);

    console.log(`[Genesis] DAG: ${dagResult.dag.nodes.length} agents, ${dagResult.dag.batches.length} batches`);
    console.log(`[Genesis] Gaps: ${dagResult.gaps.length}`);
    console.log(`[Genesis] Est. cost: $${dagResult.dag.totalEstimatedCost.toFixed(2)}, Est. time: ${Math.round(dagResult.dag.totalEstimatedDuration / 60)}min`);

    // ==========================================
    // PHASE 3: HUMAN GATE — DAG Approval
    // ==========================================
    if (!args.skipGates) {
      console.log("[Genesis] Phase 3: Creating DAG approval gate...");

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

      console.log(`[Genesis] DAG approval gate created: ${gateId}`);
      console.log("[Genesis] Workflow paused — waiting for human approval");

      // Store intent + DAG for resume after approval
      // @ts-ignore — generated after npx convex dev
      await ctx.runMutation(internal.workflow.runner.storePendingExecution, {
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
    console.log("[Genesis] Phase 4: Executing DAG...");

    const graph = createExecutionGraph(dagResult, args.workflowId);
    const result = await executeGraph(graph, args.transcript, ctx);

    const duration = Date.now() - startTime;

    console.log(`[Genesis] Pipeline ${result.status} in ${Math.round(duration / 1000)}s`);
    console.log(`[Genesis] Artifacts: ${Object.keys(result.state).length}`);
    console.log(`[Genesis] Cost: $${result.totalCost.toFixed(2)}`);

    // Persist the execution graph for partial resume
    // @ts-ignore — generated after npx convex dev
    await ctx.runMutation(internal.workflow.runner.storeExecutionGraph, {
      graph: result,
    });

    // Store results
    // @ts-ignore — generated after npx convex dev
    await ctx.runMutation(internal.workflow.runner.storeResults, {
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
export const resumePipeline = action({
  args: {
    workflowId: v.id("workflows"),
    gateId: v.string(),
    guidance: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.log(`[Genesis] Resuming pipeline after gate ${args.gateId}`);

    // Load pending execution
    // @ts-ignore — generated after npx convex dev
    const pending = await ctx.runQuery(internal.workflow.runner.getPendingExecution, {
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
      console.log(`[Genesis] Resuming from checkpoint (batch ${checkpoint.batchIndex})`);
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

/**
 * Persist execution graph for partial resume
 */
export const storeExecutionGraph = mutation({
  args: {
    graph: v.any(),
  },
  handler: async (ctx, args) => {
    const g = args.graph;
    // Upsert: if graph with this graphId exists, update; otherwise insert
    const existing = await ctx.db
      .query("executionGraphs")
      .filter((q) => q.eq(q.field("graphId"), g.graphId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        nodes: g.nodes,
        edges: g.edges,
        batches: g.batches,
        state: g.state,
        status: g.status,
        currentBatchIndex: g.currentBatchIndex,
        totalCost: g.totalCost,
        totalTokens: g.totalTokens,
        completedAt: g.completedAt,
      });
    } else {
      await ctx.db.insert("executionGraphs", {
        graphId: g.graphId,
        workflowId: g.workflowId,
        dagId: g.dagId,
        nodes: g.nodes,
        edges: g.edges,
        batches: g.batches,
        state: g.state,
        status: g.status,
        currentBatchIndex: g.currentBatchIndex,
        rationale: g.rationale,
        totalCost: g.totalCost,
        totalTokens: g.totalTokens,
        startedAt: g.startedAt,
        completedAt: g.completedAt,
      });
    }
  },
});

/**
 * Get execution graph by workflowId
 */
export const getExecutionGraph = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("executionGraphs")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .first();
  },
});
