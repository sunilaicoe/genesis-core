/**
 * @module memory
 * @description Agent Memory System — persistent, searchable memory per agent
 * 
 * Four memory types:
 * - Session: learnings from a single workflow run
 * - Pattern: cross-session patterns (domain-specific)
 * - Feedback: user corrections and ratings
 * - Contract-failure: what failed and how it was fixed
 * 
 * Plus:
 * - output_key pattern for inter-agent state sharing
 * - Inter-agent validation protocol
 * - UltraContext 4-layer integration
 * - Agent execution dashboard
 */

export {
  getAgentMemories,
  searchMemories,
  storeMemory,
  touchMemory,
  storeContractFailureMemory,
} from "./store";

export {
  setOutputKey,
  getOutputKey,
  getAllOutputKeys,
  interpolatePrompt,
} from "./outputKey";

export {
  validateUpstreamOutput,
} from "./validation";

export {
  buildUltraContext,
  formatUltraContextForPrompt,
} from "./ultraContext";

export {
  getWorkflowSummary,
  getAgentTrace,
  getCostBreakdown,
  getErrorLog,
} from "./dashboard";

export type {
  AgentMemoryEntry,
  MemoryType,
  MemoryContent,
  ConsolidationResult,
} from "./types";

export type {
  ValidationResult,
  ValidationCheck,
} from "./validation";

export type {
  UltraContext,
  GlobalContext,
  AgentContext,
  TenantContext,
  SessionContext,
} from "./ultraContext";
