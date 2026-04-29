/**
 * @module agents
 * @description Agent Delegation System — autonomous sub-agent spawning
 * 
 * Agents can spawn sub-agents for parallel work:
 * - Max 2 levels deep (orchestrator → worker → sub-worker)
 * - Context inheritance: child gets parent's context + own context
 * - Shared state: siblings can read/write shared state
 * - Tool restrictions: deeper levels get fewer tools
 * - Cost tracking: each delegation tracks tokens and cost
 * 
 * Usage:
 * ```typescript
 * import { executeDelegation, executeParallelDelegations } from "./agents";
 * 
 * // Single delegation
 * const result = await executeDelegation({
 *   parentAgentId: "agent-06-architecture",
 *   task: "Research AWS vs GCP pricing",
 *   context: "Building a healthcare app, need cloud comparison",
 *   depth: 1,
 *   workflowId: "wf-123",
 *   skills: ["aicoe-architecture-diagram"],
 * });
 * 
 * // Parallel delegations
 * const results = await executeParallelDelegations([
 *   { parentAgentId: "agent-06", task: "Research AWS", context: "...", depth: 1, workflowId: "wf-123" },
 *   { parentAgentId: "agent-06", task: "Research GCP", context: "...", depth: 1, workflowId: "wf-123" },
 * ]);
 * ```
 */

export {
  executeDelegation,
  executeParallelDelegations,
  delegateToSubagent,
  delegateParallel,
  getDelegationHistory,
  buildDelegationContext,
} from "./delegation";
export type {
  DelegationContext,
  DelegationDepth,
  DelegationResult,
  DelegationRequest,
  DelegationStatus,
  AgentDefinition,
} from "./types";
