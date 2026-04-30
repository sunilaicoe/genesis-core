/**
 * @module contracts/definitions
 * @description Contract definitions for all Genesis agents.
 *
 * Each agent has a contract that defines:
 * - Required sections (structural)
 * - Keywords to address (content)
 * - Cross-references to upstream agents
 * - Style rules
 * - Domain-specific rules
 */

import type { ContractDefinition } from "./types";

// ============================================
// SHARED STRUCTURE TEMPLATES
// ============================================

const BASIC_STRUCTURE = {
  minSections: 3,
  maxSections: 20,
  minWords: 300,
  maxWords: 10000,
};

const DETAILED_STRUCTURE = {
  minSections: 5,
  maxSections: 30,
  minWords: 1000,
  maxWords: 15000,
};

// ============================================
// BACKWARD-COMPATIBLE VISION-STRATEGY CONTRACT
// (used by existing tests)
// ============================================

const visionStrategyContract: ContractDefinition = {
  agentId: "agent-01",
  agentName: "Vision & Strategy",
  mustAddress: [
    { reqId: "REQ-VISION", description: "Clear vision and mission statements", keywords: ["vision", "mission", "strategic", "direction", "north star"], source: "test" },
    { reqId: "REQ-PROBLEM", description: "Problem statement", keywords: ["problem", "pain point", "challenge", "gap", "need"], source: "test" },
    { reqId: "REQ-VALUE", description: "Value proposition", keywords: ["value proposition", "differentiator", "unique", "advantage", "competitive", "benefit"], source: "test" },
    { reqId: "REQ-MARKET", description: "Target market", keywords: ["target market", "audience", "user", "customer", "segment", "persona", "demographic"], source: "test" },
    { reqId: "REQ-METRICS", description: "Success metrics", keywords: ["metric", "kpi", "measure", "success", "goal", "target", "objective", "okr"], source: "test" },
  ],
  structure: {
    mustHaveSections: ["Executive Summary", "Vision", "Mission", "Problem Statement", "Value Proposition", "Target Market", "Success Metrics"],
    minSections: 6,
    maxSections: 15,
    minWords: 200,
    maxWords: 5000,
  },
  crossReferences: [],
  styleChecks: [
    {
      name: "no_placeholder_text",
      description: "No placeholder text like [TBD], [TODO], FIXME",
      validate: (output: string) => {
        const placeholders = ["[tbd]", "[todo]", "fixme", "[insert", "[your"];
        const found = placeholders.filter((p) => output.toLowerCase().includes(p));
        return { passed: found.length === 0, detail: found.length === 0 ? "No placeholder text found" : `Found placeholder text: ${found.join(", ")}` };
      },
    },
    {
      name: "has_markdown_structure",
      description: "Uses proper markdown headings",
      validate: (output: string) => {
        const hasHeadings = /^#+\s/gm.test(output);
        return { passed: hasHeadings, detail: hasHeadings ? "Output uses markdown headings" : "Output lacks markdown heading structure" };
      },
    },
  ],
};

// ============================================
// ALL AGENT CONTRACTS
// ============================================

