/**
 * @module workflow/types
 * @description Type definitions for the Graph Workflow Engine
 *
 * DAG execution with partial resume, parallel batches,
 * conditional routing, and contract verification loops.
 *
 * Includes both high-level DAG planning types (DAGNode, DAG, DAGCompositionResult)
 * and low-level execution types (ExecutionNode, ExecutionGraph, etc).
 */

// ============================================
// WORKFLOW EXECUTION STATE
// ============================================

/** Status of a workflow execution */
export type WorkflowStatus =
  | "planning"       // DAG being composed
  | "awaiting_gate"  // Paused at human gate
  | "running"        // Executing agents
  | "paused"         // User paused
  | "completed"      // All agents done
  | "failed"         // Unrecoverable error
  | "cancelled";     // User cancelled

/** Status of a single node execution */
export type NodeStatus =
  | "pending"
  | "ready"
  | "running"
  | "completed"
  | "failed"
  | "retrying"
  | "skipped"
  | "awaiting_gate";

/** A node in the execution graph */
export interface ExecutionNode {
  nodeId: string;
  agentId: string;
  agentName: string;
  phase: number;
  model: string;
  dependencies: string[];
  skills: string[];
  outputKey: string;
  status: NodeStatus;
  required: boolean;
  retryCount: number;
  maxRetries: number;
  startedAt?: number;
  completedAt?: number;
  duration?: number;
  output?: string;
  contractResult?: ContractCheckResult;
  error?: string;
}

/** An edge in the execution graph */
export interface ExecutionEdge {
  from: string;
  to: string;
  type: "dependency" | "data-flow" | "conditional";
  condition?: string; // e.g. "domain === 'healthcare'"
}

/** A batch of nodes that run in parallel */
export interface ExecutionBatch {
  batchId: number;
  nodeIds: string[];
  phase: number;
  estimatedDuration: number;
  status: "pending" | "running" | "completed" | "failed";
  startedAt?: number;
  completedAt?: number;
}

/** The full execution graph */
export interface ExecutionGraph {
  graphId: string;
  workflowId: string;
  dagId: string;
  nodes: ExecutionNode[];
  edges: ExecutionEdge[];
  batches: ExecutionBatch[];
  state: Record<string, string>; // output_key → output value
  status: WorkflowStatus;
  currentBatchIndex: number;
  startedAt: number;
  completedAt?: number;
  totalCost: number;
  totalTokens: { input: number; output: number };
  rationale: string;
}

/** Contract verification result */
export interface ContractCheckResult {
  agentId: string;
  status: "PASS" | "FAIL" | "WARN";
  score: number;
  checks: Array<{
    checkName: string;
    category: string;
    status: "PASS" | "FAIL" | "WARN";
    detail: string;
  }>;
  failures: string[];
  retryCount: number;
  timestamp: number;
}

/** Human gate request */
export interface HumanGateRequest {
  gateId: string;
  workflowId: string;
  graphId: string;
  gateType: "dag_approval" | "contract_escalation" | "mid_checkpoint";
  nodeId?: string;
  agentId?: string;
  reason: string;
  context: Record<string, unknown>;
  status: "pending" | "approved" | "rejected" | "skipped";
  createdAt: number;
  resolvedAt?: number;
  resolvedBy?: string;
  resolution?: string;
}

/** Checkpoint for partial resume */
export interface WorkflowCheckpoint {
  checkpointId: string;
  workflowId: string;
  graphId: string;
  batchIndex: number;
  nodeStates: Record<string, NodeStatus>;
  state: Record<string, string>;
  completedNodes: string[];
  failedNodes: string[];
  createdAt: number;
}

/** Workflow execution result */
export interface WorkflowResult {
  workflowId: string;
  graphId: string;
  status: WorkflowStatus;
  artifacts: Record<string, string>;
  contractResults: ContractCheckResult[];
  humanGateResolutions: HumanGateRequest[];
  totalCost: number;
  totalDuration: number;
  totalTokens: { input: number; output: number };
  checkpoints: WorkflowCheckpoint[];
}

// ============================================
// DAG PLANNING TYPES
// ============================================

/** Node execution status */
export type DAGNodeStatus =
  | "pending"
  | "ready"
  | "running"
  | "completed"
  | "failed"
  | "retrying"
  | "skipped";

/** A single node in the DAG */
export interface DAGNode {
  nodeId: string;
  agentId: string;
  agentName: string;
  phase: number;
  dependencies: string[];
  model: string;
  skills: string[];
  status: DAGNodeStatus;
  required: boolean;
  estimatedCost: number;
  estimatedDuration: number;
  /** Output key derived from domain agent config (e.g. "vision_statement", "use_cases") */
  outputKey: string;
  /** Artifact type derived from domain agent config (e.g. "vision", "brd") */
  artifactType: string;
}

/** The complete DAG */
export interface DAG {
  dagId: string;
  workflowId: string;
  nodes: DAGNode[];
  edges: DAGEdge[];
  batches: DAGBatch[];
  totalEstimatedCost: number;
  totalEstimatedDuration: number;
  rationale: string;
}

/** An edge connecting two DAG nodes */
export interface DAGEdge {
  from: string;
  to: string;
  type: "dependency" | "data-flow";
}

/** A batch of DAG nodes that can run in parallel */
export interface DAGBatch {
  batchId: number;
  nodeIds: string[];
  phase: number;
  estimatedDuration: number;
}

/** Gap detection result */
export interface DAGGap {
  skillId: string;
  description: string;
  severity: "critical" | "warning" | "info";
  suggestedFix: string;
}

/** DAG composition result */
export interface DAGCompositionResult {
  dag: DAG;
  gaps: DAGGap[];
  rationale: string;
}

/** DAG workflow execution state */
export interface WorkflowState {
  workflowId: string;
  dagId: string;
  currentNodeIndex: number;
  completedNodes: string[];
  failedNodes: string[];
  artifacts: Record<string, string>;
  startTime: number;
  status: "running" | "completed" | "failed" | "paused";
}
