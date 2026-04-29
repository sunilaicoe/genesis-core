import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

// ── Helper: Generate a unique 24-character API key ───────────────────────────

function generateApiKey(): string {
  // Generate 24 characters: mix of uppercase, lowercase, and numbers
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const array = crypto.getRandomValues(new Uint8Array(24));
  let key = "";
  for (let i = 0; i < 24; i++) {
    key += chars[array[i] % chars.length];
  }
  return key;
}

// ── Helper: Get key prefix for display (first 8 chars) ───────────────────────

function getKeyPrefix(key: string): string {
  return key.slice(0, 8);
}

// ── Create a new API key ─────────────────────────────────────────────────────

export const create = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    expiresInDays: v.optional(v.number()), // null = never expires
  },
  handler: async (ctx, args) => {
    const { userId, name, expiresInDays } = args;

    // Validate user exists
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Validate name
    const trimmedName = name.trim();
    if (!trimmedName) {
      throw new Error("API key name is required");
    }
    if (trimmedName.length > 100) {
      throw new Error("API key name must be 100 characters or less");
    }

    // Validate expiresInDays
    if (expiresInDays !== undefined) {
      if (expiresInDays < 1 || expiresInDays > 365) {
        throw new Error("Expiration must be between 1 and 365 days");
      }
    }

    // Generate unique API key
    const key = generateApiKey();
    const keyPrefix = getKeyPrefix(key);

    // Check for uniqueness (extremely unlikely collision, but let's be safe)
    const existingKey = await ctx.db
      .query("apiKeys")
      .withIndex("by_key", (q) => q.eq("key", key))
      .first();

    if (existingKey) {
      // Try again (this is extremely rare)
      throw new Error("Key collision detected, please try again");
    }

    // Calculate expiration
    const now = Date.now();
    let expiresAt: number | undefined = undefined;
    if (expiresInDays !== undefined) {
      expiresAt = now + expiresInDays * 24 * 60 * 60 * 1000;
    }

    // Insert the API key
    const apiKeyId = await ctx.db.insert("apiKeys", {
      userId,
      name: trimmedName,
      key,
      keyPrefix,
      expiresAt,
      isActive: true,
      createdAt: now,
    });

    return {
      success: true,
      apiKey: {
        _id: apiKeyId,
        name: trimmedName,
        key, // Only returned once at creation!
        keyPrefix,
        expiresAt,
        isActive: true,
        createdAt: now,
      },
    };
  },
});

// ── List all API keys for the current user ───────────────────────────────────

export const list = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const { userId } = args;

    // Get all API keys for this user
    const apiKeys = await ctx.db
      .query("apiKeys")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    // Return without the full key (security)
    return apiKeys.map((key) => ({
      _id: key._id,
      name: key.name,
      keyPrefix: key.keyPrefix,
      expiresAt: key.expiresAt,
      isActive: key.isActive,
      lastUsedAt: key.lastUsedAt,
      createdAt: key.createdAt,
      revokedAt: key.revokedAt,
      // Check if expired
      isExpired: key.expiresAt ? key.expiresAt < Date.now() : false,
    }));
  },
});

// ── Revoke an API key ───────────────────────────────────────────────────────

export const revoke = mutation({
  args: {
    userId: v.id("users"),
    apiKeyId: v.id("apiKeys"),
  },
  handler: async (ctx, args) => {
    const { userId, apiKeyId } = args;

    // Get the API key
    const apiKey = await ctx.db.get(apiKeyId);
    if (!apiKey) {
      throw new Error("API key not found");
    }

    // Verify ownership
    if (apiKey.userId.toString() !== userId.toString()) {
      throw new Error("You don't have permission to revoke this API key");
    }

    // Revoke the key
    await ctx.db.patch(apiKeyId, {
      isActive: false,
      revokedAt: Date.now(),
    });

    return { success: true };
  },
});

// ── Delete an API key permanently ───────────────────────────────────────────

export const remove = mutation({
  args: {
    userId: v.id("users"),
    apiKeyId: v.id("apiKeys"),
  },
  handler: async (ctx, args) => {
    const { userId, apiKeyId } = args;

    // Get the API key
    const apiKey = await ctx.db.get(apiKeyId);
    if (!apiKey) {
      throw new Error("API key not found");
    }

    // Verify ownership
    if (apiKey.userId.toString() !== userId.toString()) {
      throw new Error("You don't have permission to delete this API key");
    }

    // Delete the key
    await ctx.db.delete(apiKeyId);

    return { success: true };
  },
});

// ── Validate an API key (for use by other services) ──────────────────────────

export const validate = query({
  args: {
    apiKey: v.string(),
  },
  handler: async (ctx, args) => {
    const { apiKey } = args;

    // Find the API key
    const key = await ctx.db
      .query("apiKeys")
      .withIndex("by_key", (q) => q.eq("key", apiKey))
      .first();

    if (!key) {
      return { valid: false, error: "Invalid API key" };
    }

    // Check if active
    if (!key.isActive) {
      return { valid: false, error: "API key has been revoked" };
    }

    // Check if expired
    if (key.expiresAt && key.expiresAt < Date.now()) {
      return { valid: false, error: "API key has expired" };
    }

    // Get user info
    const user = await ctx.db.get(key.userId);

    return {
      valid: true,
      userId: key.userId,
      userEmail: user?.email,
      userName: user?.name,
      keyName: key.name,
    };
  },
});

// ── Update last used timestamp (internal use) ────────────────────────────────

export const updateLastUsed = mutation({
  args: {
    apiKey: v.string(),
  },
  handler: async (ctx, args) => {
    const { apiKey } = args;

    const key = await ctx.db
      .query("apiKeys")
      .withIndex("by_key", (q) => q.eq("key", apiKey))
      .first();

    if (key) {
      await ctx.db.patch(key._id, {
        lastUsedAt: Date.now(),
      });
    }

    return { success: true };
  },
});

// ── Get a single API key by ID ───────────────────────────────────────────────

export const get = query({
  args: {
    userId: v.id("users"),
    apiKeyId: v.id("apiKeys"),
  },
  handler: async (ctx, args) => {
    const { userId, apiKeyId } = args;

    // Get the API key
    const apiKey = await ctx.db.get(apiKeyId);
    if (!apiKey) {
      return null;
    }

    // Verify ownership
    if (apiKey.userId.toString() !== userId.toString()) {
      return null;
    }

    // Return without the full key
    return {
      _id: apiKey._id,
      name: apiKey.name,
      keyPrefix: apiKey.keyPrefix,
      expiresAt: apiKey.expiresAt,
      isActive: apiKey.isActive,
      lastUsedAt: apiKey.lastUsedAt,
      createdAt: apiKey.createdAt,
      revokedAt: apiKey.revokedAt,
      isExpired: apiKey.expiresAt ? apiKey.expiresAt < Date.now() : false,
    };
  },
});

// ── Get API key count for user ───────────────────────────────────────────────

export const count = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const { userId } = args;

    const keys = await ctx.db
      .query("apiKeys")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return keys.length;
  },
});
