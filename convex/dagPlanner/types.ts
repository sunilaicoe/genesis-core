/**
 * @module dagPlanner/types
 * @description Type definitions for the DAG Planner system
 * 
 * The DAG Planner takes Intent Classification output and composes
 * a dynamic workflow — selecting agents, ordering them by dependencies,
 * and organizing them into parallel execution batches.
 */

/** A single node in the DAG */
export interface DAGNode {
  nodeId: string;
  agentId: string;
  agentName: string;
  phase: number;
  dependencies: string[]; // NodeIds this depends on
  model: string;
  skills: string[];
  status: DAGNodeStatus;
  required: boolean;
  estimatedCost: number;
  estimatedDuration: number; // seconds
}

/** Node execution status */
export type DAGNodeStatus =
  | "pending"
  | "ready"
  | "running"
  | "completed"
  | "failed"
  | "retrying"
  | "skipped";

/** The complete DAG */
export interface DAG {
  dagId: string;
  workflowId: string;
  nodes: DAGNode[];
  edges: DAGEdge[];
  batches: DAGBatch[]; // Parallel execution groups
  totalEstimatedCost: number;
  totalEstimatedDuration: number;
  rationale: string;
}

/** An edge connecting two nodes */
export interface DAGEdge {
  from: string; // nodeId
  to: string;   // nodeId
  type: "dependency" | "data-flow";
}

/** A batch of nodes that can run in parallel */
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

/** Workflow execution state */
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
