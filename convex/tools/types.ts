/**
 * @module tools/types
 * @description Type definitions for the Tool system.
 * Tools are capabilities that agents can invoke during execution.
 */

/** Tool categories */
export type ToolCategory =
  | "web"          // Web search, browsing, scraping
  | "data"         // Data analysis, visualization
  | "code"         // Code generation, execution
  | "api"          // External API integration
  | "legal"        // Legal research, compliance
  | "research"     // Academic search, citations
  | "finance"      // Financial data, analysis
  | "custom";      // User-defined tools

/** Tool risk level — determines if approval gate is needed */
export type ToolRiskLevel =
  | "safe"         // Read-only, no side effects
  | "moderate"     // May make external API calls
  | "dangerous"    // May modify external state, execute code
  | "critical";    // Financial transactions, legal actions

/** Tool execution status */
export type ToolStatus = "idle" | "running" | "completed" | "failed" | "timeout" | "denied";

/** Tool definition */
export interface ToolDefinition {
  /** Unique tool ID */
  id: string;
  /** Human-readable name */
  name: string;
  /** Tool category */
  category: ToolCategory;
  /** Description of what this tool does */
  description: string;
  /** Risk level */
  riskLevel: ToolRiskLevel;
  /** Whether this tool requires human approval before execution */
  requiresApproval: boolean;
  /** Input schema (JSON Schema-like) */
  inputSchema: Record<string, {
    type: string;
    description: string;
    required: boolean;
    default?: unknown;
  }>;
  /** Output schema */
  outputSchema: Record<string, {
    type: string;
    description: string;
  }>;
  /** Timeout in milliseconds */
  timeoutMs: number;
  /** Rate limit (calls per minute) */
  rateLimit: number;
  /** Cost per call (USD) */
  costPerCall: number;
  /** Whether this tool is enabled */
  enabled: boolean;
  /** Provider configuration */
  provider: {
    type: "builtin" | "api" | "mcp";
    endpoint?: string;
    authType?: "api_key" | "oauth" | "none";
  };
  /** Tags for discovery */
  tags: string[];
}

/** Tool execution request */
export interface ToolExecutionRequest {
  toolId: string;
  agentId: string;
  workflowId: string;
  input: Record<string, unknown>;
  requestId: string;
}

/** Tool execution result */
export interface ToolExecutionResult {
  requestId: string;
  toolId: string;
  status: ToolStatus;
  output?: unknown;
  error?: string;
  startedAt: number;
  completedAt?: number;
  durationMs?: number;
  costIncurred: number;
  metadata?: Record<string, unknown>;
}

/** Tool permission for an agent */
export interface ToolPermission {
  agentId: string;
  toolId: string;
  allowed: boolean;
  maxCallsPerWorkflow: number;
  requiresApproval: boolean;
}
