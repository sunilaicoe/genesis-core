/**
 * @module memory/store
 * @description Agent Memory Store — persistent, searchable memory per agent
 * 
 * Memory is stored in the agentMemories Convex table and is:
 * - Per-agent (each agent has its own memory)
 * - Per-tenant (isolated between organizations)
 * - Searchable (by type, domain, content)
 * - Consolidated (nightly batch)
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";
import type { AgentMemoryEntry, MemoryType, MemoryContent } from "./types";

// ============================================
// MEMORY QUERIES
// ============================================

/**
 * Get memories for an agent
 */
export const getAgentMemories = query({
  args: {
    agentId: v.string(),
    memoryType: v.optional(v.string()),
    domain: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("agentMemories")
      .filter((q) => q.eq(q.field("agentId"), args.agentId));

    if (args.memoryType) {
      q = q.filter((q) => q.eq(q.field("memoryType"), args.memoryType));
    }

    if (args.domain) {
      q = q.filter((q) => q.eq(q.field("domain"), args.domain));
    }

    return q.order("desc").take(args.limit || 50);
  },
});

/**
 * Search memories by content
 */
export const searchMemories = query({
  args: {
    agentId: v.string(),
    query: v.string(),
    memoryType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const memories = await ctx.db
      .query("agentMemories")
      .filter((q) => q.eq(q.field("agentId"), args.agentId))
      .collect();

    const queryLower = args.query.toLowerCase();

    return memories
      .filter((m) => {
        const matchesQuery =
          m.summary?.toLowerCase().includes(queryLower) ||
          m.tags?.some((t: string) => t.toLowerCase().includes(queryLower));
        const matchesType = !args.memoryType || m.memoryType === args.memoryType;
        return matchesQuery && matchesType;
      })
      .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
      .slice(0, 20);
  },
});

// ============================================
// MEMORY MUTATIONS
// ============================================

/**
 * Store a new memory
 */
export const storeMemory = mutation({
  args: {
    agentId: v.string(),
    memoryType: v.string(),
    content: v.any(),
    confidence: v.number(),
    domain: v.string(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("agentMemories", {
      agentId: args.agentId,
      memoryType: args.memoryType as MemoryType,
      summary: args.content.summary || "",
      tags: args.content.tags || [],
      confidence: args.confidence,
      domain: args.domain,
      content: args.content,
      usageCount: 0,
      createdAt: Date.now(),
      lastAccessedAt: Date.now(),
    });
  },
});

/**
 * Update memory confidence (when used successfully)
 */
export const touchMemory = mutation({
  args: { memoryId: v.string() },
  handler: async (ctx, args) => {
    const memory = await ctx.db.get(args.memoryId as any);
    if (memory) {
      await ctx.db.patch(args.memoryId as any, {
        usageCount: (memory.usageCount || 0) + 1,
        confidence: Math.min(1, (memory.confidence || 0) + 0.05),
        lastAccessedAt: Date.now(),
      });
    }
  },
});

/**
 * Store contract failure memory
 */
export const storeContractFailureMemory = mutation({
  args: {
    agentId: v.string(),
    failures: v.array(v.string()),
    fix: v.string(),
    rootCause: v.string(),
    domain: v.string(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("agentMemories", {
      agentId: args.agentId,
      memoryType: "contract-failure",
      summary: `Contract failure: ${args.failures[0]}`,
      tags: ["contract-failure", args.domain],
      confidence: 0.7,
      domain: args.domain,
      content: {
        failures: args.failures,
        fix: args.fix,
        rootCause: args.rootCause,
        summary: `Fix for: ${args.failures[0]}`,
        tags: ["contract-failure"],
      },
      usageCount: 0,
      createdAt: Date.now(),
      lastAccessedAt: Date.now(),
    });
  },
});
