import { NextRequest, NextResponse } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { sendMagicLinkEmail } from "@/lib/auth-utils";

// Get Convex URL for server-side operations
const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || process.env.CONVEX_URL;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Check if Convex URL is configured
    if (!CONVEX_URL) {
      console.error("CONVEX_URL is not configured");
      return NextResponse.json(
        { error: "Server configuration error. Please contact support." },
        { status: 500 }
      );
    }

    // Request magic link from Convex
    const result = await fetchMutation(
      api.auth.requestMagicLink,
      { email, ...(name?.trim() ? { name: name.trim() } : {}) },
      { url: CONVEX_URL }
    );

    // Handle pending access request (not whitelisted)
    if (!result.success && result.pending) {
      return NextResponse.json({
        success: false,
        pending: true,
        message: result.message || "Your access request is being reviewed. You will be notified shortly.",
      });
    }

    if (!result.success) {
      return NextResponse.json(
        { error: "Failed to generate magic link" },
        { status: 500 }
      );
    }

    // Get the base URL from env (preferred) or derive from request headers.
    // APP_URL / NEXT_PUBLIC_APP_URL must be set in Vercel dashboard for production.
    // Fallback uses x-forwarded-* headers which are reliable behind Vercel/proxies.
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0].trim() ?? 'https';
    const forwardedHost = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? request.nextUrl.host;
    const derivedUrl = `${forwardedProto}://${forwardedHost}`;

    // In development, always use the derived URL (localhost:3012) so magic links
    // point to the local server. In production, prefer the explicit env vars.
    const baseUrl =
      process.env.NODE_ENV === 'development'
        ? derivedUrl
        : (process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || derivedUrl);

    console.log(`[Magic Link] Sending magic link to ${email} with base URL: ${baseUrl} (derived: ${derivedUrl})`);

    // Send the magic link email
    const emailResult = await sendMagicLinkEmail(email, result.token!, baseUrl);

    if (!emailResult.success) {
      console.error("[Magic Link] Failed to send email:", emailResult.error);
      return NextResponse.json(
        {
          error: "Failed to send email. Please try again later.",
          details: emailResult.error,
        },
        { status: 500 }
      );
    }

    console.log(`[Magic Link] Successfully sent magic link to ${email}`);

    return NextResponse.json({
      success: true,
      message: "Magic link sent! Please check your email.",
    });
  } catch (error) {
    console.error("[Magic Link] Error in send-magic-link API:", error);
    return NextResponse.json(
      {
        error: "An error occurred while processing your request",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
