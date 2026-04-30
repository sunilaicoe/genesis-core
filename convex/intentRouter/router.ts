/**
 * @module intentRouter/router
 * @description Main Intent Router — classifies user intent and selects domain swarm
 * 
 * The Intent Router is the first agent that runs. It analyzes the user's
 * voice/text input and determines:
 * 1. Domain (software, healthcare, fintech, marketing, legal, research)
 * 2. Problem type (strategy, analysis, documentation, research, implementation)
 * 3. Confidence score (0-1)
 * 4. Extracted entities (product name, compliance, tech stack, etc.)
 * 5. Recommended agents and skills
 * 
 * Architecture: Dual-mode — fast regex patterns + LLM fallback
 * - If regex confidence > 0.7 → use regex result (fast, cheap)
 * - If regex confidence < 0.7 → use LLM classification (accurate, slower)
 */

import { action, query } from "../_generated/server";
import { v } from "convex/values";
import { extractEntities } from "./entities";
import { DOMAIN_CONFIGS, DOMAIN_PATTERNS } from "./domains";
import type {
  Domain,
  ProblemType,
  IntentClassification,
  ExtractedEntities,
} from "./types";

// ============================================
// CONFIDENCE THRESHOLD
// ============================================

const REGEX_CONFIDENCE_THRESHOLD = 0.7;
const FALLBACK_CONFIDENCE_THRESHOLD = 0.6;

// ============================================
// DOMAIN CLASSIFICATION (REGEX-BASED)
// ============================================

/**
 * Classify domain using keyword/phrase matching
 * Returns domain + confidence score
 */
export function classifyDomainRegex(
  text: string
): { domain: Domain; confidence: number } {
  const scores: Record<string, number> = {};

  for (const patterns of DOMAIN_PATTERNS) {
    let score = 0;
    const textLower = text.toLowerCase();

    // Keyword matching (weight: 1 each)
    for (const keyword of patterns.keywords) {
      if (textLower.includes(keyword.toLowerCase())) {
        score += 1;
      }
    }

    // Phrase matching (weight: 3 each — more specific)
    for (const phrase of patterns.phrases) {
      if (textLower.includes(phrase.toLowerCase())) {
        score += 3;
      }
    }

    // Compliance keyword matching (weight: 5 — very strong signal)
    for (const keyword of patterns.complianceKeywords) {
      if (textLower.includes(keyword.toLowerCase())) {
        score += 5;
      }
    }

    // Tech keyword matching (weight: 2)
    for (const keyword of patterns.techKeywords) {
      if (textLower.includes(keyword.toLowerCase())) {
        score += 2;
      }
    }

    scores[patterns.domain] = score;
  }

  // Normalize to 0-1 confidence
  const maxScore = Math.max(...Object.values(scores), 1);
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);

  // Find top domain
  let topDomain: Domain = "software";
  let topScore = 0;

  for (const [domain, score] of Object.entries(scores)) {
    if (score > topScore) {
      topScore = score;
      topDomain = domain as Domain;
    }
  }

  // Confidence = top score relative to total (how dominant is the top domain?)
  const confidence = totalScore > 0 ? topScore / totalScore : 0;

  return {
    domain: topDomain,
    confidence: Math.min(1, confidence),
  };
}

// ============================================
// PROBLEM TYPE CLASSIFICATION
// ============================================

/**
 * Classify problem type from user input
 */
export function classifyProblemType(text: string): ProblemType {
  const textLower = text.toLowerCase();

  const patterns: [RegExp, ProblemType][] = [
    [/\b(strategy|vision|mission|goal|objective|roadmap)\b/i, "strategy"],
    [/\b(analysis|analyze|evaluate|assess|compare|review)\b/i, "analysis"],
    [/\b(document|spec|requirement|brd|prd|write|draft)\b/i, "documentation"],
    [/\b(research|investigate|study|explore|survey|literature)\b/i, "research"],
    [/\b(implement|build|develop|code|create|deploy|launch)\b/i, "implementation"],
  ];

  for (const [pattern, type] of patterns) {
    if (pattern.test(textLower)) {
      return type;
    }
  }

  return "documentation"; // Default
}

// ============================================
// MAIN CLASSIFICATION FUNCTION
// ============================================

/**
 * Full intent classification — combines regex + entity extraction
 */
export function classifyIntent(
  transcript: string
): IntentClassification {
  // Step 1: Domain classification
  const { domain, confidence } = classifyDomainRegex(transcript);

  // Step 2: Problem type
  const problemType = classifyProblemType(transcript);

  // Step 3: Entity extraction
  const entities = extractEntities(transcript);

  // Step 4: Get domain config
  const config = DOMAIN_CONFIGS[domain] || DOMAIN_CONFIGS.software;

  // Step 5: Build result
  return {
    domain,
    problemType,
    confidence,
    entities,
    recommendedSwarm: config.name,
    requiredArtifacts: config.artifactTypes,
    suggestedSkills: config.skills,
  };
}

// ============================================
// CONVEX ACTIONS
// ============================================

/**
 * Intent Router Action — callable from frontend
 * Analyzes transcript and returns full intent classification
 */
export const analyzeIntent = action({
  args: {
    transcript: v.string(),
    contextId: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<IntentClassification> => {
    // Classify intent
    const classification = classifyIntent(args.transcript);

    // If confidence is low, use LLM fallback for better classification
    if (classification.confidence < FALLBACK_CONFIDENCE_THRESHOLD) {
      // TODO (Phase 2): Call LLM for domain classification when regex confidence is low.
      // Implementation plan:
      //   1. Send transcript to LLM with domain list + descriptions as system prompt
      //   2. Ask: "Classify this transcript into one of: software, healthcare, fintech, marketing, legal, research"
      //   3. Also extract problem type and entities
      //   4. Return structured IntentClassification
      // For now, default to software domain with lowered confidence
      console.warn(`[IntentRouter] Low confidence (${Math.round(classification.confidence * 100)}%) — defaulting to software. LLM fallback not yet implemented.`);
      const fallbackConfig = DOMAIN_CONFIGS.software;
      return {
        ...classification,
        domain: "software",
        confidence: FALLBACK_CONFIDENCE_THRESHOLD,
        recommendedSwarm: fallbackConfig.name,
        requiredArtifacts: fallbackConfig.artifactTypes,
        suggestedSkills: fallbackConfig.skills,
      };
    }

    return classification;
  },
});

/**
 * Query: Get domain configuration
 */
export const getDomainConfig = query({
  args: { domain: v.string() },
  handler: async (ctx, args) => {
    return DOMAIN_CONFIGS[args.domain] || null;
  },
});

/**
 * Query: List all domains
 */
export const listDomains = query({
  handler: async () => {
    return Object.values(DOMAIN_CONFIGS).map((config) => ({
      domain: config.domain,
      name: config.name,
      description: config.description,
      agentCount: config.agents.length,
      skillCount: config.skills.length,
    }));
  },
});
