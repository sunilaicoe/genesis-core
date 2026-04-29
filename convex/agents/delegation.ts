/**
 * @module agents/delegation
 * @description Agent Delegation System — spawn sub-agents with context inheritance
 * 
 * The delegation system allows agents to spawn sub-agents for parallel work:
 * - Max 2 levels deep (orchestrator → worker → sub-worker)
 * - Context inheritance: child gets parent's context + own context
 * - Shared state: siblings can read/write shared state
 * - Tool restrictions: deeper levels get fewer tools
 * - Cost tracking: each delegation tracks tokens and cost
 * 
 * Architecture:
 * ```
 * ORCHESTRATOR (Root Agent, depth 0)
 * ├── Worker Agent 1 (depth 1)
 * │   ├── Sub-Worker 1.1 (depth 2) — canNOT delegate further
 * │   └── Sub-Worker 1.2 (depth 2) — canNOT delegate further
 * ├── Worker Agent 2 (depth 1)
 * │   └── Sub-Worker 2.1 (depth 2)
 * └── Worker Agent 3 (depth 1) — runs in parallel with 1 and 2
 * ```
 */

import { action, query, mutation } from "../_generated/server";
import { v } from "convex/values";
import type {
  DelegationContext,
  DelegationDepth,
  DelegationResult,
  DelegationRequest,
  DelegationStatus,
  AgentDefinition,
} from "./types";

// ============================================
// MAX DEPTH CONSTANT
// ============================================

const MAX_DELEGATION_DEPTH: DelegationDepth = 2;

// ============================================
// TOOL RESTRICTIONS BY DEPTH
// ============================================

const TOOLS_BY_DEPTH: Record<number, string[]> = {
  0: [
    "webSearch",
    "documentReader",
    "codeExecutor",
    "databaseQuery",
    "emailSend",
    "delegateToSubagent",
  ],
  1: [
    "webSearch",
    "documentReader",
    "codeExecutor",
    "delegateToSubagent", // Can still delegate (depth allows)
  ],
  2: [
    "webSearch",
    "documentReader",
    // Cannot delegate further
  ],
};

// ============================================
// CONTEXT BUILDING
// ============================================

/**
 * Build context stack for a delegated agent
 */
