/**
 * @module swarms/definitions
 * @description Pre-configured swarm definitions for all domains.
 * Each swarm defines a DAG of agents with dependencies, skills, tools, and contracts.
 */

import type { SwarmDefinition } from "./types";

// ============================================================
// SOFTWARE SWARM (existing 20 agents, enhanced with DAG)
// ============================================================

export const SOFTWARE_SWARM: SwarmDefinition = {
  id: "software",
  name: "Product Development",
  domain: "software",
  description: "End-to-end software product development with full SDLC coverage",
  version: "1.0",
  defaultModel: "openrouter/auto",
  maxParallel: 4,
  estimatedCost: 2.50,
  tags: ["software", "product", "sdlc", "full-stack"],
  agents: [
    {
      id: "vision",
      name: "Vision & Strategy",
      role: "Define product vision, mission, and strategic direction",
      type: "sequential",
      dependsOn: [],
      phase: 1,
      skills: ["product-strategy", "market-analysis"],
      tools: ["web-search"],
      contract: "vision-contract",
    },
    {
      id: "use-cases",
      name: "Use Cases",
      role: "Define user stories and use cases",
      type: "sequential",
      dependsOn: ["vision"],
      phase: 2,
      skills: ["use-case-analysis", "user-research"],
      tools: [],
      contract: "use-cases-contract",
    },
    {
      id: "personas",
      name: "User Personas",
      role: "Create detailed user personas",
      type: "parallel",
      dependsOn: ["vision"],
      phase: 2,
      skills: ["persona-creation", "user-research"],
      tools: ["web-search"],
      contract: "personas-contract",
    },
    {
      id: "brd",
      name: "Business Requirements",
      role: "Create business requirements document",
      type: "sequential",
      dependsOn: ["use-cases"],
      phase: 3,
      skills: ["brd-generation"],
      tools: [],
      contract: "brd-contract",
    },
    {
      id: "prd",
      name: "Product Requirements",
      role: "Create product requirements document",
      type: "sequential",
      dependsOn: ["use-cases", "personas"],
      phase: 3,
      skills: ["prd-generation"],
      tools: [],
      contract: "prd-contract",
    },
    {
      id: "architecture",
      name: "Technical Architecture",
      role: "Design system architecture and tech stack",
      type: "parallel",
      dependsOn: ["prd"],
      phase: 4,
      skills: ["system-design", "aws-architecture"],
      tools: ["web-search"],
      contract: "architecture-contract",
    },
    {
      id: "design",
      name: "UI/UX Design",
      role: "Create UI/UX design specifications",
      type: "parallel",
      dependsOn: ["prd"],
      phase: 4,
      skills: ["ui-design", "ux-research"],
      tools: [],
      contract: "design-contract",
    },
    {
      id: "bom",
      name: "Bill of Materials",
      role: "Create technology bill of materials and cost estimates",
      type: "sequential",
      dependsOn: ["architecture"],
      phase: 5,
      skills: ["bom-generation", "cost-estimation"],
      tools: ["web-search"],
      contract: "bom-contract",
    },
    {
      id: "implementation",
      name: "Implementation Plan",
      role: "Create detailed implementation roadmap",
      type: "sequential",
      dependsOn: ["architecture", "design", "bom"],
      phase: 6,
      skills: ["implementation-planning"],
      tools: [],
      contract: "implementation-contract",
    },
    {
      id: "testing",
      name: "Test Strategy",
      role: "Define testing strategy and QA plan",
      type: "parallel",
      dependsOn: ["implementation"],
      phase: 6,
      skills: ["test-strategy", "qa-planning"],
      tools: [],
      contract: "testing-contract",
    },
    {
      id: "security",
      name: "Security Review",
      role: "Security architecture review and threat modeling",
      type: "parallel",
      dependsOn: ["implementation"],
      phase: 6,
      skills: ["security-review", "threat-modeling"],
      tools: ["web-search"],
      contract: "security-contract",
    },
    {
      id: "deployment",
      name: "Deployment Plan",
      role: "CI/CD and deployment strategy",
      type: "sequential",
      dependsOn: ["testing", "security"],
      phase: 7,
      skills: ["deployment-planning", "ci-cd"],
      tools: [],
      contract: "deployment-contract",
    },
    {
      id: "documentation",
      name: "Documentation",
      role: "Technical and user documentation",
      type: "sequential",
      dependsOn: ["deployment"],
      phase: 8,
      skills: ["technical-writing"],
      tools: [],
      contract: "documentation-contract",
    },
  ],
  humanGates: [
    { after: "prd", reason: "Review product requirements before architecture design", type: "approval" },
    { after: "architecture", reason: "Review technical architecture before implementation", type: "approval" },
  ],
  contracts: [
    { agent: "vision", contractId: "vision-contract" },
    { agent: "prd", contractId: "prd-contract" },
    { agent: "architecture", contractId: "architecture-contract" },
  ],
};

