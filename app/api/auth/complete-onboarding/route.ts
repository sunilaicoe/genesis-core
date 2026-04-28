/**
 * POST /api/auth/complete-onboarding
 *
 * OB-003 / OB-004: Called from onboarding Screen 5.
 * Marks the user's onboarding as complete in Convex and sets the
 * `onboarding_done` cookie so middleware stops redirecting to /onboarding.
 */
import { NextRequest, NextResponse } from "next/server";
import { fetchQuery, fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function POST(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session_token")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    if (!CONVEX_URL) {
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    // Validate the session to get userId
    const user = await fetchQuery(
      api.auth.validateSession,
      { sessionToken },
      { url: CONVEX_URL }
    );

    if (!user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    // Mark onboarding complete in Convex (idempotent)
    await fetchMutation(
      api.users.completeOnboarding,
      { userId: user.userId as Id<"users"> },
      { url: CONVEX_URL }
    );

    // Set the onboarding_done cookie so middleware skips the redirect
    const response = NextResponse.json({ success: true });
    response.cookies.set("onboarding_done", "1", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days (same as session)
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("[complete-onboarding] Error:", error);
    return NextResponse.json(
      { error: "Failed to complete onboarding" },
      { status: 500 }
    );
  }
}
