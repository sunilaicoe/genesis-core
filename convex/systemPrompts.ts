// ============================================
// SYSTEM PROMPTS - Admin Management
// ============================================
// Centralized management of all AI prompts used in the system.
// Admins can update prompts via the Admin Panel without code changes.

import { query, mutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// ============================================
// PUBLIC QUERIES (for system use)
// ============================================

/**
 * Get a prompt by its unique key
 * Used by the system to fetch prompts at runtime
 */
export const getByKey = query({
  args: { promptKey: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", args.promptKey))
      .filter((q) => q.eq(q.field("isActive"), true))
      .unique();
  },
});

/**
 * Get all prompts (for admin panel)
 */
export const listAll = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("systemPrompts")
      .order("asc")
      .collect();
  },
});

/**
 * Get prompts by category
 */
export const listByCategory = query({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("systemPrompts")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .order("asc")
      .collect();
  },
});

/**
 * Get all active prompts (for system use)
 */
export const listActive = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("systemPrompts")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
  },
});

/**
 * Get all unique categories
 */
export const getPromptMetadata = query({
  args: { promptKey: v.string() },
  handler: async (ctx, args) => {
    const prompt = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", args.promptKey))
      .unique();
    
    if (!prompt) return null;
    
    return {
      promptKey: prompt.promptKey,
      name: prompt.name,
      category: prompt.category,
      dependsOn: prompt.dependsOn,
      outputFormat: prompt.outputFormat,
    };
  },
});

export const getCategories = query({
  handler: async (ctx) => {
    const prompts = await ctx.db.query("systemPrompts").collect();
    const categories = [...new Set(prompts.map(p => p.category))];
    return categories.sort();
  },
});

// ============================================
// INTERNAL QUERIES (for other Convex functions)
// ============================================

/**
 * Internal query to get prompt content by key
 * Returns just the content string, or null if not found
 */
export const getPromptContent = internalQuery({
  args: { promptKey: v.string() },
  handler: async (ctx, args): Promise<string | null> => {
    const prompt = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", args.promptKey))
      .filter((q) => q.eq(q.field("isActive"), true))
      .unique();
    
    return prompt?.content ?? null;
  },
});

// ============================================
// ADMIN MUTATIONS
// ============================================

/**
 * Create a new prompt (admin only)
 */
export const create = mutation({
  args: {
    promptKey: v.string(),
    name: v.string(),
    category: v.string(),
    description: v.string(),
    content: v.string(),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if prompt key already exists
    const existing = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", args.promptKey))
      .unique();

    if (existing) {
      throw new Error(`Prompt with key "${args.promptKey}" already exists. Use update instead.`);
    }

    const now = Date.now();
    const promptId = await ctx.db.insert("systemPrompts", {
      promptKey: args.promptKey,
      name: args.name,
      category: args.category,
      description: args.description,
      content: args.content,
      isActive: true,
      version: 1,
      createdBy: args.createdBy,
      createdAt: now,
      updatedAt: now,
    });

    return promptId;
  },
});

/**
 * Update an existing prompt (admin only)
 */
export const update = mutation({
  args: {
    promptKey: v.string(),
    name: v.optional(v.string()),
    category: v.optional(v.string()),
    description: v.optional(v.string()),
    content: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
    updatedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", args.promptKey))
      .unique();

    if (!existing) {
      throw new Error(`Prompt with key "${args.promptKey}" not found.`);
    }

    const now = Date.now();
    const updates: Partial<typeof existing> = {
      updatedAt: now,
      version: existing.version + 1,
      createdBy: args.updatedBy ?? existing.createdBy,
    };

    if (args.name !== undefined) updates.name = args.name;
    if (args.category !== undefined) updates.category = args.category;
    if (args.description !== undefined) updates.description = args.description;
    if (args.content !== undefined) updates.content = args.content;
    if (args.isActive !== undefined) updates.isActive = args.isActive;

    await ctx.db.patch(existing._id, updates);

    return { success: true, version: updates.version };
  },
});

/**
 * Delete a prompt (admin only)
 */
