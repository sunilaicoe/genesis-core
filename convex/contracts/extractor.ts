/**
 * @module contracts/extractor
 * @description Requirement Extractor — Deterministic requirement extraction
 * 
 * Extracts structured REQ-IDs from voice transcripts, problem statements,
 * and upstream agent outputs. Uses keyword-based pattern matching — no LLM.
 * 
 * @example
 * ```typescript
 * import { extractRequirements, mergeRequirements } from "./contracts";
 * 
 * // From transcript
 * const transcriptReqs = extractRequirements(voiceTranscript, "transcript");
 * 
 * // From contract definition
 * const contractReqs = extractFromContract(contract.mustAddress);
 * 
 * // Merge all sources
 * const allReqs = mergeRequirements(transcriptReqs, contractReqs);
 * ```
 */

/**
 * Requirement Extractor
 * Genesis Core — Contract-Gated Quality Protocol
 *
 * Extracts structured REQ-IDs from problem statements, transcripts,
 * and upstream agent outputs. Deterministic — no LLM involved.
 */

import type { Requirement } from "./types";

// ============================================
// REQUIREMENT ID GENERATOR
// ============================================

let reqCounter = 0;

/**
 * Generate a unique requirement ID
 */
function generateReqId(prefix: string = "REQ"): string {
  reqCounter++;
  return `${prefix}-${String(reqCounter).padStart(3, "0")}`;
}

/**
 * Reset counter (for new workflows)
 */
export function resetReqCounter(): void {
  reqCounter = 0;
}

// ============================================
// KEYWORD-BASED EXTRACTION
// ============================================

/** Domain keyword patterns for requirement detection */
const DOMAIN_PATTERNS: Record<
  string,
  { keywords: string[]; category: string }
> = {
  authentication: {
    keywords: [
      "auth", "login", "jwt", "token", "oauth", "sso", "password",
      "session", "credential", "2fa", "mfa",
    ],
    category: "SECURITY",
  },
  database: {
    keywords: [
      "database", "db", "sql", "postgres", "mysql", "mongodb", "schema",
      "table", "migration", "orm", "query", "index",
    ],
    category: "DATA",
  },
  api: {
    keywords: [
      "api", "rest", "graphql", "endpoint", "route", "handler",
      "request", "response", "webhook", "grpc",
    ],
    category: "API",
  },
  frontend: {
    keywords: [
      "ui", "ux", "frontend", "react", "component", "page", "form",
      "button", "modal", "dashboard", "responsive", "mobile",
    ],
    category: "UI",
  },
  security: {
    keywords: [
      "security", "encryption", "hash", "ssl", "tls", "cors", "csrf",
      "xss", "sanitiz", "validate", "permission", "role", "access",
    ],
    category: "SECURITY",
  },
  performance: {
    keywords: [
      "performance", "speed", "latency", "cache", "cdn", "optimize",
      "lazy", "load", "bundle", "compress", "throttle",
    ],
    category: "NONFUNC",
  },
  testing: {
    keywords: [
      "test", "spec", "unit", "integration", "e2e", "coverage",
      "mock", "stub", "assertion", "qa",
    ],
    category: "QUALITY",
  },
  deployment: {
    keywords: [
      "deploy", "ci", "cd", "docker", "kubernetes", "aws", "azure",
      "gcp", "vercel", "netlify", "pipeline", "environment",
    ],
    category: "OPS",
  },
  compliance: {
    keywords: [
      "gdpr", "hipaa", "soc2", "iso", "compliance", "audit",
      "regulation", "policy", "consent", "privacy",
    ],
    category: "COMPLIANCE",
  },
  integration: {
    keywords: [
      "integration", "connect", "sync", "import", "export", "webhook",
      "third-party", "external", "plugin", "extension",
    ],
    category: "INTEGRATION",
  },
  product: {
    keywords: [
      "vision", "mission", "goal", "strategy", "objective", "roadmap",
      "product", "feature", "requirement", "stakeholder", "user story",
    ],
    category: "PRODUCT",
  },
};

// ============================================
// EXTRACT FROM TRANSCRIPT
// ============================================

/**
 * Extract requirements from a voice transcript or problem statement.
 *
 * Scans for domain keywords and generates structured REQ-IDs.
 * This is deterministic — same input always produces same output.
 */
export function extractRequirements(
  transcript: string,
  source: string = "transcript"
): Requirement[] {
  const requirements: Requirement[] = [];
  const transcriptLower = transcript.toLowerCase();
  const seen = new Set<string>();

  for (const [domain, pattern] of Object.entries(DOMAIN_PATTERNS)) {
    const matchedKeywords = pattern.keywords.filter((kw) =>
      transcriptLower.includes(kw)
    );

    if (matchedKeywords.length >= 2) {
      // At least 2 keywords match → this is a real requirement
      const reqId = generateReqId(pattern.category);

      if (!seen.has(domain)) {
        seen.add(domain);
        requirements.push({
          reqId,
          description: `Requirement for ${domain} (${pattern.category})`,
          keywords: matchedKeywords,
          source,
        });
      }
    }
  }

  return requirements;
}

// ============================================
// EXTRACT FROM AGENT OUTPUT
// ============================================

/**
 * Extract requirements that an agent output should address.
 * Reads the agent's contract definition and returns the must-address list.
 */
export function extractFromContract(
  contractMustAddress: Array<{
    reqId: string;
    description: string;
    keywords: string[];
  }>
): Requirement[] {
  return contractMustAddress.map((ca) => ({
    reqId: ca.reqId,
    description: ca.description,
    keywords: ca.keywords,
    source: "contract",
  }));
}

// ============================================
// MERGE REQUIREMENTS
// ============================================

/**
 * Merge requirements from multiple sources (transcript + upstream + contract).
 * Deduplicates by reqId, keeping the first occurrence.
 */
export function mergeRequirements(
  ...sources: Requirement[][]
): Requirement[] {
  const merged: Requirement[] = [];
  const seen = new Set<string>();

  for (const source of sources) {
    for (const req of source) {
      if (!seen.has(req.reqId)) {
        seen.add(req.reqId);
        merged.push(req);
      }
    }
  }

  return merged;
}
