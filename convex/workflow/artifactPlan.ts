/**
 * @module workflow/artifactPlan
 * @description Artifact Planning — maps domain agents to document categories
 *
 * Before DAG execution, the system generates an Artifact Plan showing the user:
 * - Required documents (always produced, core pipeline)
 * - Suggested documents (recommended based on domain + problem type)
 * - Reference documents (optional, supporting material)
 *
 * The user can select which documents they want, and the DAG is filtered
 * to only execute agents for selected artifacts.
 */

import type { IntentClassification } from "../intentRouter/types";
import type { DomainAgent, DomainConfig } from "../intentRouter/types";

// ============================================
// TYPES
// ============================================

export type ArtifactCategory = "required" | "suggested" | "reference";

export interface ArtifactOption {
  /** Unique artifact key (matches agent's outputKey) */
  artifactKey: string;
  /** Human-readable document name */
  documentName: string;
  /** Category: required / suggested / reference */
  category: ArtifactCategory;
  /** Which agent produces this artifact */
  agentId: string;
  agentName: string;
  /** Brief description of what this document contains */
  description: string;
  /** Estimated time to produce (seconds) */
  estimatedDuration: number;
  /** Whether this artifact is selected by default */
  selectedByDefault: boolean;
  /** Dependencies — artifacts that must be produced first */
  dependsOn: string[];
}

export interface ArtifactPlan {
  /** Unique plan ID */
  planId: string;
  /** Domain */
  domain: string;
  /** Problem type detected */
  problemType: string;
  /** Intent confidence */
  confidence: number;
  /** All artifact options organized by category */
  required: ArtifactOption[];
  suggested: ArtifactOption[];
  reference: ArtifactOption[];
  /** Total estimated duration for selected artifacts */
  estimatedTotalDuration: number;
  /** Summary text for the user */
  summary: string;
}

// ============================================
// ARTIFACT DESCRIPTIONS (domain-agnostic)
// ============================================

