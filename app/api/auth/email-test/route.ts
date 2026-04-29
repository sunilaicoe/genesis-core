import { NextRequest, NextResponse } from "next/server";
import { verifyResendConfiguration } from "@/lib/auth-utils";

/**
 * GET /api/auth/email-test
 * Tests the Resend configuration to verify email sending works
 * This endpoint should be disabled in production or protected
 */
export async function GET(request: NextRequest) {
  // Only allow in development mode or with secret token
  const isDev = process.env.NODE_ENV !== "production";
  const secretToken = request.nextUrl.searchParams.get("token");
  const expectedToken = process.env.EMAIL_TEST_TOKEN;

  if (!isDev && (!secretToken || secretToken !== expectedToken)) {
    return NextResponse.json(
      { error: "This endpoint is disabled in production" },
      { status: 403 }
    );
  }

  try {
    const result = await verifyResendConfiguration();

    // Show config details
    const configDetails = {
      resendApiKey: process.env.RESEND_API_KEY ? `${process.env.RESEND_API_KEY.slice(0, 5)}***` : "NOT SET",
      fromEmail: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev (default)",
    };

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Resend configuration is valid and ready to send emails!",
        config: configDetails,
        details: result.details,
      });
    } else {
      return NextResponse.json({
        success: false,
        error: result.error,
        config: configDetails,
        troubleshooting: [
          "1. Check if RESEND_API_KEY is set correctly",
          "2. Verify your API key at https://resend.com/api-keys",
          "3. For production, verify your sender domain in Resend",
          "4. For testing, use onboarding@resend.dev as sender",
        ],
      }, { status: 500 });
    }
  } catch (error) {
    console.error("[Email Test] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        config: {
          resendApiKey: process.env.RESEND_API_KEY ? "SET (hidden)" : "NOT SET",
          fromEmail: process.env.RESEND_FROM_EMAIL || "NOT SET (will use default)",
        },
      },
      { status: 500 }
    );
  }
}
