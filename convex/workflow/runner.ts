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
import { createArtifactPlan, filterAgentsBySelection } from "./artifactPlan";
import { DOMAIN_CONFIGS } from "../intentRouter/domains";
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
    organizationId: v.optional(v.id("organizations")), // Multi-tenant org tracking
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
        organizationId: args.organizationId,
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
      organizationId: args.organizationId,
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
// ARTIFACT PLANNING — User selects documents before execution
// ============================================

/**
 * Step 1: Analyze transcript and return an artifact plan for user selection.
 * Persists the plan to the database so it survives page refreshes.
 *
 * Flow: User submits transcript → planArtifacts returns categorized docs →
 *       User selects which docs they want → runPipelineWithSelection executes.
 */
export const planArtifacts = action({
  args: {
    transcript: v.string(),
    forceDomain: v.optional(v.string()),
    userId: v.optional(v.string()),
    organizationId: v.optional(v.id("organizations")),
  },
  handler: async (ctx, args) => {
    console.log("[Genesis Artifact Plan] Classifying intent...");

    // Classify intent
    const intent: IntentClassification = args.forceDomain
      ? {
          domain: args.forceDomain as IntentClassification["domain"],
          problemType: "implementation",
          confidence: 1.0,
          entities: { productName: "Project" },
          recommendedSwarm: args.forceDomain,
          requiredArtifacts: [],
          suggestedSkills: [],
        }
      : await classifyIntent(args.transcript);

    console.log(`[Genesis Artifact Plan] Domain: ${intent.domain} (${Math.round(intent.confidence * 100)}%)`);

    // Get domain config
    const domainConfig = DOMAIN_CONFIGS[intent.domain];
    if (!domainConfig) {
      throw new Error(`Unknown domain: ${intent.domain}`);
    }

    // Create the artifact plan
    const plan = createArtifactPlan(domainConfig, intent);

    console.log(`[Genesis Artifact Plan] Plan: ${plan.required.length} required, ${plan.suggested.length} suggested, ${plan.reference.length} reference`);
    console.log(`[Genesis Artifact Plan] Estimated time: ${Math.round(plan.estimatedTotalDuration / 60)} minutes`);

    // Persist the plan to the database
    const serializeOptions = (opts: any[]) => opts.map(a => ({
      artifactKey: a.artifactKey,
      documentName: a.documentName,
      description: a.description,
      agentName: a.agentName,
      agentId: a.agentId,
      estimatedDuration: a.estimatedDuration,
      dependsOn: a.dependsOn,
      selectedByDefault: a.selectedByDefault,
      category: a.category,
    }));

    // @ts-ignore — generated after npx convex dev
    const dbPlanId = await ctx.runMutation(internal.workflow.runner.storeArtifactPlan, {
      planId: plan.planId,
      userId: args.userId,
      organizationId: args.organizationId,
      domain: intent.domain,
      problemType: intent.problemType,
      confidence: intent.confidence,
      transcript: args.transcript,
      required: serializeOptions(plan.required),
      suggested: serializeOptions(plan.suggested),
      reference: serializeOptions(plan.reference),
    });

    return {
      planId: plan.planId,
      domain: intent.domain,
      problemType: intent.problemType,
      confidence: intent.confidence,
      required: serializeOptions(plan.required),
      suggested: serializeOptions(plan.suggested),
      reference: serializeOptions(plan.reference),
      estimatedTotalDuration: plan.estimatedTotalDuration,
      summary: plan.summary,
    };
  },
});

/**
 * Step 2: Run pipeline with user-selected artifacts.
 *
 * User can either:
 * - Select specific artifact keys → only those agents run (plus deps)
 * - selectionMode: "recommended" → required + suggested (default)
 * - selectionMode: "all" → everything including reference
 */
