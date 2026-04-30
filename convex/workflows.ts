import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { ULTRA_CONTEXT_KEYS } from "./lib/api_keys";
import { ARTIFACT_TYPE_TO_AGENT_ID } from "./lib/constants";

/** Resolve a selected set of artifact types to the full set of required agent IDs,
 *  including all transitive dependencies. */
function resolveRequiredAgentIds(
  selectedTypes: string[],
  allConfigs: Array<{ agentId: string; dependsOn: string[] }>,
): Set<string> {
  const depMap = new Map(allConfigs.map((c) => [c.agentId, c.dependsOn]));
  const required = new Set<string>();

  function include(agentId: string) {
    if (required.has(agentId)) return;
    required.add(agentId);
    for (const dep of depMap.get(agentId) ?? []) {
      include(dep);
    }
  }

  for (const type of selectedTypes) {
    const agentId = ARTIFACT_TYPE_TO_AGENT_ID[type];
    if (agentId) include(agentId);
  }
  return required;
}

export const createWorkflow = mutation({
  args: {
    userId: v.string(),
    userEmail: v.optional(v.string()),
    organizationId: v.optional(v.id("organizations")), // Multi-tenant org tracking
    workflowName: v.string(),
    productName: v.optional(v.string()),
    contextId: v.optional(v.string()),
    contextVersion: v.optional(v.number()),
    parentContextId: v.optional(v.string()),
    /** Optional subset of artifact type keys to generate (empty = all 20). */
    selectedArtifactTypes: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    
    // Check if agent configs exist, if not seed them
    const agentConfigs = await ctx.db
      .query("agentConfigs")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    console.log(`[createWorkflow] Found ${agentConfigs.length} active agent configs`);

    if (agentConfigs.length === 0) {
      console.log("[createWorkflow] ERROR: No agent configs found! Please initialize agents first.");
      throw new Error("Agent configs not initialized. Please refresh the page and try again.");
    }

    // Filter agents based on selectedArtifactTypes (if provided and non-empty)
    const filteredConfigs =
      args.selectedArtifactTypes && args.selectedArtifactTypes.length > 0
        ? (() => {
            const required = resolveRequiredAgentIds(args.selectedArtifactTypes!, agentConfigs);
            const filtered = agentConfigs.filter((c) => required.has(c.agentId));
            console.log(
              `[createWorkflow] Filtered to ${filtered.length} agents based on selectedArtifactTypes:`,
              args.selectedArtifactTypes,
            );
            return filtered;
          })()
        : agentConfigs;

    // Assign a random UltraContext key index for this workflow (Sticky Session)
    const keyIndex = Math.floor(Math.random() * ULTRA_CONTEXT_KEYS.length);

    // Ensure user exists in the users table
    if (args.userEmail) {
      const existingUser = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", args.userEmail!))
        .first();

      if (existingUser) {
        await ctx.db.patch(existingUser._id, { lastSeen: Date.now() });
      } else {
        const name = args.userEmail.split("@")[0].replace(/[._-]/g, " ");
        await ctx.db.insert("users", {
          email: args.userEmail,
          name,
          role: "user",
          createdAt: now,
          lastSeen: now,
        });
      }
    }

    const workflowId = await ctx.db.insert("workflows", {
      userId: args.userId,
      userEmail: args.userEmail,
      organizationId: args.organizationId,
      workflowName: args.workflowName,
      productName: args.productName,
      status: "pending",
      currentStep: 0,
      totalSteps: filteredConfigs.length,
      contextId: args.contextId,
      contextVersion: args.contextVersion,
      parentContextId: args.parentContextId,
      createdAt: now,
      updatedAt: now,
      ultraContextKeyIndex: keyIndex,
    });

    console.log(`[createWorkflow] Created workflow ${workflowId}`);

    // Initialize agent executions for filtered agent configs only
    for (const config of filteredConfigs) {
      const execId = await ctx.db.insert("agentExecutions", {
        workflowId,
        userId: args.userId,
        agentId: config.agentId,
        executionNumber: config.order,
        inputContexts: [],
        status: "pending",
        retryCount: 0,
        createdAt: now,
      });
      console.log(`[createWorkflow] Created execution ${execId} for agent ${config.agentId}`);
    }

    console.log(`[createWorkflow] Workflow ${workflowId} created with ${filteredConfigs.length} agent executions`);
    // Return both ID and assigned key index so frontend can use it
    return { workflowId, keyIndex };
  },
});

