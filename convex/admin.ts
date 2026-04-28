import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

// Admin utilities to fix stuck workflows

export const getWorkflowDetails = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId);
    if (!workflow) return null;
    
    const executions = await ctx.db
      .query("agentExecutions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();
    
    const artifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();
    
    const progress = await ctx.db
      .query("progress")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .first();
    
    return {
      workflow: {
        id: workflow._id,
        name: workflow.workflowName,
        status: workflow.status,
        step: workflow.currentStep,
        hasTranscript: !!workflow.transcript && workflow.transcript.length > 0,
        transcriptLength: workflow.transcript?.length || 0,
      },
      executions: {
        total: executions.length,
        pending: executions.filter(e => e.status === "pending").length,
        running: executions.filter(e => e.status === "running").length,
        completed: executions.filter(e => e.status === "completed").length,
        failed: executions.filter(e => e.status === "failed").length,
      },
      artifacts: artifacts.length,
      progress: progress ? {
        agent: progress.currentAgent,
        step: progress.currentStep,
        percentage: progress.percentage,
      } : null,
    };
  },
});

export const fixStuckWorkflow = mutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId);
    if (!workflow) {
      throw new Error("Workflow not found");
    }
    
    // Check if executions exist
    const executions = await ctx.db
      .query("agentExecutions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();
    
    console.log(`[fixStuckWorkflow] Found ${executions.length} executions`);
    
    // If no executions, create them
    if (executions.length === 0) {
      const agentConfigs = await ctx.db
        .query("agentConfigs")
        .withIndex("by_active", (q) => q.eq("isActive", true))
        .collect();
      
      console.log(`[fixStuckWorkflow] Creating ${agentConfigs.length} agent executions`);
      
      for (const config of agentConfigs) {
        await ctx.db.insert("agentExecutions", {
          workflowId: args.workflowId,
          userId: workflow.userId || "demo-user",
          agentId: config.agentId,
          executionNumber: config.order,
          inputContexts: [],
          status: "pending",
          retryCount: 0,
          createdAt: Date.now(),
        });
      }
      
      // Reset workflow status
      await ctx.db.patch(args.workflowId, {
        status: "pending",
        currentStep: 0,
        updatedAt: Date.now(),
      });
      
      // If there's a transcript, trigger the pipeline
      if (workflow.transcript && workflow.transcript.length > 50) {
        console.log("[fixStuckWorkflow] Triggering pipeline with existing transcript");
        await ctx.scheduler.runAfter(1000, internal.queue.processQueue, {
          workflowId: args.workflowId,
        });
      }
      
      return { 
        success: true, 
        message: `Created ${agentConfigs.length} agent executions. ${workflow.transcript ? "Pipeline triggered." : "Add transcript and trigger manually."}`,
        executionsCreated: agentConfigs.length,
      };
    }
    
    return { 
      success: false, 
      message: "Workflow already has executions. No action needed.",
    };
  },
});

export const triggerPipeline = mutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId);
    if (!workflow) {
      throw new Error("Workflow not found");
    }
    
    if (!workflow.transcript || workflow.transcript.length < 50) {
      throw new Error("Workflow has no transcript. Please complete a call first.");
    }
    
    await ctx.db.patch(args.workflowId, {
      status: "running",
      updatedAt: Date.now(),
    });
    
    await ctx.scheduler.runAfter(1000, internal.queue.processQueue, {
      workflowId: args.workflowId,
    });
    
    return { success: true, message: "Pipeline triggered successfully" };
  },
});
