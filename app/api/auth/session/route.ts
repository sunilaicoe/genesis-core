import { NextRequest, NextResponse } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

// Get Convex URL for server-side operations
// IMPORTANT: Prefer NEXT_PUBLIC_CONVEX_URL (auto-set by `npx convex dev`) over CONVEX_URL.
// If they mismatch, sessions are stored in one deployment but mutations run against the other → "Invalid session".
const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function GET(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session_token")?.value;

    if (!sessionToken) {
      return NextResponse.json({ user: null });
    }

    // Check if Convex URL is configured
    if (!CONVEX_URL) {
      console.error("[Session] CONVEX_URL is not configured");
      return NextResponse.json({ user: null });
    }

    // Validate the session
    const user = await fetchQuery(
      api.auth.validateSession,
      { sessionToken },
      { url: CONVEX_URL }
    );

    if (!user) {
      // Clear invalid cookie
      const response = NextResponse.json({ user: null });
      response.cookies.delete("session_token");
      return response;
    }

    return NextResponse.json({ user, sessionToken });
  } catch (error) {
    console.error("[Session] Error in session API:", error);
    return NextResponse.json(
      { user: null, error: "Failed to validate session" },
      { status: 500 }
    );
  }
}
