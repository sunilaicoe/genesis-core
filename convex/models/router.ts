/**
 * @module models/router
 * @description Multi-Model Orchestration — cost-based model routing
 * 
 * Different agents use different LLMs based on:
 * - Task complexity (classification vs generation vs reasoning)
 * - Cost budget (fast/cheap for simple, powerful for complex)
 * - Data sensitivity (local models for PHI/PCI data)
 * - Availability (fallback to alternative models)
 * 
 * Routing tiers:
 * - Flash: classification, extraction, verification ($0.0001/1k tokens)
 * - Pro: generation, analysis ($0.005/1k tokens)
 * - Premium: complex reasoning, architecture ($0.015/1k tokens)
 * - Local: sensitive data, compliance ($0 — self-hosted)
 */

// ============================================
// MODEL DEFINITIONS
// ============================================

export interface ModelConfig {
  id: string;
  provider: string;
  name: string;
  tier: "flash" | "pro" | "premium" | "local";
  costPer1kInput: number;
  costPer1kOutput: number;
  maxTokens: number;
  contextWindow: number;
  capabilities: string[];
  available: boolean;
}

export const MODELS: Record<string, ModelConfig> = {
  // Flash tier — fast, cheap, good for simple tasks
  "gemini-flash": {
    id: "google/gemini-2.0-flash",
    provider: "openrouter",
    name: "Gemini 2.0 Flash",
    tier: "flash",
    costPer1kInput: 0.000075,
    costPer1kOutput: 0.0003,
    maxTokens: 8192,
    contextWindow: 1000000,
    capabilities: ["classification", "extraction", "verification", "summarization"],
    available: true,
  },

  // Pro tier — balanced, good for generation
  "gemini-pro": {
    id: "google/gemini-2.5-pro",
    provider: "openrouter",
    name: "Gemini 2.5 Pro",
    tier: "pro",
    costPer1kInput: 0.00125,
    costPer1kOutput: 0.01,
    maxTokens: 32768,
    contextWindow: 1000000,
    capabilities: ["generation", "analysis", "coding", "reasoning"],
    available: true,
  },

  // Premium tier — powerful, for complex reasoning
  "claude-sonnet": {
    id: "anthropic/claude-sonnet-4",
    provider: "openrouter",
    name: "Claude Sonnet 4",
    tier: "premium",
    costPer1kInput: 0.003,
    costPer1kOutput: 0.015,
    maxTokens: 16384,
    contextWindow: 200000,
    capabilities: ["complex-reasoning", "architecture", "code-review", "planning"],
    available: true,
  },

  // Local tier — self-hosted, for sensitive data
  "llama-local": {
    id: "ollama/llama3.3:70b",
    provider: "ollama",
    name: "Llama 3.3 70B (Local)",
    tier: "local",
    costPer1kInput: 0,
    costPer1kOutput: 0,
    maxTokens: 8192,
    contextWindow: 128000,
    capabilities: ["compliance", "phi-handling", "sensitive-data"],
    available: true,
  },
};

// ============================================
// AGENT-TO-MODEL ROUTING TABLE
// ============================================

export const AGENT_MODEL_ROUTING: Record<string, string> = {
  // Intent Router — classification (flash)
  "intent-router": "gemini-flash",
  "requirement-extractor": "gemini-flash",
  "contract-verifier": "gemini-flash",

  // Document generation — balanced (pro)
  "agent-01-vision": "gemini-pro",
  "agent-02-usecases": "gemini-pro",
  "agent-03-personas": "gemini-pro",
  "agent-04-brd": "gemini-pro",
  "agent-05-prd": "claude-sonnet",
  "agent-06-architecture": "claude-sonnet",
  "agent-07-design": "gemini-pro",
  "agent-08-bom": "gemini-flash",
  "agent-09-implementation": "claude-sonnet",
  "agent-10-testcases": "gemini-pro",
  "agent-11-security": "claude-sonnet",
  "agent-12-devops": "gemini-pro",
  "agent-13-database": "gemini-pro",
  "agent-14-api": "gemini-pro",
  "agent-15-styleguide": "gemini-pro",
  "agent-16-mockups": "gemini-pro",
  "agent-17-flows": "gemini-pro",
  "agent-18-roadmap": "gemini-pro",
  "agent-19-gtm": "gemini-pro",
  "agent-20-data": "gemini-flash",

  // Compliance — local (sensitive data)
  "agent-07-hipaa": "llama-local",
  "agent-07-pcidss": "llama-local",
  "agent-07-gdpr": "llama-local",
};