const ARTIFACT_DESCRIPTIONS: Record<string, { name: string; desc: string }> = {
  vision_statement: { name: "Vision & Strategy", desc: "Product vision, mission statement, and strategic direction" },
  use_cases: { name: "Use Cases", desc: "Functional use cases with actors, flows, and acceptance criteria" },
  user_personas: { name: "User Personas", desc: "Target user profiles with demographics, goals, and pain points" },
  business_requirements: { name: "Business Requirements (BRD)", desc: "Business-level requirements with success metrics and KPIs" },
  product_requirements: { name: "Product Requirements (PRD)", desc: "Detailed product requirements with user stories and acceptance criteria" },
  system_architecture: { name: "System Architecture", desc: "Technical architecture with components, data flow, and integration points" },
  ui_design: { name: "UI/UX Design", desc: "Interface design guidelines, wireframe specifications, and UX patterns" },
  bill_of_materials: { name: "Bill of Materials", desc: "Technology stack, tools, services, and cost estimates" },
  implementation_plan: { name: "Implementation Plan", desc: "Phased execution plan with timelines, milestones, and resource allocation" },
  test_cases: { name: "Test Cases", desc: "Test scenarios with steps, expected results, and coverage matrix" },
  security_spec: { name: "Security Specification", desc: "Security requirements, threat model, and compliance measures" },
  devops_spec: { name: "DevOps Specification", desc: "CI/CD pipeline, deployment strategy, and infrastructure as code" },
  database_design: { name: "Database Design", desc: "Schema design, entity relationships, and migration strategy" },
  api_design: { name: "API Design", desc: "API endpoints, request/response schemas, and authentication flows" },
  style_guide: { name: "Style Guide", desc: "Design system with colors, typography, components, and patterns" },
  mockups: { name: "Mockups", desc: "High-fidelity UI mockups for key screens and interactions" },
  ui_flows: { name: "UI Flows", desc: "User journey maps and screen flow diagrams" },
  risk_assessment: { name: "Risk Assessment", desc: "Risk identification, impact analysis, and mitigation strategies" },
  competitive_analysis: { name: "Competitive Analysis", desc: "Market competitors, feature comparison, and positioning strategy" },
  market_validation: { name: "Market Validation", desc: "Market size, target segment validation, and demand indicators" },
  launch_checklist: { name: "Launch Checklist", desc: "Pre-launch verification items, deployment steps, and rollback plan" },
  // Domain-specific
  hipaa_compliance: { name: "HIPAA Compliance", desc: "HIPAA compliance checklist, PHI handling, and security measures" },
  clinical_workflows: { name: "Clinical Workflows", desc: "Clinical process flows with regulatory touchpoints" },
  patient_journey: { name: "Patient Journey Map", desc: "End-to-end patient experience with touchpoints and pain points" },
  clinical_data_model: { name: "Clinical Data Model", desc: "Healthcare data schema with FHIR compliance and terminology mappings" },
  regulatory_roadmap: { name: "Regulatory Roadmap", desc: "FDA/CE regulatory pathway with milestones and submission timeline" },
  clinical_validation: { name: "Clinical Validation Plan", desc: "Clinical trial design, endpoints, and statistical analysis plan" },
  pci_dss_compliance: { name: "PCI-DSS Compliance", desc: "Payment card compliance requirements and security controls" },
  financial_model: { name: "Financial Model", desc: "Revenue projections, cost structure, and unit economics" },
  compliance_framework: { name: "Compliance Framework", desc: "Regulatory compliance matrix with control mappings" },
  payment_flows: { name: "Payment Flows", desc: "Payment processing flows with settlement and reconciliation" },
  risk_scoring: { name: "Risk Scoring Model", desc: "Credit/default risk scoring with feature importance and thresholds" },
  market_research: { name: "Market Research", desc: "Industry analysis, TAM/SAM/SOM, and market positioning" },
  brand_strategy: { name: "Brand Strategy", desc: "Brand positioning, messaging framework, and visual identity" },
  campaign_plan: { name: "Campaign Plan", desc: "Multi-channel campaign strategy with budget allocation and timeline" },
  content_strategy: { name: "Content Strategy", desc: "Content calendar, themes, formats, and distribution plan" },
  audience_analysis: { name: "Audience Analysis", desc: "Target audience segmentation with psychographics and behavior" },
  creative_brief: { name: "Creative Brief", desc: "Creative direction, key messages, and visual guidelines" },
  gtm: { name: "Go-to-Market Strategy", desc: "Launch strategy with channels, pricing, and distribution plan" },
  analytics_framework: { name: "Analytics Framework", desc: "KPI dashboard, attribution model, and measurement plan" },
  roadmap: { name: "Product Roadmap", desc: "Feature prioritization with timeline and resource allocation" },
  legal_research: { name: "Legal Research", desc: "Case law research, precedent analysis, and legal opinion" },
  contract_draft: { name: "Contract Draft", desc: "Legal document draft with clauses, terms, and conditions" },
  compliance_check: { name: "Compliance Check", desc: "Regulatory compliance verification and gap analysis" },
  legal_intake: { name: "Legal Intake Summary", desc: "Legal matter intake with parties, claims, and jurisdiction" },
  citations: { name: "Citations & References", desc: "Legal citations, statute references, and authority mapping" },
  search_results: { name: "Search Results", desc: "Database and literature search results with relevance scoring" },
  data_analysis: { name: "Data Analysis", desc: "Statistical analysis with findings and visualizations" },
  synthesis: { name: "Synthesis & Insights", desc: "Cross-source synthesis with key findings and implications" },
  research_report: { name: "Research Report", desc: "Comprehensive research report with methodology and conclusions" },
  recommendation: { name: "Recommendations", desc: "Actionable recommendations based on research findings" },
  synthetic_data: { name: "Synthetic Data", desc: "Synthetic dataset generation with schema and sample records" },
  query_plan: { name: "Query Plan", desc: "Search strategy with query terms and filtering criteria" },
  document_analysis: { name: "Document Analysis", desc: "Document parsing, key extraction, and structural analysis" },
};

