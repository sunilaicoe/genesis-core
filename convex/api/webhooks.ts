/**
 * @module api/webhooks
 * @description Webhook System — event-driven notifications
 * 
 * Events:
 * - session.completed — workflow finished successfully
 * - session.failed — workflow failed
 * - artifact.created — new artifact generated
 * 
 * Webhooks are signed with HMAC-SHA256 for verification.
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";
import * as crypto from "crypto";

// ============================================
// WEBHOOK TYPES
// ============================================

export interface WebhookConfig {
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  createdAt: number;
}

export interface WebhookEvent {
  event: string;
  sessionId: string;
  data: Record<string, unknown>;
  timestamp: number;
}

// ============================================
// WEBHOOK MANAGEMENT
// ============================================

/**
 * Register a webhook
 */
export const registerWebhook = mutation({
  args: {
    url: v.string(),
    events: v.array(v.string()),
    secret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const secret = args.secret || crypto.randomBytes(32).toString("hex");

    return ctx.db.insert("webhooks", {
      url: args.url,
      events: args.events,
      secret,
      active: true,
      createdAt: Date.now(),
    });
  },
});

/**
 * List webhooks
 */
export const listWebhooks = query({
  handler: async (ctx) => {
    return ctx.db.query("webhooks").collect();
  },
});

/**
 * Delete a webhook
 */
export const deleteWebhook = mutation({
  args: { webhookId: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.webhookId as any);
  },
});

// ============================================
// WEBHOOK DISPATCH
// ============================================

/**
 * Dispatch a webhook event
 */
export async function dispatchWebhook(
  event: string,
  sessionId: string,
  data: Record<string, unknown>,
  webhooks: WebhookConfig[]
): Promise<void> {
  const payload: WebhookEvent = {
    event,
    sessionId,
    data,
    timestamp: Date.now(),
  };

  const relevantWebhooks = webhooks.filter(
    (w) => w.active && w.events.includes(event)
  );

  for (const webhook of relevantWebhooks) {
    try {
      const signature = crypto
        .createHmac("sha256", webhook.secret)
        .update(JSON.stringify(payload))
        .digest("hex");

      await fetch(webhook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Genesis-Signature": signature,
          "X-Genesis-Event": event,
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error(`Webhook dispatch failed for ${webhook.url}:`, error);
    }
  }
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return signature === expected;
}
