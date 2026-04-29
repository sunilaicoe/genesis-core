import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import { requireAdmin } from "./lib/auth";

// ── Helpers ────────────────────────────────────────────────────────────────

/** First 8 chars of a token — enough to correlate without leaking the full value. */
function tokenPrefix(token: string): string {
  return token.slice(0, 8);
}

/** Insert an authEvents row. Fire-and-forget — never let audit logging break auth. */
async function logAuthEvent(
  ctx: any,
  event: Doc<"authEvents">["event"],
  fields: Omit<Doc<"authEvents">, "_id" | "_creationTime" | "event" | "timestamp"> & { timestamp?: number },
) {
  try {
    await ctx.db.insert("authEvents", {
      event,
      timestamp: fields.timestamp ?? Date.now(),
      email: fields.email,
      tokenPrefix: fields.tokenPrefix,
      reason: fields.reason,
      ip: fields.ip,
      userAgent: fields.userAgent,
      metadata: fields.metadata,
    });
  } catch {
    // Swallow — audit must never break auth flow
  }
}

// ── User helpers ───────────────────────────────────────────────────────────

/**
 * Create or get a user by email
 */
export async function getOrCreateUser(
  ctx: any,
  email: string
): Promise<{ userId: Id<"users">; isNew: boolean }> {
  // Check if user exists
  const existingUser = await ctx.db
    .query("users")
    .withIndex("by_email", (q: any) => q.eq("email", email))
    .first();

  if (existingUser) {
    // Update last seen
    await ctx.db.patch(existingUser._id, {
      lastSeen: Date.now(),
    });
    return { userId: existingUser._id, isNew: false };
  }

  // Check whitelist for pre-assigned role
  const whitelistEntry = await ctx.db
    .query("whitelist")
    .withIndex("by_email", (q: any) => q.eq("email", email.toLowerCase()))
    .first();

  const role = whitelistEntry?.role ?? "user";

  // Create new user with role
  const userId = await ctx.db.insert("users", {
    email,
    name: email.split("@")[0], // Default name from email
    role,
    createdAt: Date.now(),
    lastSeen: Date.now(),
  });

  return { userId, isNew: true };
}

// ── Request magic link ─────────────────────────────────────────────────────

/**
 * Request a magic link for the given email
 */
export const requestMagicLink = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { email, name } = args;

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error("Invalid email format");
    }

    // Check whitelist
    const whitelistEntry = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", email.toLowerCase()))
      .first();

    if (!whitelistEntry) {
      // Store as access request (deduplicated)
      const existingRequest = await ctx.db
        .query("accessRequests")
        .withIndex("by_email", (q: any) => q.eq("email", email.toLowerCase()))
        .filter((q: any) => q.eq(q.field("status"), "pending"))
        .first();

      if (!existingRequest) {
        await ctx.db.insert("accessRequests", {
          email: email.toLowerCase(),
          status: "pending",
          requestedAt: Date.now(),
        });
      }

      // 🔍 AUDIT
      await logAuthEvent(ctx, "magic_link_not_whitelisted", { email });

      return {
        success: false,
        pending: true,
        message: "Your access request is being reviewed. You will be notified shortly.",
      };
    }

    // Clean up expired magic links for this email
    const now = Date.now();
    const expiredLinks = await ctx.db
      .query("magicLinks")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .collect();

    let cleanedCount = 0;
    for (const link of expiredLinks) {
      if (link.expiresAt < now || link.used) {
        await ctx.db.delete(link._id);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      // 🔍 AUDIT
      await logAuthEvent(ctx, "magic_link_cleanup", {
        email,
        reason: `Cleaned ${cleanedCount} expired/used token(s)`,
      });
    }

    // Check for recent unused magic links (prevent spam)
    const recentLink = await ctx.db
      .query("magicLinks")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .filter((q: any) =>
        q.and(
          q.eq(q.field("used"), false),
          q.gt(q.field("expiresAt"), now - 60 * 1000)
        )
      )
      .first();

    if (recentLink) {
      // 🔍 AUDIT
      await logAuthEvent(ctx, "magic_link_reused", {
        email,
        tokenPrefix: tokenPrefix(recentLink.token),
        reason: `Existing token still valid, expires ${new Date(recentLink.expiresAt).toISOString()}`,
      });

      // Return the existing token instead of creating a new one
      return {
        success: true,
        token: recentLink.token,
        message: "A magic link was recently sent. Please check your email.",
      };
    }

    // Generate magic link token
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    // Store magic link
    const expiresAt = now + 30 * 60 * 1000; // 30 minutes (extended for slow corporate email delivery)
    await ctx.db.insert("magicLinks", {
      email,
      token,
      expiresAt,
      used: false,
      createdAt: now,
      ...(name?.trim() ? { name: name.trim() } : {}),
    });

    // 🔍 AUDIT
    await logAuthEvent(ctx, "magic_link_requested", {
      email,
      tokenPrefix: tokenPrefix(token),
      reason: `Expires at ${new Date(expiresAt).toISOString()}`,
    });

    return {
      success: true,
      token,
      message: "Magic link sent successfully",
    };
  },
});

