import { Resend } from 'resend';

// Resend Configuration
function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.warn('[Resend] Missing RESEND_API_KEY environment variable.');
    return null;
  }

  return new Resend(apiKey);
}

// Get sender email from env or use default
function getSenderEmail(): string {
  return process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
}

// Token generation utilities
export function generateMagicLinkToken(): string {
  // Generate a cryptographically secure random token
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

// Token expiration
export const MAGIC_LINK_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes (extended for slow corporate email delivery)
export const SESSION_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Send magic link email using Resend
export async function sendMagicLinkEmail(
  email: string,
  token: string,
  baseUrl: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const resend = getResendClient();
    const fromEmail = getSenderEmail();

    if (!resend) {
      console.error('[Resend] Client not configured');
      return {
        success: false,
        error: 'Email service not configured. Please contact support.',
      };
    }

    const magicLink = `${baseUrl}/auth/verify?token=${token}`;

    console.log(`[Resend] Preparing to send magic link email to ${email}`);
    console.log(`[Resend] Magic link: ${magicLink}`);
    console.log(`[Resend] From email: ${fromEmail}`);

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: 'Your Magic Link to Sign In - GENESIS',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Sign In to GENESIS</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
              }
              .container {
                background-color: #ffffff;
                border-radius: 8px;
                padding: 40px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
              }
              .logo {
                text-align: center;
                margin-bottom: 30px;
              }
              .logo h1 {
                font-size: 32px;
                font-weight: 300;
                letter-spacing: -0.5px;
                margin: 0;
              }
              .logo .dot{
                color: #dc2626;
              }
              .logo .subtitle{
                font-size: 10px;
                text-transform: uppercase;
                letter-spacing: 0.2em;
                color: #666;
                margin-top: 5px;
              }
              h2 {
                color: #1a1a1a;
                font-size: 20px;
                margin-bottom: 20px;
                font-weight: 600;
              }
              p {
                margin-bottom: 16px;
                font-size: 15px;
                color: #444;
              }
              .button-container {
                text-align: center;
                margin: 32px 0;
              }
              .button{
                display: inline-block;
                background-color: #000000;
                color: #ffffff !important;
                text-decoration: none;
                padding: 14px 32px;
                border-radius: 4px;
                font-weight: 500;
                font-size: 14px;
                text-transform: uppercase;
                letter-spacing: 0.1em;
              }
              .button:hover{
                background-color: #333333;
              }
              .footer{
                margin-top: 32px;
                padding-top: 20px;
                border-top: 1px solid #eaeaea;
                font-size: 12px;
                color: #999;
                text-align: center;
              }
              .code{
                background-color: #f4f4f4;
                padding: 12px;
                border-radius: 4px;
                font-family: monospace;
                font-size: 13px;
                word-break: break-all;
                margin-top: 16px;
                border: 1px solid #e0e0e0;
              }
              .warning{
                background-color: #fef3c7;
                border-left: 4px solid #f59e0b;
                padding: 12px;
                margin: 20px 0;
                border-radius: 4px;
                font-size: 13px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="logo">
                <h1>GENESIS<span class="dot">.</span></h1>
                <div class="subtitle">AI Center of Excellence</div>
              </div>

              <h2>Sign In to Your Account</h2>
              <p>Hello,</p>
              <p>Click the button below to sign in to your GENESIS account. This magic link will expire in <strong>30 minutes</strong>.</p>

              <div class="button-container">
                <a href="${magicLink}" class="button">Sign In</a>
              </div>

              <p style="font-size: 13px; color: #666;">If the button doesn't work, copy and paste this link into your browser:</p>
              <div class="code">${magicLink}</div>

              <div class="warning">
                <strong>Security Notice:</strong> If you didn't request this link, you can safely ignore this email. Your account remains secure.
              </div>

              <div class="footer">
                <p>This is an automated message from GENESIS Platform.<br>AI Center of Excellence &copy; 2026</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
GENESIS - Sign In to Your Account

Hello,

Click the link below to sign in to your GENESIS account. This magic link will expire in 30 minutes.

${magicLink}

If the button doesn't work, copy and paste the link above into your browser.

Security Notice: If you didn't request this link, you can safely ignore this email. Your account remains secure.

---
This is an automated message from GENESIS Platform.
AI Center of Excellence
      `,
    });

    if (error) {
      console.error('[Resend] Error sending email:', error);
      return {
        success: false,
        error: error.message || 'Failed to send email',
      };
    }

    console.log(`[Resend] Email sent successfully! ID: ${data?.id}`);
    return { success: true };
  } catch (error) {
    console.error('[Resend] Error sending magic link email:', error);
    if (error instanceof Error) {
      console.error('[Resend] Error name:', error.name);
      console.error('[Resend] Error message:', error.message);
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send email',
    };
  }
}

// Verify Resend configuration
export async function verifyResendConfiguration(): Promise<{ success: boolean; error?: string; details?: any }> {
  try {
    const resend = getResendClient();

    if (!resend) {
      return {
        success: false,
        error: 'Resend not configured. Please set RESEND_API_KEY environment variable.',
      };
    }

    // Try to send a test email or just verify the API key is set
    console.log('[Resend] Configuration verified successfully');
    return {
      success: true,
      details: {
        fromEmail: getSenderEmail(),
        configured: true,
      }
    };
  } catch (error) {
    console.error('[Resend] Verification failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Resend verification failed',
    };
  }
}

// Extract token from Authorization header
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}