export const remove = mutation({
  args: { promptKey: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", args.promptKey))
      .unique();

    if (!existing) {
      throw new Error(`Prompt with key "${args.promptKey}" not found.`);
    }

    await ctx.db.delete(existing._id);
    return { success: true };
  },
});

/**
 * Toggle prompt active status
 */
export const toggleActive = mutation({
  args: {
    promptKey: v.string(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", args.promptKey))
      .unique();

    if (!existing) {
      throw new Error(`Prompt with key "${args.promptKey}" not found.`);
    }

    await ctx.db.patch(existing._id, {
      isActive: args.isActive,
      updatedAt: Date.now(),
    });

    return { success: true };
  },
});

/**
 * Bulk import prompts (for seeding)
 */
export const bulkImport = mutation({
  args: {
    prompts: v.array(v.object({
      promptKey: v.string(),
      name: v.string(),
      category: v.string(),
      description: v.string(),
      content: v.string(),
    })),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const results = { created: 0, updated: 0, skipped: 0 };

    for (const prompt of args.prompts) {
      const existing = await ctx.db
        .query("systemPrompts")
        .withIndex("by_promptKey", (q) => q.eq("promptKey", prompt.promptKey))
        .unique();

      if (existing) {
        // Update existing prompt
        await ctx.db.patch(existing._id, {
          name: prompt.name,
          category: prompt.category,
          description: prompt.description,
          content: prompt.content,
          version: existing.version + 1,
          createdBy: args.createdBy,
          updatedAt: now,
        });
        results.updated++;
      } else {
        // Create new prompt
        await ctx.db.insert("systemPrompts", {
          promptKey: prompt.promptKey,
          name: prompt.name,
          category: prompt.category,
          description: prompt.description,
          content: prompt.content,
          isActive: true,
          version: 1,
          createdBy: args.createdBy,
          createdAt: now,
          updatedAt: now,
        });
        results.created++;
      }
    }

    return results;
  },
});

/**
 * Get prompt statistics for admin dashboard
 */
export const getStats = query({
  handler: async (ctx) => {
    const all = await ctx.db.query("systemPrompts").collect();
    
    const byCategory: Record<string, number> = {};
    for (const p of all) {
      byCategory[p.category] = (byCategory[p.category] || 0) + 1;
    }

    return {
      total: all.length,
      active: all.filter(p => p.isActive).length,
      inactive: all.filter(p => !p.isActive).length,
      byCategory,
    };
  },
});

/**
 * Check if prompts are properly configured for the pipeline
 * Returns configuration status and any missing prompts
 */
export const checkConfiguration = query({
  handler: async (ctx) => {
    const REQUIRED_PROMPTS = [
      "aicoe-vision-strategy",
      "aicoe-user-personas",
      "aicoe-use-case-generation",
      "aicoe-roadmap-generation",
      "aicoe-gtm-strategy",
      "aicoe-ui-flows",
      "aicoe-synthetic-data-generation",
      "aicoe-prd-generation",
      "aicoe-architecture-diagram",
      "aicoe-database-design",
      "aicoe-api-design",
      "aicoe-security-spec",
      "aicoe-devops-spec",
      "aicoe-test-case-generation",
      "aicoe-mockup-generation",
      "aicoe-style-guide",
      "aicoe-business-requirements",
      "aicoe-functional-requirements",
      "aicoe-bom-generation",
      "aicoe-implementation-plan",
      "voice-agent-main",
    ];

    const all = await ctx.db.query("systemPrompts").collect();
    const activePrompts = all.filter(p => p.isActive);
    
    const configuredKeys = new Set(activePrompts.map(p => p.promptKey));
    const missingPrompts = REQUIRED_PROMPTS.filter(key => !configuredKeys.has(key));
    
    const promptsWithoutContent = activePrompts.filter(p => !p.content || p.content.length < 50);
    
    return {
      isConfigured: missingPrompts.length === 0 && promptsWithoutContent.length === 0,
      totalRequired: REQUIRED_PROMPTS.length,
      totalConfigured: activePrompts.length,
      missingPrompts,
      promptsWithoutContent: promptsWithoutContent.map(p => p.promptKey),
      needsAdminAttention: missingPrompts.length > 0 || promptsWithoutContent.length > 0,
    };
  },
});
