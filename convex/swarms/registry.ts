/**
 * @module swarms/registry
 * @description Swarm Registry — domain swarm configuration
 * 
 * Each domain has a pre-configured swarm of agents with:
 * - Agent list with dependencies
 * - Required skills per domain
 * - Compliance standards
 * - Artifact types
 */

export interface SwarmConfig {
  domain: string;
  name: string;
  description: string;
  agents: SwarmAgent[];
  skills: string[];
  complianceStandards: string[];
  artifactTypes: string[];
}

export interface SwarmAgent {
  agentId: string;
  name: string;
  phase: number;
  dependencies: string[];
  model: string;
  required: boolean;
}

// ============================================
// SWARM DEFINITIONS
// ============================================

export const SWARM_REGISTRY: Record<string, SwarmConfig> = {
  software: {
    domain: "software",
    name: "Product Development",
    description: "Full software product development lifecycle",
    agents: [
      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "gemini-pro", required: true },
      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "gemini-pro", required: true },
      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "gemini-pro", required: true },
      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "gemini-pro", required: true },
      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "claude-sonnet", required: true },
      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "claude-sonnet", required: true },
      { agentId: "agent-07-design", name: "UI/UX Design", phase: 4, dependencies: ["agent-05-prd"], model: "gemini-pro", required: false },
      { agentId: "agent-08-bom", name: "Bill of Materials", phase: 5, dependencies: ["agent-06-architecture"], model: "gemini-flash", required: false },
      { agentId: "agent-09-implementation", name: "Implementation Plan", phase: 6, dependencies: ["agent-06-architecture", "agent-07-design"], model: "claude-sonnet", required: true },
      { agentId: "agent-10-testcases", name: "Test Cases", phase: 6, dependencies: ["agent-05-prd"], model: "gemini-pro", required: false },
      { agentId: "agent-11-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "claude-sonnet", required: false },
      { agentId: "agent-12-devops", name: "DevOps Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "gemini-pro", required: false },
      { agentId: "agent-13-database", name: "Database Design", phase: 5, dependencies: ["agent-06-architecture"], model: "gemini-pro", required: false },
      { agentId: "agent-14-api", name: "API Design", phase: 5, dependencies: ["agent-06-architecture"], model: "gemini-pro", required: false },
      { agentId: "agent-15-styleguide", name: "Style Guide", phase: 4, dependencies: ["agent-07-design"], model: "gemini-pro", required: false },
      { agentId: "agent-16-mockups", name: "Mockup Generation", phase: 5, dependencies: ["agent-07-design", "agent-15-styleguide"], model: "gemini-pro", required: false },
      { agentId: "agent-17-flows", name: "UI Flows", phase: 5, dependencies: ["agent-07-design"], model: "gemini-pro", required: false },
      { agentId: "agent-18-roadmap", name: "Roadmap", phase: 7, dependencies: ["agent-09-implementation"], model: "gemini-pro", required: false },
      { agentId: "agent-19-gtm", name: "Go-to-Market", phase: 7, dependencies: ["agent-04-brd", "agent-03-personas"], model: "gemini-pro", required: false },
      { agentId: "agent-20-data", name: "Synthetic Data", phase: 6, dependencies: ["agent-13-database"], model: "gemini-flash", required: false },
    ],
    skills: ["aicoe-vision-strategy", "aicoe-use-case-generation", "aicoe-user-personas", "aicoe-business-requirements", "aicoe-prd-generation", "aicoe-architecture-diagram", "aicoe-implementation-plan"],
    complianceStandards: [],
    artifactTypes: ["vision-statement", "use-cases", "user-personas", "brd", "prd", "architecture", "implementation-plan"],
  },

  healthcare: {
    domain: "healthcare",
    name: "Healthcare Product Development",
    description: "HIPAA-compliant healthcare application development",
    agents: [
      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "gemini-pro", required: true },
      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "gemini-pro", required: true },
      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "gemini-pro", required: true },
      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "gemini-pro", required: true },
      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "claude-sonnet", required: true },
      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "claude-sonnet", required: true },
      { agentId: "agent-07-hipaa", name: "HIPAA Compliance", phase: 4, dependencies: ["agent-04-brd"], model: "llama-local", required: true },
      { agentId: "agent-08-implementation", name: "Implementation Plan", phase: 5, dependencies: ["agent-06-architecture", "agent-07-hipaa"], model: "claude-sonnet", required: true },
      { agentId: "agent-09-testcases", name: "Test Cases", phase: 5, dependencies: ["agent-05-prd", "agent-07-hipaa"], model: "gemini-pro", required: true },
      { agentId: "agent-10-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "claude-sonnet", required: true },
    ],
    skills: ["aicoe-hipaa-compliance", "aicoe-business-requirements", "aicoe-architecture-diagram"],
    complianceStandards: ["HIPAA"],
    artifactTypes: ["vision-statement", "use-cases", "user-personas", "brd", "prd", "architecture", "hipaa-compliance", "implementation-plan"],
  },

  fintech: {
    domain: "fintech",
    name: "Financial Technology Development",
    description: "PCI-DSS compliant fintech application development",
    agents: [
      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "gemini-pro", required: true },
      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "gemini-pro", required: true },
      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "gemini-pro", required: true },
      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "claude-sonnet", required: true },
      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "claude-sonnet", required: true },
      { agentId: "agent-07-pcidss", name: "PCI-DSS Compliance", phase: 4, dependencies: ["agent-04-brd"], model: "llama-local", required: true },
      { agentId: "agent-08-implementation", name: "Implementation Plan", phase: 5, dependencies: ["agent-06-architecture", "agent-07-pcidss"], model: "claude-sonnet", required: true },
      { agentId: "agent-09-testcases", name: "Test Cases", phase: 5, dependencies: ["agent-05-prd", "agent-07-pcidss"], model: "gemini-pro", required: true },
      { agentId: "agent-10-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "claude-sonnet", required: true },
    ],
    skills: ["aicoe-pci-dss-compliance", "aicoe-business-requirements"],
    complianceStandards: ["PCI-DSS"],
    artifactTypes: ["vision-statement", "use-cases", "brd", "prd", "architecture", "pcidss-compliance", "implementation-plan"],
  },

  marketing: {
    domain: "marketing",
    name: "Marketing & Growth",
    description: "Marketing strategy and campaign development",
    agents: [
      { agentId: "agent-01-market-research", name: "Market Research", phase: 1, dependencies: [], model: "gemini-pro", required: true },
      { agentId: "agent-02-audience", name: "Audience Analysis", phase: 1, dependencies: [], model: "gemini-pro", required: true },
      { agentId: "agent-03-brand", name: "Brand Strategy", phase: 2, dependencies: ["agent-01-market-research"], model: "gemini-pro", required: true },
      { agentId: "agent-04-content", name: "Content Strategy", phase: 3, dependencies: ["agent-03-brand"], model: "gemini-pro", required: true },
      { agentId: "agent-05-campaign", name: "Campaign Planning", phase: 4, dependencies: ["agent-04-content"], model: "gemini-pro", required: true },
      { agentId: "agent-06-creative", name: "Creative Generation", phase: 4, dependencies: ["agent-05-campaign"], model: "gemini-pro", required: false },
      { agentId: "agent-07-analytics", name: "Analytics Framework", phase: 5, dependencies: ["agent-05-campaign"], model: "gemini-flash", required: false },
    ],
    skills: [],
    complianceStandards: [],
    artifactTypes: ["market-research", "audience-analysis", "brand-strategy", "content-strategy", "campaign-plan"],
  },

  legal: {
    domain: "legal",
    name: "Legal & Compliance",
    description: "Legal document analysis and compliance review",
    agents: [
      { agentId: "agent-01-intake", name: "Intake & Analysis", phase: 1, dependencies: [], model: "gemini-pro", required: true },
      { agentId: "agent-02-research", name: "Legal Research", phase: 2, dependencies: ["agent-01-intake"], model: "gemini-pro", required: true },
      { agentId: "agent-03-document", name: "Document Analysis", phase: 2, dependencies: ["agent-01-intake"], model: "gemini-pro", required: true },
      { agentId: "agent-04-compliance", name: "Compliance Check", phase: 3, dependencies: ["agent-02-research"], model: "gemini-pro", required: true },
      { agentId: "agent-05-contract", name: "Contract Drafting", phase: 4, dependencies: ["agent-04-compliance"], model: "claude-sonnet", required: true },
      { agentId: "agent-06-risk", name: "Risk Assessment", phase: 4, dependencies: ["agent-04-compliance"], model: "gemini-pro", required: false },
      { agentId: "agent-07-recommendation", name: "Recommendation", phase: 5, dependencies: ["agent-05-contract", "agent-06-risk"], model: "claude-sonnet", required: true },
    ],
    skills: [],
    complianceStandards: [],
    artifactTypes: ["legal-intake", "legal-research", "compliance-check", "contract-draft", "risk-assessment"],
  },

  research: {
    domain: "research",
    name: "Research & Analysis",
    description: "Academic and market research analysis",
    agents: [
      { agentId: "agent-01-query", name: "Query Planning", phase: 1, dependencies: [], model: "gemini-pro", required: true },
      { agentId: "agent-02-search", name: "Search & Collection", phase: 2, dependencies: ["agent-01-query"], model: "gemini-pro", required: true },
      { agentId: "agent-03-analysis", name: "Data Analysis", phase: 3, dependencies: ["agent-02-search"], model: "gemini-pro", required: true },
      { agentId: "agent-04-synthesis", name: "Synthesis", phase: 4, dependencies: ["agent-03-analysis"], model: "claude-sonnet", required: true },
      { agentId: "agent-05-report", name: "Report Writing", phase: 5, dependencies: ["agent-04-synthesis"], model: "claude-sonnet", required: true },
      { agentId: "agent-06-citation", name: "Citation Management", phase: 5, dependencies: ["agent-04-synthesis"], model: "gemini-flash", required: false },
    ],
    skills: [],
    complianceStandards: [],
    artifactTypes: ["query-plan", "search-results", "data-analysis", "synthesis", "research-report"],
  },
};

/**
 * Get swarm config for a domain
 */
export function getSwarmForDomain(domain: string): SwarmConfig | null {
  return SWARM_REGISTRY[domain] || null;
}

/**
 * List all available swarms
 */
export function listSwarms(): SwarmConfig[] {
  return Object.values(SWARM_REGISTRY);
}
