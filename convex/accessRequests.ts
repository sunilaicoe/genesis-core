import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

/**
 * Submit an access request (called when non-whitelisted email tries to log in).
 * Deduplicates — won't create a new row if one already exists with "pending" status.
 * Returns { isNew: true } if new request, { isNew: false } if already pending.
 */
export const submit = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.toLowerCase().trim();

    // Check for existing pending request
    const existing = await ctx.db
      .query("accessRequests")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .filter((q: any) => q.eq(q.field("status"), "pending"))
      .first();

    if (existing) {
      return { success: true, isNew: false, message: "Access request already pending" };
    }

    await ctx.db.insert("accessRequests", {
      email,
      status: "pending",
      requestedAt: Date.now(),
    });

    return { success: true, isNew: true, message: "Access request submitted" };
  },
});

/**
 * List access requests, optionally filtered by status (admin only).
 */
export const list = query({
  args: {
    sessionToken: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.sessionToken);
    if (args.status) {
      return await ctx.db
        .query("accessRequests")
        .withIndex("by_status", (q: any) => q.eq("status", args.status))
        .collect();
    }
    return await ctx.db.query("accessRequests").collect();
  },
});

/**
 * Approve an access request (admin only).
 * Sets status to "approved", adds email to whitelist.
 */
export const approve = mutation({
  args: {
    sessionToken: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx, args.sessionToken);
    const email = args.email.toLowerCase().trim();

    const request = await ctx.db
      .query("accessRequests")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .filter((q: any) => q.eq(q.field("status"), "pending"))
      .first();

    if (!request) {
      return { success: false, message: "No pending request found for this email" };
    }

    // Update request status
    await ctx.db.patch(request._id, {
      status: "approved",
      reviewedAt: Date.now(),
      reviewedBy: admin.email,
    });

    // Add to whitelist (check for duplicates)
    const existingWhitelist = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (!existingWhitelist) {
      await ctx.db.insert("whitelist", {
        email,
        addedBy: admin.email,
        createdAt: Date.now(),
      });
    }

    return { success: true, message: `Approved and whitelisted ${email}` };
  },
});

/**
 * Count pending access requests (for badge display).
 * No auth required — just a count, no PII.
 */
export const pendingCount = query({
  args: {},
  handler: async (ctx) => {
    const pending = await ctx.db
      .query("accessRequests")
      .withIndex("by_status", (q: any) => q.eq("status", "pending"))
      .collect();
    return pending.length;
  },
});

/**
 * List all access requests (no auth, used by reactive Convex useQuery).
 * In production you'd gate this behind auth; here we trust the admin UI.
 */
export const listAll = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("accessRequests")
        .withIndex("by_status", (q: any) => q.eq("status", args.status))
        .collect();
    }
    return await ctx.db.query("accessRequests").order("desc").collect();
  },
});

/**
 * Reject an access request (admin only).
 */
export const reject = mutation({
  args: {
    sessionToken: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx, args.sessionToken);
    const email = args.email.toLowerCase().trim();

    const request = await ctx.db
      .query("accessRequests")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .filter((q: any) => q.eq(q.field("status"), "pending"))
      .first();

    if (!request) {
      return { success: false, message: "No pending request found for this email" };
    }

    await ctx.db.patch(request._id, {
      status: "rejected",
      reviewedAt: Date.now(),
      reviewedBy: admin.email,
    });

    return { success: true, message: `Rejected access request for ${email}` };
  },
});

/**
 * Revoke a previously approved access request (admin only).
 * Sets status back to "rejected" and removes from whitelist.
 */
export const revoke = mutation({
  args: {
    sessionToken: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx, args.sessionToken);
    const email = args.email.toLowerCase().trim();

    const request = await ctx.db
      .query("accessRequests")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .filter((q: any) => q.eq(q.field("status"), "approved"))
      .first();

    if (!request) {
      return { success: false, message: "No approved request found for this email" };
    }

    // Update request status to revoked
    await ctx.db.patch(request._id, {
      status: "rejected",
      reviewedAt: Date.now(),
      reviewedBy: admin.email,
    });

    // Remove from whitelist
    const whitelistEntry = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (whitelistEntry) {
      await ctx.db.delete(whitelistEntry._id);
    }

    return { success: true, message: `Revoked access for ${email}` };
  },
});
