"use node";

import { internalAction } from "./_generated/server";
import { v } from "convex/values";

// ─── Pipeline completion email ────────────────────────────────────────────────
//
// Called from queue.ts (internalMutation) via ctx.scheduler.runAfter.
// Uses Resend API directly via fetch — requires RESEND_API_KEY and
// RESEND_FROM_EMAIL to be set in the Convex environment:
//   npx convex env set RESEND_API_KEY re_xxxxx
//   npx convex env set RESEND_FROM_EMAIL noreply@aicoe.io
//   npx convex env set NEXT_PUBLIC_APP_URL https://your-app.vercel.app
//
export const sendPipelineCompleteEmail = internalAction({
  args: {
    toEmail: v.string(),
    userName: v.string(),
    workflowName: v.string(),
    workflowId: v.string(),
    completedCount: v.number(),
    failedCount: v.number(),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://genesis.aicoe.io";

    if (!apiKey) {
      console.error("[email] RESEND_API_KEY not set in Convex environment — skipping email");
      return;
    }

    const success = args.failedCount === 0;
    const workflowUrl = `${appUrl}/home/workflows/${args.workflowId}`;
    const firstName = args.userName.split(" ")[0] || args.userName;

    const subject = success
      ? `✅ Your Genesis documents are ready — ${args.workflowName}`
      : `⚠️ Pipeline completed with errors — ${args.workflowName}`;

    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: #f5f5f5;
        color: #333;
        padding: 40px 20px;
      }
      .container {
        max-width: 560px;
        margin: 0 auto;
        background: #ffffff;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 2px 12px rgba(0,0,0,0.08);
      }
      .header {
        background: #0a0a0a;
        padding: 32px 40px;
        text-align: center;
      }
      .header h1 {
        color: #ffffff;
        font-size: 24px;
        font-weight: 300;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      .header .dot { color: #ef4444; }
      .header .subtitle {
        color: #888;
        font-size: 10px;
        letter-spacing: 0.25em;
        text-transform: uppercase;
        margin-top: 4px;
      }
      .status-bar {
        background: ${success ? "#f0fdf4" : "#fffbeb"};
        border-bottom: 2px solid ${success ? "#22c55e" : "#f59e0b"};
        padding: 16px 40px;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .status-icon { font-size: 20px; }
      .status-text {
        font-size: 14px;
        font-weight: 600;
        color: ${success ? "#15803d" : "#92400e"};
      }
      .body { padding: 32px 40px; }
      .greeting {
        font-size: 16px;
        font-weight: 600;
        color: #111;
        margin-bottom: 12px;
      }
      .message {
        font-size: 14px;
        color: #555;
        line-height: 1.6;
        margin-bottom: 24px;
      }
      .stats {
        display: flex;
        gap: 12px;
        margin-bottom: 28px;
      }
      .stat {
        flex: 1;
        background: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 14px;
        text-align: center;
      }
      .stat-number {
        font-size: 28px;
        font-weight: 700;
        color: #111;
        line-height: 1;
      }
      .stat-label {
        font-size: 11px;
        color: #888;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-top: 4px;
      }
      .stat.failed .stat-number { color: #ef4444; }
      .cta {
        text-align: center;
        margin: 28px 0;
      }
      .cta a {
        display: inline-block;
        background: #0a0a0a;
        color: #ffffff !important;
        text-decoration: none;
        padding: 14px 32px;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }
      .footer {
        background: #f9fafb;
        border-top: 1px solid #e5e7eb;
        padding: 20px 40px;
        text-align: center;
        font-size: 11px;
        color: #999;
        line-height: 1.6;
      }
      .footer a { color: #999; text-decoration: underline; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>GENESIS<span class="dot">.</span></h1>
        <div class="subtitle">AI Centre of Excellence</div>
      </div>

      <div class="status-bar">
        <span class="status-icon">${success ? "✅" : "⚠️"}</span>
        <span class="status-text">${success ? "All documents generated successfully" : "Pipeline completed with errors"}</span>
      </div>

      <div class="body">
        <p class="greeting">Hi ${firstName},</p>
        <p class="message">
          Your Genesis pipeline for <strong>${args.workflowName}</strong> has finished running.
          ${success
            ? "All your SDLC documents are ready to view, download, or share."
            : `${args.completedCount} documents were generated successfully, but ${args.failedCount} agent${args.failedCount === 1 ? "" : "s"} encountered errors.`
          }
        </p>

        <div class="stats">
          <div class="stat">
            <div class="stat-number">${args.completedCount}</div>
            <div class="stat-label">Completed</div>
          </div>
          ${args.failedCount > 0 ? `
          <div class="stat failed">
            <div class="stat-number">${args.failedCount}</div>
            <div class="stat-label">Failed</div>
          </div>` : ""}
          <div class="stat">
            <div class="stat-number">20</div>
            <div class="stat-label">Total Agents</div>
          </div>
        </div>

        <div class="cta">
          <a href="${workflowUrl}">View Your Documents →</a>
        </div>
      </div>

      <div class="footer">
        <p>You're receiving this because email notifications are enabled in your Genesis settings.<br>
        <a href="${appUrl}/home/settings">Manage notification preferences</a></p>
        <p style="margin-top: 8px;">© 2026 AICOE · Genesis Platform</p>
      </div>
    </div>
  </body>
</html>`;

    const text = `Hi ${firstName},

Your Genesis pipeline for "${args.workflowName}" has finished.

${success
  ? `All ${args.completedCount} documents were generated successfully.`
  : `${args.completedCount} documents completed, ${args.failedCount} failed.`
}

View your documents: ${workflowUrl}

---
To manage notification preferences, visit: ${appUrl}/home/settings
© 2026 AICOE · Genesis Platform`;

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: args.toEmail,
          subject,
          html,
          text,
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.error("[email] Resend API error:", response.status, err);
        return;
      }

      const data = await response.json();
      console.log(`[email] Pipeline complete email sent to ${args.toEmail} — ID: ${data.id}`);
    } catch (err) {
      console.error("[email] Failed to send pipeline complete email:", err);
    }
  },
});
