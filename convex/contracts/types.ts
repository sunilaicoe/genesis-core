/**
 * @module contracts/types
 * @description Contract Verification — Type definitions
 *
 * Five verification layers:
 * A. Structural — Required sections, section count, word count
 * B. Content — Keyword matching per requirement
 * C. Cross-Reference — Upstream agent output references
 * D. Style — No placeholders, markdown structure, format
 * E. Domain — Domain-specific rules (healthcare, fintech, etc.)
 */

// ============================================
// REQUIREMENT TYPES
// ============================================

/** A requirement extracted from input or defined in a contract */
export interface Requirement {
  reqId: string;
  description: string;
  keywords: string[];
  source: string;
  minOccurrences?: number;
  required?: boolean;
}

// ============================================
// CONTRACT DEFINITION
// ============================================

/** Full contract definition for an agent */
export interface ContractDefinition {
  agentId: string;
  agentName: string;
  version?: string;
  mustAddress: Requirement[];
  structure: StructureCheck;
  crossReferences: CrossReferenceCheck[];
  styleChecks: StyleCheck[];
  domainRules?: DomainRule[];
}

export interface StructureCheck {
  mustHaveSections: string[];
  minSections: number;
  maxSections: number;
  minWords: number;
  maxWords: number;
  minParagraphs?: number;
  requiredHeadings?: string[];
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
  validate: (output: string) => { passed: boolean; detail: string };
}

export interface DomainRule {
  domain: string;
  rules: string[];
  requiredKeywords: string[];
  forbiddenPatterns: string[];
}

// ============================================
// VERIFICATION RESULT
// ============================================

/** Full contract verification result */
export interface ContractResult {
  agentId: string;
  status: "PASS" | "FAIL";
  score: number; // 0-100
  retryCount: number;
  checks: CheckResult[];
  traceability: TraceabilityEntry[];
  failures: string[];
  selfHealAttempted: boolean;
  selfHealResult?: string;
  timestamp: number;
}

/** A single check result */
export interface CheckResult {
  checkName: string;
  category: "structural" | "content" | "cross-reference" | "style" | "domain";
  status: "PASS" | "FAIL" | "WARN";
  detail: string;
  reqId?: string;
  expected?: string;
  actual?: string;
}

/** Traceability entry mapping requirement to artifact section */
export interface TraceabilityEntry {
  reqId: string;
  artifactSection: string;
  sourceAgent: string;
  status: string;
}

// ============================================
// RETRY
// ============================================

export interface ContractRetryState {
  attempt: number;
  maxAttempts: number;
  feedback: string[];
  lastFailure: string;
  escalatedToHuman: boolean;
}
