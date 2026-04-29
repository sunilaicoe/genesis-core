/**
 * @module models
 * @description Multi-Model Orchestration — cost-based model routing
 * 
 * Routes different agents to different LLMs based on:
 * - Task complexity (classification vs generation vs reasoning)
 * - Cost budget (fast/cheap for simple, powerful for complex)
 * - Data sensitivity (local models for PHI/PCI data)
 * - Availability (fallback to alternative models)
 * 
 * Usage:
 * ```typescript
 * import { selectModelForAgent, calculateWorkflowCost } from "./models";
 * 
 * // Get best model for an agent
 * const model = selectModelForAgent("agent-06-architecture", "complex");
 * // → { id: "anthropic/claude-sonnet-4", tier: "premium", ... }
 * 
 * // Calculate workflow cost
 * const { totalCost, breakdown } = calculateWorkflowCost(
 *   ["agent-01-vision", "agent-04-brd", "agent-06-architecture"],
 *   "medium"
 * );
 * // → { totalCost: 0.087, breakdown: [...] }
 * ```
 */

export {
  selectModelForAgent,
  getModelWithFailover,
  calculateWorkflowCost,
  MODELS,
  AGENT_MODEL_ROUTING,
} from "./router";
export type { ModelConfig } from "./router";
