/**
 * GET  /api/test/magic-link-token?email=xxx        — fetch latest unused token
 * POST /api/test/magic-link-token                  — create a magic link directly (bypasses whitelist)
 *
 * Dev-only. Used by Playwright tests to simulate clicking the magic link email.
 */
import { NextRequest, NextResponse } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const email = request.nextUrl.searchParams.get("email");
  if (!email) return NextResponse.json({ error: "email param required" }, { status: 400 });

  const result = await fetchMutation(
    api.testHelpers.getLatestMagicLinkToken,
    { email },
    { url: CONVEX_URL! }
  );
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const { email, name } = await request.json();
  if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });

  const result = await fetchMutation(
    api.testHelpers.createTestMagicLink,
    { email, name },
    { url: CONVEX_URL! }
  );
  return NextResponse.json(result);
}
