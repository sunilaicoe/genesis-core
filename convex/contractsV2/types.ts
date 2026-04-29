/**
 * @module contractsV2/types
 * @description Contract Verification V2 — Type definitions
 */

export interface ContractDefinitionV2 {
  agentId: string;
  agentName: string;
  version: string;
  mustAddress: RequirementCheck[];
  structure: StructureCheck;
  crossReferences: CrossReferenceCheck[];
  styleChecks: StyleCheck[];
  domainRules: DomainRule[];
}

export interface RequirementCheck {
  reqId: string;
  description: string;
  keywords: string[];
  minOccurrences: number;
  required: boolean;
}

export interface StructureCheck {
  mustHaveSections: string[];
  minSections: number;
  maxSections: number;
  minWords: number;
  maxWords: number;
  minParagraphs: number;
  requiredHeadings: string[];
}

export interface CrossReferenceCheck {
  reqId: string;
  upstreamAgentId: string;
  upstreamField: string;
  description: string;
}

export interface StyleCheck {
  name: string;
  description: string;
  pattern?: RegExp;
  validate: (output: string) => { passed: boolean; detail: string };
}

export interface DomainRule {
  domain: string;
  rules: string[];
  requiredKeywords: string[];
  forbiddenPatterns: string[];
}

export interface ContractResultV2 {
  agentId: string;
  status: "PASS" | "FAIL";
  score: number; // 0-100
  retryCount: number;
  checks: CheckResultV2[];
  traceability: TraceabilityEntry[];
  failures: string[];
  selfHealAttempted: boolean;
  selfHealResult?: string;
  timestamp: number;
}

export interface CheckResultV2 {
  checkName: string;
  category: "structural" | "content" | "cross-reference" | "style" | "domain";
  status: "PASS" | "FAIL" | "WARN";
  detail: string;
  reqId?: string;
}

export interface TraceabilityEntry {
  reqId: string;
  artifactSection: string;
  sourceAgent: string;
  status: string;
}

export interface ContractRetryState {
  attempt: number;
  maxAttempts: number;
  feedback: string[];
  lastFailure: string;
  escalatedToHuman: boolean;
}
