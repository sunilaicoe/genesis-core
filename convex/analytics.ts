import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ─── User Upsert Helper ──────────────────────────────────────────────
async function upsertUser(ctx: any, email: string) {
  const existing = await ctx.db
    .query("users")
    .withIndex("by_email", (q: any) => q.eq("email", email))
    .first();

  if (existing) {
    await ctx.db.patch(existing._id, { lastSeen: Date.now() });
    return existing._id;
  }

  // Derive a display name from the email (part before @)
  const name = email.split("@")[0].replace(/[._-]/g, " ");
  return await ctx.db.insert("users", {
    email,
    name,
    createdAt: Date.now(),
    lastSeen: Date.now(),
  });
}

// ─── Ensure User (public mutation) ────────────────────────────────────
export const ensureUser = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await upsertUser(ctx, args.email);
  },
});

// ─── Logging ──────────────────────────────────────────────────────────
export const logActivity = mutation({
  args: {
    type: v.union(
      v.literal("login"),
      v.literal("workflow_created"),
      v.literal("workflow_resumed"),
      v.literal("artifact_viewed"),
      v.literal("page_view")
    ),
    userId: v.optional(v.string()),
    userEmail: v.optional(v.string()),
    workflowId: v.optional(v.id("workflows")),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("analytics", {
      ...args,
      timestamp: Date.now(),
    });

    // Ensure the user exists in the users table on login
    if (args.type === "login" && args.userEmail) {
      await upsertUser(ctx, args.userEmail);
    }
  },
});

// ─── Dashboard Stats ──────────────────────────────────────────────────
export const getDashboardStats = query({
  handler: async (ctx) => {
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;

    const recentActivities = await ctx.db
      .query("analytics")
      .withIndex("by_timestamp", (q) => q.gt("timestamp", oneDayAgo))
      .order("desc")
      .take(100);

    const totalUsers = (await ctx.db.query("users").collect()).length;
    const activeWorkflows = (await ctx.db.query("workflows").filter(q => q.eq(q.field("status"), "running")).collect()).length;
    const completedWorkflows = (await ctx.db.query("workflows").filter(q => q.eq(q.field("status"), "completed")).collect()).length;

    return {
      totalUsers,
      activeWorkflows,
      completedWorkflows,
      recentActivities,
    };
  },
});
