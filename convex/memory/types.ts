/**
 * @module memory/types
 * @description Agent Memory System — Type definitions
 * 
 * Four memory types:
 * - Session: learnings from a single workflow run
 * - Pattern: cross-session patterns (domain-specific)
 * - Feedback: user corrections and ratings
 * - Contract-failure: what failed and how it was fixed
 */

export interface AgentMemoryEntry {
  id: string;
  agentId: string;
  memoryType: MemoryType;
  content: MemoryContent;
  confidence: number;
  domain: string;
  usageCount: number;
  createdAt: number;
  lastAccessedAt: number;
  expiresAt?: number;
}

export type MemoryType = "session" | "pattern" | "feedback" | "contract-failure";

export interface MemoryContent {
  // Session memory
  sessionLearnings?: string[];
  whatWorked?: string[];
  whatDidntWork?: string[];

  // Pattern memory
  patternDescription?: string;
  patternFrequency?: number;
  domainSpecific?: boolean;

  // Feedback memory
  originalText?: string;
  correctedText?: string;
  userReason?: string;

  // Contract-failure memory
  failures?: string[];
  fix?: string;
  rootCause?: string;

  // Common
  summary: string;
  tags: string[];
}

/**
 * Consolidation result
 */
export interface ConsolidationResult {
  sessionCount: number;
  patternsExtracted: number;
  memoriesUpdated: number;
  memoriesCreated: number;
  demandScoresUpdated: number;
  timestamp: number;
}
