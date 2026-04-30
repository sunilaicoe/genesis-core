/**
 * @module tools/queries
 * @description Convex queries for the tool system — expose to frontend.
 */

import { query } from "../_generated/server";
import { v } from "convex/values";
import { getTool, listTools, getToolsByCategory, getApprovalRequiredTools } from "./registry";

/** List all available tools */
export const listAvailableTools = query({
  args: {},
  handler: async () => {
    return listTools().map(t => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      riskLevel: t.riskLevel,
      requiresApproval: t.requiresApproval,
      enabled: t.enabled,
      costPerCall: t.costPerCall,
      tags: t.tags,
    }));
  },
});

/** Get tool details */
export const getToolDetails = query({
  args: { toolId: v.string() },
  handler: async (_, args) => {
    return getTool(args.toolId) ?? null;
  },
});

/** List tools by category */
export const listToolsByCategory = query({
  args: { category: v.string() },
  handler: async (_, args) => {
    return getToolsByCategory(args.category as any).map(t => ({
      id: t.id,
      name: t.name,
      description: t.description,
      riskLevel: t.riskLevel,
    }));
  },
});

/** List tools requiring approval */
export const listDangerousTools = query({
  args: {},
  handler: async () => {
    return getApprovalRequiredTools().map(t => ({
      id: t.id,
      name: t.name,
      riskLevel: t.riskLevel,
      description: t.description,
    }));
  },
});
