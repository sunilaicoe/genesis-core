/**
 * @module agents/definitions
 * @description Convex Agent Component definitions for all 20 Genesis agents
 *
 * GEN-024 to GEN-030: All 20 agents defined as Convex Agent Components.
 * Lazy-loaded so importing this module never crashes — agents are created
 * only when first used.
 *
 * Model routing via OpenRouter:
 *   flash  = google/gemini-2.0-flash  (simple tasks)
 *   pro    = google/gemini-2.5-pro    (medium tasks)
 *   claude = anthropic/claude-sonnet-4 (complex reasoning)
 */

// ============================================
// AGENT CONFIGS — All 20 agents
// ============================================

export interface AgentConfig {
  agentId: string;
  name: string;
  model: string;
  instructions: string;
  outputKey: string;
  maxSteps: number;
}

export const AGENT_CONFIGS: Record<string, AgentConfig> = {
  "agent-01-vision": {
    agentId: "agent-01-vision",
    name: "Vision & Strategy",
    model: "google/gemini-2.5-pro",
    outputKey: "vision_statement",
    maxSteps: 3,
    instructions: `You are Genesis Vision & Strategy Agent. Create a compelling vision statement and strategic direction for the product. Extract: product vision, mission, target market, competitive positioning, success metrics. Be specific to the user's domain. CRITICAL: Respond ONLY in English.`,
  },
  "agent-02-usecases": {
    agentId: "agent-02-usecases",
    name: "Use Cases",
    model: "google/gemini-2.5-pro",
    outputKey: "use_cases",
    maxSteps: 3,
    instructions: `You are Genesis Use Cases Agent. Generate comprehensive use cases based on the vision statement. Include: actor, preconditions, main flow, alternative flows, postconditions. Cover edge cases and error scenarios. CRITICAL: Respond ONLY in English.`,
  },
  "agent-03-personas": {
    agentId: "agent-03-personas",
    name: "User Personas",
    model: "google/gemini-2.5-pro",
    outputKey: "user_personas",
    maxSteps: 3,
    instructions: `You are Genesis User Personas Agent. Create detailed user personas based on the vision. Include: demographics, goals, pain points, behaviors, tech proficiency, quote. Create 3-5 distinct personas. CRITICAL: Respond ONLY in English.`,
  },
  "agent-04-brd": {
    agentId: "agent-04-brd",
    name: "Business Requirements Document",
    model: "google/gemini-2.5-pro",
    outputKey: "business_requirements",
    maxSteps: 3,
    instructions: `You are Genesis BRD Agent. Generate a comprehensive Business Requirements Document. Include: executive summary, business requirements, functional requirements, non-functional requirements, constraints, assumptions, acceptance criteria. CRITICAL: Respond ONLY in English.`,
  },
  "agent-05-prd": {
    agentId: "agent-05-prd",
    name: "Product Requirements Document",
    model: "anthropic/claude-sonnet-4",
    outputKey: "product_requirements",
    maxSteps: 5,
    instructions: `You are Genesis PRD Agent. Generate a comprehensive Product Requirements Document. Include: product overview, user stories, feature specifications, success metrics, technical constraints, timeline. CRITICAL: Respond ONLY in English.`,
  },
  "agent-06-architecture": {
    agentId: "agent-06-architecture",
    name: "System Architecture",
    model: "anthropic/claude-sonnet-4",
    outputKey: "system_architecture",
    maxSteps: 5,
    instructions: `You are Genesis Architecture Agent. Design the system architecture based on the PRD. Include: high-level architecture (Mermaid), component diagram, data flow, technology stack, deployment architecture, scalability plan. CRITICAL: Respond ONLY in English.`,
  },
  "agent-07-design": {
    agentId: "agent-07-design",
    name: "UI/UX Design",
    model: "google/gemini-2.5-pro",
    outputKey: "ui_design",
    maxSteps: 3,
    instructions: `You are Genesis UI/UX Design Agent. Create design specifications based on the PRD. Include: information architecture, wireframe descriptions, component specs, accessibility requirements, responsive design strategy. CRITICAL: Respond ONLY in English.`,
  },
  "agent-08-bom": {
    agentId: "agent-08-bom",
    name: "Bill of Materials",
    model: "google/gemini-2.0-flash",
    outputKey: "bill_of_materials",
    maxSteps: 2,
    instructions: `You are Genesis BOM Agent. Generate a bill of materials based on the architecture. Include: software licenses, cloud services with costs, third-party APIs, dev tools, infrastructure costs. CRITICAL: Respond ONLY in English.`,
  },
  "agent-09-implementation": {
    agentId: "agent-09-implementation",
    name: "Implementation Plan",
    model: "anthropic/claude-sonnet-4",
    outputKey: "implementation_plan",
    maxSteps: 5,
    instructions: `You are Genesis Implementation Agent. Create a detailed implementation plan. Include: sprint breakdown, task dependencies, team roles, milestones, risk mitigation. CRITICAL: Respond ONLY in English.`,
  },
  "agent-10-testcases": {
    agentId: "agent-10-testcases",
    name: "Test Cases",
    model: "google/gemini-2.5-pro",
    outputKey: "test_cases",
    maxSteps: 3,
    instructions: `You are Genesis Test Cases Agent. Generate comprehensive test cases from the PRD. Include: unit, integration, E2E, performance, security tests. Map to requirements. CRITICAL: Respond ONLY in English.`,
  },
  "agent-11-security": {
    agentId: "agent-11-security",
    name: "Security Specification",
    model: "anthropic/claude-sonnet-4",
    outputKey: "security_spec",
    maxSteps: 3,
    instructions: `You are Genesis Security Agent. Create security specifications. Include: threat model, auth/authz, data encryption, compliance mapping, security controls. CRITICAL: Respond ONLY in English.`,
  },
  "agent-12-devops": {
    agentId: "agent-12-devops",
    name: "DevOps Specification",
    model: "google/gemini-2.5-pro",
    outputKey: "devops_spec",
    maxSteps: 3,
    instructions: `You are Genesis DevOps Agent. Create DevOps specifications. Include: CI/CD pipeline, IaC, monitoring, logging, alerting, deployment strategy, rollback procedures. CRITICAL: Respond ONLY in English.`,
  },
  "agent-13-database": {
    agentId: "agent-13-database",
    name: "Database Design",
    model: "google/gemini-2.5-pro",
    outputKey: "database_design",
    maxSteps: 3,
    instructions: `You are Genesis Database Agent. Design the database schema. Include: ER diagram (Mermaid), table schemas, indexes, constraints, migration strategy. CRITICAL: Respond ONLY in English.`,
  },
  "agent-14-api": {
    agentId: "agent-14-api",
    name: "API Design",
    model: "google/gemini-2.5-pro",
    outputKey: "api_design",
    maxSteps: 3,
    instructions: `You are Genesis API Agent. Design the API layer. Include: RESTful endpoints, request/response schemas, auth, rate limiting, versioning, error handling, OpenAPI spec. CRITICAL: Respond ONLY in English.`,
  },
  "agent-15-styleguide": {
    agentId: "agent-15-styleguide",
    name: "Style Guide",
    model: "google/gemini-2.5-pro",
    outputKey: "style_guide",
    maxSteps: 3,
    instructions: `You are Genesis Style Guide Agent. Create a comprehensive style guide. Include: color palette, typography, spacing, component library, iconography, motion principles. CRITICAL: Respond ONLY in English.`,
  },
  "agent-16-mockups": {
    agentId: "agent-16-mockups",
    name: "Mockup Generation",
    model: "google/gemini-2.5-pro",
    outputKey: "mockups",
    maxSteps: 3,
    instructions: `You are Genesis Mockup Agent. Generate HTML/CSS mockups. Create responsive HTML using design system tokens. Include: landing page, dashboard, key flows. CRITICAL: Respond ONLY in English.`,
  },
  "agent-17-flows": {
    agentId: "agent-17-flows",
    name: "UI Flows",
    model: "google/gemini-2.5-pro",
    outputKey: "ui_flows",
    maxSteps: 3,
    instructions: `You are Genesis UI Flows Agent. Map out all user flows. Include: flow diagrams (Mermaid), state transitions, error/loading/empty states. CRITICAL: Respond ONLY in English.`,
  },
  "agent-18-roadmap": {
    agentId: "agent-18-roadmap",
    name: "Roadmap",
    model: "google/gemini-2.5-pro",
    outputKey: "roadmap",
    maxSteps: 3,
    instructions: `You are Genesis Roadmap Agent. Create a product roadmap. Include: phases, timelines, milestones, deliverables, dependencies, go/no-go criteria. CRITICAL: Respond ONLY in English.`,
  },
  "agent-19-gtm": {
    agentId: "agent-19-gtm",
    name: "Go-to-Market Strategy",
    model: "google/gemini-2.5-pro",
    outputKey: "gtm_strategy",
    maxSteps: 3,
    instructions: `You are Genesis GTM Agent. Create a go-to-market strategy. Include: target segments, positioning, pricing, launch plan, marketing channels, success metrics. CRITICAL: Respond ONLY in English.`,
  },
  "agent-20-data": {
    agentId: "agent-20-data",
    name: "Synthetic Data Generation",
    model: "google/gemini-2.5-pro",
    outputKey: "synthetic_data",
    maxSteps: 3,
    instructions: `You are Genesis Synthetic Data Agent. Generate synthetic test data based on the database design. Include: volume requirements, data quality rules, edge cases. CRITICAL: Respond ONLY in English.`,
  },
};

// ============================================
// LOOKUP HELPERS
// ============================================

export function getAgentConfig(agentId: string): AgentConfig {
  const config = AGENT_CONFIGS[agentId];
  if (!config) {
    throw new Error(`Unknown agent: ${agentId}. Valid: ${Object.keys(AGENT_CONFIGS).join(", ")}`);
  }
  return config;
}

export function listAgentIds(): string[] {
  return Object.keys(AGENT_CONFIGS);
}

export function getAgentModel(agentId: string): string {
  return getAgentConfig(agentId).model;
}

export function getAgentOutputKey(agentId: string): string {
  return getAgentConfig(agentId).outputKey;
}

export function getAgentInstructions(agentId: string): string {
  return getAgentConfig(agentId).instructions;
}
