/**
 * @module skillsSystem/tenant
 * @description Tenant-Specific Skill Loading — user preferences → relevant skills
 * 
 * Tenants can customize which skills are loaded for their workflows:
 * - Enable/disable specific skills
 * - Set priority overrides
 * - Add custom configuration per skill
 * - Override domain defaults
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// TENANT SKILL PREFERENCES
// ============================================

/**
 * Get tenant's skill preferences
 */
export const getTenantPreferences = query({
  args: { tenantId: v.string() },
  handler: async (ctx, args) => {
    const prefs = await ctx.db
      .query("userPreferences")
      .filter((q: any) => q.eq(q.field("userId"), args.tenantId))
      .collect();

    return prefs.filter((p: any) => p.skillId); // Only skill-related prefs
  },
});

/**
 * Set tenant's skill preference
 */
export const setTenantSkillPreference = mutation({
  args: {
    tenantId: v.string(),
    skillId: v.string(),
    enabled: v.boolean(),
    priority: v.optional(v.union(v.literal("low"), v.literal("normal"), v.literal("high"))),
    customConfig: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    // Check if preference already exists
    const existing = await ctx.db
      .query("userPreferences")
      .filter((q: any) => q.eq(q.field("userId"), args.tenantId))
      .filter((q: any) => q.eq(q.field("skillId"), args.skillId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        enabled: args.enabled,
        priority: args.priority || "normal",
        customConfig: args.customConfig,
      });
    } else {
      await ctx.db.insert("userPreferences", {
        userId: args.tenantId,
        skillId: args.skillId,
        enabled: args.enabled,
        priority: args.priority || "normal",
        customConfig: args.customConfig,
      });
    }
  },
});

/**
 * Reset tenant's skill preferences to defaults
 */
export const resetTenantPreferences = mutation({
  args: { tenantId: v.string() },
  handler: async (ctx, args) => {
    const prefs = await ctx.db
      .query("userPreferences")
      .filter((q: any) => q.eq(q.field("userId"), args.tenantId))
      .filter((q: any) => q.neq(q.field("skillId"), undefined))
      .collect();

    for (const pref of prefs) {
      await ctx.db.delete(pref._id);
    }
  },
});
