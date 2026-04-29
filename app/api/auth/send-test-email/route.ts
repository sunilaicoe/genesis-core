import { NextRequest, NextResponse } from "next/server";
import { Resend } from 'resend';

/**
 * POST /api/auth/send-test-email
 * Sends a test email using Resend to verify the configuration
 */
export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "RESEND_API_KEY is not set",
      }, { status: 500 });
    }

    const body = await request.json();
    const testEmail = body.email || 'pittisunilkumar3@gmail.com';

    console.log(`[Test Email] Sending test email to: ${testEmail}`);
    console.log(`[Test Email] From: ${fromEmail}`);
    console.log(`[Test Email] API Key (first 5 chars): ${apiKey.slice(0, 5)}...`);

    const resend = new Resend(apiKey);

    console.log('[Test Email] Calling Resend API...');

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: testEmail,
      subject: 'Test Email from GENESIS',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>Test Email from GENESIS</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px;">
              <h1 style="font-size: 32px; font-weight: 300; margin: 0;">GENESIS<span style="color: #dc2626;">.</span></h1>
              <p style="color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.2em;">AI Center of Excellence</p>
              
              <h2 style="margin-top: 30px;">Test Email Successful!</h2>
              <p>If you're seeing this email, the Resend integration is working correctly.</p>
              
              <div style="margin-top: 30px; padding: 15px; background: #f5f5f5; border-radius: 4px;">
                <p style="margin: 0; font-size: 14px;"><strong>Test Details:</strong></p>
                <p style="margin: 5px 0; font-size: 13px;">Sent to: ${testEmail}</p>
                <p style="margin: 5px 0; font-size: 13px;">From: ${fromEmail}</p>
                <p style="margin: 5px 0; font-size: 13px;">Time: ${new Date().toISOString()}</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
GENESIS - Test Email

Test Email Successful!

If you're seeing this email, the Resend integration is working correctly.

Test Details:
- Sent to: ${testEmail}
- From: ${fromEmail}
- Time: ${new Date().toISOString()}
      `,
    });

    if (error) {
      console.error('[Test Email] Resend API error:', error);
      return NextResponse.json({
        success: false,
        error: error.message || 'Unknown Resend error',
        errorDetails: error,
      }, { status: 500 });
    }

    console.log('[Test Email] Success! Email ID:', data?.id);

    return NextResponse.json({
      success: true,
      message: `Test email sent successfully to ${testEmail}`,
      emailId: data?.id,
      from: fromEmail,
    });

  } catch (error) {
    console.error('[Test Email] Exception:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 });
  }
}
