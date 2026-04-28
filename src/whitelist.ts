import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

/**
 * List all whitelisted emails (no auth — for reactive admin UI).
 */
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("whitelist").order("desc").collect();
  },
});

/**
 * List all registered users (no auth — for reactive admin UI).
 */
export const listAllUsers = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").order("desc").collect();
  },
});

/**
 * Check if an email is whitelisted
 */
export const isWhitelisted = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const entry = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", args.email.toLowerCase()))
      .first();
    return !!entry;
  },
});

/**
 * List all whitelisted emails (admin only)
 */
export const list = query({
  args: { sessionToken: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.sessionToken);
    return await ctx.db.query("whitelist").collect();
  },
});

/**
 * Add an email to the whitelist (admin only)
 */
export const add = mutation({
  args: {
    sessionToken: v.string(),
    email: v.string(),
    role: v.optional(v.union(v.literal("admin"), v.literal("user"))),
    addedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx, args.sessionToken);
    const email = args.email.toLowerCase().trim();

    // Check if already whitelisted
    const existing = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (existing) {
      return { success: true, message: "Email already whitelisted" };
    }

    await ctx.db.insert("whitelist", {
      email,
      role: args.role,
      addedBy: args.addedBy ?? admin.email,
      createdAt: Date.now(),
    });

    return { success: true, message: `Added ${email} to whitelist` };
  },
});

/**
 * Remove an email from the whitelist (admin only)
 */
export const remove = mutation({
  args: {
    sessionToken: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.sessionToken);
    const email = args.email.toLowerCase().trim();

    const entry = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (!entry) {
      return { success: false, message: "Email not found in whitelist" };
    }

    await ctx.db.delete(entry._id);
    return { success: true, message: `Removed ${email} from whitelist` };
  },
});

/**
 * Delete a registered user and their session (admin only).
 * Also removes them from the whitelist.
 */
export const deleteUser = mutation({
  args: {
    sessionToken: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx, args.sessionToken);
    const email = args.email.toLowerCase().trim();

    // Prevent self-deletion
    if (admin.email === email) {
      return { success: false, message: "Cannot delete your own account" };
    }

    // Find user
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (!user) {
      return { success: false, message: "User not found" };
    }

    // Delete user's sessions
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q: any) => q.eq("userId", user._id))
      .collect();
    for (const session of sessions) {
      await ctx.db.delete(session._id);
    }

    // Delete user's magic links
    const magicLinks = await ctx.db
      .query("magicLinks")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .collect();
    for (const link of magicLinks) {
      await ctx.db.delete(link._id);
    }

    // Delete user's access request
    const accessRequests = await ctx.db
      .query("accessRequests")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .collect();
    for (const req of accessRequests) {
      await ctx.db.delete(req._id);
    }

    // Remove from whitelist
    const whitelistEntry = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();
    if (whitelistEntry) {
      await ctx.db.delete(whitelistEntry._id);
    }

    // Delete the user
    await ctx.db.delete(user._id);

    return { success: true, message: `Deleted user ${email} and all associated data` };
  },
});

/**
 * Seed initial whitelist emails
 */
export const seedWhitelist = internalMutation({
  handler: async (ctx) => {
    const emails = [
      { email: "hi@aicoe.io", role: "admin" as const },
      { email: "rohith@aicoe.io", role: "admin" as const },
      { email: "sunil@aicoe.io", role: "admin" as const },
    ];

    const now = Date.now();
    let added = 0;

    for (const entry of emails) {
      const existing = await ctx.db
        .query("whitelist")
        .withIndex("by_email", (q: any) => q.eq("email", entry.email))
        .first();

      if (!existing) {
        await ctx.db.insert("whitelist", {
          email: entry.email,
          role: entry.role,
          addedBy: "system",
          createdAt: now,
        });
        added++;
      }
    }

    console.log(`[seedWhitelist] Added ${added} emails to whitelist`);
    return { added, total: emails.length };
  },
});

/**
 * Public mutation to initialize whitelist (can be called from dashboard)
 */
export const initializeWhitelist = mutation({
  handler: async (ctx) => {
    const emails = [
      { email: "hi@aicoe.io", role: "admin" as const },
      { email: "rohith@aicoe.io", role: "admin" as const },
      { email: "sunil@aicoe.io", role: "admin" as const },
    ];

    const now = Date.now();
    let added = 0;

    for (const entry of emails) {
      const existing = await ctx.db
        .query("whitelist")
        .withIndex("by_email", (q: any) => q.eq("email", entry.email))
        .first();

      if (!existing) {
        await ctx.db.insert("whitelist", {
          email: entry.email,
          role: entry.role,
          addedBy: "system",
          createdAt: now,
        });
        added++;
      }
    }

    return {
      added,
      total: emails.length,
      message: added > 0
        ? `Added ${added} emails to whitelist`
        : "Whitelist already initialized",
    };
  },
});