export const runPipelineWithSelection = action({
  args: {
    workflowId: v.id("workflows"),
    transcript: v.optional(v.string()),
    selectedArtifacts: v.optional(v.array(v.string())), // artifact keys selected by user
    selectionMode: v.optional(v.union(
      v.literal("selected"),    // only user-selected artifacts
      v.literal("recommended"), // required + suggested (default)
      v.literal("all"),         // everything including reference
    )),
    inputMode: v.optional(v.union(v.literal("voice"), v.literal("text"), v.literal("document"))),
    skipGates: v.optional(v.boolean()),
    organizationId: v.optional(v.id("organizations")), // Multi-tenant org tracking
  },
  handler: async (ctx, args) => {
    const startTime = Date.now();

    // Load transcript
    let transcript = args.transcript || "";
    if (!transcript) {
      const workflow: any = await ctx.runQuery(api.workflows.getWorkflow, {
        workflowId: args.workflowId,
      });
      if (!workflow) throw new Error("Workflow not found");
      const voiceTranscript = workflow?.transcript || "";
      const documentText = workflow?.uploadedDocumentText || "";
      transcript = documentText.length > voiceTranscript.length ? documentText : voiceTranscript;
      if (!transcript || transcript.length < 50) {
        throw new Error("Insufficient content — need at least 50 characters");
      }
    }

    const selectionMode = args.selectionMode || "recommended";

    // Classify intent
    const intent: IntentClassification = await classifyIntent(transcript);
    console.log(`[Genesis] Domain: ${intent.domain}, Mode: ${selectionMode}`);

    // Get domain config
    const domainConfig = DOMAIN_CONFIGS[intent.domain];
    if (!domainConfig) throw new Error(`Unknown domain: ${intent.domain}`);

    // Create artifact plan
    const plan = createArtifactPlan(domainConfig, intent);

    // Determine which artifacts to produce
    let selectedKeys: string[];

    if (selectionMode === "all") {
      selectedKeys = [
        ...plan.required,
        ...plan.suggested,
        ...plan.reference,
      ].map(a => a.artifactKey);
    } else if (selectionMode === "selected" && args.selectedArtifacts) {
      selectedKeys = args.selectedArtifacts;
    } else {
      // "recommended" — required + suggested
      selectedKeys = [
        ...plan.required,
        ...plan.suggested,
      ].map(a => a.artifactKey);
    }

    // Validate selected artifact keys against the detected domain
    const validKeys = new Set([
      ...plan.required.map(a => a.artifactKey),
      ...plan.suggested.map(a => a.artifactKey),
      ...plan.reference.map(a => a.artifactKey),
    ]);
    const invalidKeys = selectedKeys.filter(k => !validKeys.has(k));
    if (invalidKeys.length > 0) {
      throw new Error(
        `Invalid artifact keys for ${intent.domain} domain: ${invalidKeys.join(", ")}. ` +
        `Valid keys: ${Array.from(validKeys).join(", ")}`
      );
    }

    // Filter agents to only those needed for selected artifacts (with deps)
    const filteredAgents = filterAgentsBySelection(domainConfig.agents, selectedKeys);

    console.log(`[Genesis] Selected ${selectedKeys.length} artifacts → ${filteredAgents.length} agents`);

    // Override the domain config's agents with the filtered set for DAG composition
    const filteredConfig = { ...domainConfig, agents: filteredAgents };

    // Compose DAG with filtered agents — we need to pass the filtered agents to composeDAG
    // composeDAG uses intent to look up domain config, so we pass filtered agents through the intent
    const intentWithFilter: IntentClassification & { filteredAgents?: any[] } = {
      ...intent,
      filteredAgents,
    };

    const dagResult = composeDAG(intentWithFilter, []);

    console.log(`[Genesis] DAG: ${dagResult.dag.nodes.length} agents, ${dagResult.dag.batches.length} batches`);

    // Execute
    const graph = createExecutionGraph(dagResult, args.workflowId);
    const result = await executeGraph(graph, transcript, ctx);

    const duration = Date.now() - startTime;
    console.log(`[Genesis] Pipeline ${result.status} in ${Math.round(duration / 1000)}s`);
    console.log(`[Genesis] Artifacts: ${Object.keys(result.state).length}`);

    // Persist execution graph
    await ctx.runMutation(internal.workflow.runner.storeExecutionGraph, {
      graph: result,
    });

    // Store results
    await ctx.runMutation(internal.workflow.runner.storeResults, {
      workflowId: args.workflowId,
      graph: result,
      duration,
      organizationId: args.organizationId,
      selectedArtifacts: selectedKeys,
    });

    return {
      status: result.status,
      domain: intent.domain,
      artifacts: result.state,
      selectedArtifacts: selectedKeys,
      agentCount: result.nodes.length,
      cost: result.totalCost,
      duration,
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
    organizationId: v.optional(v.id("organizations")),
  },
  handler: async (ctx, args) => {
    // Store for resume after gate approval
    await ctx.db.insert("pendingExecutions", {
      workflowId: args.workflowId,
      intent: args.intent,
      dagResult: args.dagResult,
      transcript: args.transcript,
      gateId: args.gateId,
      organizationId: args.organizationId,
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

/**
 * Persist an artifact plan to the database
 */
export const storeArtifactPlan = mutation({
  args: {
    planId: v.string(),
    userId: v.optional(v.string()),
    organizationId: v.optional(v.id("organizations")),
    domain: v.string(),
    problemType: v.string(),
    confidence: v.number(),
    transcript: v.string(),
    required: v.any(),
    suggested: v.any(),
    reference: v.any(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const dbId = await ctx.db.insert("artifactPlans", {
      planId: args.planId,
      userId: args.userId,
      organizationId: args.organizationId,
      domain: args.domain,
      problemType: args.problemType,
      confidence: args.confidence,
      transcript: args.transcript,
      required: args.required,
      suggested: args.suggested,
      reference: args.reference,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });
    return dbId;
  },
});

/**
 * Get a persisted artifact plan by planId
 */
export const getArtifactPlan = query({
  args: { planId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("artifactPlans")
      .withIndex("by_planId", (q) => q.eq("planId", args.planId))
      .first();
  },
});

/**
 * Update an artifact plan with the user's selection
 */
export const updateArtifactPlanSelection = mutation({
  args: {
    planId: v.string(),
    selectedKeys: v.array(v.string()),
    selectionMode: v.string(),
    workflowId: v.optional(v.id("workflows")),
  },
  handler: async (ctx, args) => {
    const plan = await ctx.db
      .query("artifactPlans")
      .withIndex("by_planId", (q) => q.eq("planId", args.planId))
      .first();

    if (!plan) {
      throw new Error(`Artifact plan ${args.planId} not found`);
    }

    await ctx.db.patch(plan._id, {
      selectedKeys: args.selectedKeys,
      selectionMode: args.selectionMode,
      workflowId: args.workflowId,
      status: "approved",
      updatedAt: Date.now(),
    });
  },
});

export const storeResults = mutation({
  args: {
    workflowId: v.id("workflows"),
    graph: v.any(),
    duration: v.number(),
    organizationId: v.optional(v.id("organizations")),
    selectedArtifacts: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    // Update workflow with results
    const patch: any = {
      status: args.graph.status === "completed" ? "completed" : "failed",
      completedAt: Date.now(),
      artifactCount: Object.keys(args.graph.state).length,
    };
    if (args.organizationId) {
      patch.organizationId = args.organizationId;
    }
    await ctx.db.patch(args.workflowId, patch);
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
