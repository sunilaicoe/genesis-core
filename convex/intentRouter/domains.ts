/**
 * @module intentRouter/domains
 * @description Domain definitions with required agents and skills per domain
 * 
 * Each domain has a pre-configured swarm of agents, skills, and compliance
 * standards. The Intent Router selects the appropriate domain based on
 * user input analysis.
 *
 * TODO (Phase 2 — Dynamic Agent Registry):
 *   Currently agents are hardcoded in DOMAIN_CONFIGS. For the flywheel vision,
 *   agents should be registered dynamically via DB-backed registry:
 *
 *   1. Add `agentRegistry` table to schema (agentId, name, domain, phase,
 *      capabilities, model, outputKey, artifactType, active)
 *   2. Replace DOMAIN_CONFIGS with a query: `getDomainConfig(domain)` that
 *      fetches active agents from the registry for a given domain
 *   3. New agents created by the gap-detection flywheel auto-register here
 *   4. Support agent versioning — when an agent is upgraded, old version
 *      stays in registry for in-flight DAGs to reference
 *   5. Admin UI to enable/disable agents per domain without code changes
 *
 *   Migration path: Keep DOMAIN_CONFIGS as fallback default. On startup,
 *   seed registry from these configs if registry is empty. After that,
 *   all reads go to DB.
 */

import type { DomainConfig, DomainPatterns } from "./types";

// ============================================
// DOMAIN CONFIGURATIONS
// ============================================

