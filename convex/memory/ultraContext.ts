/**
 * @module memory/ultraContext
 * @description UltraContext 4-Layer Integration — global, agent, tenant, session
 * 
 * Four layers of context, each with different scope and lifetime:
 * 
 * Layer 4: GLOBAL CONTEXT (shared across all tenants)
 *   - Vendor Catalogues (AWS, Azure, GCP, SaaS)
 *   - Regulatory KBs (GDPR, HIPAA, SOC2, ISO 27001)
 *   - Domain Knowledge (industry patterns)
 *   - Platform State (agent registry, skill versions)
 * 
 * Layer 3: AGENT CONTEXT (per agent)
 *   - Skills (loaded from convex/skills/ at runtime)
 *   - Memory (loaded from agentMemories table)
 *   - Contracts (loaded from contracts/)
 *   - Tools (configured per agent + MCP)
 * 
 * Layer 2: TENANT CONTEXT (per customer)
 *   - Preferences (tech stack, compliance, budget)
 *   - History (past sessions, past artifacts)
 *   - Branding (company name, logo, style)
 *   - Integrations (connected services, APIs)
 * 
 * Layer 1: SESSION CONTEXT (per workflow run)
 *   - Transcript (voice intake)
 *   - Artifacts (all generated documents)
 *   - State dict (agent outputs via output_key)
 *   - Decisions (user choices and overrides)
 *   - Feedback (user corrections and approvals)
 */

// ============================================
// CONTEXT TYPES
// ============================================

export interface UltraContext {
  global: GlobalContext;
  agent: AgentContext;
  tenant: TenantContext;
  session: SessionContext;
}

export interface GlobalContext {
  vendorCatalogues: Record<string, unknown>;
  regulatoryKBs: Record<string, string[]>;
  domainKnowledge: Record<string, unknown>;
  platformState: {
    agentRegistry: string[];
    skillVersions: Record<string, string>;
  };
}

export interface AgentContext {
  skills: string[];
  memory: unknown[];
  contracts: unknown[];
  tools: string[];
}

export interface TenantContext {
  preferences: {
    techStack?: string[];
    compliance?: string[];
    budget?: number;
    cloudProvider?: string;
  };
  history: {
    sessionCount: number;
    lastSessionAt?: number;
    avgQualityScore?: number;
  };
  branding: {
    companyName?: string;
    logo?: string;
    style?: string;
  };
  integrations: Record<string, unknown>;
}

export interface SessionContext {
  transcript?: string;
  artifacts: Record<string, string>;
  state: Record<string, string>;
  decisions: Array<{
    key: string;
    value: string;
    agentId: string;
    timestamp: number;
  }>;
  feedback: Array<{
    artifactId: string;
    type: string;
    value: unknown;
    timestamp: number;
  }>;
}

// ============================================
// CONTEXT BUILDING
// ============================================

/**
 * Build UltraContext for an agent
 */
export function buildUltraContext(
  agentId: string,
  domain: string,
  tenantId?: string,
  workflowId?: string
): UltraContext {
  return {
    global: buildGlobalContext(domain),
    agent: buildAgentContext(agentId),
    tenant: buildTenantContext(tenantId),
    session: buildSessionContext(workflowId),
  };
}

function buildGlobalContext(domain: string): GlobalContext {
  return {
    vendorCatalogues: {},
    regulatoryKBs: {
      HIPAA: ["§164.312", "§164.530"],
      "PCI-DSS": ["Req 1", "Req 2", "Req 3"],
      GDPR: ["Art. 17", "Art. 20", "Art. 25"],
    },
    domainKnowledge: { domain },
    platformState: {
      agentRegistry: [],
      skillVersions: {},
    },
  };
}

function buildAgentContext(agentId: string): AgentContext {
  return {
    skills: [],
    memory: [],
    contracts: [],
    tools: [],
  };
}

function buildTenantContext(tenantId?: string): TenantContext {
  return {
    preferences: {},
    history: { sessionCount: 0 },
    branding: {},
    integrations: {},
  };
}

function buildSessionContext(workflowId?: string): SessionContext {
  return {
    artifacts: {},
    state: {},
    decisions: [],
    feedback: [],
  };
}

/**
 * Format UltraContext for agent prompt injection
 */
export function formatUltraContextForPrompt(ctx: UltraContext): string {
  const parts: string[] = [];

  if (Object.keys(ctx.global.domainKnowledge).length > 0) {
    parts.push(`## Global Context\nDomain: ${ctx.global.domainKnowledge.domain || "general"}`);
  }

  if (ctx.agent.skills.length > 0) {
    parts.push(`## Loaded Skills\n${ctx.agent.skills.join(", ")}`);
  }

  if (ctx.tenant.preferences.compliance?.length) {
    parts.push(`## Compliance Requirements\n${ctx.tenant.preferences.compliance.join(", ")}`);
  }

  if (Object.keys(ctx.session.state).length > 0) {
    parts.push(`## Session State\n${Object.entries(ctx.session.state).map(([k, v]) => `- ${k}: ${v.substring(0, 100)}`).join("\n")}`);
  }

  return parts.join("\n\n");
}