// ============================================================
// MARKETING SWARM
// ============================================================

export const MARKETING_SWARM: SwarmDefinition = {
  id: "marketing",
  name: "Marketing & Growth",
  domain: "marketing",
  description: "Full marketing strategy from research to campaign execution",
  version: "1.0",
  defaultModel: "openrouter/auto",
  maxParallel: 3,
  estimatedCost: 1.80,
  tags: ["marketing", "growth", "brand", "campaign"],
  agents: [
    {
      id: "market-research",
      name: "Market Research",
      role: "Analyze market landscape, competitors, and trends",
      type: "parallel",
      dependsOn: [],
      phase: 1,
      skills: ["market-research", "competitive-analysis"],
      tools: ["web-search", "data-analysis"],
      contract: "market-research-contract",
    },
    {
      id: "audience-analysis",
      name: "Audience Analysis",
      role: "Define target audience segments and behaviors",
      type: "parallel",
      dependsOn: [],
      phase: 1,
      skills: ["audience-analysis", "user-research"],
      tools: ["web-search", "data-analysis"],
      contract: "audience-contract",
    },
    {
      id: "brand-strategy",
      name: "Brand Strategy",
      role: "Develop brand positioning, messaging, and identity",
      type: "sequential",
      dependsOn: ["market-research", "audience-analysis"],
      phase: 2,
      skills: ["brand-strategy", "messaging"],
      tools: ["web-search"],
      contract: "brand-contract",
    },
    {
      id: "content-strategy",
      name: "Content Strategy",
      role: "Plan content calendar, formats, and distribution channels",
      type: "sequential",
      dependsOn: ["brand-strategy"],
      phase: 3,
      skills: ["content-strategy", "seo"],
      tools: ["web-search"],
      contract: "content-contract",
    },
    {
      id: "campaign-planning",
      name: "Campaign Planning",
      role: "Design marketing campaigns with budget allocation",
      type: "sequential",
      dependsOn: ["content-strategy"],
      phase: 4,
      skills: ["campaign-planning", "budget-allocation"],
      tools: [],
      contract: "campaign-contract",
    },
    {
      id: "creative-generation",
      name: "Creative Assets",
      role: "Generate ad copy, social posts, and creative briefs",
      type: "sequential",
      dependsOn: ["campaign-planning"],
      phase: 4,
      skills: ["copywriting", "creative-brief"],
      tools: [],
      contract: "creative-contract",
    },
    {
      id: "analytics",
      name: "Analytics & Reporting",
      role: "Define KPIs, tracking setup, and reporting framework",
      type: "sequential",
      dependsOn: ["creative-generation"],
      phase: 5,
      skills: ["analytics", "kpi-tracking"],
      tools: ["data-analysis"],
      contract: "analytics-contract",
    },
  ],
  humanGates: [
    { after: "brand-strategy", reason: "Review brand strategy before content planning", type: "approval" },
    { after: "campaign-planning", reason: "Review campaign plan and budget before execution", type: "approval" },
  ],
  contracts: [],
};

// ============================================================
// LEGAL SWARM
// ============================================================

