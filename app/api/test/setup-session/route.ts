/**
 * POST /api/test/setup-session
 *
 * Dev-only endpoint used by Playwright E2E tests to inject a test user session.
 *
 * Body: { email, name?, hasCompletedOnboarding }
 * Response: { sessionToken, userId, hasCompletedOnboarding }
 * Side-effect: sets session_token and (optionally) onboarding_done cookies.
 *
 * BLOCKED in production via NODE_ENV guard.
 */
import { NextRequest, NextResponse } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function POST(request: NextRequest) {
  // Hard guard — never allow in production
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  if (!CONVEX_URL) {
    return NextResponse.json({ error: "CONVEX_URL not configured" }, { status: 500 });
  }

  try {
    const body = await request.json();
    const {
      email = "test-onboarding@playwright.local",
      name = "Test User",
      hasCompletedOnboarding = false,
    } = body;

    // Create user + session via Convex test helper
    const result = await fetchMutation(
      api.testHelpers.createTestSession,
      { email, name, hasCompletedOnboarding },
      { url: CONVEX_URL }
    );

    const cookieOpts = {
      httpOnly: true,
      secure: false, // local dev is http
      sameSite: "lax" as const,
      maxAge: 60 * 60, // 1 hour
      path: "/",
    };

    const response = NextResponse.json({
      success: true,
      sessionToken: result.sessionToken,
      userId: result.userId,
      hasCompletedOnboarding: result.hasCompletedOnboarding,
    });

    response.cookies.set("session_token", result.sessionToken, cookieOpts);

    // Set onboarding_done cookie only if onboarding is already complete
    if (result.hasCompletedOnboarding) {
      response.cookies.set("onboarding_done", "1", cookieOpts);
    } else {
      // Explicitly clear the cookie in case a previous test set it
      response.cookies.delete("onboarding_done");
    }

    return response;
  } catch (error) {
    console.error("[test/setup-session]", error);
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