export const DOMAIN_CONFIGS: Record<string, DomainConfig> = {
  software: {
    domain: "software",
    name: "Product Development",
    description: "Full software product development lifecycle",
    agents: [
      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "vision_statement", artifactType: "vision" },
      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "use_cases", artifactType: "useCases" },
      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "user_personas", artifactType: "userPersonas" },
      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "google/gemini-2.5-pro", required: true, outputKey: "business_requirements", artifactType: "brd" },
      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "product_requirements", artifactType: "prd" },
      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "system_architecture", artifactType: "techArchitecture" },
      { agentId: "agent-07-design", name: "UI/UX Design", phase: 4, dependencies: ["agent-05-prd"], model: "google/gemini-2.5-pro", required: false, outputKey: "ui_design", artifactType: "uiDesign" },
      { agentId: "agent-08-bom", name: "Bill of Materials", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.0-flash", required: false, outputKey: "bill_of_materials", artifactType: "bom" },
      { agentId: "agent-09-implementation", name: "Implementation Plan", phase: 6, dependencies: ["agent-06-architecture", "agent-07-design"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "implementation_plan", artifactType: "implementationPlan" },
      { agentId: "agent-10-testcases", name: "Test Cases", phase: 6, dependencies: ["agent-05-prd"], model: "google/gemini-2.5-pro", required: false, outputKey: "test_cases", artifactType: "testCases" },
      { agentId: "agent-11-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "anthropic/claude-sonnet-4", required: false, outputKey: "security_spec", artifactType: "securitySpec" },
      { agentId: "agent-12-devops", name: "DevOps Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.5-pro", required: false, outputKey: "devops_spec", artifactType: "devopsSpec" },
      { agentId: "agent-13-database", name: "Database Design", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.5-pro", required: false, outputKey: "database_design", artifactType: "databaseDesign" },
      { agentId: "agent-14-api", name: "API Design", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.5-pro", required: false, outputKey: "api_design", artifactType: "apiDesign" },
      { agentId: "agent-15-styleguide", name: "Style Guide", phase: 4, dependencies: ["agent-07-design"], model: "google/gemini-2.5-pro", required: false, outputKey: "style_guide", artifactType: "styleGuide" },
      { agentId: "agent-16-mockups", name: "Mockup Generation", phase: 5, dependencies: ["agent-07-design", "agent-15-styleguide"], model: "google/gemini-2.5-pro", required: false, outputKey: "mockups", artifactType: "mockups" },
      { agentId: "agent-17-flows", name: "UI Flows", phase: 5, dependencies: ["agent-07-design"], model: "google/gemini-2.5-pro", required: false, outputKey: "ui_flows", artifactType: "uiFlows" },
      { agentId: "agent-18-roadmap", name: "Roadmap", phase: 7, dependencies: ["agent-09-implementation"], model: "google/gemini-2.5-pro", required: false, outputKey: "roadmap", artifactType: "roadmap" },
      { agentId: "agent-19-gtm", name: "Go-to-Market", phase: 7, dependencies: ["agent-04-brd", "agent-03-personas"], model: "google/gemini-2.5-pro", required: false, outputKey: "gtm_strategy", artifactType: "gtm" },
      { agentId: "agent-20-data", name: "Synthetic Data", phase: 6, dependencies: ["agent-13-database"], model: "google/gemini-2.5-pro", required: false, outputKey: "synthetic_data", artifactType: "syntheticData" },
    ],
    skills: [
      "aicoe-vision-strategy",
      "aicoe-use-case-generation",
      "aicoe-user-personas",
      "aicoe-business-requirements",
      "aicoe-prd-generation",
      "aicoe-architecture-diagram",
      "aicoe-mockup-generation",
      "aicoe-bom-generation",
      "aicoe-implementation-plan",
      "aicoe-test-case-generation",
      "aicoe-security-spec",
      "aicoe-devops-spec",
      "aicoe-database-design",
      "aicoe-api-design",
      "aicoe-style-guide",
      "aicoe-ui-flows",
      "aicoe-roadmap-generation",
      "aicoe-gtm-strategy",
      "aicoe-synthetic-data-generation",
      "aicoe-architecture-diagram",
    ],
    complianceStandards: [],
    artifactTypes: [
      "vision-statement",
      "use-cases",
      "user-personas",
      "brd",
      "prd",
      "architecture",
      "design",
      "bom",
      "implementation-plan",
      "test-cases",
      "security-spec",
      "devops-spec",
      "database-design",
      "api-design",
      "style-guide",
      "mockups",
      "ui-flows",
      "roadmap",
      "gtm-strategy",
      "synthetic-data",
    ],
  },

  healthcare: {
    domain: "healthcare",
    name: "Healthcare Product Development",
    description: "HIPAA-compliant healthcare application development",
    agents: [
      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "vision_statement", artifactType: "vision" },
      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "use_cases", artifactType: "useCases" },
      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "user_personas", artifactType: "userPersonas" },
      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "google/gemini-2.5-pro", required: true, outputKey: "business_requirements", artifactType: "brd" },
      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "product_requirements", artifactType: "prd" },
      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "system_architecture", artifactType: "techArchitecture" },
      { agentId: "agent-07-hipaa", name: "HIPAA Compliance", phase: 4, dependencies: ["agent-04-brd"], model: "ollama/llama3.3:70b", required: true, outputKey: "hipaa_compliance", artifactType: "hipaaCompliance" },
      { agentId: "agent-08-implementation", name: "Implementation Plan", phase: 5, dependencies: ["agent-06-architecture", "agent-07-hipaa"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "implementation_plan", artifactType: "implementationPlan" },
      { agentId: "agent-09-testcases", name: "Test Cases", phase: 5, dependencies: ["agent-05-prd", "agent-07-hipaa"], model: "google/gemini-2.5-pro", required: true, outputKey: "test_cases", artifactType: "testCases" },
      { agentId: "agent-10-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "security_spec", artifactType: "securitySpec" },
    ],
    skills: [
      "aicoe-vision-strategy",
      "aicoe-use-case-generation",
      "aicoe-user-personas",
      "aicoe-business-requirements",
      "aicoe-prd-generation",
      "aicoe-architecture-diagram",
      "aicoe-hipaa-compliance",
      "aicoe-implementation-plan",
      "aicoe-test-case-generation",
      "aicoe-security-spec",
    ],
    complianceStandards: ["HIPAA"],
    artifactTypes: [
      "vision-statement",
      "use-cases",
      "user-personas",
      "brd",
      "prd",
      "architecture",
      "hipaa-compliance",
      "implementation-plan",
      "test-cases",
      "security-spec",
    ],
  },

  fintech: {
    domain: "fintech",
    name: "Financial Technology Development",
    description: "PCI-DSS compliant fintech application development",
    agents: [
      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "vision_statement", artifactType: "vision" },
      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "use_cases", artifactType: "useCases" },
      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "user_personas", artifactType: "userPersonas" },
      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "google/gemini-2.5-pro", required: true, outputKey: "business_requirements", artifactType: "brd" },
      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "product_requirements", artifactType: "prd" },
      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "system_architecture", artifactType: "techArchitecture" },
      { agentId: "agent-07-pcidss", name: "PCI-DSS Compliance", phase: 4, dependencies: ["agent-04-brd"], model: "ollama/llama3.3:70b", required: true, outputKey: "pci_dss_compliance", artifactType: "pciDssCompliance" },
      { agentId: "agent-08-implementation", name: "Implementation Plan", phase: 5, dependencies: ["agent-06-architecture", "agent-07-pcidss"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "implementation_plan", artifactType: "implementationPlan" },
      { agentId: "agent-09-testcases", name: "Test Cases", phase: 5, dependencies: ["agent-05-prd", "agent-07-pcidss"], model: "google/gemini-2.5-pro", required: true, outputKey: "test_cases", artifactType: "testCases" },
      { agentId: "agent-10-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "security_spec", artifactType: "securitySpec" },
    ],
    skills: [
      "aicoe-vision-strategy",
      "aicoe-use-case-generation",
      "aicoe-user-personas",
      "aicoe-business-requirements",
      "aicoe-prd-generation",
      "aicoe-architecture-diagram",
      "aicoe-pci-dss-compliance",
      "aicoe-implementation-plan",
      "aicoe-test-case-generation",
      "aicoe-security-spec",
    ],
    complianceStandards: ["PCI-DSS"],
    artifactTypes: [
      "vision-statement",
      "use-cases",
      "user-personas",
      "brd",
      "prd",
      "architecture",
      "pcidss-compliance",
      "implementation-plan",
      "test-cases",
      "security-spec",
    ],
  },

  marketing: {
    domain: "marketing",
    name: "Marketing & Growth",
    description: "Marketing strategy and campaign development",
    agents: [
      { agentId: "agent-01-market-research", name: "Market Research", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "market_research", artifactType: "marketResearch" },
      { agentId: "agent-02-audience", name: "Audience Analysis", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "audience_analysis", artifactType: "audienceAnalysis" },
      { agentId: "agent-03-brand", name: "Brand Strategy", phase: 2, dependencies: ["agent-01-market-research"], model: "google/gemini-2.5-pro", required: true, outputKey: "brand_strategy", artifactType: "brandStrategy" },
      { agentId: "agent-04-content", name: "Content Strategy", phase: 3, dependencies: ["agent-03-brand"], model: "google/gemini-2.5-pro", required: true, outputKey: "content_strategy", artifactType: "contentStrategy" },
      { agentId: "agent-05-campaign", name: "Campaign Planning", phase: 4, dependencies: ["agent-04-content"], model: "google/gemini-2.5-pro", required: true, outputKey: "campaign_plan", artifactType: "campaignPlan" },
      { agentId: "agent-06-creative", name: "Creative Generation", phase: 4, dependencies: ["agent-05-campaign"], model: "google/gemini-2.5-pro", required: false, outputKey: "creative_brief", artifactType: "creativeBrief" },
      { agentId: "agent-07-analytics", name: "Analytics Framework", phase: 5, dependencies: ["agent-05-campaign"], model: "google/gemini-2.5-pro", required: false, outputKey: "analytics_framework", artifactType: "analyticsFramework" },
    ],
    skills: [
      "aicoe-market-research",
      "aicoe-audience-analysis",
      "aicoe-brand-strategy",
      "aicoe-content-strategy",
      "aicoe-campaign-planning",
      "aicoe-creative-generation",
      "aicoe-analytics-framework",
    ],
    complianceStandards: [],
    artifactTypes: [
      "market-research",
      "audience-analysis",
      "brand-strategy",
      "content-strategy",
      "campaign-plan",
      "creative-brief",
      "analytics-framework",
    ],
  },

  legal: {
    domain: "legal",
    name: "Legal & Compliance",
    description: "Legal document analysis and compliance review",
    agents: [
      { agentId: "agent-01-intake", name: "Intake & Analysis", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "legal_intake", artifactType: "legalIntake" },
      { agentId: "agent-02-research", name: "Legal Research", phase: 2, dependencies: ["agent-01-intake"], model: "google/gemini-2.5-pro", required: true, outputKey: "legal_research", artifactType: "legalResearch" },
      { agentId: "agent-03-document", name: "Document Analysis", phase: 2, dependencies: ["agent-01-intake"], model: "google/gemini-2.5-pro", required: true, outputKey: "document_analysis", artifactType: "documentAnalysis" },
      { agentId: "agent-04-compliance", name: "Compliance Check", phase: 3, dependencies: ["agent-02-research"], model: "google/gemini-2.5-pro", required: true, outputKey: "compliance_check", artifactType: "complianceCheck" },
      { agentId: "agent-05-contract", name: "Contract Drafting", phase: 4, dependencies: ["agent-04-compliance"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "contract_draft", artifactType: "contractDraft" },
      { agentId: "agent-06-risk", name: "Risk Assessment", phase: 4, dependencies: ["agent-04-compliance"], model: "google/gemini-2.5-pro", required: false, outputKey: "risk_assessment", artifactType: "riskAssessment" },
      { agentId: "agent-07-recommendation", name: "Recommendation", phase: 5, dependencies: ["agent-05-contract", "agent-06-risk"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "recommendation", artifactType: "recommendation" },
    ],
    skills: [
      "aicoe-legal-intake",
      "aicoe-legal-research",
      "aicoe-document-analysis",
      "aicoe-compliance-check",
      "aicoe-contract-drafting",
      "aicoe-risk-assessment",
      "aicoe-legal-recommendation",
    ],
    complianceStandards: [],
    artifactTypes: [
      "legal-intake",
      "legal-research",
      "document-analysis",
      "compliance-check",
      "contract-draft",
      "risk-assessment",
      "recommendation",
    ],
  },

  research: {
    domain: "research",
    name: "Research & Analysis",
    description: "Academic and market research analysis",
    agents: [
      { agentId: "agent-01-query", name: "Query Planning", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "query_plan", artifactType: "queryPlan" },
      { agentId: "agent-02-search", name: "Search & Collection", phase: 2, dependencies: ["agent-01-query"], model: "google/gemini-2.5-pro", required: true, outputKey: "search_results", artifactType: "searchResults" },
      { agentId: "agent-03-analysis", name: "Data Analysis", phase: 3, dependencies: ["agent-02-search"], model: "google/gemini-2.5-pro", required: true, outputKey: "data_analysis", artifactType: "dataAnalysis" },
      { agentId: "agent-04-synthesis", name: "Synthesis", phase: 4, dependencies: ["agent-03-analysis"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "synthesis", artifactType: "synthesis" },
      { agentId: "agent-05-report", name: "Report Writing", phase: 5, dependencies: ["agent-04-synthesis"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "research_report", artifactType: "researchReport" },
      { agentId: "agent-06-citation", name: "Citation Management", phase: 5, dependencies: ["agent-04-synthesis"], model: "google/gemini-2.5-pro", required: false, outputKey: "citations", artifactType: "citations" },
    ],
    skills: [
      "aicoe-query-planning",
      "aicoe-search-collection",
      "aicoe-data-analysis",
      "aicoe-research-synthesis",
      "aicoe-report-writing",
      "aicoe-citation-management",
    ],
    complianceStandards: [],
    artifactTypes: [
      "query-plan",
      "search-results",
      "data-analysis",
      "synthesis",
      "research-report",
      "citations",
    ],
  },
};

// ============================================
// DOMAIN DETECTION PATTERNS
// ============================================

export const DOMAIN_PATTERNS: DomainPatterns[] = [
  {
    domain: "healthcare",
    keywords: [
      "healthcare", "medical", "patient", "clinical", "hospital",
      "health", "diagnosis", "treatment", "ehr", "emr", "pharma",
      "telemedicine", "telehealth", "biotech", "life sciences",
    ],
    phrases: [
      "hipaa compliant", "patient portal", "electronic health",
      "medical records", "clinical trial", "health app",
      "telemedicine platform", "healthcare application",
    ],
    complianceKeywords: ["hipaa", "hitech", "phi", "protected health"],
    techKeywords: ["hl7", "fhir", "dicom", "epic", "cerner"],
  },
  {
    domain: "fintech",
    keywords: [
      "fintech", "financial", "banking", "payment", "insurance",
      "investment", "trading", "lending", "credit", "debit",
      "wallet", "blockchain", "defi", "crypto", "neobank",
    ],
    phrases: [
      "pci compliant", "payment processing", "digital wallet",
      "money transfer", "loan application", "trading platform",
      "banking app", "financial application",
    ],
    complianceKeywords: ["pci-dss", "sox", "gdpr", "aml", "kyc"],
    techKeywords: ["stripe", "plaid", "dwolla", "mastercard", "visa"],
  },
  {
    domain: "marketing",
    keywords: [
      "marketing", "brand", "campaign", "advertising", "content",
      "social media", "seo", "sem", "ppc", "influencer",
      "growth", "acquisition", "retention", "engagement", "funnel",
    ],
    phrases: [
      "marketing strategy", "brand awareness", "lead generation",
      "content marketing", "social media campaign", "growth hacking",
      "customer acquisition", "go to market",
    ],
    complianceKeywords: [],
    techKeywords: ["google analytics", "hubspot", "salesforce", "mailchimp"],
  },
  {
    domain: "legal",
    keywords: [
      "legal", "law", "contract", "compliance", "regulation",
      "litigation", "intellectual property", "patent", "trademark",
      "copyright", "nda", "agreement", "statute", "jurisdiction",
    ],
    phrases: [
      "legal review", "contract review", "compliance audit",
      "regulatory compliance", "legal document", "due diligence",
    ],
    complianceKeywords: ["gdpr", "ccpa", "sox", "basel", "mifid"],
    techKeywords: [],
  },
  {
    domain: "research",
    keywords: [
      "research", "study", "analysis", "investigation", "survey",
      "experiment", "hypothesis", "methodology", "literature",
      "academic", "paper", "thesis", "journal", "peer review",
    ],
    phrases: [
      "research paper", "literature review", "market analysis",
      "competitive analysis", "case study", "white paper",
    ],
    complianceKeywords: [],
    techKeywords: [],
  },
  {
    domain: "software",
    keywords: [
      "software", "app", "application", "platform", "system",
      "api", "database", "frontend", "backend", "mobile",
      "web", "saas", "paas", "cloud", "microservices",
      "deploy", "docker", "kubernetes", "ci/cd", "git",
    ],
    phrases: [
      "build an app", "develop a platform", "software development",
      "web application", "mobile app", "saas product",
      "api development", "system architecture",
    ],
    complianceKeywords: [],
    techKeywords: ["react", "node", "python", "typescript", "aws", "gcp", "azure"],
  },
];
