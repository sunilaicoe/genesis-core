import { NextRequest, NextResponse } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

// Get Convex URL for server-side operations
const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function POST(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session_token")?.value;

    if (sessionToken && CONVEX_URL) {
      // Invalidate the session in Convex
      try {
        await fetchMutation(
          api.auth.logout,
          { sessionToken },
          { url: CONVEX_URL }
        );
      } catch (convexError) {
        // Log but don't fail - we still want to clear the cookie
        console.error("[Logout] Failed to invalidate Convex session:", convexError);
      }
    }

    // Clear the session cookie
    const response = NextResponse.json({ success: true });
    response.cookies.delete("session_token");

    return response;
  } catch (error) {
    console.error("[Logout] Error in logout API:", error);

    // Still clear the cookie even if Convex mutation fails
    const response = NextResponse.json({ success: true });
    response.cookies.delete("session_token");

    return response;
  }
}
