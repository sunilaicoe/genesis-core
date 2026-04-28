import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ─── List notifications for a user ──────────────────────────────────
export const listForUser = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    return await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(limit);
  },
});

// ─── Count unread notifications ─────────────────────────────────────
export const countUnread = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) =>
        q.eq("userId", args.userId).eq("read", false)
      )
      .collect();
    return unread.length;
  },
});

// ─── Create a notification ──────────────────────────────────────────
export const create = mutation({
  args: {
    userId: v.id("users"),
    type: v.union(
      v.literal("pipeline_complete"),
      v.literal("agent_error"),
      v.literal("artifact_shared"),
      v.literal("session_timeout"),
      v.literal("system_announcement")
    ),
    title: v.string(),
    message: v.string(),
    workflowId: v.optional(v.id("workflows")),
    artifactType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Guard against duplicate notifications: check if same type+workflowId exists within last 5 minutes
    if (args.workflowId) {
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
      const existing = await ctx.db
        .query("notifications")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .filter((q) =>
          q.and(
            q.eq(q.field("type"), args.type),
            q.eq(q.field("workflowId"), args.workflowId),
            q.gte(q.field("createdAt"), fiveMinutesAgo)
          )
        )
        .first();

      if (existing) {
        console.log("[notifications.create] Duplicate detected, skipping:", args.type, args.workflowId);
        return existing._id;
      }
    }

    const id = await ctx.db.insert("notifications", {
      userId: args.userId,
      type: args.type,
      title: args.title,
      message: args.message,
      workflowId: args.workflowId,
      artifactType: args.artifactType,
      read: false,
      createdAt: Date.now(),
    });

    console.log("[notifications.create] Created notification:", id, args.type);
    return id;
  },
});

// ─── Mark a single notification as read ─────────────────────────────
export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.notificationId, { read: true });
  },
});

// ─── Mark all notifications read for a user ─────────────────────────
export const markAllRead = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) =>
        q.eq("userId", args.userId).eq("read", false)
      )
      .collect();

    for (const notification of unread) {
      await ctx.db.patch(notification._id, { read: true });
    }

    console.log("[notifications.markAllRead] Marked", unread.length, "notifications as read");
    return unread.length;
  },
});

// ─── Delete a single notification ───────────────────────────────────
export const deleteOne = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.notificationId);
  },
});

// ─── Delete all read notifications for a user ────────────────────────
export const clearRead = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const read = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) =>
        q.eq("userId", args.userId).eq("read", true)
      )
      .collect();
    for (const n of read) {
      await ctx.db.delete(n._id);
    }
    return read.length;
  },
});

// ─── Delete old notifications ───────────────────────────────────────
export const deleteOld = mutation({
  args: {
    userId: v.id("users"),
    olderThanDays: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const days = args.olderThanDays ?? 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    const old = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.lt(q.field("createdAt"), cutoff))
      .collect();

    for (const notification of old) {
      await ctx.db.delete(notification._id);
    }

    console.log("[notifications.deleteOld] Deleted", old.length, "old notifications");
    return old.length;
  },
});
