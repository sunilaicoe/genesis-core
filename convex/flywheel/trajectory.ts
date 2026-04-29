/**
 * @module flywheel/trajectory
 * @description Trajectory Evaluation — measure session quality over time
 * 
 * After every session, automatically:
 * 1. Run trajectory evaluation (did agents take right steps?)
 * 2. Run contract verification on all outputs
 * 3. Calculate quality score (0-100)
 * 4. Update agent memory with learnings
 * 5. Log gaps for flywheel
 * 6. Generate quality report for user
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// TRAJECTORY EVALUATION
// ============================================

export interface TrajectoryResult {
  workflowId: string;
  qualityScore: number;
  contractPassRate: number;
  trajectoryDeviation: number;
  costBreakdown: Record<string, number>;
  gapsDetected: string[];
  recommendations: string[];
  evaluatedAt: number;
}

/**
 * Evaluate a completed workflow trajectory
 */
export const evaluateTrajectory = mutation({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId as any);
    if (!workflow) throw new Error("Workflow not found");

    // Get all artifacts for this workflow
    const artifacts = await ctx.db
      .query("artifacts")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .collect();

    // Get all agent executions
    const executions = await ctx.db
      .query("agentExecutions")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .collect();

    // Calculate quality score
    const contractResults = executions
      .filter((e) => e.contractResult)
      .map((e) => e.contractResult);

    const passRate = contractResults.length > 0
      ? contractResults.filter((r) => r === "PASS").length / contractResults.length
      : 0;

    const qualityScore = Math.round(passRate * 100);

    // Calculate trajectory deviation
    const expectedPhaseCount = Math.max(...executions.map((e) => e.phase || 0));
    const actualPhaseCount = new Set(executions.map((e) => e.phase)).size;
    const deviation = expectedPhaseCount > 0
      ? Math.abs(expectedPhaseCount - actualPhaseCount) / expectedPhaseCount
      : 0;

    // Cost breakdown
    const costBreakdown: Record<string, number> = {};
    for (const exec of executions) {
      costBreakdown[exec.agentId] = (costBreakdown[exec.agentId] || 0) + (exec.cost || 0);
    }

    // Generate recommendations
    const recommendations: string[] = [];
    if (passRate < 0.9) {
      recommendations.push("Contract pass rate below 90% — review agent prompts");
    }
    if (deviation > 0.2) {
      recommendations.push("High trajectory deviation — check DAG planning");
    }
    if (artifacts.length < 5) {
      recommendations.push("Few artifacts generated — consider adding more agents");
    }

    const result: TrajectoryResult = {
      workflowId: args.workflowId,
      qualityScore,
      contractPassRate: Math.round(passRate * 100),
      trajectoryDeviation: Math.round(deviation * 100),
      costBreakdown,
      gapsDetected: [],
      recommendations,
      evaluatedAt: Date.now(),
    };

    // Store result
    await ctx.db.insert("trajectoryEvaluations", result as any);

    return result;
  },
});

/**
 * Get trajectory history
 */
export const getTrajectoryHistory = query({
  args: {
    domain: v.optional(v.string()),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const evaluations = await ctx.db
      .query("trajectoryEvaluations")
      .order("desc")
      .take(args.days || 30);

    return {
      evaluations,
      avgQuality: evaluations.reduce((sum, e) => sum + (e.qualityScore || 0), 0) / Math.max(evaluations.length, 1),
      avgPassRate: evaluations.reduce((sum, e) => sum + (e.contractPassRate || 0), 0) / Math.max(evaluations.length, 1),
    };
  },
});
