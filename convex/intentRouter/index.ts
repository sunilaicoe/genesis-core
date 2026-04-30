/**
 * @module intentRouter
 * @description Intent Router — the brain of Genesis Core
 * 
 * Classifies user intent from voice/text input and determines:
 * - Which domain to use (software, healthcare, fintech, etc.)
 * - Which agents to select (dynamic swarm composition)
 * - Which skills to load (domain-specific + compliance)
 * - What entities to extract (product name, tech stack, compliance)
 * 
 * Usage:
 * ```typescript
 * import { classifyIntent, analyzeIntent } from "./intentRouter";
 * 
 * // Server-side (fast, no LLM)
 * const intent = classifyIntent("Build a HIPAA-compliant patient portal");
 * // → { domain: "healthcare", confidence: 0.85, compliance: ["HIPAA"] }
 * 
 * // Action (callable from frontend)
 * const result = await analyzeIntent({ transcript: "..." });
 * ```
 */

export { classifyIntent, classifyDomainRegex, classifyProblemType } from "./router";
export { analyzeIntent, getDomainConfig, listDomains } from "./router";
export { extractEntities } from "./entities";
export { DOMAIN_CONFIGS, DOMAIN_PATTERNS } from "./domains";
export type {
  Domain,
  ProblemType,
  IntentClassification,
  ExtractedEntities,
  DomainConfig,
  DomainAgent,
} from "./types";
