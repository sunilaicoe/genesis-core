/**
 * @module flywheel/consolidation
 * @description Nightly Memory Consolidation — batch process daily learnings
 * 
 * Runs at 2 AM daily:
 * 1. Get all sessions from last 24 hours
 * 2. Extract patterns (what worked, what didn't)
 * 3. Update domain knowledge
 * 4. Consolidate agent memories
 * 5. Update demand scores
 * 6. Trigger skill creation if threshold met
 */

import { mutation } from "../_generated/server";
import type { ConsolidationResult } from "../memory/types";

// ============================================
// NIGHTLY CONSOLIDATION
// ============================================

/**
 * Run nightly consolidation
 */
export const runNightlyConsolidation = mutation({
  handler: async (ctx) => {
    const result: ConsolidationResult = {
      sessionCount: 0,
      patternsExtracted: 0,
      memoriesUpdated: 0,
      memoriesCreated: 0,
      demandScoresUpdated: 0,
      timestamp: Date.now(),
    };

    // 1. Get recent sessions (last 24 hours)
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const recentSessions = await ctx.db
      .query("workflows")
      .filter((q) => q.gt(q.field("completedAt"), oneDayAgo))
      .collect();

    result.sessionCount = recentSessions.length;

    for (const session of recentSessions) {
      // 2. Extract patterns
      const patterns = extractPatterns(session);
      result.patternsExtracted += patterns.length;

      // 3. Store patterns as memories
      for (const pattern of patterns) {
        await ctx.db.insert("agentMemories", {
          agentId: pattern.agentId,
          memoryType: "pattern",
          summary: pattern.description,
          tags: [pattern.domain, "pattern"],
          confidence: 0.6,
          domain: pattern.domain,
          content: {
            patternDescription: pattern.description,
            patternFrequency: 1,
            domainSpecific: true,
            summary: pattern.description,
            tags: [pattern.domain],
          },
          usageCount: 0,
          createdAt: Date.now(),
          lastAccessedAt: Date.now(),
        });
        result.memoriesCreated++;
      }

      // 4. Update demand scores from gaps
      const gaps = await ctx.db
        .query("gapList")
        .filter((q) => q.eq(q.field("workflowId"), session._id))
        .collect();

      for (const gap of gaps) {
        await ctx.db.patch(gap._id, {
          demandScore: (gap.demandScore || 0) + 1,
        });
        result.demandScoresUpdated++;
      }
    }

    return result;
  },
});

/**
 * Extract patterns from a session
 */
function extractPatterns(session: any): Array<{
  agentId: string;
  domain: string;
  description: string;
  type: "success" | "failure" | "improvement";
}> {
  const patterns: Array<{
    agentId: string;
    domain: string;
    description: string;
    type: "success" | "failure" | "improvement";
  }> = [];

  // Analyze contract results
  if (session.contractResults) {
    for (const result of session.contractResults) {
      if (result.status === "PASS" && result.retryCount === 0) {
        patterns.push({
          agentId: result.agentId,
          domain: session.domain || "software",
          description: `First-attempt success for ${result.agentId}`,
          type: "success",
        });
      } else if (result.status === "FAIL") {
        patterns.push({
          agentId: result.agentId,
          domain: session.domain || "software",
          description: `Contract failure for ${result.agentId}: ${result.failures?.[0]}`,
          type: "failure",
        });
      }
    }
  }

  // Analyze user feedback
  if (session.feedback) {
    for (const fb of session.feedback) {
      if (fb.type === "correction") {
        patterns.push({
          agentId: fb.agentId || "unknown",
          domain: session.domain || "software",
          description: `User correction: ${fb.originalText} → ${fb.correctedText}`,
          type: "improvement",
        });
      }
    }
  }

  return patterns;
}