export const listUserWorkflows = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    if (!args.email) return [];

    return ctx.db
      .query("workflows")
      .withIndex("by_user_email", (q) => q.eq("userEmail", args.email))
      .order("desc")
      .collect();
  },
});

// ─── List user workflows with computed fields (for RecentWorkflows component) ─
export const listByUser = query({
  args: {
    userEmail: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;

    if (!args.userEmail) return [];

    const workflows = await ctx.db
      .query("workflows")
      .withIndex("by_user_email", (q) => q.eq("userEmail", args.userEmail))
      .order("desc")
      .take(limit);

    // Enrich with computed fields
    const enriched = await Promise.all(
      workflows.map(async (w) => {
        // Count artifacts
        const artifacts = await ctx.db
          .query("artifacts")
          .withIndex("by_workflow", (q) => q.eq("workflowId", w._id))
          .filter((q) => q.eq(q.field("isCurrent"), true))
          .collect();

        // Determine input type
        let inputType: "voice" | "document" | "text" | "mixed" = "voice";
        const hasTranscript = !!w.transcript && w.transcript.length > 0;
        const hasDocument = !!w.uploadedDocumentText && w.uploadedDocumentText.length > 0;

        if (hasTranscript && hasDocument) inputType = "mixed";
        else if (hasDocument && w.uploadedDocumentName !== "Pasted Text") inputType = "document";
        else if (hasDocument && w.uploadedDocumentName === "Pasted Text") inputType = "text";
        else if (hasTranscript) inputType = "voice";

        // Duration
        const duration = w.completedAt && w.startedAt
          ? w.completedAt - w.startedAt
          : null;

        // Get current agent name if running
        let currentAgentName: string | null = null;
        if (w.status === "running") {
          const running = await ctx.db
            .query("agentExecutions")
            .withIndex("by_workflow", (q) => q.eq("workflowId", w._id))
            .filter((q) => q.eq(q.field("status"), "running"))
            .first();
          if (running) {
            const config = await ctx.db
              .query("agentConfigs")
              .withIndex("by_agent_id", (q) => q.eq("agentId", running.agentId))
              .first();
            currentAgentName = config?.agentName ?? running.agentId;
          }
        }

        return {
          ...w,
          artifactCount: artifacts.length,
          inputType,
          duration,
          currentAgentName,
        };
      })
    );

    return enriched;
  },
});

export const getWorkflow = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.workflowId);
  },
});

export const updateTranscript = mutation({
  args: {
    workflowId: v.id("workflows"),
    transcript: v.string(),
  },
  handler: async (ctx, args) => {
    console.log(`[updateTranscript] Updating workflow ${args.workflowId} with transcript length: ${args.transcript.length}`);
    await ctx.db.patch(args.workflowId, {
      transcript: args.transcript,
      updatedAt: Date.now(),
    });
    console.log(`[updateTranscript] Transcript saved successfully`);
  },
});

export const updateContextLineage = mutation({
  args: {
    workflowId: v.id("workflows"),
    contextId: v.optional(v.string()),
    contextVersion: v.optional(v.number()),
    parentContextId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updates: Record<string, string | number> = {
      updatedAt: Date.now(),
    };

    if (args.contextId !== undefined) {
      updates.contextId = args.contextId;
    }
    if (args.contextVersion !== undefined) {
      updates.contextVersion = args.contextVersion;
    }
    if (args.parentContextId !== undefined) {
      updates.parentContextId = args.parentContextId;
    }

    await ctx.db.patch(args.workflowId, updates);
  },
});

export const updateWorkflowStatus = mutation({
  args: {
    workflowId: v.id("workflows"),
    status: v.union(
      v.literal("pending"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed")
    ),
    currentStep: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const updates: any = {
      status: args.status,
      updatedAt: Date.now(),
    };
    
    if (args.currentStep !== undefined) {
      updates.currentStep = args.currentStep;
    }
    
    if (args.status === "running" && !args.currentStep) {
      const workflow = await ctx.db.get(args.workflowId);
      if (workflow && !workflow.startedAt) {
        updates.startedAt = Date.now();
      }
    }
    
    if (args.status === "completed" || args.status === "failed") {
      updates.completedAt = Date.now();
    }
    
    await ctx.db.patch(args.workflowId, updates);
  },
});

export const listWorkflowsByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("workflows")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const listRecentWorkflows = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 10;
    return await ctx.db
      .query("workflows")
      .order("desc")
      .take(limit);
  },
});