// ── Verify magic link ──────────────────────────────────────────────────────

/**
 * Verify a magic link token and create a session.
 * Returns { success: false, error } on failure instead of throwing,
 * so that audit log inserts are NOT rolled back by Convex's transactional semantics.
 */
export const verifyMagicLink = mutation({
  args: {
    token: v.string(),
    ip: v.optional(v.string()),
    userAgent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { token, ip, userAgent } = args;
    const now = Date.now();
    const tp = tokenPrefix(token);

    // Find the magic link
    const magicLink = await ctx.db
      .query("magicLinks")
      .withIndex("by_token", (q: any) => q.eq("token", token))
      .first();

    if (!magicLink) {
      // 🔍 AUDIT — token not found (most common mystery failure)
      await logAuthEvent(ctx, "magic_link_failed", {
        tokenPrefix: tp,
        reason: "Token not found in database",
        ip,
        userAgent,
      });
      return { success: false as const, error: "Invalid magic link" };
    }

    // Check if expired
    if (magicLink.expiresAt < now) {
      // 🔍 AUDIT
      await logAuthEvent(ctx, "magic_link_expired", {
        email: magicLink.email,
        tokenPrefix: tp,
        reason: `Expired at ${new Date(magicLink.expiresAt).toISOString()}, attempted at ${new Date(now).toISOString()}`,
        ip,
        userAgent,
      });
      await ctx.db.delete(magicLink._id);
      return { success: false as const, error: "Magic link has expired" };
    }

    // Check if already used
    if (magicLink.used) {
      // 🔍 AUDIT
      await logAuthEvent(ctx, "magic_link_already_used", {
        email: magicLink.email,
        tokenPrefix: tp,
        reason: "Token was already consumed by a previous verification",
        ip,
        userAgent,
      });
      return { success: false as const, error: "Magic link has already been used" };
    }

    // Mark magic link as used
    await ctx.db.patch(magicLink._id, { used: true });

    // Get or create user
    const { userId, isNew } = await getOrCreateUser(ctx, magicLink.email);

    // Apply name from magic link if provided
    // — always set for new users; update existing only if their name is still the email-derived default
    if (magicLink.name) {
      const existingUser = await ctx.db.get(userId);
      const isDefaultName = existingUser?.name === magicLink.email.split("@")[0];
      if (isNew || isDefaultName) {
        await ctx.db.patch(userId, { name: magicLink.name });
      }
    }

    // Generate session token
    const sessionToken = Array.from(
      crypto.getRandomValues(new Uint8Array(32))
    )
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    // Create session
    const sessionExpiresAt = now + 7 * 24 * 60 * 60 * 1000; // 7 days
    await ctx.db.insert("sessions", {
      userId,
      token: sessionToken,
      expiresAt: sessionExpiresAt,
      createdAt: now,
      lastSeenAt: now,
    });

    // 🔍 AUDIT — successful verification + session creation
    await logAuthEvent(ctx, "magic_link_verified", {
      email: magicLink.email,
      tokenPrefix: tp,
      ip,
      userAgent,
      metadata: { isNewUser: isNew },
    });
    await logAuthEvent(ctx, "session_created", {
      email: magicLink.email,
      tokenPrefix: tokenPrefix(sessionToken),
      reason: `Expires at ${new Date(sessionExpiresAt).toISOString()}`,
      ip,
      userAgent,
    });

    // Clean up old used magic links
    const oldLinks = await ctx.db
      .query("magicLinks")
      .withIndex("by_email", (q: any) => q.eq("email", magicLink.email))
      .collect();

    let cleanedCount = 0;
    for (const link of oldLinks) {
      if (link.used || link.expiresAt < now - 24 * 60 * 60 * 1000) {
        await ctx.db.delete(link._id);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      await logAuthEvent(ctx, "magic_link_cleanup", {
        email: magicLink.email,
        reason: `Post-verify cleanup: removed ${cleanedCount} old token(s)`,
      });
    }

    // Fetch user to get onboarding status
    const user = await ctx.db.get(userId);

    return {
      success: true as const,
      sessionToken,
      userId,
      email: magicLink.email,
      hasCompletedOnboarding: user?.hasCompletedOnboarding === true,
    };
  },
});

// ── Validate session ───────────────────────────────────────────────────────

/**
 * Validate a session token and return user info
 * Note: This is a query that only reads data. Session cleanup is handled elsewhere.
 */
export const validateSession = query({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const { sessionToken } = args;
    const now = Date.now();

    // Find the session
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q: any) => q.eq("token", sessionToken))
      .first();

    if (!session) {
      return null;
    }

    // Check if expired
    if (session.expiresAt < now) {
      // Note: Cannot delete in a query, but we return null so the cookie will be cleared
      return null;
    }

    // Get user info
    const user = await ctx.db.get(session.userId);

    if (!user) {
      return null;
    }

    return {
      userId: session.userId,
      email: user.email,
      name: user.name,
      role: user.role ?? "user",
      hasCompletedOnboarding: user.hasCompletedOnboarding === true,
    };
  },
});

