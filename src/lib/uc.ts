/**
 * Server-side UltraContext utilities for Convex actions.
 * Uses the ultracontext npm package directly (Convex actions support Node.js built-ins).
 */

import { UltraContext, UltraContextHttpError } from "ultracontext";

// Environment variable for the API key (set in Convex dashboard)
const getApiKey = (keyIndex?: number): string | null => {
  // In Convex, we use a single API key from environment
  // The keyIndex is used for multi-tenant scenarios but in Convex
  // we typically use ULTRACONTEXT_API_KEY from the deployment environment
  const apiKey = process.env.ULTRACONTEXT_API_KEY;
  return apiKey || null;
};

/**
 * Check if UltraContext is configured for a given key index.
 * In Convex, we check if the environment variable is set.
 */
export function isUltraContextConfigured(keyIndex?: number): boolean {
  return getApiKey(keyIndex) !== null;
}

/**
 * Get or create an UltraContext client.
 */
function getClient(keyIndex?: number): UltraContext {
  const apiKey = getApiKey(keyIndex);
  if (!apiKey) {
    throw new Error("UltraContext API key not configured");
  }
  return new UltraContext({ apiKey });
}

export type UltraContextMessage = Record<string, unknown>;

export type UltraContextVersion = {
  version: number;
  created_at: string;
  operation: "create" | "update" | "delete";
  affected: string[] | null;
  metadata?: Record<string, unknown>;
};

export type UltraContextGetResponse<T = UltraContextMessage> = {
  data: Array<{ id: string; index: number; metadata: Record<string, unknown> } & T>;
  version: number;
  versions?: UltraContextVersion[];
};

export type UltraContextCreateResponse = {
  id: string;
};

export type UcCreateOptions = {
  from?: string;
  version?: number;
  at?: number;
  before?: string;
  metadata?: Record<string, unknown>;
};

/**
 * Create a new UltraContext (optionally from an existing one).
 */
export async function ucCreate(
  options: UcCreateOptions = {},
  keyIndex?: number
): Promise<UltraContextCreateResponse> {
  const client = getClient(keyIndex);
  const result = await client.create({
    from: options.from,
    version: options.version,
    at: options.at,
    before: options.before,
    metadata: options.metadata,
  });
  return { id: result.id };
}

export type UcGetOptions = {
  history?: boolean;
  version?: number;
  at?: number;
  before?: string;
};

/**
 * Get an UltraContext by ID.
 */
export async function ucGet<T = UltraContextMessage>(
  contextId: string,
  options: UcGetOptions = {},
  keyIndex?: number
): Promise<UltraContextGetResponse<T>> {
  const client = getClient(keyIndex);
  return client.get(contextId, {
    history: options.history,
    version: options.version,
    at: options.at,
    before: options.before,
  }) as Promise<UltraContextGetResponse<T>>;
}

/**
 * Append messages to an UltraContext.
 */
export async function ucAppend(
  contextId: string,
  message: UltraContextMessage | UltraContextMessage[],
  keyIndex?: number
): Promise<UltraContextGetResponse> {
  const client = getClient(keyIndex);
  return client.append(contextId, message);
}

/**
 * Update messages in an UltraContext.
 */
export async function ucUpdate(
  contextId: string,
  updates: Record<string, unknown> | Array<Record<string, unknown>>,
  metadata?: Record<string, unknown>,
  keyIndex?: number
): Promise<UltraContextGetResponse> {
  const client = getClient(keyIndex);
  return client.update(contextId, updates as any, { metadata });
}

/**
 * Delete messages from an UltraContext.
 */
export async function ucDelete(
  contextId: string,
  ids: string | number | Array<string | number>,
  metadata?: Record<string, unknown>,
  keyIndex?: number
): Promise<UltraContextGetResponse> {
  const client = getClient(keyIndex);
  return client.delete(contextId, ids, { metadata });
}
