import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Conversation Sessions
 * 
 * Tracks individual input sessions (voice, document, text) within a workflow.
 * Enables session history and continuation tracking.
 */

// ─── CREATE SESSION ───────────────────────────────────────────────────────────

export const createSession = mutation({
  args: {
    workflowGroupId: v.id("workflowGroups"),
    workflowId: v.id("workflows"),
    sessionType: v.union(
      v.literal("voice"),
      v.literal("document"),
      v.literal("text"),
    ),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const sessionId = await ctx.db.insert("conversationSessions", {
      workflowGroupId: args.workflowGroupId,
      workflowId: args.workflowId,
      sessionType: args.sessionType,
      status: "active",
      startedAt: now,
      createdBy: args.createdBy,
    });

    console.log(`[createSession] Created ${args.sessionType} session ${sessionId}`);
    return sessionId;
  },
});

// ─── UPDATE SESSION ───────────────────────────────────────────────────────────

export const updateSession = mutation({
  args: {
    sessionId: v.id("conversationSessions"),
    transcript: v.optional(v.string()),
    documentText: v.optional(v.string()),
    documentName: v.optional(v.string()),
    ultraContextId: v.optional(v.string()),
    ultraContextVersion: v.optional(v.number()),
    status: v.optional(v.union(
      v.literal("active"),
      v.literal("completed"),
      v.literal("cancelled"),
    )),
  },
  handler: async (ctx, args) => {
    const { sessionId, ...updates } = args;
    
    // Filter out undefined values
    const filteredUpdates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        filteredUpdates[key] = value;
      }
    }

    // If completing, add completedAt
    if (args.status === "completed") {
      filteredUpdates.completedAt = Date.now();
    }

    await ctx.db.patch(sessionId, filteredUpdates);
    return sessionId;
  },
});

// ─── COMPLETE SESSION ─────────────────────────────────────────────────────────

export const completeSession = mutation({
  args: {
    sessionId: v.id("conversationSessions"),
    transcript: v.optional(v.string()),
    documentText: v.optional(v.string()),
    documentName: v.optional(v.string()),
    ultraContextId: v.optional(v.string()),
    ultraContextVersion: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { sessionId, ...data } = args;
    const now = Date.now();

    await ctx.db.patch(sessionId, {
      ...data,
      status: "completed",
      completedAt: now,
    });

    console.log(`[completeSession] Completed session ${sessionId}`);
    return sessionId;
  },
});

// ─── CANCEL SESSION ───────────────────────────────────────────────────────────

export const cancelSession = mutation({
  args: {
    sessionId: v.id("conversationSessions"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, {
      status: "cancelled",
      completedAt: Date.now(),
    });

    return args.sessionId;
  },
});

// ─── LIST SESSIONS ────────────────────────────────────────────────────────────

export const listSessionsByGroup = query({
  args: {
    groupId: v.id("workflowGroups"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    return await ctx.db
      .query("conversationSessions")
      .withIndex("by_group", (q) => q.eq("workflowGroupId", args.groupId))
      .order("desc")
      .take(limit);
  },
});

export const listSessionsByWorkflow = query({
  args: {
    workflowId: v.id("workflows"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    return await ctx.db
      .query("conversationSessions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .take(limit);
  },
});

export const getActiveSession = query({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("conversationSessions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();
  },
});

// ─── SESSION STATISTICS ───────────────────────────────────────────────────────

export const getSessionStats = query({
  args: {
    groupId: v.id("workflowGroups"),
  },
  handler: async (ctx, args) => {
    const sessions = await ctx.db
      .query("conversationSessions")
      .withIndex("by_group", (q) => q.eq("workflowGroupId", args.groupId))
      .collect();

    const stats = {
      total: sessions.length,
      voice: sessions.filter(s => s.sessionType === "voice").length,
      document: sessions.filter(s => s.sessionType === "document").length,
      text: sessions.filter(s => s.sessionType === "text").length,
      completed: sessions.filter(s => s.status === "completed").length,
      active: sessions.filter(s => s.status === "active").length,
      cancelled: sessions.filter(s => s.status === "cancelled").length,
      totalTranscriptChars: sessions.reduce((sum, s) => sum + (s.transcript?.length || 0), 0),
      totalDocumentChars: sessions.reduce((sum, s) => sum + (s.documentText?.length || 0), 0),
    };

    return stats;
  },
});
