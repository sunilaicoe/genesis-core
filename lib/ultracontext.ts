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

type UltraContextAction =
  | { action: "create"; from?: string; version?: number; at?: number; before?: string; metadata?: Record<string, unknown> }
  | { action: "append"; contextId: string; message: UltraContextMessage | UltraContextMessage[] }
  | { action: "fork"; contextId: string; version?: number; at?: number; before?: string; metadata?: Record<string, unknown> }
  | { action: "get"; contextId: string; history?: boolean; version?: number; at?: number; before?: string }
  | { action: "list"; limit?: number }
  | { action: "update"; contextId: string; updates: Record<string, unknown> | Array<Record<string, unknown>>; metadata?: Record<string, unknown> }
  | { action: "delete"; contextId: string; ids: string | number | Array<string | number>; metadata?: Record<string, unknown> };

// Helper to manage session key
let sessionKeyIndex: number | null = null;

export function setSessionKeyIndex(index: number) {
  sessionKeyIndex = index;
}

export function getSessionKeyIndex() {
  return sessionKeyIndex;
}

async function ultracontextRequest<T>(payload: UltraContextAction): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  
  if (sessionKeyIndex !== null) {
    headers["x-key-index"] = sessionKeyIndex.toString();
  }

  const response = await fetch("/api/ultracontext", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`UltraContext request failed (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<T>;
}

export async function createDiscoveryContext(keyIndex?: number) {
  if (keyIndex !== undefined) {
    setSessionKeyIndex(keyIndex);
  }
  const data = await ultracontextRequest<{ contextId: string }>({ action: "create" });
  return data.contextId;
}

export async function appendToContext(contextId: string, role: string, content: string) {
  return ultracontextRequest<UltraContextGetResponse>({
    action: "append",
    contextId,
    message: { role, content, timestamp: Date.now() },
  });
}

export async function forkContext(contextId: string) {
  const data = await ultracontextRequest<{ contextId: string }>({
    action: "fork",
    contextId,
  });
  return data.contextId;
}

export async function getContext(
  contextId: string,
  options?: { history?: boolean; version?: number; at?: number; before?: string }
) {
  return ultracontextRequest<UltraContextGetResponse>({
    action: "get",
    contextId,
    history: options?.history,
    version: options?.version,
    at: options?.at,
    before: options?.before,
  });
}

export async function listContexts(limit = 20) {
  return ultracontextRequest<{
    data: Array<{ id: string; metadata: Record<string, unknown>; created_at: string }>;
  }>({
    action: "list",
    limit,
  });
}

export async function updateContext(
  contextId: string,
  updates: Record<string, unknown> | Array<Record<string, unknown>>,
  metadata?: Record<string, unknown>
) {
  return ultracontextRequest<UltraContextGetResponse>({
    action: "update",
    contextId,
    updates,
    metadata,
  });
}

export async function deleteFromContext(
  contextId: string,
  ids: string | number | Array<string | number>,
  metadata?: Record<string, unknown>
) {
  return ultracontextRequest<UltraContextGetResponse>({
    action: "delete",
    contextId,
    ids,
    metadata,
  });
}
