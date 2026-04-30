/**
 * @module intentRouter/types
 * @description Type definitions for the Intent Router system
 * 
 * The Intent Router classifies user intent from voice/text input and
 * determines which domain, agents, and skills to use for a workflow.
 */

/** Supported domains */
export type Domain =
  | "software"
  | "healthcare"
  | "fintech"
  | "marketing"
  | "legal"
  | "research"
  | "custom";

/** Problem type classification */
export type ProblemType =
  | "strategy"
  | "analysis"
  | "documentation"
  | "research"
  | "implementation";

/** Entity extracted from user input */
export interface ExtractedEntities {
  productName?: string;
  targetAudience?: string;
  constraints?: string[];
  compliance?: string[];
  cloudProvider?: "aws" | "gcp" | "azure" | "oracle" | "multi-cloud";
  techStack?: string[];
  integrations?: string[];
  scale?: {
    users?: number;
    requestsPerSecond?: number;
    dataVolume?: string;
  };
}

/** Full intent classification result */
export interface IntentClassification {
  domain: Domain;
  problemType: ProblemType;
  confidence: number; // 0-1
  entities: ExtractedEntities;
  recommendedSwarm: string;
  requiredArtifacts: string[];
  suggestedSkills: string[];
}

/** Domain configuration with required agents and skills */
export interface DomainConfig {
  domain: Domain;
  name: string;
  description: string;
  agents: DomainAgent[];
  skills: string[];
  complianceStandards: string[];
  artifactTypes: string[];
}

/** Agent within a domain swarm */
export interface DomainAgent {
  agentId: string;
  name: string;
  phase: number;
  dependencies: string[];
  model: string;
  required: boolean;
  /** Unique key for this agent's output (e.g. "vision_statement", "use_cases") */
  outputKey: string;
  /** Artifact type this agent produces (e.g. "vision", "brd", "architecture") */
  artifactType: string;
}

/** Keyword patterns for domain detection */
export interface DomainPatterns {
  domain: Domain;
  keywords: string[];
  phrases: string[];
  complianceKeywords: string[];
  techKeywords: string[];
}
