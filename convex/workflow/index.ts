/**
 * @module workflow
 * @description Workflow Engine — DAG planning, execution, and pipeline runner
 */
export { composeDAG, composeDAGAction, getDAG } from "./planner";
// dagExecutor.ts removed — engine.ts is the canonical executor
export { createExecutionGraph, executeGraph, resumeFromCheckpoint } from "./engine";
export { saveCheckpoint, getLatestCheckpoint, getCheckpointsByWorkflow } from "./checkpoints";
export { runPipeline, resumePipeline, planArtifacts, runPipelineWithSelection } from "./runner";
export { createArtifactPlan, filterAgentsBySelection } from "./artifactPlan";
export type { ArtifactPlan, ArtifactOption, ArtifactCategory } from "./artifactPlan";
export type {
  ExecutionGraph,
  ExecutionNode,
  ExecutionBatch,
  ExecutionEdge,
  ContractCheckResult,
  WorkflowStatus,
  NodeStatus,
  WorkflowResult,
  WorkflowCheckpoint,
  DAG,
  DAGNode,
  DAGEdge,
  DAGBatch,
  DAGGap,
  DAGNodeStatus,
  DAGCompositionResult,
} from "./types";