export const LEGAL_SWARM: SwarmDefinition = {
  id: "legal",
  name: "Legal & Compliance",
  domain: "legal",
  description: "Legal research, compliance checking, contract drafting, and risk assessment",
  version: "1.0",
  defaultModel: "openrouter/auto",
  maxParallel: 2,
  estimatedCost: 2.00,
  tags: ["legal", "compliance", "contracts", "risk"],
  agents: [
    {
      id: "intake",
      name: "Legal Intake",
      role: "Analyze legal request, identify jurisdiction and case type",
      type: "sequential",
      dependsOn: [],
      phase: 1,
      skills: ["legal-intake", "case-classification"],
      tools: [],
      contract: "intake-contract",
    },
    {
      id: "legal-research",
      name: "Legal Research",
      role: "Research relevant laws, regulations, and precedents",
      type: "parallel",
      dependsOn: ["intake"],
      phase: 2,
      skills: ["legal-research", "case-law-analysis"],
      tools: ["web-search", "legal-database"],
      contract: "legal-research-contract",
    },
    {
      id: "document-analysis",
      name: "Document Analysis",
      role: "Analyze legal documents, extract key clauses and risks",
      type: "parallel",
      dependsOn: ["intake"],
      phase: 2,
      skills: ["document-analysis", "clause-extraction"],
      tools: ["clause-analysis"],
      contract: "document-analysis-contract",
    },
    {
      id: "compliance-check",
      name: "Compliance Check",
      role: "Check against regulatory requirements (GDPR, HIPAA, SOX, etc.)",
      type: "sequential",
      dependsOn: ["legal-research", "document-analysis"],
      phase: 3,
      skills: ["compliance-checking", "regulatory-analysis"],
      tools: ["compliance-database", "web-search"],
      contract: "compliance-contract",
    },
    {
      id: "contract-drafting",
      name: "Contract Drafting",
      role: "Draft or revise legal contracts and agreements",
      type: "parallel",
      dependsOn: ["compliance-check"],
      phase: 4,
      skills: ["contract-drafting", "legal-writing"],
      tools: [],
      contract: "contract-drafting-contract",
    },
    {
      id: "risk-assessment",
      name: "Risk Assessment",
      role: "Identify and quantify legal risks with mitigation strategies",
      type: "parallel",
      dependsOn: ["compliance-check"],
      phase: 4,
      skills: ["risk-assessment", "legal-analysis"],
      tools: ["web-search"],
      contract: "risk-contract",
    },
    {
      id: "recommendation",
      name: "Legal Recommendation",
      role: "Synthesize findings into actionable legal recommendations",
      type: "sequential",
      dependsOn: ["contract-drafting", "risk-assessment"],
      phase: 5,
      skills: ["legal-recommendation", "executive-summary"],
      tools: [],
      contract: "recommendation-contract",
    },
  ],
  humanGates: [
    { after: "compliance-check", reason: "Review compliance findings before contract drafting", type: "approval" },
    { after: "recommendation", reason: "Legal review required — human lawyer must approve final recommendations", type: "approval" },
  ],
  contracts: [],
};

// ============================================================
// RESEARCH SWARM
// ============================================================

export const RESEARCH_SWARM: SwarmDefinition = {
  id: "research",
  name: "Research & Analysis",
  domain: "research",
  description: "Academic and market research with citation tracking",
  version: "1.0",
  defaultModel: "openrouter/auto",
  maxParallel: 2,
  estimatedCost: 1.50,
  tags: ["research", "analysis", "academic", "market-research"],
  agents: [
    {
      id: "query-planning",
      name: "Query Planning",
      role: "Break down research question into searchable sub-queries",
      type: "sequential",
      dependsOn: [],
      phase: 1,
      skills: ["research-planning", "query-decomposition"],
      tools: [],
      contract: "query-planning-contract",
    },
    {
      id: "search",
      name: "Information Search",
      role: "Execute searches across web, academic databases, and archives",
      type: "sequential",
      dependsOn: ["query-planning"],
      phase: 2,
      skills: ["information-retrieval", "source-evaluation"],
      tools: ["web-search", "academic-search"],
      contract: "search-contract",
    },
    {
      id: "analysis",
      name: "Data Analysis",
      role: "Analyze collected data, identify patterns and insights",
      type: "sequential",
      dependsOn: ["search"],
      phase: 3,
      skills: ["data-analysis", "statistical-analysis"],
      tools: ["data-analysis", "visualization"],
      contract: "analysis-contract",
    },
    {
      id: "synthesis",
      name: "Synthesis",
      role: "Synthesize findings from multiple sources into coherent insights",
      type: "sequential",
      dependsOn: ["analysis"],
      phase: 4,
      skills: ["synthesis", "critical-thinking"],
      tools: [],
      contract: "synthesis-contract",
    },
    {
      id: "report-writing",
      name: "Report Writing",
      role: "Write comprehensive research report with methodology",
      type: "parallel",
      dependsOn: ["synthesis"],
      phase: 5,
      skills: ["academic-writing", "report-structure"],
      tools: [],
      contract: "report-contract",
    },
    {
      id: "citation",
      name: "Citation & References",
      role: "Format citations, verify sources, create bibliography",
      type: "parallel",
      dependsOn: ["synthesis"],
      phase: 5,
      skills: ["citation-management", "source-verification"],
      tools: ["web-search"],
      contract: "citation-contract",
    },
  ],
  humanGates: [
    { after: "synthesis", reason: "Review synthesized findings before final report", type: "review" },
  ],
  contracts: [],
};

