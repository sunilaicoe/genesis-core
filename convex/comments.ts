import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ─── User Identification ──────────────────────────────────────────────
export const identifyUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      await ctx.db.patch(existingUser._id, {
        name: args.name,
        lastSeen: Date.now(),
      });
      return existingUser._id;
    }

    return await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      role: "user",
      createdAt: Date.now(),
      lastSeen: Date.now(),
    });
  },
});

// ─── Comment CRUD ─────────────────────────────────────────────────────
export const addComment = mutation({
  args: {
    artifactId: v.id("artifacts"),
    userId: v.id("users"),
    content: v.string(),
    highlight: v.optional(v.object({
      text: v.string(),
      startOffset: v.number(),
      endOffset: v.number(),
      context: v.optional(v.string()),
    })),
    parentId: v.optional(v.id("comments")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("comments", {
      artifactId: args.artifactId,
      userId: args.userId,
      content: args.content,
      highlight: args.highlight,
      status: "active",
      parentId: args.parentId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const updateComment = mutation({
  args: {
    commentId: v.id("comments"),
    content: v.optional(v.string()),
    status: v.optional(v.union(v.literal("active"), v.literal("resolved"))),
  },
  handler: async (ctx, args) => {
    const updates: any = { updatedAt: Date.now() };
    if (args.content !== undefined) updates.content = args.content;
    if (args.status !== undefined) updates.status = args.status;
    
    await ctx.db.patch(args.commentId, updates);
  },
});

export const deleteComment = mutation({
  args: { commentId: v.id("comments") },
  handler: async (ctx, args) => {
    // Check for replies before deleting?
    // For now, let's just delete the single comment
    await ctx.db.delete(args.commentId);
  },
});

// ─── List Comments ────────────────────────────────────────────────────
export const listComments = query({
  args: { artifactId: v.id("artifacts") },
  handler: async (ctx, args) => {
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_artifact", (q) => q.eq("artifactId", args.artifactId))
      .order("asc")
      .collect();

    // Enrich with user info
    const commentsWithUser = await Promise.all(
      comments.map(async (c) => {
        const user = await ctx.db.get(c.userId);
        return {
          ...c,
          author: user ? { name: user.name, email: user.email } : { name: "Unknown", email: "" },
        };
      })
    );

    return commentsWithUser;
  },
});