export const AGENT_CONTRACTS: Record<string, ContractDefinition> = {
  // Backward-compatible aliases (short IDs used by tests and old code)
  "agent-01": { agentId: "agent-01", agentName: "Vision & Strategy", version: "1.0",
    mustAddress: [
      { reqId: "REQ-VISION", description: "Clear vision and mission statements", keywords: ["vision", "mission", "strategic", "direction", "north star"], source: "test" },
      { reqId: "REQ-PROBLEM", description: "Problem statement", keywords: ["problem", "pain point", "challenge", "gap", "need"], source: "test" },
      { reqId: "REQ-VALUE", description: "Value proposition", keywords: ["value proposition", "differentiator", "unique", "advantage", "competitive", "benefit"], source: "test" },
      { reqId: "REQ-MARKET", description: "Target market", keywords: ["target market", "audience", "user", "customer", "segment", "persona", "demographic"], source: "test" },
      { reqId: "REQ-METRICS", description: "Success metrics", keywords: ["metric", "kpi", "measure", "success", "goal", "target", "objective", "okr"], source: "test" },
    ],
    structure: { mustHaveSections: ["Executive Summary", "Vision", "Mission", "Problem Statement", "Value Proposition", "Target Market", "Success Metrics"], minSections: 6, maxSections: 15, minWords: 200, maxWords: 5000 },
    crossReferences: [],
    styleChecks: [
      { name: "no_placeholder_text", description: "No placeholder text like [TBD], [TODO], FIXME", validate: (output: string) => {
        const placeholders = ["[tbd]", "[todo]", "fixme", "[insert", "[your]"];
        const found = placeholders.filter((p) => output.toLowerCase().includes(p));
        return { passed: found.length === 0, detail: found.length === 0 ? "No placeholder text found" : `Found placeholder text: ${found.join(", ")}` };
      }},
      { name: "has_markdown_structure", description: "Uses proper markdown headings", validate: (output: string) => {
        const hasHeadings = /^#+\s/gm.test(output);
        return { passed: hasHeadings, detail: hasHeadings ? "Output uses markdown headings" : "Output lacks markdown heading structure" };
      }},
    ],
  },
  "agent-02": { agentId: "agent-02", agentName: "User Personas", version: "1.0",
    mustAddress: [
      { reqId: "REQ-PERSONA", description: "User personas", keywords: ["persona", "user type", "role", "demographic"], source: "test" },
      { reqId: "REQ-NEEDS", description: "User needs", keywords: ["need", "goal", "motivation", "pain"], source: "test" },
    ],
    structure: { mustHaveSections: ["Personas"], minSections: 3, maxSections: 20, minWords: 300, maxWords: 10000 },
    crossReferences: [],
    styleChecks: [],
  },
  "agent-03": { agentId: "agent-03", agentName: "Use Cases", version: "1.0",
    mustAddress: [
      { reqId: "REQ-UC", description: "Use case definitions", keywords: ["use case", "scenario", "user story"], source: "test" },
      { reqId: "REQ-ACTOR", description: "Actor definitions", keywords: ["actor", "user", "system", "admin"], source: "test" },
    ],
    structure: { mustHaveSections: ["Use Cases"], minSections: 3, maxSections: 20, minWords: 300, maxWords: 10000 },
    crossReferences: [],
    styleChecks: [],
  },

  // Backward-compatible full contract
  "vision-strategy": visionStrategyContract,

  "agent-01-vision": {
    agentId: "agent-01-vision", agentName: "Vision & Strategy", version: "1.0",
    mustAddress: [
      { reqId: "REQ-VISION", description: "Product vision statement", keywords: ["vision", "mission", "goal"], source: "agent-01", minOccurrences: 1, required: true },
      { reqId: "REQ-PROBLEM", description: "Problem statement", keywords: ["problem", "challenge", "pain point"], source: "agent-01", minOccurrences: 1, required: true },
      { reqId: "REQ-SOLUTION", description: "Solution overview", keywords: ["solution", "approach", "strategy"], source: "agent-01", minOccurrences: 1, required: true },
      { reqId: "REQ-MARKET", description: "Target market", keywords: ["market", "audience", "user", "customer"], source: "agent-01", minOccurrences: 1, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Vision", "Problem", "Solution"] },
    crossReferences: [], styleChecks: [], domainRules: [],
  },

  "agent-02-usecases": {
    agentId: "agent-02-usecases", agentName: "Use Cases", version: "1.0",
    mustAddress: [
      { reqId: "REQ-UC", description: "Use case definitions", keywords: ["use case", "scenario", "user story"], source: "agent-02", minOccurrences: 3, required: true },
      { reqId: "REQ-ACTOR", description: "Actor definitions", keywords: ["actor", "user", "system", "admin"], source: "agent-02", minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Use Cases"] },
    crossReferences: [{ reqId: "REQ-VISION", upstreamAgentId: "agent-01-vision", upstreamField: "vision_statement", description: "Must align with vision" }],
    styleChecks: [], domainRules: [],
  },

  "agent-03-personas": {
    agentId: "agent-03-personas", agentName: "User Personas", version: "1.0",
    mustAddress: [
      { reqId: "REQ-PERSONA", description: "User personas", keywords: ["persona", "user type", "role"], source: "agent-03", minOccurrences: 2, required: true },
      { reqId: "REQ-NEEDS", description: "User needs", keywords: ["need", "goal", "motivation", "pain"], source: "agent-03", minOccurrences: 3, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Personas"] },
    crossReferences: [], styleChecks: [], domainRules: [],
  },

  "agent-04-brd": {
    agentId: "agent-04-brd", agentName: "Business Requirements Document", version: "1.0",
    mustAddress: [
      { reqId: "REQ-FR", description: "Functional requirements", keywords: ["functional requirement", "shall", "must"], source: "agent-04", minOccurrences: 5, required: true },
      { reqId: "REQ-NFR", description: "Non-functional requirements", keywords: ["non-functional", "performance", "security", "scalability"], source: "agent-04", minOccurrences: 3, required: true },
      { reqId: "REQ-CONSTRAINT", description: "Constraints", keywords: ["constraint", "limitation", "assumption"], source: "agent-04", minOccurrences: 2, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Executive Summary", "Functional Requirements", "Non-Functional Requirements", "Constraints"] },
    crossReferences: [
      { reqId: "REQ-VISION", upstreamAgentId: "agent-01-vision", upstreamField: "vision_statement", description: "Must address vision" },
      { reqId: "REQ-UC", upstreamAgentId: "agent-02-usecases", upstreamField: "use_cases", description: "Must address use cases" },
    ],
    styleChecks: [], domainRules: [],
  },

  "agent-05-prd": {
    agentId: "agent-05-prd", agentName: "Product Requirements Document", version: "1.0",
    mustAddress: [
      { reqId: "REQ-FEATURE", description: "Feature specifications", keywords: ["feature", "functionality", "capability"], source: "agent-05", minOccurrences: 5, required: true },
      { reqId: "REQ-ACCEPTANCE", description: "Acceptance criteria", keywords: ["acceptance criteria", "given when then", "must pass"], source: "agent-05", minOccurrences: 3, required: true },
      { reqId: "REQ-PRIORITY", description: "Feature prioritization", keywords: ["priority", "must have", "nice to have", "MoSCoW"], source: "agent-05", minOccurrences: 1, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Features", "Acceptance Criteria", "Prioritization"] },
    crossReferences: [{ reqId: "REQ-FR", upstreamAgentId: "agent-04-brd", upstreamField: "functional_requirements", description: "Must address BRD requirements" }],
    styleChecks: [], domainRules: [],
  },

  "agent-06-architecture": {
    agentId: "agent-06-architecture", agentName: "Architecture", version: "1.0",
    mustAddress: [
      { reqId: "REQ-TECH", description: "Technology stack", keywords: ["technology", "framework", "language", "database"], source: "agent-06", minOccurrences: 3, required: true },
      { reqId: "REQ-COMPONENT", description: "System components", keywords: ["component", "service", "module", "microservice"], source: "agent-06", minOccurrences: 3, required: true },
      { reqId: "REQ-DEPLOY", description: "Deployment architecture", keywords: ["deploy", "infrastructure", "cloud", "container"], source: "agent-06", minOccurrences: 2, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Technology Stack", "Components", "Deployment"] },
    crossReferences: [{ reqId: "REQ-FEATURE", upstreamAgentId: "agent-05-prd", upstreamField: "features", description: "Must support PRD features" }],
    styleChecks: [], domainRules: [],
  },

  "agent-07-design": {
    agentId: "agent-07-design", agentName: "UI/UX Design", version: "1.0",
    mustAddress: [
      { reqId: "REQ-WIREFRAME", description: "Wireframe descriptions", keywords: ["wireframe", "layout", "screen", "page"], source: "agent-07", minOccurrences: 3, required: true },
      { reqId: "REQ-FLOW", description: "User flows", keywords: ["flow", "navigation", "journey", "step"], source: "agent-07", minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Wireframes", "User Flows"] },
    crossReferences: [{ reqId: "REQ-PERSONA", upstreamAgentId: "agent-03-personas", upstreamField: "personas", description: "Must address user personas" }],
    styleChecks: [], domainRules: [],
  },

  "agent-08-bom": {
    agentId: "agent-08-bom", agentName: "Bill of Materials", version: "1.0",
    mustAddress: [
      { reqId: "REQ-COST", description: "Cost estimates", keywords: ["cost", "price", "budget", "estimate"], source: "agent-08", minOccurrences: 3, required: true },
      { reqId: "REQ-TIME", description: "Time estimates", keywords: ["hours", "days", "weeks", "timeline"], source: "agent-08", minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Costs", "Timeline"] },
    crossReferences: [{ reqId: "REQ-TECH", upstreamAgentId: "agent-06-architecture", upstreamField: "technology_stack", description: "Must match architecture" }],
    styleChecks: [], domainRules: [],
  },

  "agent-09-implementation": {
    agentId: "agent-09-implementation", agentName: "Implementation Plan", version: "1.0",
    mustAddress: [
      { reqId: "REQ-PHASE", description: "Implementation phases", keywords: ["phase", "sprint", "milestone", "week"], source: "agent-09", minOccurrences: 3, required: true },
      { reqId: "REQ-TASK", description: "Task breakdown", keywords: ["task", "story", "ticket", "item"], source: "agent-09", minOccurrences: 5, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Phases", "Tasks", "Timeline"] },
    crossReferences: [{ reqId: "REQ-TECH", upstreamAgentId: "agent-06-architecture", upstreamField: "technology_stack", description: "Must align with architecture" }],
    styleChecks: [], domainRules: [],
  },

  "agent-10-testcases": {
    agentId: "agent-10-testcases", agentName: "Test Cases", version: "1.0",
    mustAddress: [
      { reqId: "REQ-TC", description: "Test case definitions", keywords: ["test case", "scenario", "expected result"], source: "agent-10", minOccurrences: 5, required: true },
      { reqId: "REQ-COVERAGE", description: "Test coverage", keywords: ["coverage", "requirement", "traceability"], source: "agent-10", minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Test Cases", "Coverage"] },
    crossReferences: [{ reqId: "REQ-FR", upstreamAgentId: "agent-04-brd", upstreamField: "functional_requirements", description: "Must cover BRD requirements" }],
    styleChecks: [], domainRules: [],
  },

  "agent-11-security": {
    agentId: "agent-11-security", agentName: "Security Spec", version: "1.0",
    mustAddress: [
      { reqId: "REQ-THREAT", description: "Threat model", keywords: ["threat", "vulnerability", "risk", "attack"], source: "agent-11", minOccurrences: 3, required: true },
      { reqId: "REQ-CONTROL", description: "Security controls", keywords: ["control", "mitigation", "protection", "encryption"], source: "agent-11", minOccurrences: 3, required: true },
    ],
    structure: { ...DETAILED_STRUCTURE, mustHaveSections: ["Threat Model", "Security Controls"] },
    crossReferences: [{ reqId: "REQ-TECH", upstreamAgentId: "agent-06-architecture", upstreamField: "technology_stack", description: "Must address tech-specific threats" }],
    styleChecks: [], domainRules: [],
  },

  "agent-12-devops": {
    agentId: "agent-12-devops", agentName: "DevOps Spec", version: "1.0",
    mustAddress: [
      { reqId: "REQ-CICD", description: "CI/CD pipeline", keywords: ["CI", "CD", "pipeline", "deploy", "build"], source: "agent-12", minOccurrences: 3, required: true },
      { reqId: "REQ-MONITOR", description: "Monitoring", keywords: ["monitor", "alert", "log", "metric"], source: "agent-12", minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["CI/CD", "Monitoring"] },
    crossReferences: [{ reqId: "REQ-DEPLOY", upstreamAgentId: "agent-06-architecture", upstreamField: "deployment", description: "Must match deployment architecture" }],
    styleChecks: [], domainRules: [],
  },

  "agent-13-database": {
    agentId: "agent-13-database", agentName: "Database Design", version: "1.0",
    mustAddress: [
      { reqId: "REQ-SCHEMA", description: "Database schema", keywords: ["table", "column", "field", "schema"], source: "agent-13", minOccurrences: 5, required: true },
      { reqId: "REQ-RELATION", description: "Relationships", keywords: ["relationship", "foreign key", "join", "reference"], source: "agent-13", minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Schema", "Relationships"] },
    crossReferences: [{ reqId: "REQ-FEATURE", upstreamAgentId: "agent-05-prd", upstreamField: "features", description: "Must support PRD features" }],
    styleChecks: [], domainRules: [],
  },

  "agent-14-api": {
    agentId: "agent-14-api", agentName: "API Design", version: "1.0",
    mustAddress: [
      { reqId: "REQ-ENDPOINT", description: "API endpoints", keywords: ["endpoint", "route", "GET", "POST", "PUT", "DELETE"], source: "agent-14", minOccurrences: 5, required: true },
      { reqId: "REQ-AUTH", description: "Authentication", keywords: ["auth", "token", "JWT", "API key"], source: "agent-14", minOccurrences: 1, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Endpoints", "Authentication"] },
    crossReferences: [{ reqId: "REQ-FEATURE", upstreamAgentId: "agent-05-prd", upstreamField: "features", description: "Must expose PRD features" }],
    styleChecks: [], domainRules: [],
  },

  "agent-15-styleguide": {
    agentId: "agent-15-styleguide", agentName: "Style Guide", version: "1.0",
    mustAddress: [
      { reqId: "REQ-COLOR", description: "Color palette", keywords: ["color", "palette", "hex", "RGB"], source: "agent-15", minOccurrences: 3, required: true },
      { reqId: "REQ-TYPOGRAPHY", description: "Typography", keywords: ["font", "typography", "heading", "body"], source: "agent-15", minOccurrences: 2, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Colors", "Typography"] },
    crossReferences: [], styleChecks: [], domainRules: [],
  },

  "agent-16-mockups": {
    agentId: "agent-16-mockups", agentName: "Mockup Generation", version: "1.0",
    mustAddress: [
      { reqId: "REQ-LAYOUT", description: "Layout descriptions", keywords: ["layout", "component", "element", "position"], source: "agent-16", minOccurrences: 5, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Layouts"] },
    crossReferences: [{ reqId: "REQ-WIREFRAME", upstreamAgentId: "agent-07-design", upstreamField: "wireframes", description: "Must match wireframes" }],
    styleChecks: [], domainRules: [],
  },

  "agent-17-flows": {
    agentId: "agent-17-flows", agentName: "UI Flows", version: "1.0",
    mustAddress: [
      { reqId: "REQ-FLOW-STEP", description: "Flow steps", keywords: ["step", "action", "screen", "transition"], source: "agent-17", minOccurrences: 5, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Flows"] },
    crossReferences: [{ reqId: "REQ-FLOW", upstreamAgentId: "agent-07-design", upstreamField: "user_flows", description: "Must match design flows" }],
    styleChecks: [], domainRules: [],
  },

  "agent-18-roadmap": {
    agentId: "agent-18-roadmap", agentName: "Roadmap", version: "1.0",
    mustAddress: [
      { reqId: "REQ-MILESTONE", description: "Milestones", keywords: ["milestone", "phase", "quarter", "release"], source: "agent-18", minOccurrences: 3, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Milestones"] },
    crossReferences: [{ reqId: "REQ-PHASE", upstreamAgentId: "agent-09-implementation", upstreamField: "phases", description: "Must align with implementation phases" }],
    styleChecks: [], domainRules: [],
  },

  "agent-19-gtm": {
    agentId: "agent-19-gtm", agentName: "Go-to-Market", version: "1.0",
    mustAddress: [
      { reqId: "REQ-CHANNEL", description: "Distribution channels", keywords: ["channel", "distribution", "marketing", "sales"], source: "agent-19", minOccurrences: 3, required: true },
      { reqId: "REQ-PRICING", description: "Pricing strategy", keywords: ["pricing", "subscription", "tier", "plan"], source: "agent-19", minOccurrences: 1, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Channels", "Pricing"] },
    crossReferences: [{ reqId: "REQ-PERSONA", upstreamAgentId: "agent-03-personas", upstreamField: "personas", description: "Must target defined personas" }],
    styleChecks: [], domainRules: [],
  },

  "agent-20-data": {
    agentId: "agent-20-data", agentName: "Synthetic Data", version: "1.0",
    mustAddress: [
      { reqId: "REQ-DATASET", description: "Synthetic datasets", keywords: ["dataset", "data", "record", "sample"], source: "agent-20", minOccurrences: 3, required: true },
    ],
    structure: { ...BASIC_STRUCTURE, mustHaveSections: ["Datasets"] },
    crossReferences: [{ reqId: "REQ-SCHEMA", upstreamAgentId: "agent-13-database", upstreamField: "schema", description: "Must match database schema" }],
    styleChecks: [], domainRules: [],
  },
};

// ============================================
// LOOKUP FUNCTIONS
// ============================================

/** Get contract by agent ID or alias */
export function getContract(agentId: string): ContractDefinition | undefined {
  return AGENT_CONTRACTS[agentId];
}

/** Alias for getContract (backward compat) */
export const getContractForAgent = getContract;

/** Get contract definition for a specific agent */
export function getContractDefinition(agentId: string): ContractDefinition | undefined {
  return AGENT_CONTRACTS[agentId];
}

/** Get all registered contracts */
export function getAllContracts(): ContractDefinition[] {
  return Object.values(AGENT_CONTRACTS);
}