// ============================================================
// FINANCE SWARM
// ============================================================

export const FINANCE_SWARM: SwarmDefinition = {
  id: "finance",
  name: "Financial Analysis",
  domain: "finance",
  description: "Financial modeling, forecasting, risk assessment, and investment analysis",
  version: "1.0",
  defaultModel: "openrouter/auto",
  maxParallel: 3,
  estimatedCost: 2.20,
  tags: ["finance", "accounting", "investment", "forecasting"],
  agents: [
    {
      id: "data-collection",
      name: "Financial Data Collection",
      role: "Gather financial data, market data, and company filings",
      type: "sequential",
      dependsOn: [],
      phase: 1,
      skills: ["financial-data", "sec-filings"],
      tools: ["web-search", "data-analysis"],
      contract: "data-collection-contract",
    },
    {
      id: "financial-analysis",
      name: "Financial Analysis",
      role: "Analyze financial statements, ratios, and performance metrics",
      type: "parallel",
      dependsOn: ["data-collection"],
      phase: 2,
      skills: ["financial-analysis", "ratio-analysis"],
      tools: ["data-analysis"],
      contract: "financial-analysis-contract",
    },
    {
      id: "market-analysis",
      name: "Market Analysis",
      role: "Analyze market conditions, sector trends, and competitive landscape",
      type: "parallel",
      dependsOn: ["data-collection"],
      phase: 2,
      skills: ["market-analysis", "sector-analysis"],
      tools: ["web-search", "data-analysis"],
      contract: "market-analysis-contract",
    },
    {
      id: "forecasting",
      name: "Financial Forecasting",
      role: "Build financial models and projections",
      type: "sequential",
      dependsOn: ["financial-analysis", "market-analysis"],
      phase: 3,
      skills: ["financial-modeling", "forecasting"],
      tools: ["data-analysis", "visualization"],
      contract: "forecasting-contract",
    },
    {
      id: "risk-assessment",
      name: "Risk Assessment",
      role: "Identify financial risks and stress-test scenarios",
      type: "parallel",
      dependsOn: ["forecasting"],
      phase: 4,
      skills: ["risk-analysis", "stress-testing"],
      tools: ["data-analysis"],
      contract: "risk-contract",
    },
    {
      id: "valuation",
      name: "Valuation",
      role: "Company/project valuation using DCF, comparables, and multiples",
      type: "parallel",
      dependsOn: ["forecasting"],
      phase: 4,
      skills: ["valuation", "dcf-analysis"],
      tools: ["data-analysis"],
      contract: "valuation-contract",
    },
    {
      id: "recommendation",
      name: "Investment Recommendation",
      role: "Synthesize analysis into actionable investment recommendations",
      type: "sequential",
      dependsOn: ["risk-assessment", "valuation"],
      phase: 5,
      skills: ["investment-recommendation", "executive-summary"],
      tools: [],
      contract: "recommendation-contract",
    },
  ],
  humanGates: [
    { after: "forecasting", reason: "Review financial models and assumptions before risk/valuation", type: "review" },
    { after: "recommendation", reason: "Financial recommendations require human approval before acting", type: "approval" },
  ],
  contracts: [],
};

// ============================================================
// SWARM REGISTRY
// ============================================================

export const ALL_SWARMS: Record<string, SwarmDefinition> = {
  software: SOFTWARE_SWARM,
  marketing: MARKETING_SWARM,
  legal: LEGAL_SWARM,
  research: RESEARCH_SWARM,
  finance: FINANCE_SWARM,
};

/** Get swarm definition by ID */
export function getSwarm(id: string): SwarmDefinition | undefined {
  return ALL_SWARMS[id];
}

/** Get all available swarm IDs */
export function listSwarms(): string[] {
  return Object.keys(ALL_SWARMS);
}

/** Get swarms by domain */
export function getSwarmsByDomain(domain: string): SwarmDefinition[] {
  return Object.values(ALL_SWARMS).filter(s => s.domain === domain);
}

/** Get swarm by tag */
export function getSwarmsByTag(tag: string): SwarmDefinition[] {
  return Object.values(ALL_SWARMS).filter(s => s.tags.includes(tag));
}
