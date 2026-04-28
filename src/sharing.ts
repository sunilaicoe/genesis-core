import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Generate a URL-safe random token for share links.
 * Uses crypto.randomUUID and strips hyphens for a compact 32-char hex string.
 */
function generateToken(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

// ─── Create Share Link ───────────────────────────────────────────────
export const createShareLink = mutation({
  args: {
    workflowId: v.id("workflows"),
    artifactId: v.optional(v.id("artifacts")),
    artifactTypes: v.optional(v.array(v.string())),
    expiresInDays: v.optional(v.number()),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const token = generateToken();
    const now = Date.now();
    const expiresAt = args.expiresInDays
      ? now + args.expiresInDays * 24 * 60 * 60 * 1000
      : undefined;

    const id = await ctx.db.insert("shareTokens", {
      workflowId: args.workflowId,
      artifactId: args.artifactId,
      token,
      artifactTypes: args.artifactTypes,
      expiresAt,
      isActive: true,
      createdAt: now,
      accessCount: 0,
      createdBy: args.createdBy,
    });

    return { id, token };
  },
});

// ─── Get Artifacts by Share Token ────────────────────────────────────
export const getArtifactsByShareToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const shareToken = await ctx.db
      .query("shareTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!shareToken) {
      return { error: "not_found" as const };
    }

    if (!shareToken.isActive) {
      return { error: "revoked" as const };
    }

    if (shareToken.expiresAt && shareToken.expiresAt < Date.now()) {
      return { error: "expired" as const };
    }

    // If a specific artifact is linked, fetch just that one
    if (shareToken.artifactId) {
      const artifact = await ctx.db.get(shareToken.artifactId);
      if (!artifact) {
        return { error: "not_found" as const };
      }
      const workflow = await ctx.db.get(shareToken.workflowId);
      return {
        workflow: workflow
          ? { name: workflow.workflowName, productName: workflow.productName }
          : null,
        artifacts: [artifact],
        shareToken: {
          createdAt: shareToken.createdAt,
          expiresAt: shareToken.expiresAt,
        },
      };
    }

    // Fetch all current artifacts for the workflow
    let artifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", shareToken.workflowId))
      .filter((q) => q.eq(q.field("isCurrent"), true))
      .collect();

    // Filter by artifact types if specified
    if (shareToken.artifactTypes && shareToken.artifactTypes.length > 0) {
      const allowedTypes = new Set(shareToken.artifactTypes);
      artifacts = artifacts.filter((a) => allowedTypes.has(a.type));
    }

    const workflow = await ctx.db.get(shareToken.workflowId);

    return {
      workflow: workflow
        ? { name: workflow.workflowName, productName: workflow.productName }
        : null,
      artifacts,
      shareToken: {
        createdAt: shareToken.createdAt,
        expiresAt: shareToken.expiresAt,
      },
    };
  },
});

// ─── Increment Access Count (called on each view) ────────────────────
export const recordShareAccess = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const shareToken = await ctx.db
      .query("shareTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (shareToken) {
      await ctx.db.patch(shareToken._id, {
        accessCount: shareToken.accessCount + 1,
      });

      // Notify owner on first access only (to avoid spamming)
      if (shareToken.accessCount === 0 && shareToken.createdBy) {
        const owner = await ctx.db
          .query("users")
          .withIndex("by_email", (q) => q.eq("email", shareToken.createdBy!))
          .first();

        if (owner) {
          // Check for duplicate within 5 minutes
          const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
          const existing = await ctx.db
            .query("notifications")
            .withIndex("by_user", (q) => q.eq("userId", owner._id))
            .filter((q) =>
              q.and(
                q.eq(q.field("type"), "artifact_shared"),
                q.eq(q.field("workflowId"), shareToken.workflowId),
                q.gte(q.field("createdAt"), fiveMinutesAgo)
              )
            )
            .first();

          if (!existing) {
            await ctx.db.insert("notifications", {
              userId: owner._id,
              type: "artifact_shared",
              title: "Someone viewed your shared artifact",
              message: "Your shared link was accessed for the first time",
              workflowId: shareToken.workflowId,
              read: false,
              createdAt: Date.now(),
            });
          }
        }
      }
    }
  },
});

// ─── Revoke Share Link ───────────────────────────────────────────────
export const revokeShareLink = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const shareToken = await ctx.db
      .query("shareTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!shareToken) {
      throw new Error("Share link not found");
    }

    await ctx.db.patch(shareToken._id, { isActive: false });
  },
});

// ─── List Share Links for a Workflow ─────────────────────────────────
export const listShareLinks = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("shareTokens")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .collect();
  },
});

