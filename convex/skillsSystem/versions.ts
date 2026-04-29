/**
 * @module skillsSystem/versions
 * @description Skill Version Management — old sessions use old version, new use new
 * 
 * When a skill is updated:
 * 1. New version is created (not overwritten)
 * 2. Active sessions continue using the old version
 * 3. New sessions use the new version
 * 4. Old versions are archived (not deleted)
 * 
 * This ensures:
 * - Reproducibility: same input → same output
 * - Safety: updates don't break running sessions
 * - Rollback: can revert to previous version
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";
import type { SkillVersion } from "./types";

// ============================================
// VERSION MANAGEMENT
// ============================================

/**
 * Create a new version of a skill
 */
export const createSkillVersion = mutation({
  args: {
    skillId: v.string(),
    version: v.string(),
    changelog: v.string(),
    files: v.any(),
    createdBy: v.string(),
  },
  handler: async (ctx, args) => {
    // Archive current active version
    const currentVersions = await ctx.db
      .query("skillVersions")
      .filter((q: any) => q.eq(q.field("skillId"), args.skillId))
      .filter((q: any) => q.eq(q.field("status"), "active"))
      .collect();

    for (const v of currentVersions) {
      await ctx.db.patch(v._id, { status: "archived" });
    }

    // Create new version
    const versionId = await ctx.db.insert("skillVersions", {
      skillId: args.skillId,
      version: args.version,
      changelog: args.changelog,
      files: args.files,
      status: "active",
      createdAt: Date.now(),
      createdBy: args.createdBy,
    });

    // Update skill's current version
    await ctx.db.patch(args.skillId as any, {
      version: args.version,
      updatedAt: Date.now(),
    });

    return versionId;
  },
});

/**
 * Get all versions of a skill
 */
export const getSkillVersions = query({
  args: { skillId: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("skillVersions")
      .filter((q: any) => q.eq(q.field("skillId"), args.skillId))
      .order("desc")
      .collect();
  },
});

/**
 * Get active version of a skill
 */
export const getActiveVersion = query({
  args: { skillId: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("skillVersions")
      .filter((q: any) => q.eq(q.field("skillId"), args.skillId))
      .filter((q: any) => q.eq(q.field("status"), "active"))
      .first();
  },
});

/**
 * Rollback to a previous version
 */
export const rollbackSkillVersion = mutation({
  args: {
    skillId: v.string(),
    targetVersionId: v.string(),
  },
  handler: async (ctx, args) => {
    const targetVersion = await ctx.db.get(args.targetVersionId as any);
    if (!targetVersion) throw new Error("Version not found");

    // Archive current active version
    const currentVersions = await ctx.db
      .query("skillVersions")
      .filter((q: any) => q.eq(q.field("skillId"), args.skillId))
      .filter((q: any) => q.eq(q.field("status"), "active"))
      .collect();

    for (const v of currentVersions) {
      await ctx.db.patch(v._id, { status: "archived" });
    }

    // Activate target version
    await ctx.db.patch(args.targetVersionId as any, {
      status: "active",
    });

    // Update skill's current version
    await ctx.db.patch(args.skillId as any, {
      version: targetVersion.version,
      files: targetVersion.files,
      updatedAt: Date.now(),
    });
  },
});
