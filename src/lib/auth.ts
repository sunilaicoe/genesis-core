/**
 * Auth helpers — reusable middleware for Convex functions.
 *
 * Usage:
 *   const user = await requireUser(ctx, sessionToken);
 *   const admin = await requireAdmin(ctx, sessionToken);
 */

import { QueryCtx, MutationCtx } from "../_generated/server";
import { Doc } from "../_generated/dataModel";

export type Role = "admin" | "user";

export interface AuthenticatedUser {
  userId: Doc<"users">["_id"];
  email: string;
  name: string;
  role: Role;
}

/**
 * Validate session token and return the authenticated user.
 * Throws if session is invalid, expired, or user not found.
 */
export async function requireUser(
  ctx: QueryCtx | MutationCtx,
  sessionToken: string | undefined
): Promise<AuthenticatedUser> {
  if (!sessionToken) {
    throw new Error("Not authenticated — no session token provided");
  }

  const now = Date.now();

  const session = await ctx.db
    .query("sessions")
    .withIndex("by_token", (q: any) => q.eq("token", sessionToken))
    .first();

  if (!session) {
    throw new Error("Invalid session");
  }

  if (session.expiresAt < now) {
    throw new Error("Session expired — please log in again");
  }

  const user = await ctx.db.get(session.userId);
  if (!user) {
    throw new Error("User not found");
  }

  return {
    userId: user._id,
    email: user.email,
    name: user.name,
    role: (user.role as Role) || "user",
  };
}

/**
 * Require the authenticated user to have the "admin" role.
 * Throws if not authenticated or not an admin.
 */
export async function requireAdmin(
  ctx: QueryCtx | MutationCtx,
  sessionToken: string | undefined
): Promise<AuthenticatedUser> {
  const user = await requireUser(ctx, sessionToken);

  if (user.role !== "admin") {
    throw new Error("Admin access required");
  }

  return user;
}
