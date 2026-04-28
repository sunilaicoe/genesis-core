import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ─── OB-002: Get onboarding status ─────────────────────────────────────────
export const getOnboardingStatus = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    if (!user) return { hasCompleted: false, completedAt: undefined };
    return {
      hasCompleted: user.hasCompletedOnboarding === true,
      completedAt: user.onboardingCompletedAt,
    };
  },
});

// ─── OB-003: Mark onboarding complete (idempotent) ─────────────────────────
export const completeOnboarding = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");
    if (!user.hasCompletedOnboarding) {
      await ctx.db.patch(userId, {
        hasCompletedOnboarding: true,
        onboardingCompletedAt: Date.now(),
      });
    }
    return { success: true };
  },
});

// ─── Reset onboarding (allow redo) ─────────────────────────────────────────
export const resetOnboarding = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");
    await ctx.db.patch(userId, {
      hasCompletedOnboarding: false,
      onboardingCompletedAt: undefined,
    });
    return { success: true };
  },
});

// ─── OB-012: Migration helper — mark all pre-existing users as onboarded ───
export const markAllExistingUsersOnboarded = mutation({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    let updated = 0;
    for (const user of users) {
      if (!user.hasCompletedOnboarding) {
        await ctx.db.patch(user._id, {
          hasCompletedOnboarding: true,
          onboardingCompletedAt: user.createdAt, // use their original creation date
        });
        updated++;
      }
    }
    return { updated, total: users.length };
  },
});

// ─── Update user profile ────────────────────────────────────────────
export const updateProfile = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    organisation: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    phone: v.optional(v.string()),
    addressLine1: v.optional(v.string()),
    addressLine2: v.optional(v.string()),
    city: v.optional(v.string()),
    state: v.optional(v.string()),
    country: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    website: v.optional(v.string()),
    bio: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, ...fields } = args;
    await ctx.db.patch(userId, fields);
  },
});

// ─── Get user by email ──────────────────────────────────────────────
export const getByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
  },
});
