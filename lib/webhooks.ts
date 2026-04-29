/**
 * @module api/webhooks
 * @description Webhook System — event-driven notifications
 * 
 * Events:
 * - session.completed — workflow finished successfully
 * - session.failed — workflow failed
 * - artifact.created — new artifact generated
 * 
 * Note: Webhook signing uses HMAC-SHA256.
 * For Convex actions, use the Web Crypto API.
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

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
// WEBHOOK DISPATCH (No crypto dependency)
// ============================================

/**
 * Dispatch a webhook event
 * Uses fetch API — webhook verification should be done by the receiver
 */
export async function dispatchWebhook(
  url: string,
  event: string,
  sessionId: string,
  data: Record<string, unknown>
): Promise<void> {
  const payload: WebhookEvent = {
    event,
    sessionId,
    data,
    timestamp: Date.now(),
  };

  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Genesis-Event": event,
        "X-Genesis-Session": sessionId,
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error(`Webhook dispatch failed for ${url}:`, error);
  }
}

/**
 * Build webhook payload
 */
export function buildWebhookPayload(
  event: string,
  sessionId: string,
  data: Record<string, unknown>
): WebhookEvent {
  return {
    event,
    sessionId,
    data,
    timestamp: Date.now(),
  };
}