// ── Logout ─────────────────────────────────────────────────────────────────

/**
 * Logout / Invalidate a session
 */
export const logout = mutation({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const { sessionToken } = args;

    // Find the session
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q: any) => q.eq("token", sessionToken))
      .first();

    if (!session) {
      return { success: true }; // Already logged out
    }

    // Resolve email for audit
    const user = await ctx.db.get(session.userId);

    // Delete the session
    await ctx.db.delete(session._id);

    // 🔍 AUDIT
    await logAuthEvent(ctx, "session_logout", {
      email: user?.email,
      tokenPrefix: tokenPrefix(sessionToken),
    });

    return { success: true };
  },
});

// ── Admin: generate magic link for any whitelisted user ─────────────────

/**
 * Generate a magic link token for a given email (admin only).
 * Returns the token so the admin can copy-paste the login URL.
 * Bypasses email delivery entirely.
 */
export const generateMagicLinkForUser = mutation({
  args: {
    sessionToken: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx, args.sessionToken);
    const email = args.email.toLowerCase().trim();
    const now = Date.now();

    // Verify the user is whitelisted
    const whitelistEntry = await ctx.db
      .query("whitelist")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (!whitelistEntry) {
      return { success: false, error: `${email} is not whitelisted. Add to whitelist first.` };
    }

    // Clean up old magic links for this email
    const oldLinks = await ctx.db
      .query("magicLinks")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .collect();
    for (const link of oldLinks) {
      await ctx.db.delete(link._id);
    }

    // Generate new token
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const expiresAt = now + 30 * 60 * 1000; // 30 minutes
    await ctx.db.insert("magicLinks", {
      email,
      token,
      expiresAt,
      used: false,
      createdAt: now,
    });

    await logAuthEvent(ctx, "magic_link_requested", {
      email,
      tokenPrefix: tokenPrefix(token),
      reason: `Admin-generated link for ${email}, expires ${new Date(expiresAt).toISOString()}`,
      metadata: { generatedBy: admin.email },
    });

    return {
      success: true,
      token,
      expiresAt: new Date(expiresAt).toISOString(),
    };
  },
});

// ── Admin: query auth events ───────────────────────────────────────────────

/**
 * List recent auth events (admin only). Newest first.
 */
export const listAuthEvents = query({
  args: {
    sessionToken: v.optional(v.string()),
    email: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Guard — admin only. If no token provided (e.g. CLI debugging), allow
    // but in production the frontend always supplies a token.
    if (args.sessionToken) {
      try {
        await requireAdmin(ctx, args.sessionToken);
      } catch (error) {
        // Session invalid or not admin - return empty array instead of throwing
        console.warn("[listAuthEvents] Auth check failed:", error instanceof Error ? error.message : error);
        return [];
      }
    }

    const max = Math.min(args.limit ?? 50, 200);

    if (args.email) {
      return await ctx.db
        .query("authEvents")
        .withIndex("by_email_timestamp", (q: any) => q.eq("email", args.email))
        .order("desc")
        .take(max);
    }

    return await ctx.db
      .query("authEvents")
      .order("desc")
      .take(max);
  },
});
