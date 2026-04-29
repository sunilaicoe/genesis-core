import { NextRequest, NextResponse } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

// Get Convex URL for server-side operations
const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { error: "Token is required" },
        { status: 400 }
      );
    }

    // Check if Convex URL is configured
    if (!CONVEX_URL) {
      console.error("[Verify] CONVEX_URL is not configured");
      return NextResponse.json(
        { error: "Server configuration error. Please contact support." },
        { status: 500 }
      );
    }

    // Extract client info for audit trail
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
      request.headers.get("x-real-ip") ??
      undefined;
    const userAgent = request.headers.get("user-agent") ?? undefined;

    // Verify the magic link and create session
    const result = await fetchMutation(
      api.auth.verifyMagicLink,
      { token, ip, userAgent },
      { url: CONVEX_URL }
    );

    // Handle failure (returned, not thrown — so audit logs survive)
    if (!result.success) {
      console.warn(`[Verify] Magic link verification failed: ${result.error}`);
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    console.log(`[Verify] Successfully verified magic link for ${result.email}`);

    // Set the session token as an HTTP-only cookie
    const response = NextResponse.json({
      success: true,
      userId: result.userId,
      email: result.email,
      hasCompletedOnboarding: result.hasCompletedOnboarding,
    });

    const cookieOpts = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    };

    // Set HTTP-only session cookie
    response.cookies.set("session_token", result.sessionToken, cookieOpts);

    // OB-004: If the user has already completed onboarding, mark the cookie so
    // middleware can skip the /onboarding redirect for returning users.
    if (result.hasCompletedOnboarding) {
      response.cookies.set("onboarding_done", "1", cookieOpts);
    }

    return response;
  } catch (error) {
    console.error("[Verify] Error in verify API:", error);

    return NextResponse.json(
      {
        error: "An error occurred while verifying the magic link",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
