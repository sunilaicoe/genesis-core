import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listByWorkflow = query({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    const executions = await ctx.db
      .query("agentExecutions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();
    return executions.sort(
      (a: any, b: any) => (a.executionNumber || 0) - (b.executionNumber || 0)
    );
  },
});

// Reset all failed/blocked executions back to pending so the pipeline can retry
export const resetFailedExecutions = internalMutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const executions = await ctx.db
      .query("agentExecutions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();

    let resetCount = 0;
    for (const exec of executions) {
      if (exec.status === "failed" || exec.status === "running") {
        await ctx.db.patch(exec._id, {
          status: "pending",
          errorMessage: undefined,
          completedAt: undefined,
          outputContent: undefined,
          outputArtifactId: undefined,
          validationPassed: undefined,
          validationIssues: undefined,
          regenerationCount: 0,
          inputContexts: [],
        });
        resetCount++;
      }
    }

    console.log(`[resetFailedExecutions] Reset ${resetCount} executions to pending`);
  },
});

// Reset ALL executions (including completed) for workflow continuation
// This is used when continuing a workflow to regenerate all artifacts
export const resetAllExecutionsForContinuation = internalMutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const executions = await ctx.db
      .query("agentExecutions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();

    let resetCount = 0;
    for (const exec of executions) {
      // Reset ALL executions regardless of status
      await ctx.db.patch(exec._id, {
        status: "pending",
        errorMessage: undefined,
        completedAt: undefined,
        outputContent: undefined,
        outputArtifactId: undefined,
        validationPassed: undefined,
        validationIssues: undefined,
        regenerationCount: 0,
        inputContexts: [],
        startedAt: undefined,
        duration: undefined,
        contextId: undefined,
        contextVersion: undefined,
        parentContextId: undefined,
        messageContextId: undefined,
      });
      resetCount++;
    }

    console.log(`[resetAllExecutionsForContinuation] Reset ${resetCount} executions to pending for continuation`);
    return { resetCount };
  },
});

export const updateStatus = internalMutation({
  args: {
    executionId: v.id("agentExecutions"),
    status: v.union(
      v.literal("pending"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed")
    ),
    outputContent: v.optional(v.string()),
    outputArtifactId: v.optional(v.id("artifacts")),
    errorMessage: v.optional(v.string()),
    contextId: v.optional(v.string()),
    contextVersion: v.optional(v.number()),
    parentContextId: v.optional(v.string()),
    validationPassed: v.optional(v.boolean()),
    validationIssues: v.optional(v.array(v.string())),
    regenerationCount: v.optional(v.number()),
    inputContexts: v.optional(v.array(v.any())),
  },
  handler: async (ctx, args) => {
    const updates: any = {
      status: args.status,
    };

    if (args.outputContent !== undefined) {
      updates.outputContent = args.outputContent;
    }

    if (args.outputArtifactId !== undefined) {
      updates.outputArtifactId = args.outputArtifactId;
    }

    if (args.errorMessage !== undefined) {
      updates.errorMessage = args.errorMessage;
    }
    if (args.contextId !== undefined) {
      updates.contextId = args.contextId;
    }
    if (args.contextVersion !== undefined) {
      updates.contextVersion = args.contextVersion;
    }
    if (args.parentContextId !== undefined) {
      updates.parentContextId = args.parentContextId;
    }
    if (args.validationPassed !== undefined) {
      updates.validationPassed = args.validationPassed;
    }
    if (args.validationIssues !== undefined) {
      updates.validationIssues = args.validationIssues;
    }
    if (args.regenerationCount !== undefined) {
      updates.regenerationCount = args.regenerationCount;
    }
    if (args.inputContexts !== undefined) {
      updates.inputContexts = args.inputContexts;
    }

    if (args.status === "completed" || args.status === "failed") {
      updates.completedAt = Date.now();
    }

    await ctx.db.patch(args.executionId, updates);
  },
});