// ============================================
// CATEGORIZATION LOGIC
// ============================================

/**
 * Categorize an agent's artifact based on domain, phase, and required flag.
 *
 * Rules:
 * - Phase 1-3 agents (foundational) → "required" if agent.required = true
 * - Phase 4-6 agents that are required → "suggested"
 * - Phase 4-6 agents that are optional → "reference" (unless promoted)
 * - Domain-based promotions: each domain has key optional artifacts that become "suggested"
 * - Problem-type promotions: based on actual ProblemType values from Intent Router
 */
function categorizeArtifact(
  agent: DomainAgent,
  domain: string,
  problemType: string
): ArtifactCategory {
  // Core foundational agents are always required
  if (agent.phase <= 3 && agent.required) {
    return "required";
  }

  // Required agents in later phases are "suggested" (strongly recommended)
  if (agent.required) {
    return "suggested";
  }

  const artifactType = agent.outputKey || agent.agentId;

  // Domain-based promotions: each domain has key optional artifacts that
  // should be elevated from "reference" to "suggested"
  const domainPromotions: Record<string, string[]> = {
    software: ["security_spec", "devops_spec", "database_design", "api_design", "bill_of_materials"],
    healthcare: ["hipaa_compliance", "clinical_workflows", "clinical_data_model", "regulatory_roadmap"],
    fintech: ["pci_dss_compliance", "financial_model", "risk_scoring", "payment_flows"],
    marketing: ["brand_strategy", "campaign_plan", "content_strategy", "audience_analysis"],
    legal: ["legal_research", "contract_draft", "compliance_check"],
    research: ["data_analysis", "synthesis", "research_report", "query_plan"],
  };

  // Problem-type promotions: based on actual ProblemType values from Intent Router
  // (strategy | analysis | documentation | research | implementation)
  const problemPromotions: Record<string, string[]> = {
    strategy: ["competitive_analysis", "market_validation", "roadmap", "gtm"],
    analysis: ["risk_assessment", "data_analysis", "synthesis"],
    documentation: ["security_spec", "compliance_check", "style_guide"],
    research: ["search_results", "synthetic_data", "query_plan", "data_analysis"],
    implementation: ["test_cases", "implementation_plan", "devops_spec"],
  };

  const promotedByDomain = domainPromotions[domain] || [];
  const promotedByProblem = problemPromotions[problemType] || [];

  if (promotedByDomain.includes(artifactType) || promotedByProblem.includes(artifactType)) {
    return "suggested";
  }

  return "reference";
}

// ============================================
// CREATE ARTIFACT PLAN
// ============================================

/**
 * Generate an artifact plan from the domain config and intent classification.
 * Returns categorized document options for the user to select from.
 */