export function buildDelegationContext(
  request: DelegationRequest,
  parentContext?: DelegationContext,
  sharedState?: Record<string, unknown>
): DelegationContext {
  const delegationId = `del-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // Inherit from parent (if exists)
  const inheritedContext = parentContext
    ? {
        parentTask: parentContext.ownContext.task,
        parentDecisions: { ...parentContext.inheritedContext.parentDecisions },
        upstreamResults: new Map(parentContext.inheritedContext.upstreamResults),
      }
    : {
        parentTask: "",
        parentDecisions: {},
        upstreamResults: new Map(),
      };

  // Build own context
  const ownContext = {
    task: request.task,
    skills: request.skills || [],
    memory: [],
    contracts: [],
  };

  // Determine available tools based on depth
  const depth = request.depth;
  const canDelegate = depth < MAX_DELEGATION_DEPTH;
  const availableTools = TOOLS_BY_DEPTH[depth] || TOOLS_BY_DEPTH[2];

  return {
    delegationId,
    parentAgentId: request.parentAgentId,
    childAgentId: `${request.parentAgentId}-sub-${depth}`,
    depth,
    rootWorkflowId: request.workflowId,
    inheritedContext,
    ownContext,
    sharedState: sharedState || {},
    tools: {
      available: availableTools,
      canDelegate,
      canWriteShared: depth <= 1,
    },
  };
}

// ============================================
// DELEGATION EXECUTION
// ============================================

/**
 * Execute a delegation — spawn a sub-agent and run it
 */
export async function executeDelegation(
  request: DelegationRequest,
  parentContext?: DelegationContext,
  sharedState?: Record<string, unknown>
): Promise<DelegationResult> {
  const startTime = Date.now();

  // Validate depth
  if (request.depth > MAX_DELEGATION_DEPTH) {
    return {
      delegationId: "",
      agentId: request.parentAgentId,
      output: "",
      status: "failed",
      duration: 0,
      cost: 0,
      tokensUsed: { input: 0, output: 0 },
      subDelegations: [],
    };
  }

  // Build context
  const context = buildDelegationContext(request, parentContext, sharedState);

  // Select model (simpler model for deeper delegations)
  const model = request.model || selectModelForDepth(request.depth);

  // Execute agent (placeholder for Convex Agent Component integration)
  const output = await runAgentWithContext(context, model);

  // Track cost
  const duration = Date.now() - startTime;
  const cost = estimateCost(model, output);

  return {
    delegationId: context.delegationId,
    agentId: context.childAgentId,
    output,
    status: "completed",
    duration,
    cost,
    tokensUsed: estimateTokens(output),
    subDelegations: [],
  };
}

/**
 * Execute multiple delegations in parallel
 */
export async function executeParallelDelegations(
  requests: DelegationRequest[],
  parentContext?: DelegationContext,
  sharedState?: Record<string, unknown>
): Promise<DelegationResult[]> {
  const results = await Promise.allSettled(
    requests.map((req) =>
      executeDelegation(req, parentContext, sharedState)
    )
  );

  return results.map((result, i) => {
    if (result.status === "fulfilled") {
      return result.value;
    }
    return {
      delegationId: `del-failed-${i}`,
      agentId: requests[i].parentAgentId,
      output: "",
      status: "failed" as DelegationStatus,
      duration: 0,
      cost: 0,
      tokensUsed: { input: 0, output: 0 },
      subDelegations: [],
    };
  });
}

// ============================================
// MODEL SELECTION
// ============================================

/**
 * Select model based on delegation depth
 * Deeper delegations use simpler (cheaper) models
 */
function selectModelForDepth(depth: DelegationDepth): string {
  const models: Record<number, string> = {
    0: "anthropic/claude-sonnet-4",  // Root: powerful model
    1: "google/gemini-2.5-pro",       // Worker: balanced model
    2: "google/gemini-2.0-flash",     // Sub-worker: fast, cheap model
  };
  return models[depth] || models[2];
}

// ============================================
// COST ESTIMATION
// ============================================

function estimateCost(model: string, output: string): number {
  const costPer1kTokens: Record<string, number> = {
    "anthropic/claude-sonnet-4": 0.015,
    "google/gemini-2.5-pro": 0.005,
    "google/gemini-2.0-flash": 0.0001,
    "ollama/llama3.3:70b": 0,
  };

  const tokens = estimateTokens(output);
  const rate = costPer1kTokens[model] || 0.005;
  return ((tokens.input + tokens.output) / 1000) * rate;
}

function estimateTokens(text: string): { input: number; output: number } {
  // Rough estimate: 1 token ≈ 4 characters
  const outputTokens = Math.ceil(text.length / 4);
  return {
    input: Math.ceil(outputTokens * 0.3), // Input is typically 30% of output in our case
    output: outputTokens,
  };
}

// ============================================
// AGENT EXECUTION (PLACEHOLDER)
// ============================================

/**
 * Run agent with context (placeholder for Convex Agent Component)
 */
async function runAgentWithContext(
  context: DelegationContext,
  model: string
): Promise<string> {
  // TODO: Integrate with Convex Agent Component
  // This is a placeholder that returns mock output
  //
  // In production:
  // import { Agent } from "@convex-dev/agents";
  // const agent = new Agent(components.agent, {
  //   name: context.childAgentId,
  //   chat: selectModel(model),
  //   instructions: context.ownContext.task,
  //   tools: filterToolsByDepth(context.tools.available),
  // });
  // const result = await agent.run(context.ownContext.task);
  // return result;

  return `[Output from ${context.childAgentId} (depth ${context.depth}, model ${model})]`;
}

// ============================================
// CONVEX ACTIONS
// ============================================

/**
 * Delegate to sub-agent action — callable from parent agent
 */
export const delegateToSubagent = action({
  args: {
    parentAgentId: v.string(),
    task: v.string(),
    context: v.string(),
    depth: v.number(),
    workflowId: v.string(),
    skills: v.optional(v.array(v.string())),
    model: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<DelegationResult> => {
    const request: DelegationRequest = {
      parentAgentId: args.parentAgentId,
      task: args.task,
      context: args.context,
      depth: args.depth as DelegationDepth,
      workflowId: args.workflowId,
      skills: args.skills,
      model: args.model,
    };

    return executeDelegation(request);
  },
});

/**
 * Delegate to multiple sub-agents in parallel
 */
export const delegateParallel = action({
  args: {
    parentAgentId: v.string(),
    tasks: v.array(
      v.object({
        task: v.string(),
        context: v.string(),
        skills: v.optional(v.array(v.string())),
        model: v.optional(v.string()),
      })
    ),
    workflowId: v.string(),
  },
  handler: async (ctx, args): Promise<DelegationResult[]> => {
    const depth: DelegationDepth = 1; // Parallel delegations are always depth 1

    const requests: DelegationRequest[] = args.tasks.map((task) => ({
      parentAgentId: args.parentAgentId,
      task: task.task,
      context: task.context,
      depth,
      workflowId: args.workflowId,
      skills: task.skills,
      model: task.model,
    }));

    return executeParallelDelegations(requests);
  },
});

/**
 * Query: Get delegation history
 */
export const getDelegationHistory = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    // TODO: Query delegations table
    return [];
  },
});
