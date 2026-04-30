/**
 * @deprecated This module implements the OLD static queue scheduler.
 * It is kept for reference only. The active execution is now convex/workflow/engine.ts
 * which uses the Graph Workflow Engine with partial resume and parallel batches.
 *
 * Do NOT add new features here. All scheduling goes through the Workflow Engine.
 * This file will be removed once the migration is fully verified in production.
 *
 * Replaced by: convex/workflow/engine.ts (executeGraph, resumeFromCheckpoint)
 */

import { internalMutation } from "./_generated/server";
import { internal, api } from "./_generated/api";
import { DEFAULT_PREFERENCES } from "./userPreferences";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// ============================================
// AGENT EXECUTION QUEUE
// ============================================

export const processQueue = internalMutation({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    console.log(`[processQueue] Processing workflow ${args.workflowId}`);

    // 1. Get all agent executions for this workflow
    const allExecutions = await ctx.db
      .query("agentExecutions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();

    const completedCount = allExecutions.filter((e) => e.status === "completed").length;
    const failedCount = allExecutions.filter((e) => e.status === "failed").length;
    const runningCount = allExecutions.filter((e) => e.status === "running").length;
    const totalExecutions = allExecutions.length;

    console.log(`[processQueue] Found ${totalExecutions} executions (completed: ${completedCount}, running: ${runningCount}, failed: ${failedCount})`);

    // Check if workflow is complete
    if (totalExecutions > 0 && completedCount + failedCount === totalExecutions) {
      const workflow = await ctx.db.get(args.workflowId);

      // Guard: if another processQueue tick already finalised this workflow, bail out.
      // This prevents duplicate notifications & emails when multiple agents finish
      // near-simultaneously and each triggers processQueue.
      if (workflow?.status === "completed" || workflow?.status === "failed") {
        console.log(`[processQueue] Workflow ${args.workflowId} already finalised — skipping duplicate completion`);
        return { processed: 0 };
      }

      if (failedCount === 0) {
        await ctx.db.patch(args.workflowId, {
          status: "completed",
          completedAt: Date.now(),
        });
      } else {
        await ctx.db.patch(args.workflowId, {
          status: "failed",
          completedAt: Date.now(),
        });
      }

      // FINALIZE VERSION SNAPSHOT - Capture the current artifacts for this version
      if (failedCount === 0 && workflow) {
        try {
          // Get current artifacts
          const currentArtifacts = await ctx.db
            .query("artifacts")
            .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
            .filter((q) => q.eq(q.field("isCurrent"), true))
            .collect();

          // Store arrays of artifact IDs per type
          const snapshot: Record<string, Id<"artifacts">[]> = {};
          for (const artifact of currentArtifacts) {
            if (!snapshot[artifact.type]) {
              snapshot[artifact.type] = [];
            }
            snapshot[artifact.type].push(artifact._id);
          }

          // Check if there's an existing version record
          const latestVersion = await ctx.db
            .query("workflowVersions")
            .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
            .order("desc")
            .first();

          if (latestVersion) {
            // Update existing version with snapshot
            await ctx.db.patch(latestVersion._id, {
              artifactSnapshot: snapshot,
              completedAt: Date.now(),
            });
            console.log(`[processQueue] Finalized version ${latestVersion.versionNumber} with ${Object.keys(snapshot).length} artifacts`);
          } else {
            // No version record exists yet - create initial version
            // First, check if there's a workflow group
            let groupId = workflow.workflowGroupId;
            
            if (!groupId) {
              // Create a workflow group
              groupId = await ctx.db.insert("workflowGroups", {
                name: workflow.productName || workflow.workflowName || "Untitled",
                description: workflow.description,
                createdBy: workflow.userEmail,
                createdAt: workflow.createdAt,
                updatedAt: Date.now(),
              });
              // Update the workflow with the group ID
              await ctx.db.patch(args.workflowId, {
                workflowGroupId: groupId,
              });
              console.log(`[processQueue] Created workflow group ${groupId}`);
            }

            // Create initial version record
            const initialVersionId = await ctx.db.insert("workflowVersions", {
              workflowGroupId: groupId,
              workflowId: args.workflowId,
              versionNumber: 1,
              changeSummary: "Initial version",
              changeType: "initial",
              artifactSnapshot: snapshot,
              createdBy: workflow.userEmail,
              createdAt: workflow.createdAt || Date.now(),
              completedAt: Date.now(),
            });
            console.log(`[processQueue] Created initial version 1 with ${Object.keys(snapshot).length} artifacts`);
          }
        } catch (snapshotError) {
          console.error(`[processQueue] Failed to finalize version snapshot:`, snapshotError);
          // Don't fail the whole process if snapshot fails
        }
      }

      // Create notification for the workflow owner
      if (workflow?.userEmail) {
        const user = await ctx.db
          .query("users")
          .withIndex("by_email", (q) => q.eq("email", workflow.userEmail!))
          .first();

        if (user) {
          if (failedCount === 0) {
            await ctx.db.insert("notifications", {
              userId: user._id,
              type: "pipeline_complete",
              title: "Documents Ready!",
              message: `${workflow.workflowName}: All ${completedCount} documents generated successfully`,
              workflowId: args.workflowId,
              read: false,
              createdAt: Date.now(),
            });

          } else {
            await ctx.db.insert("notifications", {
              userId: user._id,
              type: "agent_error",
              title: "Pipeline Completed with Errors",
              message: `${workflow.workflowName}: ${completedCount} succeeded, ${failedCount} failed`,
              workflowId: args.workflowId,
              read: false,
              createdAt: Date.now(),
            });

          }

          // Check email notifications preference and send email if enabled
          const prefs = await ctx.db
            .query("userPreferences")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .first();

          const emailEnabled = prefs?.emailNotifications ?? DEFAULT_PREFERENCES.emailNotifications;

          if (emailEnabled) {
            await ctx.scheduler.runAfter(0, internal.email.sendPipelineCompleteEmail, {
              toEmail: workflow.userEmail,
              userName: user.name,
              workflowName: workflow.workflowName ?? "Your project",
              workflowId: args.workflowId,
              completedCount,
              failedCount,
            });
          }
        }
      }

      return { processed: 0 };
    }

    // 2. Respect concurrency limit (respects per-user pipelineConcurrency preference)
    const queueWorkflow = await ctx.db.get(args.workflowId);
    const queueUser = queueWorkflow?.userEmail
      ? await ctx.db
          .query("users")
          .withIndex("by_email", (q) => q.eq("email", queueWorkflow.userEmail!))
          .first()
      : null;
    const queuePrefs = queueUser
      ? await ctx.db
          .query("userPreferences")
          .withIndex("by_user", (q) => q.eq("userId", queueUser._id))
          .first()
      : null;
    const maxConcurrent = queuePrefs?.pipelineConcurrency === "sequential" ? 1 : 3;

    const availableSlots = Math.max(0, maxConcurrent - runningCount);
    if (availableSlots === 0) {
      return { processed: 0 };
    }

    // 3. Classify pending agents: ready, blocked by failed deps, or waiting
    const pendingExecutions = allExecutions.filter((e) => e.status === "pending");

    const readyAgents: any[] = [];
    const blockedExecutions: Array<{ executionId: any; agentId: string; failedDeps: string[] }> = [];

    for (const execution of pendingExecutions) {
      const agentConfig = await ctx.db
        .query("agentConfigs")
        .withIndex("by_agent_id", (q) => q.eq("agentId", execution.agentId))
        .unique();

      if (!agentConfig) {
        console.warn(`[processQueue] No config found for ${execution.agentId}`);
        continue;
      }

      const dependencies = agentConfig.dependsOn.map((depId) => {
        const dep = allExecutions.find((e) => e.agentId === depId);
        return { depId, status: dep?.status };
      });

      const failedDeps = dependencies
        .filter((d) => d.status === "failed")
        .map((d) => d.depId);

      if (failedDeps.length > 0) {
        blockedExecutions.push({ executionId: execution._id, agentId: execution.agentId, failedDeps });
      } else if (dependencies.every((d) => d.status === "completed")) {
        readyAgents.push(execution);
      }
      // else: still waiting on deps — will be picked up on next processQueue tick
    }

    // Mark blocked agents as failed
    for (const blocked of blockedExecutions) {
      await ctx.db.patch(blocked.executionId, {
        status: "failed",
        errorMessage: `Blocked by failed dependency: ${blocked.failedDeps.join(", ")}`,
        completedAt: Date.now(),
      });
    }

    // 4. Schedule ready agents up to the concurrency limit
    const toSchedule = readyAgents.slice(0, availableSlots);
    if (toSchedule.length > 0) {
      console.log(`[processQueue] Scheduling ${toSchedule.length} agents: ${toSchedule.map((e) => e.agentId).join(", ")}`);
    }

    for (const execution of toSchedule) {
      await ctx.db.patch(execution._id, { status: "running", startedAt: Date.now() });
      try {
        await ctx.scheduler.runAfter(0, api.actions.executeAgent, {
          workflowId: execution.workflowId,
          agentId: execution.agentId,
          executionId: execution._id,
        });
      } catch (scheduleError) {
        console.error(`[processQueue] Failed to schedule ${execution.agentId}:`, scheduleError);
      }
    }

    // 5. Schedule next tick if work remains
    const stillPending = pendingExecutions.length - toSchedule.length - blockedExecutions.length;
    const finalFailedCount = failedCount + blockedExecutions.length;
    const newRunningCount = runningCount + toSchedule.length;

    if (stillPending === 0 && newRunningCount === 0) {
      // Only patch if not already finalised (same guard as the main completion block)
      const wf = await ctx.db.get(args.workflowId);
      if (wf && wf.status !== "completed" && wf.status !== "failed") {
        await ctx.db.patch(args.workflowId, {
          status: finalFailedCount > 0 ? "failed" : "completed",
          completedAt: Date.now(),
        });
      }
      return { processed: toSchedule.length };
    }

    if (stillPending > 0 || newRunningCount > 0) {
      await ctx.scheduler.runAfter(10000, internal.queue.processQueue, {
        workflowId: args.workflowId,
      });
    }

    return { processed: toSchedule.length };
  },
});
