/**
 * @module agents/types
 * @description Type definitions for the Agent Delegation system
 * 
 * Agents can spawn sub-agents (max 2 levels deep) with full context
 * inheritance. Each spawned agent gets its own context stack:
 * - Layer 4: Global Context (read-only)
 * - Layer 3: Tenant Context (read-only)
 * - Layer 2: Parent Context (inherited, read-only)
 * - Layer 1: Own Context (read-write)
 * - Layer 0: Shared State (read-write by all siblings)
 */

/** Delegation depth levels */
export type DelegationDepth = 0 | 1 | 2;

/** Delegation status */
export type DelegationStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

/** Context stack for a delegated agent */
export interface DelegationContext {
  // Identity
  delegationId: string;
  parentAgentId: string;
  childAgentId: string;
  depth: DelegationDepth;
  rootWorkflowId: string;

  // Context inheritance
  inheritedContext: {
    parentTask: string;
    parentDecisions: Record<string, unknown>;
    upstreamResults: Map<string, unknown>;
  };

  // Own context
  ownContext: {
    task: string;
    skills: string[];
    memory: AgentMemory[];
    contracts: ContractDefinition[];
  };

  // Shared state (read/write by all siblings)
  sharedState: Record<string, unknown>;

  // Tools available to this depth
  tools: {
    available: string[];
    canDelegate: boolean;
    canWriteShared: boolean;
  };
}

/** Agent memory entry */
export interface AgentMemory {
  id: string;
  agentId: string;
  memoryType: "session" | "pattern" | "feedback" | "contract-failure";
  content: Record<string, unknown>;
  confidence: number;
  createdAt: number;
}

/** Contract definition for an agent */
export interface ContractDefinition {
  agentId: string;
  agentName: string;
  mustAddress: Array<{
    reqId: string;
    description: string;
    keywords: string[];
  }>;
  structure: {
    mustHaveSections: string[];
    minSections: number;
    maxSections: number;
    minWords: number;
    maxWords: number;
  };
}

/** Delegation result */
export interface DelegationResult {
  delegationId: string;
  agentId: string;
  output: string;
  status: DelegationStatus;
  duration: number;
  cost: number;
  tokensUsed: { input: number; output: number };
  subDelegations: DelegationResult[];
}

/** Delegation request */
export interface DelegationRequest {
  parentAgentId: string;
  task: string;
  context: string;
  depth: DelegationDepth;
  workflowId: string;
  skills?: string[];
  model?: string;
  priority?: "low" | "normal" | "high";
}

/** Tool definition for an agent */
export interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/** Agent definition */
export interface AgentDefinition {
  agentId: string;
  name: string;
  model: string;
  instructions: string;
  tools: AgentTool[];
  skills: string[];
  contracts: ContractDefinition[];
  maxDelegationDepth: DelegationDepth;
  outputKey: string;
}