// Admin query to list all workflows across all users
export const listAllWorkflows = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? 50, 100);
    
    // Just fetch workflows without enrichment to avoid hitting byte limits
    const workflows = await ctx.db
      .query("workflows")
      .order("desc")
      .take(limit);
    
    return workflows;
  },
});

export const deleteWorkflow = mutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    // First, check if the workflow exists
    const workflow = await ctx.db.get(args.workflowId);
    if (!workflow) {
      // Workflow already deleted or doesn't exist - return gracefully
      return { success: true, message: "Workflow not found or already deleted" };
    }

    // Get all artifacts to delete their comments
    const artifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();

    // Delete all comments linked to artifacts in this workflow
    for (const artifact of artifacts) {
      const comments = await ctx.db
        .query("comments")
        .withIndex("by_artifact", (q) => q.eq("artifactId", artifact._id))
        .collect();
      for (const comment of comments) {
        await ctx.db.delete(comment._id);
      }
    }

    // Tables directly indexed by workflowId
    const workflowIndexedTables = [
      ctx.db.query("artifacts").withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId)),
      ctx.db.query("agentExecutions").withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId)),
      ctx.db.query("progress").withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId)),
      ctx.db.query("shareTokens").withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId)),
      ctx.db.query("workflowVersions").withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId)),
      ctx.db.query("conversationSessions").withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId)),
      ctx.db.query("changeRequests").withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId)),
    ];

    for (const tableQuery of workflowIndexedTables) {
      const rows = await tableQuery.collect();
      for (const row of rows) {
        await ctx.db.delete(row._id);
      }
    }

    // Delete notifications linked to this workflow
    // Note: notifications.userId is Id<"users">, but workflow.userId is a string
    // We need to filter by workflowId field directly
    const allNotifications = await ctx.db.query("notifications").collect();
    for (const notif of allNotifications) {
      if (notif.workflowId === args.workflowId) {
        await ctx.db.delete(notif._id);
      }
    }

    // Delete analytics entries linked to this workflow
    const analyticsEntries = await ctx.db
      .query("analytics")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .collect();
    for (const entry of analyticsEntries) {
      await ctx.db.delete(entry._id);
    }

    // Finally, delete the workflow itself
    await ctx.db.delete(args.workflowId);
  },
});

export const updateWorkflowDetails = mutation({
  args: {
    workflowId: v.id("workflows"),
    workflowName: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updates: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.workflowName !== undefined) {
      updates.workflowName = args.workflowName;
      // productName takes display precedence (productName || workflowName),
      // so keep it in sync when the user explicitly renames.
      updates.productName = args.workflowName;
    }
    if (args.description !== undefined) {
      updates.description = args.description;
    }

    await ctx.db.patch(args.workflowId, updates);
    console.log(
      `[updateWorkflowDetails] Updated workflow ${args.workflowId}:`,
      Object.keys(updates).filter((k) => k !== "updatedAt"),
    );
  },
});

export const updateProductName = mutation({
  args: {
    workflowId: v.id("workflows"),
    productName: v.string(),
  },
  handler: async (ctx, args) => {
    console.log(`[updateProductName] Updating workflow ${args.workflowId} with product name: ${args.productName}`);
    await ctx.db.patch(args.workflowId, {
      productName: args.productName,
      updatedAt: Date.now(),
    });
  },
});

export const updateUploadedDocument = mutation({
  args: {
    workflowId: v.id("workflows"),
    documentText: v.string(),
    documentName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.log(`[updateUploadedDocument] Updating workflow ${args.workflowId} with document text length: ${args.documentText.length}`);
    await ctx.db.patch(args.workflowId, {
      uploadedDocumentText: args.documentText,
      uploadedDocumentName: args.documentName,
      updatedAt: Date.now(),
    });
    console.log(`[updateUploadedDocument] Document saved successfully`);
  },
});
