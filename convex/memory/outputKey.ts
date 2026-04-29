/**
 * @module memory/outputKey
 * @description Output Key Pattern — session state management
 * 
 * Each agent declares what state key it writes. Subsequent agents
 * can reference it via {variable_name} in their instructions.
 * 
 * Example:
 * ```typescript
 * const visionAgent = new Agent(components.agent, {
 *   name: "Vision & Strategy",
 *   output_key: "vision_statement",  // Auto-saved to session state
 *   instructions: "Create a compelling vision statement...",
 * });
 * 
 * const brdAgent = new Agent(components.agent, {
 *   name: "BRD Agent",
 *   instructions: "Create a BRD based on the vision: {vision_statement}",
 * });
 * ```
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// OUTPUT KEY OPERATIONS
// ============================================

/**
 * Set output key for an agent
 */
export const setOutputKey = mutation({
  args: {
    workflowId: v.string(),
    agentId: v.string(),
    key: v.string(),
    value: v.string(),
  },
  handler: async (ctx, args) => {
    // Store in session state
    const existing = await ctx.db
      .query("conversationSessions")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .first();

    if (existing) {
      const state = existing.state || {};
      state[args.key] = args.value;
      await ctx.db.patch(existing._id, { state });
    }
  },
});

/**
 * Get output key value
 */
export const getOutputKey = query({
  args: {
    workflowId: v.string(),
    key: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("conversationSessions")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .first();

    if (!session) return null;
    return session.state?.[args.key] || null;
  },
});

/**
 * Get all output keys for a workflow
 */
export const getAllOutputKeys = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("conversationSessions")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .first();

    if (!session) return {};
    return session.state || {};
  },
});

/**
 * Interpolate output keys in a prompt
 * Replaces {key} with actual values from session state
 */
export function interpolatePrompt(
  prompt: string,
  state: Record<string, string>
): string {
  let result = prompt;
  for (const [key, value] of Object.entries(state)) {
    const regex = new RegExp(`\\{${key}\\}`, "g");
    result = result.replace(regex, value);
  }
  return result;
}