export function createArtifactPlan(
  domainConfig: DomainConfig,
  intent: IntentClassification
): ArtifactPlan {
  const planId = `plan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const required: ArtifactOption[] = [];
  const suggested: ArtifactOption[] = [];
  const reference: ArtifactOption[] = [];

  let totalDuration = 0;

  // Build a map from agentId → artifactKey for dependency resolution
  const agentIdToArtifactKey = new Map<string, string>();
  for (const agent of domainConfig.agents) {
    agentIdToArtifactKey.set(agent.agentId, agent.outputKey || agent.agentId);
  }

  for (const agent of domainConfig.agents) {
    const artifactKey = agent.outputKey || agent.agentId;
    const category = categorizeArtifact(agent, domainConfig.domain, intent.problemType);
    const info = ARTIFACT_DESCRIPTIONS[artifactKey] || {
      name: agent.name,
      desc: `Generated by ${agent.name}`,
    };

    // Convert dependsOn from agentId to artifactKey so frontend can match
    const dependsOnKeys = agent.dependencies
      .map(depId => agentIdToArtifactKey.get(depId))
      .filter((key): key is string => key !== undefined);

    const option: ArtifactOption = {
      artifactKey,
      documentName: info.name,
      category,
      agentId: agent.agentId,
      agentName: agent.name,
      description: info.desc,
      estimatedDuration: (agent as any).estimatedDuration || 30,
      selectedByDefault: category !== "reference",
      dependsOn: dependsOnKeys,
    };

    switch (category) {
      case "required":
        required.push(option);
        totalDuration += option.estimatedDuration;
        break;
      case "suggested":
        suggested.push(option);
        totalDuration += option.estimatedDuration;
        break;
      case "reference":
        reference.push(option);
        break;
    }
  }

  const summary = generateSummary(domainConfig.domain, intent, required, suggested, reference, totalDuration);

  return {
    planId,
    domain: domainConfig.domain,
    problemType: intent.problemType,
    confidence: intent.confidence,
    required,
    suggested,
    reference,
    estimatedTotalDuration: totalDuration,
    summary,
  };
}

/**
 * Generate a human-readable summary of the artifact plan
 */
function generateSummary(
  domain: string,
  intent: IntentClassification,
  required: ArtifactOption[],
  suggested: ArtifactOption[],
  reference: ArtifactOption[],
  totalDuration: number
): string {
  const domainNames: Record<string, string> = {
    software: "Product Development",
    healthcare: "Healthcare & Life Sciences",
    fintech: "Financial Technology",
    marketing: "Marketing & Growth",
    legal: "Legal & Compliance",
    research: "Research & Analysis",
  };

  const mins = Math.ceil(totalDuration / 60);
  const domainLabel = domainNames[domain] || domain;

  let summary = `${domainLabel} — ${intent.problemType || "General"} Analysis\n\n`;
  summary += `We'll produce ${required.length} required and ${suggested.length} suggested documents`;
  if (reference.length > 0) {
    summary += `, with ${reference.length} optional documents available`;
  }
  summary += `. Estimated time: ~${mins} minutes.\n\n`;
  summary += `REQUIRED (${required.length}):\n`;
  for (const r of required) {
    summary += `  * ${r.documentName} — ${r.description}\n`;
  }
  if (suggested.length > 0) {
    summary += `\nSUGGESTED (${suggested.length}):\n`;
    for (const s of suggested) {
      summary += `  * ${s.documentName} — ${s.description}\n`;
    }
  }
  if (reference.length > 0) {
    summary += `\nAVAILABLE (${reference.length}):\n`;
    for (const r of reference) {
      summary += `  * ${r.documentName} — ${r.description}\n`;
    }
  }

  return summary;
}

/**
 * Filter domain agents based on user's selected artifacts.
 * Returns only the agents needed to produce the selected documents.
 */
export function filterAgentsBySelection(
  agents: DomainAgent[],
  selectedArtifactKeys: string[]
): DomainAgent[] {
  const selectedSet = new Set(selectedArtifactKeys);

  // Map agent outputKey to agent
  const agentByKey = new Map<string, DomainAgent>();
  for (const agent of agents) {
    const key = agent.outputKey || agent.agentId;
    agentByKey.set(key, agent);
  }

  // Start with directly selected agents
  const neededAgentIds = new Set<string>();
  for (const key of selectedArtifactKeys) {
    const agent = agentByKey.get(key);
    if (agent) {
      neededAgentIds.add(agent.agentId);
    }
  }

  // Walk dependencies — if an agent is selected, its deps must also be included
  // (up to 10 iterations to handle deep chains)
  for (let i = 0; i < 10; i++) {
    let changed = false;
    for (const agentId of Array.from(neededAgentIds)) {
      const agent = agents.find(a => a.agentId === agentId);
      if (agent) {
        for (const dep of agent.dependencies) {
          if (!neededAgentIds.has(dep)) {
            neededAgentIds.add(dep);
            changed = true;
          }
        }
      }
    }
    if (!changed) break;
  }

  // Return agents in the same order, filtered to needed ones
  return agents.filter(a => neededAgentIds.has(a.agentId));
}