// ============================================
// ROUTING FUNCTIONS
// ============================================

/**
 * Select the best model for an agent
 */
export function selectModelForAgent(
  agentId: string,
  taskComplexity?: "simple" | "medium" | "complex",
  budgetConstraint?: number
): ModelConfig {
  // Check routing table first
  const routedModel = AGENT_MODEL_ROUTING[agentId];
  if (routedModel && MODELS[routedModel]?.available) {
    const config = MODELS[routedModel];

    // Check budget constraint
    if (budgetConstraint !== undefined) {
      const estimatedCost = estimateTaskCost(config, "medium");
      if (estimatedCost > budgetConstraint) {
        // Downgrade to cheaper model
        return selectCheaperModel(config.tier, budgetConstraint);
      }
    }

    return config;
  }

  // Fallback based on task complexity
  switch (taskComplexity) {
    case "simple":
      return MODELS["gemini-flash"];
    case "complex":
      return MODELS["claude-sonnet"];
    case "medium":
    default:
      return MODELS["gemini-pro"];
  }
}

/**
 * Select a cheaper model than the current tier
 */
function selectCheaperModel(
  currentTier: string,
  budgetConstraint: number
): ModelConfig {
  const tierOrder = ["local", "flash", "pro", "premium"];
  const currentIndex = tierOrder.indexOf(currentTier);

  // Try cheaper tiers
  for (let i = currentIndex - 1; i >= 0; i--) {
    const tier = tierOrder[i];
    const model = Object.values(MODELS).find((m) => m.tier === tier && m.available);
    if (model) {
      const cost = estimateTaskCost(model, "medium");
      if (cost <= budgetConstraint) {
        return model;
      }
    }
  }

  // Return cheapest available
  return MODELS["gemini-flash"];
}

/**
 * Estimate cost for a task
 */
function estimateTaskCost(
  model: ModelConfig,
  complexity: "simple" | "medium" | "complex"
): number {
  const tokenEstimates = {
    simple: { input: 500, output: 500 },
    medium: { input: 2000, output: 3000 },
    complex: { input: 5000, output: 8000 },
  };

  const tokens = tokenEstimates[complexity];
  return (
    (tokens.input / 1000) * model.costPer1kInput +
    (tokens.output / 1000) * model.costPer1kOutput
  );
}

/**
 * Get model with failover
 */
export function getModelWithFailover(
  agentId: string
): { primary: ModelConfig; fallback: ModelConfig } {
  const primary = selectModelForAgent(agentId);

  // Find a fallback model (different provider)
  const fallback = Object.values(MODELS).find(
    (m) =>
      m.available &&
      m.id !== primary.id &&
      m.capabilities.some((c) => primary.capabilities.includes(c))
  ) || MODELS["gemini-flash"];

  return { primary, fallback };
}

/**
 * Calculate total workflow cost
 */
export function calculateWorkflowCost(
  agentIds: string[],
  complexity: "simple" | "medium" | "complex" = "medium"
): {
  totalCost: number;
  breakdown: Array<{ agentId: string; model: string; cost: number }>;
} {
  const breakdown = agentIds.map((agentId) => {
    const model = selectModelForAgent(agentId, complexity);
    const cost = estimateTaskCost(model, complexity);
    return {
      agentId,
      model: model.id,
      cost,
    };
  });

  const totalCost = breakdown.reduce((sum, b) => sum + b.cost, 0);

  return { totalCost, breakdown };
}
