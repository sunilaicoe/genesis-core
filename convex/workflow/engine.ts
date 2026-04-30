/**
 * @module workflow/engine
 * @description Graph Workflow Engine — DAG execution with partial resume,
 * parallel batches, conditional routing, contract verification loops.
 *
 * V4-035 to V4-040:
 * - Convex Workflow Component for durable execution
 * - DAG executor walks graph in topological order
 * - Partial resume from failed nodes (not restart)
 * - Parallel execution via batch organization
 * - Conditional routing based on domain
 * - Contract verification loop (max 3 → human gate)
 */

import { action, mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { api, internal } from "../_generated/api";
// @ts-ignore — generated after npx convex dev
import { getAgentConfig, getAgentInstructions } from "../agents/definitions";
import { verifyContractV2 } from "../contractsV2/verifier";
import type { IntentClassification } from "../intentRouter/types";
import type { DAGCompositionResult } from "../dagPlanner/types";
import type {
  ExecutionGraph,
  ExecutionNode,
  ExecutionBatch,
  ExecutionEdge,
  ContractCheckResult,
  WorkflowStatus,
  NodeStatus,
} from "./types";

// ============================================
// CONSTANTS
// ============================================

const MAX_CONTRACT_RETRIES = 3;
const PHASE_CHECKPOINTS = [2, 4, 6]; // Auto-pause at these phase transitions

// ============================================
// WORKFLOW CREATION
// ============================================

/**
 * Create an execution graph from a DAG composition result
 */
export function createExecutionGraph(
  dagResult: DAGCompositionResult,
  workflowId: string
): ExecutionGraph {
  const nodes: ExecutionNode[] = dagResult.dag.nodes.map((node) => ({
    nodeId: node.nodeId,
    agentId: node.agentId,
    agentName: node.agentName,
    phase: node.phase,
    model: node.model,
    dependencies: node.dependencies,
    skills: node.skills,
    outputKey: agentIdToOutputKey(node.agentId),
    status: "pending" as NodeStatus,
    required: node.required,
    retryCount: 0,
    maxRetries: MAX_CONTRACT_RETRIES,
  }));

  const edges: ExecutionEdge[] = dagResult.dag.edges.map((edge) => ({
    from: edge.from,
    to: edge.to,
    type: edge.type as ExecutionEdge["type"],
  }));

  const batches: ExecutionBatch[] = dagResult.dag.batches.map((batch) => ({
    batchId: batch.batchId,
    nodeIds: batch.nodeIds,
    phase: batch.phase,
    estimatedDuration: batch.estimatedDuration,
    status: "pending",
  }));

  return {
    graphId: `graph-${Date.now()}`,
    workflowId,
    dagId: dagResult.dag.dagId,
    nodes,
    edges,
    batches,
    state: {},
    status: "running",
    currentBatchIndex: 0,
    startedAt: Date.now(),
    totalCost: 0,
    totalTokens: { input: 0, output: 0 },
    rationale: dagResult.rationale,
  };
}

// ============================================
// DAG EXECUTION — Walk the graph
// ============================================

/**
 * Execute the full DAG — walks batches in order, runs parallel nodes,
 * handles contract verification, retry loops, and human gates.
 */
export async function executeGraph(
  graph: ExecutionGraph,
  transcript: string,
  ctx: any
): Promise<ExecutionGraph> {
  for (let batchIdx = graph.currentBatchIndex; batchIdx < graph.batches.length; batchIdx++) {
    const batch = graph.batches[batchIdx];
    graph.currentBatchIndex = batchIdx;
    batch.status = "running";
    batch.startedAt = Date.now();

    // Check if this phase needs a mid-execution checkpoint
    if (PHASE_CHECKPOINTS.includes(batch.phase) && batchIdx > 0) {
      const gateId = await createMidExecutionCheckpoint(ctx, graph, batch.phase);
      if (gateId) {
        graph.status = "awaiting_gate";
        // Save checkpoint for resume
        await saveCheckpoint(ctx, graph);
        return graph; // Will be resumed after human gate approval
      }
    }

    // Execute all nodes in this batch (parallel via Promise.allSettled)
    const nodeResults = await Promise.allSettled(
      batch.nodeIds.map((nodeId) => executeNode(graph, nodeId, transcript, ctx))
    );

    // Process results
    let batchFailed = false;
    for (let i = 0; i < nodeResults.length; i++) {
      const result = nodeResults[i];
      const nodeId = batch.nodeIds[i];
      const node = graph.nodes.find((n) => n.nodeId === nodeId)!;

      if (result.status === "fulfilled") {
        node.status = "completed";
        node.completedAt = Date.now();
        node.duration = node.completedAt - (node.startedAt || node.completedAt);
        graph.state[node.outputKey] = result.value.output;
        node.output = result.value.output;
        node.contractResult = result.value.contract;
        graph.totalCost += result.value.cost;
        graph.totalTokens.input += result.value.tokens.input;
        graph.totalTokens.output += result.value.tokens.output;
      } else {
        node.status = "failed";
        node.error = result.reason?.message || "Unknown error";
        if (node.required) {
          batchFailed = true;
        }
      }
    }

    batch.status = batchFailed ? "failed" : "completed";
    batch.completedAt = Date.now();

    if (batchFailed) {
      graph.status = "failed";
      await saveCheckpoint(ctx, graph);
      return graph;
    }
  }

  graph.status = "completed";
  graph.completedAt = Date.now();
  return graph;
}

// ============================================
// NODE EXECUTION — Run agent + contract loop
// ============================================

/**
 * Execute a single node: run agent, verify contract, retry on failure
 */
async function executeNode(
  graph: ExecutionGraph,
  nodeId: string,
  transcript: string,
  ctx: any
): Promise<{ output: string; contract: ContractCheckResult; cost: number; tokens: { input: number; output: number } }> {
  const node = graph.nodes.find((n) => n.nodeId === nodeId)!;
  node.status = "running";
  node.startedAt = Date.now();

  // Build context from upstream outputs
  const upstreamContext = buildUpstreamContext(graph, node);

  // Run the agent
  let output = await runAgentWithSkills(node, transcript, upstreamContext, ctx);

  // Contract verification loop
  let contractResult = await verifyNodeContract(node, output, upstreamContext);
  let retryCount = 0;

  while (contractResult.status === "FAIL" && retryCount < MAX_CONTRACT_RETRIES) {
    retryCount++;
    node.retryCount = retryCount;
    node.status = "retrying";

    // Re-run with failure feedback
    const failureContext = {
      ...upstreamContext,
      _contractFailures: contractResult.failures.join("\n"),
      _retryAttempt: retryCount.toString(),
    };
    output = await runAgentWithSkills(node, transcript, failureContext, ctx);
    contractResult = await verifyNodeContract(node, output, upstreamContext);
  }

  if (contractResult.status === "FAIL" && retryCount >= MAX_CONTRACT_RETRIES) {
    // Escalate to human gate
    await createContractEscalationGate(ctx, graph, node, contractResult);
    throw new Error(`Agent ${node.agentId} failed contract verification after ${MAX_CONTRACT_RETRIES} retries`);
  }

  node.contractResult = contractResult;

  return {
    output,
    contract: contractResult,
    cost: estimateCost(node.model, output.length),
    tokens: { input: 2000, output: output.length / 4 }, // Rough estimate
  };
}

// ============================================
// AGENT EXECUTION
// ============================================

/**
 * Run an agent with loaded skills and upstream context
 */
async function runAgentWithSkills(
  node: ExecutionNode,
  transcript: string,
  upstreamContext: Record<string, string>,
  ctx: any
): Promise<string> {
  // Load skill context for this agent
  let skillContext = "";
  try {
    const agentConfig = getAgentConfig(node.agentId);
    skillContext = `\n\nAGENT INSTRUCTIONS:\n${agentConfig.instructions}`;
    // Also try loading from skill system
    const skillLoader = await import("../skills/skillLoader");
    if (skillLoader.getSkillPromptForAgent) {
      const skillPack = await ctx.runAction(skillLoader.getSkillPromptForAgent, {
        agentId: node.agentId,
        artifactType: outputKeyToArtifactType(node.outputKey),
      });
      if (skillPack) {
        skillContext += `\n\nSKILL CONTEXT:\n${skillPack}`;
      }
    }
  } catch (e) {
    // Skill not found — use default instructions from config
    const agentConfig = getAgentConfig(node.agentId);
    skillContext = `\n\nAGENT INSTRUCTIONS:\n${agentConfig.instructions}`;
  }

  // Build the full prompt
  const prompt = buildAgentPrompt(node, transcript, upstreamContext, skillContext);

  // Run via OpenRouter (bridges to existing pipeline until Agent Component deployed)
  const llmResult = await callOpenRouter(prompt, node.model);

  return llmResult;
}

/**
 * Build the prompt for an agent including all context
 */
function buildAgentPrompt(
  node: ExecutionNode,
  transcript: string,
  upstreamContext: Record<string, string>,
  skillContext: string
): string {
  const parts: string[] = [];

  // Transcript
  parts.push(`## CONVERSATION TRANSCRIPT\n${transcript}`);

  // Upstream outputs
  if (Object.keys(upstreamContext).length > 0) {
    parts.push("\n## UPSTREAM AGENT OUTPUTS");
    for (const [key, value] of Object.entries(upstreamContext)) {
      if (key.startsWith("_")) continue; // Skip internal fields
      parts.push(`### ${key}\n${value}`);
    }
  }

  // Contract failures (for retries)
  if (upstreamContext._contractFailures) {
    parts.push(`\n## PREVIOUS ATTEMPT FAILURES\n${upstreamContext._contractFailures}`);
    parts.push("\nFix ALL the above issues in this regeneration.");
  }

  // Skill context
  if (skillContext) {
    parts.push(skillContext);
  }

  return parts.join("\n\n");
}

// ============================================
// CONTRACT VERIFICATION
// ============================================

/**
 * Verify a node's output against its contract
 */
async function verifyNodeContract(
  node: ExecutionNode,
  output: string,
  upstreamContext: Record<string, string>
): Promise<ContractCheckResult> {
  // Get contract definition for this agent
  const contract = getContractForAgent(node.agentId);
  if (!contract) {
    return {
      agentId: node.agentId,
      status: "PASS",
      score: 100,
      checks: [],
      failures: [],
      retryCount: 0,
      timestamp: Date.now(),
    };
  }

  const result = verifyContractV2(contract, output, upstreamContext);

  return {
    agentId: node.agentId,
    status: result.status,
    score: result.score,
    checks: result.checks,
    failures: result.failures,
    retryCount: node.retryCount,
    timestamp: Date.now(),
  };
}

// ============================================
// PARTIAL RESUME — Resume from failed node
// ============================================

/**
 * Resume execution from a checkpoint (not restart from scratch)
 */
export async function resumeFromCheckpoint(
  checkpoint: any,
  ctx: any
): Promise<ExecutionGraph> {
  const graph = checkpoint.graph as ExecutionGraph;

  // Reset failed nodes to pending for retry
  for (const nodeId of checkpoint.failedNodes) {
    const node = graph.nodes.find((n: ExecutionNode) => n.nodeId === nodeId);
    if (node) {
      node.status = "pending";
      node.retryCount = 0;
    }
  }

  // Resume from the batch that was interrupted
  graph.status = "running";
  graph.startedAt = Date.now();

  return executeGraph(graph, checkpoint.transcript, ctx);
}

// ============================================
// HELPERS
// ============================================

/** Convert agentId to output_key (e.g. "agent-01-vision" → "vision_statement") */
function agentIdToOutputKey(agentId: string): string {
  const map: Record<string, string> = {
    "agent-01-vision": "vision_statement",
    "agent-02-usecases": "use_cases",
    "agent-03-personas": "user_personas",
    "agent-04-brd": "business_requirements",
    "agent-05-prd": "product_requirements",
    "agent-06-architecture": "system_architecture",
    "agent-07-design": "ui_design",
    "agent-08-bom": "bill_of_materials",
    "agent-09-implementation": "implementation_plan",
    "agent-10-testcases": "test_cases",
    "agent-11-security": "security_spec",
    "agent-12-devops": "devops_spec",
    "agent-13-database": "database_design",
    "agent-14-api": "api_design",
    "agent-15-styleguide": "style_guide",
    "agent-16-mockups": "mockups",
    "agent-17-flows": "ui_flows",
    "agent-18-roadmap": "roadmap",
    "agent-19-gtm": "gtm_strategy",
    "agent-20-data": "synthetic_data",
  };
  return map[agentId] || agentId;
}

/** Convert output_key to artifact type */
function outputKeyToArtifactType(outputKey: string): string {
  const map: Record<string, string> = {
    "vision_statement": "vision",
    "use_cases": "useCases",
    "user_personas": "userPersonas",
    "business_requirements": "brd",
    "product_requirements": "prd",
    "system_architecture": "techArchitecture",
    "ui_design": "uiDesign",
    "bill_of_materials": "bom",
    "implementation_plan": "implementationPlan",
    "test_cases": "testCases",
    "security_spec": "securitySpec",
    "devops_spec": "devopsSpec",
    "database_design": "databaseDesign",
    "api_design": "apiDesign",
    "style_guide": "styleGuide",
    "mockups": "mockups",
    "ui_flows": "uiFlows",
    "roadmap": "roadmap",
    "gtm_strategy": "gtm",
    "synthetic_data": "syntheticData",
  };
  return map[outputKey] || outputKey;
}

/** Build upstream context from completed dependencies */
function buildUpstreamContext(
  graph: ExecutionGraph,
  node: ExecutionNode
): Record<string, string> {
  const context: Record<string, string> = {};
  for (const depId of node.dependencies) {
    const depNode = graph.nodes.find((n) => n.nodeId === depId);
    if (depNode && depNode.status === "completed" && depNode.output) {
      context[depNode.outputKey] = depNode.output;
    }
  }
  return context;
}

/** Call OpenRouter API */
async function callOpenRouter(prompt: string, model: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY not configured");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://aicoe.io",
      "X-Title": "Genesis V4",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You are a professional product discovery agent. Respond ONLY in English. Be thorough and specific." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 16000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter error (${response.status}): ${error}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

/** Estimate cost from model and output length */
function estimateCost(model: string, outputLength: number): number {
  const costPer1k: Record<string, number> = {
    "google/gemini-2.0-flash": 0.001,
    "google/gemini-2.5-pro": 0.005,
    "anthropic/claude-sonnet-4": 0.015,
  };
  return (outputLength / 1000) * (costPer1k[model] || 0.005);
}

/** Get contract definition for an agent */
function getContractForAgent(agentId: string) {
  try {
    const { getContractDefinition } = require("../contractsV2/definitions");
    return getContractDefinition(agentId);
  } catch {
    return null;
  }
}

/** Create mid-execution checkpoint gate */
async function createMidExecutionCheckpoint(
  ctx: any,
  graph: ExecutionGraph,
  phase: number
): Promise<string | null> {
  // Create a human gate for mid-execution review
  try {
    // @ts-ignore — available after npx convex dev generates types
    const gateId = await ctx.runMutation(api.humanGates.gates.createGate, {
      workflowId: graph.workflowId,
      graphId: graph.graphId,
      gateType: "mid_checkpoint",
      reason: `Phase ${phase} complete — review artifacts before continuing`,
      context: {
        phase,
        completedNodes: graph.nodes.filter((n) => n.status === "completed").map((n) => n.nodeId),
        state: graph.state,
      },
    });
    return gateId;
  } catch {
    return null;
  }
}

/** Create contract escalation gate */
async function createContractEscalationGate(
  ctx: any,
  graph: ExecutionGraph,
  node: ExecutionNode,
  contractResult: ContractCheckResult
): Promise<void> {
  try {
    // @ts-ignore — available after npx convex dev generates types
    await ctx.runMutation(api.humanGates.gates.createGate, {
      workflowId: graph.workflowId,
      graphId: graph.graphId,
      gateType: "contract_escalation" as const,
      nodeId: node.nodeId,
      agentId: node.agentId,
      reason: `Agent "${node.agentName}" failed contract verification ${node.retryCount} times`,
      context: {
        failures: contractResult.failures,
        score: contractResult.score,
        checks: contractResult.checks,
        output: node.output?.substring(0, 2000),
      },
    });
  } catch (e) {
    console.error("Failed to create escalation gate:", e);
  }
}

/** Save checkpoint for partial resume */
async function saveCheckpoint(ctx: any, graph: ExecutionGraph): Promise<void> {
  try {
    // @ts-ignore — available after npx convex dev generates types
    await ctx.runMutation(internal.workflow.checkpoints.saveCheckpoint, {
      workflowId: graph.workflowId,
      graphId: graph.graphId,
      batchIndex: graph.currentBatchIndex,
      nodeStates: Object.fromEntries(
        graph.nodes.map((n) => [n.nodeId, n.status])
      ),
      state: graph.state,
      completedNodes: graph.nodes.filter((n) => n.status === "completed").map((n) => n.nodeId),
      failedNodes: graph.nodes.filter((n) => n.status === "failed").map((n) => n.nodeId),
    });
  } catch (e) {
    console.error("Failed to save checkpoint:", e);
  }
}
