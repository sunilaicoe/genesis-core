/**
 * @module dagPlanner
 * @description DAG Planner — Dynamic Workflow Composition
 * 
 * Takes Intent Classification from the Intent Router and builds a DAG:
 * - Selects agents based on domain and problem type
 * - Resolves dependencies (which agents need upstream output)
 * - Organizes into parallel batches (agents with no deps run together)
 * - Detects skill gaps (needed but not available)
 * - Generates human-readable rationale
 * 
 * Usage:
 * ```typescript
 * import { composeDAG } from "./dagPlanner";
 * 
 * const intent = classifyIntent("Build a HIPAA-compliant patient portal");
 * const { dag, gaps, rationale } = composeDAG(intent, availableSkills);
 * 
 * // dag.batches = [
 * //   { batchId: 0, nodeIds: ["agent-01-vision"], phase: 1 },
 * //   { batchId: 1, nodeIds: ["agent-02-usecases", "agent-03-personas"], phase: 2 },
 * //   { batchId: 2, nodeIds: ["agent-04-brd", "agent-05-prd"], phase: 3 },
 * //   ...
 * // ]
 * ```
 */

export { composeDAG, composeDAGAction, getDAG } from "./planner";
export { executeDAG, executeDAGAction } from "./executor";
export type {
  DAG,
  DAGNode,
  DAGEdge,
  DAGBatch,
  DAGGap,
  DAGNodeStatus,
  DAGCompositionResult,
  WorkflowState,
} from "./types";
