/**
 * convex/lib/constants.ts
 *
 * Single source of truth for agent/artifact mappings shared across
 * convex/actions.ts, convex/workflows.ts, and any future consumers.
 */

// ── Document titles (human-readable) ─────────────────────────────────────────

export const DOCUMENT_TITLES: Record<string, string> = {
  vision: "Vision & Strategy",
  personas: "User Personas",
  roadmap: "Product Roadmap",
  gtm: "GTM Strategy",
  useCases: "Strategic Use Cases",
  uiFlows: "UI Flows & Navigation",
  syntheticData: "Synthetic Data Schema",
  prd: "Product Requirements Document",
  techArchitecture: "Technical Architecture",
  databaseDesign: "Database Design",
  apiDesign: "API Specifications",
  securitySpec: "Security Specification",
  testingStrategy: "Testing Strategy",
  devops: "DevOps & Infrastructure",
  mockup: "Interactive Mockup",
  styleGuide: "Brand Style Guide",
  brd: "Business Requirements Document",
  functionalRequirements: "Functional Requirements",
  bom: "Bill of Materials",
  implementationPlan: "Implementation Plan",
};

// ── Artifact type → agent ID ──────────────────────────────────────────────────

export const ARTIFACT_TYPE_TO_AGENT_ID: Record<string, string> = {
  vision: "agent-01-vision",
  personas: "agent-02-personas",
  useCases: "agent-03-useCases",
  roadmap: "agent-04-roadmap",
  gtm: "agent-05-gtm",
  uiFlows: "agent-06-uiFlows",
  syntheticData: "agent-07-syntheticData",
  prd: "agent-08-prd",
  techArchitecture: "agent-09-techArchitecture",
  databaseDesign: "agent-10-databaseDesign",
  apiDesign: "agent-11-apiDesign",
  securitySpec: "agent-12-securitySpec",
  devops: "agent-13-devops",
  testingStrategy: "agent-14-testingStrategy",
  mockup: "agent-15-mockup",
  styleGuide: "agent-16-styleGuide",
  brd: "agent-17-brd",
  functionalRequirements: "agent-18-functionalRequirements",
  bom: "agent-19-bom",
  implementationPlan: "agent-20-implementationPlan",
};

// ── Agent ID → artifact type (derived, do not edit manually) ─────────────────

export const AGENT_ID_TO_ARTIFACT_TYPE: Record<string, string> =
  Object.fromEntries(
    Object.entries(ARTIFACT_TYPE_TO_AGENT_ID).map(([type, agentId]) => [
      agentId,
      type,
    ]),
  );

// ── Extra context artifacts injected for specific agents ──────────────────────
// These broaden the context without adding hard dependency edges in the queue.

export const EXTRA_CONTEXT_ARTIFACTS_BY_AGENT: Record<string, string[]> = {
  "agent-11-apiDesign": [
    "prd",
    "functionalRequirements",
    "techArchitecture",
    "databaseDesign",
  ],
  "agent-15-mockup": [
    "vision",
    "useCases",
    "brd",
    "functionalRequirements",
    "prd",
    "uiFlows",
    "personas",
    "syntheticData",
  ],
};
