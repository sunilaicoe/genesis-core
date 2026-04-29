/**
 * @module contractsV2/definitions
 * @description Contract definitions for all 20 Genesis agents
 * 
 * Each agent has a contract that defines:
 * - Required sections (structural)
 * - Keywords to address (content)
 * - Cross-references to upstream agents
 * - Style rules
 * - Domain-specific rules
 */

import type { ContractDefinitionV2 } from "./types";

// ============================================
// SHARED STRUCTURE TEMPLATES
// ============================================

const BASIC_STRUCTURE = {
  minSections: 3,
  maxSections: 20,
  minWords: 300,
  maxWords: 10000,
  minParagraphs: 5,
  requiredHeadings: [],
};

const DETAILED_STRUCTURE = {
  minSections: 5,
  maxSections: 30,
  minWords: 1000,
  maxWords: 15000,
  minParagraphs: 10,
  requiredHeadings: [],
};

// ============================================
// AGENT CONTRACTS
// ============================================

export const AGENT_CONTRACTS: Record<string, ContractDefinitionV2> = {
  "agent-01-vision": {
    agentId: "agent-01-vision",
    agentName: "Vision & Strategy",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-VISION", description: "Product vision statement", keywords: ["vision", "mission", "goal"], minOccurrences: 1, required: true },
      { reqId: "REQ-PROBLEM", description: "Problem statement", keywords: ["problem", "challenge", "pain point"], minOccurrences: 1, required: true },
      { reqId: "REQ-SOLUTION", description: "Solution overview", keywords: ["solution", "approach", "strategy"], minOccurrences: 1, required: true },
      { reqId: "REQ-MARKET", description: "Target market", keywords: ["market", "audience", "user", "customer"], minOccurrences: 1, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Vision", "Problem", "Solution"] },
    crossReferences: [],
    styleChecks: [],
    domainRules: [],
  },

  "agent-02-usecases": {
    agentId: "agent-02-usecases",
    agentName: "Use Cases",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-UC", description: "Use case definitions", keywords: ["use case", "scenario", "user story"], minOccurrences: 3, required: true },
      { reqId: "REQ-ACTOR", description: "Actor definitions", keywords: ["actor", "user", "system", "admin"], minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Use Cases"] },
    crossReferences: [
      { reqId: "REQ-VISION", upstreamAgentId: "agent-01-vision", upstreamField: "vision_statement", description: "Must align with vision" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-03-personas": {
    agentId: "agent-03-personas",
    agentName: "User Personas",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-PERSONA", description: "User personas", keywords: ["persona", "user type", "role"], minOccurrences: 2, required: true },
      { reqId: "REQ-NEEDS", description: "User needs", keywords: ["need", "goal", "motivation", "pain"], minOccurrences: 3, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Personas"] },
    crossReferences: [],
    styleChecks: [],
    domainRules: [],
  },

  "agent-04-brd": {
    agentId: "agent-04-brd",
    agentName: "Business Requirements Document",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-FR", description: "Functional requirements", keywords: ["functional requirement", "shall", "must"], minOccurrences: 5, required: true },
      { reqId: "REQ-NFR", description: "Non-functional requirements", keywords: ["non-functional", "performance", "security", "scalability"], minOccurrences: 3, required: true },
      { reqId: "REQ-CONSTRAINT", description: "Constraints", keywords: ["constraint", "limitation", "assumption"], minOccurrences: 2, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Executive Summary", "Functional Requirements", "Non-Functional Requirements", "Constraints"] },
    crossReferences: [
      { reqId: "REQ-VISION", upstreamAgentId: "agent-01-vision", upstreamField: "vision_statement", description: "Must address vision" },
      { reqId: "REQ-UC", upstreamAgentId: "agent-02-usecases", upstreamField: "use_cases", description: "Must address use cases" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-05-prd": {
    agentId: "agent-05-prd",
    agentName: "Product Requirements Document",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-FEATURE", description: "Feature specifications", keywords: ["feature", "functionality", "capability"], minOccurrences: 5, required: true },
      { reqId: "REQ-ACCEPTANCE", description: "Acceptance criteria", keywords: ["acceptance criteria", "given when then", "must pass"], minOccurrences: 3, required: true },
      { reqId: "REQ-PRIORITY", description: "Feature prioritization", keywords: ["priority", "must have", "nice to have", "MoSCoW"], minOccurrences: 1, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Features", "Acceptance Criteria", "Prioritization"] },
    crossReferences: [
      { reqId: "REQ-FR", upstreamAgentId: "agent-04-brd", upstreamField: "functional_requirements", description: "Must address BRD requirements" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-06-architecture": {
    agentId: "agent-06-architecture",
    agentName: "Architecture",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-TECH", description: "Technology stack", keywords: ["technology", "framework", "language", "database"], minOccurrences: 3, required: true },
      { reqId: "REQ-COMPONENT", description: "System components", keywords: ["component", "service", "module", "microservice"], minOccurrences: 3, required: true },
      { reqId: "REQ-DEPLOY", description: "Deployment architecture", keywords: ["deploy", "infrastructure", "cloud", "container"], minOccurrences: 2, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Technology Stack", "Components", "Deployment"] },
    crossReferences: [
      { reqId: "REQ-FEATURE", upstreamAgentId: "agent-05-prd", upstreamField: "features", description: "Must support PRD features" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-07-design": {
    agentId: "agent-07-design",
    agentName: "UI/UX Design",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-WIREFRAME", description: "Wireframe descriptions", keywords: ["wireframe", "layout", "screen", "page"], minOccurrences: 3, required: true },
      { reqId: "REQ-FLOW", description: "User flows", keywords: ["flow", "navigation", "journey", "step"], minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Wireframes", "User Flows"] },
    crossReferences: [
      { reqId: "REQ-PERSONA", upstreamAgentId: "agent-03-personas", upstreamField: "personas", description: "Must address user personas" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-08-bom": {
    agentId: "agent-08-bom",
    agentName: "Bill of Materials",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-COST", description: "Cost estimates", keywords: ["cost", "price", "budget", "estimate"], minOccurrences: 3, required: true },
      { reqId: "REQ-TIME", description: "Time estimates", keywords: ["hours", "days", "weeks", "timeline"], minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Costs", "Timeline"] },
    crossReferences: [
      { reqId: "REQ-TECH", upstreamAgentId: "agent-06-architecture", upstreamField: "technology_stack", description: "Must match architecture" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-09-implementation": {
    agentId: "agent-09-implementation",
    agentName: "Implementation Plan",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-PHASE", description: "Implementation phases", keywords: ["phase", "sprint", "milestone", "week"], minOccurrences: 3, required: true },
      { reqId: "REQ-TASK", description: "Task breakdown", keywords: ["task", "story", "ticket", "item"], minOccurrences: 5, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Phases", "Tasks", "Timeline"] },
    crossReferences: [
      { reqId: "REQ-TECH", upstreamAgentId: "agent-06-architecture", upstreamField: "technology_stack", description: "Must align with architecture" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-10-testcases": {
    agentId: "agent-10-testcases",
    agentName: "Test Cases",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-TC", description: "Test case definitions", keywords: ["test case", "scenario", "expected result"], minOccurrences: 5, required: true },
      { reqId: "REQ-COVERAGE", description: "Test coverage", keywords: ["coverage", "requirement", "traceability"], minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Test Cases", "Coverage"] },
    crossReferences: [
      { reqId: "REQ-FR", upstreamAgentId: "agent-04-brd", upstreamField: "functional_requirements", description: "Must cover BRD requirements" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-11-security": {
    agentId: "agent-11-security",
    agentName: "Security Spec",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-THREAT", description: "Threat model", keywords: ["threat", "vulnerability", "risk", "attack"], minOccurrences: 3, required: true },
      { reqId: "REQ-CONTROL", description: "Security controls", keywords: ["control", "mitigation", "protection", "encryption"], minOccurrences: 3, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Threat Model", "Security Controls"] },
    crossReferences: [
      { reqId: "REQ-TECH", upstreamAgentId: "agent-06-architecture", upstreamField: "technology_stack", description: "Must address tech-specific threats" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-12-devops": {
    agentId: "agent-12-devops",
    agentName: "DevOps Spec",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-CICD", description: "CI/CD pipeline", keywords: ["CI", "CD", "pipeline", "deploy", "build"], minOccurrences: 3, required: true },
      { reqId: "REQ-MONITOR", description: "Monitoring", keywords: ["monitor", "alert", "log", "metric"], minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["CI/CD", "Monitoring"] },
    crossReferences: [
      { reqId: "REQ-DEPLOY", upstreamAgentId: "agent-06-architecture", upstreamField: "deployment", description: "Must match deployment architecture" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-13-database": {
    agentId: "agent-13-database",
    agentName: "Database Design",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-SCHEMA", description: "Database schema", keywords: ["table", "column", "field", "schema"], minOccurrences: 5, required: true },
      { reqId: "REQ-RELATION", description: "Relationships", keywords: ["relationship", "foreign key", "join", "reference"], minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Schema", "Relationships"] },
    crossReferences: [
      { reqId: "REQ-FEATURE", upstreamAgentId: "agent-05-prd", upstreamField: "features", description: "Must support PRD features" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-14-api": {
    agentId: "agent-14-api",
    agentName: "API Design",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-ENDPOINT", description: "API endpoints", keywords: ["endpoint", "route", "GET", "POST", "PUT", "DELETE"], minOccurrences: 5, required: true },
      { reqId: "REQ-AUTH", description: "Authentication", keywords: ["auth", "token", "JWT", "API key"], minOccurrences: 1, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Endpoints", "Authentication"] },
    crossReferences: [
      { reqId: "REQ-FEATURE", upstreamAgentId: "agent-05-prd", upstreamField: "features", description: "Must expose PRD features" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-15-styleguide": {
    agentId: "agent-15-styleguide",
    agentName: "Style Guide",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-COLOR", description: "Color palette", keywords: ["color", "palette", "hex", "RGB"], minOccurrences: 3, required: true },
      { reqId: "REQ-TYPOGRAPHY", description: "Typography", keywords: ["font", "typography", "heading", "body"], minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Colors", "Typography"] },
    crossReferences: [],
    styleChecks: [],
    domainRules: [],
  },

  "agent-16-mockups": {
    agentId: "agent-16-mockups",
    agentName: "Mockup Generation",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-LAYOUT", description: "Layout descriptions", keywords: ["layout", "component", "element", "position"], minOccurrences: 5, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Layouts"] },
    crossReferences: [
      { reqId: "REQ-WIREFRAME", upstreamAgentId: "agent-07-design", upstreamField: "wireframes", description: "Must match wireframes" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-17-flows": {
    agentId: "agent-17-flows",
    agentName: "UI Flows",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-FLOW-STEP", description: "Flow steps", keywords: ["step", "action", "screen", "transition"], minOccurrences: 5, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Flows"] },
    crossReferences: [
      { reqId: "REQ-FLOW", upstreamAgentId: "agent-07-design", upstreamField: "user_flows", description: "Must match design flows" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-18-roadmap": {
    agentId: "agent-18-roadmap",
    agentName: "Roadmap",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-MILESTONE", description: "Milestones", keywords: ["milestone", "phase", "quarter", "release"], minOccurrences: 3, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Milestones"] },
    crossReferences: [
      { reqId: "REQ-PHASE", upstreamAgentId: "agent-09-implementation", upstreamField: "phases", description: "Must align with implementation phases" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-19-gtm": {
    agentId: "agent-19-gtm",
    agentName: "Go-to-Market",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-CHANNEL", description: "Distribution channels", keywords: ["channel", "distribution", "marketing", "sales"], minOccurrences: 3, required: true },
      { reqId: "REQ-PRICING", description: "Pricing strategy", keywords: ["pricing", "subscription", "tier", "plan"], minOccurrences: 1, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Channels", "Pricing"] },
    crossReferences: [
      { reqId: "REQ-PERSONA", upstreamAgentId: "agent-03-personas", upstreamField: "personas", description: "Must target defined personas" },
    ],
    styleChecks: [],
    domainRules: [],
  },

  "agent-20-data": {
    agentId: "agent-20-data",
    agentName: "Synthetic Data",
    version: "1.0",
    mustAddress: [
      { reqId: "REQ-DATASET", description: "Synthetic datasets", keywords: ["dataset", "data", "record", "sample"], minOccurrences: 3, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Datasets"] },
    crossReferences: [
      { reqId: "REQ-SCHEMA", upstreamAgentId: "agent-13-database", upstreamField: "schema", description: "Must match database schema" },
    ],
    styleChecks: [],
    domainRules: [],
  },
};

/**
 * Get contract for an agent
 */
export function getContractForAgent(agentId: string): ContractDefinitionV2 | null {
  return AGENT_CONTRACTS[agentId] || null;
}

/**
 * Get all contracts
 */
export function getAllContracts(): ContractDefinitionV2[] {
  return Object.values(AGENT_CONTRACTS);
}
