/**
 * @module organizations
 * @description Organization management — CRUD, membership, and resolution
 *
 * Every workflow is tagged with userId + organizationId for multi-tenant tracking.
 * Users belong to organizations via orgMemberships.
 */

import { mutation, query } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// ORGANIZATION CRUD
// ============================================

/**
 * Create a new organization
 */
export const createOrganization = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    ownerId: v.string(),
    plan: v.optional(v.union(
      v.literal("free"),
      v.literal("pro"),
      v.literal("enterprise"),
    )),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if slug is taken
    const existing = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (existing) {
      throw new Error(`Organization slug "${args.slug}" is already taken`);
    }

    const orgId = await ctx.db.insert("organizations", {
      name: args.name,
      slug: args.slug,
      ownerId: args.ownerId,
      plan: args.plan || "free",
      memberCount: 1,
      settings: {},
      createdAt: now,
      updatedAt: now,
    });

    // Auto-add owner as member
    await ctx.db.insert("orgMemberships", {
      organizationId: orgId,
      userId: args.ownerId,
      role: "owner",
      joinedAt: now,
    });

    return { orgId, slug: args.slug };
  },
});

/**
 * Get organization by slug
 */
export const getOrganization = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

/**
 * Get organizations for a user (via memberships)
 */
export const getUserOrganizations = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const memberships = await ctx.db
      .query("orgMemberships")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const orgs = [];
    for (const membership of memberships) {
      const org = await ctx.db.get(membership.organizationId);
      if (org) {
        orgs.push({
          ...org,
          membershipRole: membership.role,
          membershipId: membership._id,
        });
      }
    }

    return orgs;
  },
});

/**
 * Add a member to an organization
 */
export const addMember = mutation({
  args: {
    organizationId: v.id("organizations"),
    userId: v.string(),
    userEmail: v.optional(v.string()),
    role: v.union(
      v.literal("admin"),
      v.literal("member"),
      v.literal("viewer"),
    ),
  },
  handler: async (ctx, args) => {
    // Check if already a member
    const existing = await ctx.db
      .query("orgMemberships")
      .withIndex("by_org_user", (q) =>
        q.eq("organizationId", args.organizationId).eq("userId", args.userId)
      )
      .first();

    if (existing) {
      throw new Error("User is already a member of this organization");
    }

    await ctx.db.insert("orgMemberships", {
      organizationId: args.organizationId,
      userId: args.userId,
      userEmail: args.userEmail,
      role: args.role,
      joinedAt: Date.now(),
    });

    // Update member count
    const org = await ctx.db.get(args.organizationId);
    if (org) {
      await ctx.db.patch(args.organizationId, {
        memberCount: (org.memberCount || 1) + 1,
        updatedAt: Date.now(),
      });
    }
  },
});

/**
 * Get workflows for an organization
 */
export const getOrgWorkflows = query({
  args: {
    organizationId: v.id("organizations"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const query = ctx.db
      .query("workflows")
      .withIndex("by_organization", (q) =>
        q.eq("organizationId", args.organizationId)
      );

    if (args.limit) {
      return await query.order("desc").take(args.limit);
    }
    return await query.order("desc").collect();
  },
});

/**
 * Resolve user's organization — returns the first org the user belongs to.
 * For MVP: single-org per user. Multi-org support is Phase 2.
 */
export const resolveUserOrg = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const membership = await ctx.db
      .query("orgMemberships")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (!membership) return null;

    const org = await ctx.db.get(membership.organizationId);
    return org ? { ...org, role: membership.role } : null;
  },
});
