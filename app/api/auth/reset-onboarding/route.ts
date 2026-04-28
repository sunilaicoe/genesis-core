import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session_token")?.value;

  if (!sessionToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    // Validate session to get userId
    const session = await convex.query(api.auth.validateSession, { sessionToken });
    if (!session?.userId) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    // Reset onboarding flag in Convex
    await convex.mutation(api.users.resetOnboarding, { userId: session.userId });

    // Clear the onboarding_done cookie so middleware redirects them back to /onboarding
    const response = NextResponse.json({ success: true });
    response.cookies.set("onboarding_done", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });
    return response;
  } catch (err) {
    console.error("[reset-onboarding]", err);
    return NextResponse.json({ error: "Failed to reset onboarding" }, { status: 500 });
  }
}
