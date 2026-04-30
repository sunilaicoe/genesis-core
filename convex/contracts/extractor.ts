/**
 * @module contracts/extractor
 * @description Requirement Extractor — deterministic extraction from input
 *
 * Extracts requirements from conversation transcripts using keyword matching.
 * No LLM involved — purely pattern-based extraction.
 */

import type { Requirement } from "./types";

// ============================================
// REQUIREMENT EXTRACTION
// ============================================

let reqCounter = 0;

/**
 * Reset the requirement counter (for testing)
 */
export function resetReqCounter(): void {
  reqCounter = 0;
}

/**
 * Extract requirements from input text.
 * Uses domain-specific keyword patterns to identify requirements.
 */
export function extractRequirements(
  input: string,
  source: string = "input"
): Requirement[] {
  const requirements: Requirement[] = [];
  const inputLower = input.toLowerCase();

  // Domain keyword patterns
  const domainPatterns: Record<string, { keywords: string[]; category: string }> = {
    authentication: {
      keywords: ["auth", "login", "password", "token", "session", "oauth", "jwt", "credential"],
      category: "SECURITY",
    },
    database: {
      keywords: ["database", "db", "sql", "query", "table", "schema", "migration", "index"],
      category: "DATA",
    },
    api: {
      keywords: ["api", "endpoint", "rest", "graphql", "request", "response", "route", "handler"],
      category: "API",
    },
    frontend: {
      keywords: ["ui", "ux", "component", "page", "layout", "design", "responsive", "interface"],
      category: "UI",
    },
    security: {
      keywords: ["security", "encrypt", "hash", "sanitize", "validate", "xss", "csrf", "cors"],
      category: "SECURITY",
    },
    performance: {
      keywords: ["performance", "cache", "optimize", "speed", "latency", "throughput", "load"],
      category: "PERFORMANCE",
    },
    testing: {
      keywords: ["test", "spec", "coverage", "unit", "integration", "e2e", "mock", "assertion"],
      category: "QUALITY",
    },
    deployment: {
      keywords: ["deploy", "ci", "cd", "docker", "kubernetes", "pipeline", "release", "build"],
      category: "OPS",
    },
    compliance: {
      keywords: ["compliance", "gdpr", "hipaa", "regulation", "audit", "policy", "consent"],
      category: "COMPLIANCE",
    },
    integration: {
      keywords: ["integration", "connect", "sync", "import", "export", "webhook", "third-party"],
      category: "INTEGRATION",
    },
    product: {
      keywords: ["product", "vision", "mission", "strategy", "roadmap", "goal", "objective", "stakeholder", "customer", "market"],
      category: "PRODUCT",
    },
  };

  for (const [domain, config] of Object.entries(domainPatterns)) {
    const matchedKeywords = config.keywords.filter((kw) => inputLower.includes(kw));
    if (matchedKeywords.length >= 1) {
      reqCounter++;
      requirements.push({
        reqId: `REQ-${String(reqCounter).padStart(3, "0")}`,
        description: `${config.category}: ${domain} requirements detected (${matchedKeywords.join(", ")})`,
        keywords: matchedKeywords,
        source,
      });
    }
  }

  return requirements;
}

/**
 * Merge requirements from multiple sources, deduplicating by reqId.
 * First occurrence wins when duplicates are found.
 */
export function mergeRequirements(
  ...requirementSets: Requirement[][]
): Requirement[] {
  const merged: Requirement[] = [];
  const seen = new Set<string>();

  for (const reqs of requirementSets) {
    for (const req of reqs) {
      if (!seen.has(req.reqId)) {
        seen.add(req.reqId);
        merged.push(req);
      }
    }
  }

  return merged;
}
