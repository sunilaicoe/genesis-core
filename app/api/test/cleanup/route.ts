/**
 * POST /api/test/cleanup
 *
 * Dev-only endpoint used by Playwright tests to delete test users after each test.
 *
 * Body: { email }
 * BLOCKED in production.
 */
import { NextRequest, NextResponse } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  if (!CONVEX_URL) {
    return NextResponse.json({ error: "CONVEX_URL not configured" }, { status: 500 });
  }

  try {
    const { email } = await request.json();
    const result = await fetchMutation(
      api.testHelpers.deleteTestUser,
      { email },
      { url: CONVEX_URL }
    );
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("[test/cleanup]", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
