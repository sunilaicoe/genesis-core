/**
 * Contract Verification Types
 * Genesis Core — Contract-Gated Quality Protocol
 */

/** A single requirement extracted from input */
export interface Requirement {
  reqId: string;
  description: string;
  keywords: string[];
  source: string; // Which upstream agent or input produced this
}

/** A contract check result for a single requirement */
export interface CheckResult {
  reqId: string;
  checkName: string;
  expected: string;
  actual: string;
  status: "PASS" | "FAIL";
  detail: string;
}

/** Traceability entry mapping REQ-ID to artefact section */
export interface TraceabilityEntry {
  reqId: string;
  artefactSection: string;
  sourceAgent: string;
  status: string;
}

/** Full contract verification result */
export interface ContractResult {
  agentId: string;
  status: "PASS" | "FAIL";
  retryCount: number;
  checks: CheckResult[];
  traceability: TraceabilityEntry[];
  failures: string[]; // Human-readable failure summaries for retry feedback
  timestamp: number;
}

/** Structural check definition */
export interface StructuralCheck {
  name: string;
  description: string;
  validate: (output: string) => { passed: boolean; detail: string };
}

/** Content check definition */
export interface ContentCheck {
  reqId: string;
  keywords: string[];
  description: string;
  minMatches: number;
}

/** Cross-reference check definition */
export interface CrossReferenceCheck {
  reqId: string;
  upstreamAgentId: string;
  upstreamField: string;
  description: string;
}

/** Style check definition */
export interface StyleCheck {
  name: string;
  description: string;
  validate: (output: string) => { passed: boolean; detail: string };
}

/** Full contract definition for an agent */
export interface ContractDefinition {
  agentId: string;
  agentName: string;
  mustAddress: ContentCheck[];
  structure: {
    mustHaveSections: string[];
    minSections: number;
    maxSections: number;
    minWords: number;
    maxWords: number;
  };
  crossReferences: CrossReferenceCheck[];
  styleChecks: StyleCheck[];
}
