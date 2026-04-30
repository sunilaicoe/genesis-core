/**
 * @module swarms/types
 * @description Type definitions for the Swarm system.
 * Swarms are pre-configured agent teams for specific domains.
 */

/** Agent node within a swarm definition */
export interface SwarmAgent {
  /** Unique agent ID within the swarm */
  id: string;
  /** Human-readable agent name */
  name: string;
  /** Agent role description */
  role: string;
  /** Execution type */
  type: "sequential" | "parallel";
  /** Agent IDs this agent depends on */
  dependsOn: string[];
  /** Phase number (1-based, agents in same phase can run in parallel) */
  phase: number;
  /** Skills this agent uses (references to skill folders) */
  skills: string[];
  /** Tools this agent can use (references to tool registry) */
  tools: string[];
  /** Model override (optional, defaults to swarm-level model) */
  model?: string;
  /** System prompt override */
  systemPrompt?: string;
  /** Contract definition reference */
  contract?: string;
}

/** Human gate within a swarm */
export interface SwarmHumanGate {
  /** Insert gate after this agent ID */
  after: string;
  /** Reason to show the human reviewer */
  reason: string;
  /** Gate type */
  type: "approval" | "review" | "checkpoint";
}

/** Contract binding within a swarm */
export interface SwarmContract {
  /** Agent ID this contract applies to */
  agent: string;
  /** Contract definition reference */
  contractId: string;
}

/** Full swarm definition */
export interface SwarmDefinition {
  /** Unique swarm ID */
  id: string;
  /** Human-readable swarm name */
  name: string;
  /** Domain this swarm serves */
  domain: string;
  /** Description */
  description: string;
  /** Version */
  version: string;
  /** Default model for all agents in this swarm */
  defaultModel: string;
  /** Agent definitions */
  agents: SwarmAgent[];
  /** Human gates */
  humanGates: SwarmHumanGate[];
  /** Contract bindings */
  contracts: SwarmContract[];
  /** Max parallel agents */
  maxParallel: number;
  /** Estimated cost per run (USD) */
  estimatedCost: number;
  /** Tags for discovery */
  tags: string[];
}

/** Swarm execution status */
export type SwarmStatus =
  | "idle"
  | "running"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled";

/** Runtime state of a swarm execution */
export interface SwarmExecutionState {
  swarmId: string;
  workflowId: string;
  status: SwarmStatus;
  currentPhase: number;
  agentStates: Record<string, {
    status: "pending" | "running" | "completed" | "failed" | "skipped";
    startedAt?: number;
    completedAt?: number;
    error?: string;
    output?: string;
  }>;
  startedAt: number;
  completedAt?: number;
  totalCost: number;
}
