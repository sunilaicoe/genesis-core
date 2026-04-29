import { NextRequest, NextResponse } from "next/server";
import { UltraContext, UltraContextHttpError } from "ultracontext";

type CreateRequest = {
  action: "create";
  from?: string;
  version?: number;
  at?: number;
  before?: string;
  metadata?: Record<string, unknown>;
};

type AppendRequest = {
  action: "append";
  contextId: string;
  message: Record<string, unknown> | Array<Record<string, unknown>>;
};

type ForkRequest = {
  action: "fork";
  contextId: string;
  version?: number;
  at?: number;
  before?: string;
  metadata?: Record<string, unknown>;
};

type GetRequest = {
  action: "get";
  contextId: string;
  history?: boolean;
  version?: number;
  at?: number;
  before?: string;
};

type ListRequest = {
  action: "list";
  limit?: number;
};

type UpdateRequest = {
  action: "update";
  contextId: string;
  updates: Record<string, unknown> | Array<Record<string, unknown>>;
  metadata?: Record<string, unknown>;
};

type DeleteRequest = {
  action: "delete";
  contextId: string;
  ids: string | number | Array<string | number>;
  metadata?: Record<string, unknown>;
};

type UltraContextRequest =
  | CreateRequest
  | AppendRequest
  | ForkRequest
  | GetRequest
  | ListRequest
  | UpdateRequest
  | DeleteRequest;

import { readKeys } from "@/lib/ultracontext-key-manager";

function getUltraContextClient(req: NextRequest) {
  // Get key index from header
  const keyIndexHeader = req.headers.get("x-key-index");
  
  const keys = readKeys();
  let apiKey: string;

  if (keyIndexHeader !== null) {
    const index = parseInt(keyIndexHeader, 10);
    if (!isNaN(index) && index >= 0 && index < keys.length) {
      apiKey = keys[index];
    } else {
      // Fallback if index is invalid (shouldn't happen with correct logic)
      apiKey = keys[0];
    }
  } else {
    // Legacy/Fallback behavior: Pick random or first
    // For new workflows, the frontend should ALWAYS send the header.
    apiKey = keys[0];
  }

  if (!apiKey) {
    throw new Error("No available UltraContext API keys");
  }
  return new UltraContext({ apiKey });
}

export async function POST(request: NextRequest) {
  try {
    const body: UltraContextRequest = await request.json();
    const uc = getUltraContextClient(request);

    if (body.action === "create") {
      const created = await uc.create({
        from: body.from,
        version: body.version,
        at: body.at,
        before: body.before,
        metadata: body.metadata,
      });
      return NextResponse.json({ contextId: created.id });
    }

    if (body.action === "append") {
      const appended = await uc.append(body.contextId, body.message);
      return NextResponse.json(appended);
    }

    if (body.action === "fork") {
      const fork = await uc.create({
        from: body.contextId,
        version: body.version,
        at: body.at,
        before: body.before,
        metadata: body.metadata,
      });
      return NextResponse.json({ contextId: fork.id });
    }

    if (body.action === "get") {
      const context = await uc.get(body.contextId, {
        history: body.history === true,
        version: body.version,
        at: body.at,
        before: body.before,
      });
      return NextResponse.json(context);
    }

    if (body.action === "list") {
      const contexts = await uc.get({ limit: body.limit });
      return NextResponse.json(contexts);
    }

    if (body.action === "update") {
      const updated = await uc.update(body.contextId, body.updates as any, {
        metadata: body.metadata,
      });
      return NextResponse.json(updated);
    }

    if (body.action === "delete") {
      const deleted = await uc.delete(body.contextId, body.ids, {
        metadata: body.metadata,
      });
      return NextResponse.json(deleted);
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    if (error instanceof UltraContextHttpError) {
      return NextResponse.json(
        { error: "UltraContext API error", details: error.bodyText ?? error.message },
        { status: error.status }
      );
    }

    if (error instanceof Error) {
      return NextResponse.json(
        { error: "UltraContext request failed", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Unknown UltraContext error" },
      { status: 500 }
    );
  }
}
