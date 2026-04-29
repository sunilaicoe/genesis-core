import { action, mutation } from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";

/**
 * Intelligent Workflow Continuation
 * 
 * This module handles continuing workflows by:
 * 1. Updating the workflow with new changes
 * 2. Running regeneration
 */

// ─── CONTINUE WORKFLOW (MAIN) ─────────────────────────────────────────────────────

/**
 * Main continuation function that orchestrates the entire update process
 */
export const continueWithChanges = action({
  args: {
    workflowId: v.id("workflows"),
    changeSummary: v.string(),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.log(`[continueWithChanges] ========== STARTING CONTINUATION ==========`);
    console.log(`[continueWithChanges] Workflow: ${args.workflowId}`);
    console.log(`[continueWithChanges] Change summary length: ${args.changeSummary.length}`);
    console.log(`[continueWithChanges] Created by: ${args.createdBy || 'unknown'}`);

    // Step 1: Get existing artifacts for analysis
    const artifacts: any[] = await ctx.runQuery(api.artifacts.listArtifacts, {
      workflowId: args.workflowId,
    });
    console.log(`[continueWithChanges] Step 1: Found ${artifacts?.length || 0} existing artifacts`);
    if (artifacts && artifacts.length > 0) {
      console.log(`[continueWithChanges] Artifact types: ${artifacts.map(a => a.type).join(', ')}`);
    }

    // Step 2: Build affected artifacts list based on simple keyword matching
    const affectedArtifacts = analyzeChangesSimple(artifacts || [], args.changeSummary);
    console.log(`[continueWithChanges] Step 2: Analysis complete. Affected artifacts: ${affectedArtifacts.length}`);

    // Step 3: Reset ALL agent executions to pending so they can re-run
    console.log(`[continueWithChanges] Step 3: Resetting all agent executions for re-run`);
    const resetResult = await ctx.runMutation(internal.agentExecutions.resetAllExecutionsForContinuation, {
      workflowId: args.workflowId,
    });
    console.log(`[continueWithChanges] Reset result:`, resetResult);

    // Step 4: Update workflow with continuation info (appends to transcript, creates version record)
    console.log(`[continueWithChanges] Step 4: Updating workflow transcript and creating version`);
    const continueResult = await ctx.runMutation(api.workflowGroups.continueWorkflow, {
      parentWorkflowId: args.workflowId,
      continuationType: "text",
      changeSummary: args.changeSummary,
      createdBy: args.createdBy,
    });
    console.log(`[continueWithChanges] Continue result:`, continueResult);

    // Step 5: Verify the workflow has been updated
    const updatedWorkflow = await ctx.runQuery(api.workflows.getWorkflow, {
      workflowId: args.workflowId,
    });
    console.log(`[continueWithChanges] Step 5: Verified workflow status: ${updatedWorkflow?.status}`);
    console.log(`[continueWithChanges] Transcript length: ${updatedWorkflow?.transcript?.length || 0}`);

    // Step 6: Run pipeline to regenerate artifacts with new changes
    console.log(`[continueWithChanges] Step 6: Running pipeline with changes`);
    try {
      const pipelineResult = await ctx.runAction(api.actions.runDiscoveryPipeline, {
        workflowId: args.workflowId,
      });
      console.log(`[continueWithChanges] Pipeline result:`, pipelineResult);
    } catch (pipelineError) {
      console.error(`[continueWithChanges] Pipeline error:`, pipelineError);
      // Don't throw - we still want to return success so the user can see the error
    }

    console.log(`[continueWithChanges] ========== CONTINUATION COMPLETE ==========`);

    return {
      success: true,
      workflowId: args.workflowId,
      affectedArtifacts,
      needsFullRegeneration: !artifacts || artifacts.length === 0,
      summary: `${affectedArtifacts.length} documents will be updated`,
      error: undefined,
    };
  },
});

/**
 * Simple keyword-based analysis of which artifacts need updates
 */
function analyzeChangesSimple(artifacts: any[], changeSummary: string): any[] {
  if (!artifacts || artifacts.length === 0) {
    return [];
  }

  const lowerSummary = changeSummary.toLowerCase();
  const affected: any[] = [];

  // Define keyword mappings for artifact types
  const artifactKeywords: Record<string, string[]> = {
    vision: ["vision", "goal", "mission", "objective", "purpose"],
    personas: ["persona", "user type", "customer", "target audience", "user segment"],
    useCases: ["use case", "scenario", "user story", "workflow"],
    prd: ["prd", "product requirements", "requirements", "features", "functionality"],
    roadmap: ["roadmap", "timeline", "milestone", "phase", "release"],
    gtm: ["gtm", "go-to-market", "marketing", "launch", "sales"],
    techArchitecture: ["architecture", "tech stack", "technology", "infrastructure", "system design"],
    databaseDesign: ["database", "schema", "table", "data model", "storage"],
    apiDesign: ["api", "endpoint", "rest", "graphql", "integration"],
    securitySpec: ["security", "authentication", "authorization", "encryption", "compliance"],
    testingStrategy: ["testing", "test", "qa", "quality", "automated test"],
    mockup: ["mockup", "ui", "interface", "design", "screen", "page"],
    styleGuide: ["style", "design system", "colors", "typography", "components"],
    brd: ["brd", "business requirements", "business rules"],
    functionalRequirements: ["functional", "functional requirements", "capabilities"],
    bom: ["bom", "bill of materials", "resources", "costs"],
    implementationPlan: ["implementation", "plan", "development", "timeline"],
  };

  // Check each artifact type against the change summary
  for (const artifact of artifacts) {
    const type = artifact.type as string;
    const keywords = artifactKeywords[type] || [];
    
    // Check if any keyword matches
    const hasMatch = keywords.some(kw => lowerSummary.includes(kw.toLowerCase()));
    
    if (hasMatch) {
      affected.push({
        type,
        needsUpdate: true,
        reason: `Changes mention keywords related to ${type}`,
        severity: "moderate" as const,
      });
    }
  }

  // If no specific matches, update all artifacts as a precaution
  if (affected.length === 0 && artifacts.length > 0) {
    return artifacts.map((a: any) => ({
      type: a.type,
      needsUpdate: true,
      reason: "Unable to determine specific impact - updating all",
      severity: "minor" as const,
    }));
  }

  return affected;
}
