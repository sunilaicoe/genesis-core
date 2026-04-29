/**
 * @module dagPlanner/executor
 * @description DAG Executor — runs the composed workflow
 * 
 * Executes the DAG by:
 * 1. Walking nodes in topological order (respecting dependencies)
 * 2. Running parallel batches concurrently
 * 3. Handling failures with retry logic
 * 4. Contract verification after each agent
 * 5. Human gates at critical points
 */

import { action, query, mutation } from "../_generated/server";
import { v } from "convex/values";
import type { DAG, DAGNode, DAGNodeStatus, WorkflowState } from "./types";

// ============================================
// EXECUTION ENGINE
// ============================================

/**
 * Execute a DAG workflow
 */
export async function executeDAG(
  dag: DAG,
  onNodeComplete?: (nodeId: string, status: DAGNodeStatus) => void
): Promise<WorkflowState> {
  const state: WorkflowState = {
    workflowId: dag.workflowId,
    dagId: dag.dagId,
    currentNodeIndex: 0,
    completedNodes: [],
    failedNodes: [],
    artifacts: {},
    startTime: Date.now(),
    status: "running",
  };

  try {
    // Execute batches in order
    for (const batch of dag.batches) {
      // Execute all nodes in batch concurrently
      const results = await Promise.allSettled(
        batch.nodeIds.map((nodeId) =>
          executeNode(dag, nodeId, state)
        )
      );

      // Process results
      for (let i = 0; i < results.length; i++) {
        const result = results[i];
        const nodeId = batch.nodeIds[i];

        if (result.status === "fulfilled") {
          state.completedNodes.push(nodeId);
          state.artifacts[nodeId] = result.value;
          onNodeComplete?.(nodeId, "completed");
        } else {
          state.failedNodes.push(nodeId);
          onNodeComplete?.(nodeId, "failed");
        }
      }

      // Check if any required node failed
      const requiredFailed = batch.nodeIds.some(
        (nodeId) =>
          state.failedNodes.includes(nodeId) &&
          dag.nodes.find((n) => n.nodeId === nodeId)?.required
      );

      if (requiredFailed) {
        state.status = "failed";
        break;
      }
    }

    if (state.status === "running") {
      state.status = "completed";
    }
  } catch (error) {
    state.status = "failed";
  }

  return state;
}

/**
 * Execute a single node (agent)
 */
async function executeNode(
  dag: DAG,
  nodeId: string,
  state: WorkflowState
): Promise<string> {
  const node = dag.nodes.find((n) => n.nodeId === nodeId);
  if (!node) throw new Error(`Node not found: ${nodeId}`);

  // Build agent context from upstream outputs
  const context = buildAgentContext(node, state);

  // Execute agent (placeholder — actual implementation calls Convex Agent Component)
  const output = await runAgent(node, context);

  // Contract verification (Layers A-D)
  const contractResult = await verifyContract(node, output);

  if (contractResult.status === "FAIL") {
    // Retry logic (max 3 attempts)
    for (let retry = 0; retry < 3; retry++) {
      const retryOutput = await retryAgent(node, context, contractResult.failures);
      const retryResult = await verifyContract(node, retryOutput);

      if (retryResult.status === "PASS") {
        return retryOutput;
      }
    }

    // All retries failed — escalate to human gate
    throw new Error(`Agent ${node.agentId} failed after 3 retries`);
  }

  return output;
}

/**
 * Build agent context from upstream outputs
 */
function buildAgentContext(
  node: DAGNode,
  state: WorkflowState
): Record<string, string> {
  const context: Record<string, string> = {};

  // Include all completed upstream artifacts
  for (const [nodeId, artifact] of Object.entries(state.artifacts)) {
    context[nodeId] = artifact;
  }

  return context;
}

/**
 * Run an agent (placeholder for actual Convex Agent Component integration)
 */
async function runAgent(
  node: DAGNode,
  context: Record<string, string>
): Promise<string> {
  // TODO: Integrate with Convex Agent Component
  // This is a placeholder that returns mock output
  console.log(`Running agent: ${node.agentId} (${node.model})`);
  
  // In production, this would call:
  // const agent = new Agent(components.agent, { ... });
  // const result = await agent.run(context);
  // return result;
  
  return `[Output from ${node.agentName}]`;
}

/**
 * Verify contract (simplified — actual implementation uses contracts/verifier.ts)
 */
async function verifyContract(
  node: DAGNode,
  output: string
): Promise<{ status: "PASS" | "FAIL"; failures: string[] }> {
  // TODO: Integrate with contracts/verifier.ts
  // For now, pass all outputs
  return { status: "PASS", failures: [] };
}

/**
 * Retry agent with failure feedback
 */
async function retryAgent(
  node: DAGNode,
  context: Record<string, string>,
  previousFailures: string[]
): Promise<string> {
  // Add failure feedback to context
  const retryContext = {
    ...context,
    _retryFeedback: `Previous attempt failed: ${previousFailures.join("; ")}`,
  };

  return runAgent(node, retryContext);
}

// ============================================
// CONVEX ACTIONS
// ============================================

/**
 * Execute DAG Action — starts workflow execution
 */
export const executeDAGAction = action({
  args: {
    workflowId: v.id("workflows"),
    dagId: v.string(),
  },
  handler: async (ctx, args) => {
    // Load DAG from database
    // TODO: Query dagWorkflows table
    
    // Execute
    const state = await executeDAG(
      { dagId: args.dagId, workflowId: args.workflowId } as DAG,
      (nodeId, status) => {
        console.log(`Node ${nodeId}: ${status}`);
      }
    );

    return state;
  },
});
