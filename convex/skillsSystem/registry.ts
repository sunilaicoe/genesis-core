/**
 * @module skillsSystem/registry
 * @description Skill Registry — database of all available skills with metadata
 * 
 * The Skill Registry is the central catalog of all skills available in Genesis.
 * It tracks: name, domain, version, quality score, usage count, dependencies.
 * 
 * Skills are registered when:
 * 1. Pre-built by AICOE (shipped with Genesis)
 * 2. Auto-created by the Flywheel (gap detection → skill creation)
 * 3. Added by users (custom skills)
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";
import type { Skill, SkillRegistryEntry, SkillVersion } from "./types";

// ============================================
// REGISTRY QUERIES
// ============================================

/**
 * Get all skills in the registry
 */
export const listSkills = query({
  args: {
    domain: v.optional(v.string()),
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("skills");

    if (args.domain) {
      q = q.filter((q) => q.eq(q.field("domain"), args.domain));
    }

    if (args.status) {
      q = q.filter((q) => q.eq(q.field("status"), args.status));
    }

    const skills = await q.take(args.limit || 100);

    return skills.map((s) => ({
      skillId: s._id,
      name: s.name,
      domain: s.domain,
      version: s.version,
      status: s.status,
      qualityScore: s.qualityScore || 0,
      usageCount: s.usageCount || 0,
      dependencies: s.dependencies || [],
      tags: s.tags || [],
    }));
  },
});

/**
 * Get a specific skill by ID
 */
export const getSkill = query({
  args: { skillId: v.string() },
  handler: async (ctx, args) => {
    const skill = await ctx.db.get(args.skillId as any);
    return skill || null;
  },
});

/**
 * Search skills by name or description
 */
export const searchSkills = query({
  args: {
    query: v.string(),
    domain: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const allSkills = await ctx.db.query("skills").collect();
    const queryLower = args.query.toLowerCase();

    return allSkills
      .filter((s) => {
        const matchesQuery =
          s.name.toLowerCase().includes(queryLower) ||
          (s.description || "").toLowerCase().includes(queryLower);
        const matchesDomain = !args.domain || s.domain === args.domain;
        return matchesQuery && matchesDomain;
      })
      .map((s) => ({
        skillId: s._id,
        name: s.name,
        domain: s.domain,
        version: s.version,
        status: s.status,
        qualityScore: s.qualityScore || 0,
      }));
  },
});

// ============================================
// REGISTRY MUTATIONS
// ============================================

/**
 * Register a new skill
 */
export const registerSkill = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    domain: v.string(),
    version: v.string(),
    files: v.any(),
    metadata: v.any(),
    dependencies: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const skillId = await ctx.db.insert("skills", {
      name: args.name,
      description: args.description,
      domain: args.domain,
      version: args.version,
      status: "active",
      files: args.files,
      metadata: args.metadata,
      dependencies: args.dependencies || [],
      qualityScore: 0,
      usageCount: 0,
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return skillId;
  },
});

/**
 * Update skill status
 */
export const updateSkillStatus = mutation({
  args: {
    skillId: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("deprecated"),
      v.literal("testing"),
      v.literal("draft")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.skillId as any, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

/**
 * Update skill quality score
 */
export const updateQualityScore = mutation({
  args: {
    skillId: v.string(),
    score: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.skillId as any, {
      qualityScore: args.score,
      updatedAt: Date.now(),
    });
  },
});

/**
 * Increment usage count
 */
export const incrementUsage = mutation({
  args: { skillId: v.string() },
  handler: async (ctx, args) => {
    const skill = await ctx.db.get(args.skillId as any);
    if (skill) {
      await ctx.db.patch(args.skillId as any, {
        usageCount: (skill.usageCount || 0) + 1,
      });
    }
  },
});
