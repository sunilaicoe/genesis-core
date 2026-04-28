import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ─── Default preferences constant ──────────────────────────────────
export const DEFAULT_PREFERENCES = {
  language: "en-IN",
  voice: "Monika-English-Indian",
  languageHint: "en-IN",
  defaultDomain: "software",
  autoGenerate: false,
  emailNotifications: true,
  preferredInputMode: "voice" as const,
  // New fields
  theme: "system" as const,
  compactView: false,
  defaultDocumentSet: [] as string[],
  timezone: "UTC",
  dateFormat: "DD/MM/YYYY" as const,
  pipelineConcurrency: "parallel" as const,
};

// ─── Get user preferences (returns null if none) ────────────────────
export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("userPreferences")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();
  },
});

// ─── Get preferences or return defaults (read-only, no insert) ──────
export const getOrDefault = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userPreferences")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      return existing;
    }

    // Return defaults without inserting
    return {
      _id: null,
      userId: args.userId,
      ...DEFAULT_PREFERENCES,
      createdAt: 0,
      updatedAt: 0,
    };
  },
});

// ─── Upsert preferences (create or update) ─────────────────────────
export const upsert = mutation({
  args: {
    userId: v.id("users"),
    language: v.optional(v.string()),
    voice: v.optional(v.string()),
    languageHint: v.optional(v.string()),
    defaultDomain: v.optional(v.string()),
    autoGenerate: v.optional(v.boolean()),
    emailNotifications: v.optional(v.boolean()),
    preferredInputMode: v.optional(
      v.union(v.literal("voice"), v.literal("document"), v.literal("text"))
    ),
    // New fields
    theme: v.optional(v.union(v.literal("light"), v.literal("dark"), v.literal("system"))),
    compactView: v.optional(v.boolean()),
    defaultDocumentSet: v.optional(v.array(v.string())),
    timezone: v.optional(v.string()),
    dateFormat: v.optional(v.union(
      v.literal("DD/MM/YYYY"),
      v.literal("MM/DD/YYYY"),
      v.literal("YYYY-MM-DD")
    )),
    pipelineConcurrency: v.optional(v.union(v.literal("parallel"), v.literal("sequential"))),
  },
  handler: async (ctx, args) => {
    const { userId, ...partialPrefs } = args;
    const now = Date.now();

    const existing = await ctx.db
      .query("userPreferences")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      // Merge with existing — only override fields that are provided
      const updates: Record<string, unknown> = { updatedAt: now };
      for (const [key, value] of Object.entries(partialPrefs)) {
        if (value !== undefined) {
          updates[key] = value;
        }
      }
      await ctx.db.patch(existing._id, updates);
      console.log("[userPreferences.upsert] Updated preferences for user:", userId);
      return existing._id;
    } else {
      // Create new row with defaults merged with provided values
      const prefs = {
        userId,
        language: partialPrefs.language ?? DEFAULT_PREFERENCES.language,
        voice: partialPrefs.voice ?? DEFAULT_PREFERENCES.voice,
        languageHint: partialPrefs.languageHint ?? DEFAULT_PREFERENCES.languageHint,
        defaultDomain: partialPrefs.defaultDomain ?? DEFAULT_PREFERENCES.defaultDomain,
        autoGenerate: partialPrefs.autoGenerate ?? DEFAULT_PREFERENCES.autoGenerate,
        emailNotifications: partialPrefs.emailNotifications ?? DEFAULT_PREFERENCES.emailNotifications,
        preferredInputMode: partialPrefs.preferredInputMode ?? DEFAULT_PREFERENCES.preferredInputMode,
        theme: partialPrefs.theme ?? DEFAULT_PREFERENCES.theme,
        compactView: partialPrefs.compactView ?? DEFAULT_PREFERENCES.compactView,
        defaultDocumentSet: partialPrefs.defaultDocumentSet ?? DEFAULT_PREFERENCES.defaultDocumentSet,
        timezone: partialPrefs.timezone ?? DEFAULT_PREFERENCES.timezone,
        dateFormat: partialPrefs.dateFormat ?? DEFAULT_PREFERENCES.dateFormat,
        pipelineConcurrency: partialPrefs.pipelineConcurrency ?? DEFAULT_PREFERENCES.pipelineConcurrency,
        createdAt: now,
        updatedAt: now,
      };
      const id = await ctx.db.insert("userPreferences", prefs);
      console.log("[userPreferences.upsert] Created preferences for user:", userId);
      return id;
    }
  },
});

// ─── Reset preferences to defaults ─────────────────────────────────
export const reset = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userPreferences")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      console.log("[userPreferences.reset] Deleted preferences for user:", args.userId);
    }
  },
});

// ─── Initialize preferences on first login (lazy) ──────────────────
export const initializePreferences = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userPreferences")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      return existing._id; // Already initialized
    }

    const now = Date.now();
    const id = await ctx.db.insert("userPreferences", {
      userId: args.userId,
      ...DEFAULT_PREFERENCES,
      createdAt: now,
      updatedAt: now,
    });

    console.log("[userPreferences.initializePreferences] Created defaults for user:", args.userId);
    return id;
  },
});
