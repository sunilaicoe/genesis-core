/**
 * lib/hooks/useConvexUserId.ts
 *
 * Returns the Convex `Id<"users">` for the currently authenticated user,
 * or `undefined` while loading / unauthenticated.
 *
 * Replaces the copy-pasted pattern that appeared in 5 places:
 *
 *   const convexUser = useQuery(
 *     api.users.getByEmail,
 *     user?.email ? { email: user.email } : "skip",
 *   );
 *   const userId = convexUser?._id as Id<"users"> | undefined;
 */
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useAuth } from "@/app/auth/AuthProvider";

export function useConvexUserId(): Id<"users"> | undefined {
  const { user } = useAuth();
  const convexUser = useQuery(
    api.users.getByEmail,
    user?.email ? { email: user.email } : "skip",
  );
  return convexUser?._id as Id<"users"> | undefined;
}
