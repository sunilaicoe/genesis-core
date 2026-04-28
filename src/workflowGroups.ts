import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { api } from "./_generated/api";

/**
 * Workflow Groups & Versioning
 * 
 * Groups related workflows together and tracks versions.
 * Enables continuation of conversations across sessions.
 */

// ─── WORKFLOW GROUPS ──────────────────────────────────────────────────────────

export const createGroup = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    
    const groupId = await ctx.db.insert("workflowGroups", {
      name: args.name,
      description: args.description,
      createdBy: args.createdBy,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`[createGroup] Created group ${groupId}: ${args.name}`);
    return groupId;
  },
});

export const getGroup = query({
  args: { groupId: v.id("workflowGroups") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.groupId);
  },
});

export const listGroupsByUser = query({
  args: { 
    createdBy: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    
    const groups = await ctx.db
      .query("workflowGroups")
      .withIndex("by_createdBy", (q) => q.eq("createdBy", args.createdBy))
      .order("desc")
      .take(limit);

    // Enrich with version count and latest version info
    const enriched = await Promise.all(
      groups.map(async (group) => {
        const versions = await ctx.db
          .query("workflowVersions")
          .withIndex("by_group", (q) => q.eq("workflowGroupId", group._id))
          .order("desc")
          .take(1);

        const latestVersion = versions[0];

        return {
          ...group,
          versionCount: versions.length,
          latestVersionNumber: latestVersion?.versionNumber ?? 0,
          latestVersionCreatedAt: latestVersion?.createdAt,
        };
      })
    );

    return enriched;
  },
});

// ─── WORKFLOW VERSIONS ────────────────────────────────────────────────────────

export const createVersion = mutation({
  args: {
    workflowGroupId: v.id("workflowGroups"),
    workflowId: v.id("workflows"),
    parentVersionId: v.optional(v.id("workflowVersions")),
    changeSummary: v.optional(v.string()),
    changeType: v.union(
      v.literal("initial"),
      v.literal("continuation"),
      v.literal("regeneration"),
      v.literal("correction"),
    ),
    artifactsRegenerated: v.optional(v.array(v.string())),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Get the latest version number for this group
    const latestVersions = await ctx.db
      .query("workflowVersions")
      .withIndex("by_group", (q) => q.eq("workflowGroupId", args.workflowGroupId))
      .order("desc")
      .take(1);

    const versionNumber = (latestVersions[0]?.versionNumber ?? 0) + 1;

    const versionId = await ctx.db.insert("workflowVersions", {
      workflowGroupId: args.workflowGroupId,
      workflowId: args.workflowId,
      versionNumber,
      parentVersionId: args.parentVersionId,
      changeSummary: args.changeSummary,
      changeType: args.changeType,
      artifactsRegenerated: args.artifactsRegenerated,
      createdBy: args.createdBy,
      createdAt: now,
    });

    // Update the group's updatedAt
    await ctx.db.patch(args.workflowGroupId, { updatedAt: now });

    console.log(`[createVersion] Created version ${versionNumber} for group ${args.workflowGroupId}`);
    return { versionId, versionNumber };
  },
});

export const listVersionsByGroup = query({
  args: { 
    groupId: v.id("workflowGroups"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    
    const versions = await ctx.db
      .query("workflowVersions")
      .withIndex("by_group", (q) => q.eq("workflowGroupId", args.groupId))
      .order("desc")
      .take(limit);

    // Enrich with workflow status
    const enriched = await Promise.all(
      versions.map(async (version) => {
        const workflow = await ctx.db.get(version.workflowId);
        return {
          ...version,
          workflowStatus: workflow?.status,
          workflowName: workflow?.workflowName,
          productName: workflow?.productName,
        };
      })
    );

    return enriched;
  },
});

export const getVersionByWorkflow = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const versionRecord = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .first();
    
    console.log(`[getVersionByWorkflow] Workflow ${args.workflowId}: version ${versionRecord?.versionNumber ?? 'none'}`);
    
    return versionRecord;
  },
});

// ─── CONTINUE WORKFLOW ────────────────────────────────────────────────────────
// Updates the SAME workflow with new changes instead of creating a new one

export const continueWorkflow = mutation({
  args: {
    parentWorkflowId: v.id("workflows"),
    continuationType: v.union(
      v.literal("voice"),
      v.literal("document"),
      v.literal("text"),
    ),
    changeSummary: v.optional(v.string()),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Get the workflow
    const workflow = await ctx.db.get(args.parentWorkflowId);
    if (!workflow) {
      throw new Error("Workflow not found");
    }

    // CAPTURE CURRENT ARTIFACT SNAPSHOT BEFORE MAKING CHANGES
    // This snapshot represents the state BEFORE the continuation
    const currentArtifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.parentWorkflowId))
      .filter((q) => q.eq(q.field("isCurrent"), true))
      .collect();

    // Store arrays of artifact IDs per type
    const currentSnapshot: Record<string, Id<"artifacts">[]> = {};
    for (const artifact of currentArtifacts) {
      if (!currentSnapshot[artifact.type]) {
        currentSnapshot[artifact.type] = [];
      }
      currentSnapshot[artifact.type].push(artifact._id);
    }
    console.log(`[continueWorkflow] Captured current artifact snapshot with ${Object.keys(currentSnapshot).length} artifact types`);

    // Build the continuation text to append to transcript
    const continuationHeader = `\n\n--- CONTINUATION (${new Date().toISOString()}) ---\n`;
    const continuationText = continuationHeader + (args.changeSummary || "User requested changes via " + args.continuationType);

    // Get existing transcript
    const existingTranscript = workflow.transcript || "";
    const updatedTranscript = existingTranscript + continuationText;

    // Update the SAME workflow:
    // 1. Append changes to transcript
    // 2. Reset status to pending so pipeline re-runs
    await ctx.db.patch(args.parentWorkflowId, {
      transcript: updatedTranscript,
      status: "pending",
      currentStep: 0,
      updatedAt: now,
    });

    // Find or create workflow group for version tracking
    let groupId: any;

    const existingVersion = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.parentWorkflowId))
      .order("desc") // Get the LATEST version
      .first();

    console.log(`[continueWorkflow] Found existing version: ${existingVersion?.versionNumber ?? 'none'}, snapshot has ${Object.keys(currentSnapshot).length} artifacts`);

    if (existingVersion) {
      groupId = existingVersion.workflowGroupId;
      
      // Update the PREVIOUS version with the artifact snapshot we captured
      // This records what artifacts were current before this continuation
      if (Object.keys(currentSnapshot).length > 0) {
        await ctx.db.patch(existingVersion._id, {
          artifactSnapshot: currentSnapshot,
          completedAt: now,
        });
        console.log(`[continueWorkflow] Updated previous version ${existingVersion.versionNumber} with artifact snapshot`);
      }
      
      // Get the latest version number
      const latestVersions = await ctx.db
        .query("workflowVersions")
        .withIndex("by_group", (q) => q.eq("workflowGroupId", groupId))
        .order("desc")
        .take(1);

      const versionNumber = (latestVersions[0]?.versionNumber ?? 1) + 1;

      // Create a new version record for this continuation
      // artifactSnapshot will be populated when the pipeline completes
      await ctx.db.insert("workflowVersions", {
        workflowGroupId: groupId,
        workflowId: args.parentWorkflowId, // SAME workflow
        versionNumber,
        parentVersionId: existingVersion._id,
        changeSummary: args.changeSummary || `Continued via ${args.continuationType}`,
        changeType: "continuation",
        createdBy: args.createdBy,
        createdAt: now,
      });

      // Update group's updatedAt
      await ctx.db.patch(groupId, { updatedAt: now });

      console.log(`[continueWorkflow] Updated workflow ${args.parentWorkflowId} to version ${versionNumber}`);

      return {
        workflowId: args.parentWorkflowId, // Return SAME workflow ID
        groupId,
        versionNumber,
      };
    } else {
      // Create new group for legacy workflow
      groupId = await ctx.db.insert("workflowGroups", {
        name: workflow.productName || workflow.workflowName,
        description: workflow.description,
        createdBy: args.createdBy || workflow.userEmail,
        createdAt: workflow.createdAt,
        updatedAt: now,
      });

      // Create initial version with current artifact snapshot
      const initialVersionId = await ctx.db.insert("workflowVersions", {
        workflowGroupId: groupId,
        workflowId: args.parentWorkflowId,
        versionNumber: 1,
        changeSummary: "Initial version",
        changeType: "initial",
        artifactSnapshot: currentSnapshot, // Capture current state
        createdBy: args.createdBy || workflow.userEmail,
        createdAt: workflow.createdAt,
        completedAt: now,
      });

      // Create continuation version (snapshot will be populated when pipeline completes)
      await ctx.db.insert("workflowVersions", {
        workflowGroupId: groupId,
        workflowId: args.parentWorkflowId,
        versionNumber: 2,
        parentVersionId: initialVersionId,
        changeSummary: args.changeSummary || `Continued via ${args.continuationType}`,
        changeType: "continuation",
        createdBy: args.createdBy,
        createdAt: now,
      });

      console.log(`[continueWorkflow] Created group and updated workflow ${args.parentWorkflowId} to version 2`);

      return {
        workflowId: args.parentWorkflowId, // Return SAME workflow ID
        groupId,
        versionNumber: 2,
      };
    }
  },
});

// ─── GET WORKFLOW VERSIONS ────────────────────────────────────────────────────

export const getWorkflowVersions = query({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    // First find the version record for this workflow
    const versionRecord = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .first();

    if (!versionRecord) {
      console.log(`[getWorkflowVersions] No version record found for workflow ${args.workflowId}`);
      return [];
    }

    // Get all versions for this group
    const versions = await ctx.db
      .query("workflowVersions")
      .withIndex("by_group", (q) => q.eq("workflowGroupId", versionRecord.workflowGroupId))
      .order("desc")
      .collect();

    // Log version details for debugging
    console.log(`[getWorkflowVersions] Found ${versions.length} versions for workflow ${args.workflowId}:`);
    for (const v of versions) {
      console.log(`  - v${v.versionNumber}: snapshot=${v.artifactSnapshot ? Object.keys(v.artifactSnapshot).length + ' artifacts' : 'empty'}`);
    }

    return versions;
  },
});

// ─── LIST ALL GROUPS (ADMIN) ──────────────────────────────────────────────────

export const listAllGroups = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    
    const groups = await ctx.db
      .query("workflowGroups")
      .order("desc")
      .take(limit);

    return groups;
  },
});

// ─── FINALIZE VERSION WITH ARTIFACT SNAPSHOT ───────────────────────────────────

/**
 * Called when a pipeline completes to capture the final artifact snapshot for a version
 */
export const finalizeVersionSnapshot = mutation({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Get the latest version for this workflow
    const versionRecord = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .first();

    if (!versionRecord) {
      console.log(`[finalizeVersionSnapshot] No version record found for workflow ${args.workflowId}`);
      return null;
    }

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

    // Update the version with the snapshot (now storing arrays)
    await ctx.db.patch(versionRecord._id, {
      artifactSnapshot: snapshot,
      completedAt: now,
    });

    console.log(`[finalizeVersionSnapshot] Finalized version ${versionRecord.versionNumber} with ${Object.keys(snapshot).length} artifact types`);
    const totalArtifacts = Object.values(snapshot).flat().length;
    console.log(`[finalizeVersionSnapshot] Total artifacts: ${totalArtifacts}`);

    return { success: true, versionNumber: versionRecord.versionNumber, artifactCount: Object.keys(snapshot).length };
  },
});

// ─── GET ARTIFACTS BY VERSION ──────────────────────────────────────────────────

/**
 * Get artifacts for a specific version using the stored snapshot
 * If no snapshot exists, falls back to current artifacts
 */
export const getArtifactsByVersion = query({
  args: {
    workflowId: v.id("workflows"),
    versionNumber: v.number(),
  },
  handler: async (ctx, args) => {
    // Get the version record
    const versionRecord = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("versionNumber"), args.versionNumber))
      .first();

    if (!versionRecord) {
      console.log(`[getArtifactsByVersion] Version ${args.versionNumber} not found`);
      return [];
    }

    // If we have a snapshot, fetch those specific artifacts
    // The snapshot now stores arrays of artifact IDs per type: { "prd": ["id1", "id2"], "vision": ["id3"] }
    if (versionRecord.artifactSnapshot && Object.keys(versionRecord.artifactSnapshot).length > 0) {
      const artifacts = [];
      // Flatten all artifact IDs from all type arrays
      const allArtifactIds: Id<"artifacts">[] = [];
      for (const ids of Object.values(versionRecord.artifactSnapshot)) {
        if (Array.isArray(ids)) {
          allArtifactIds.push(...ids);
        } else {
          // Handle legacy single-ID format for backward compatibility
          allArtifactIds.push(ids as Id<"artifacts">);
        }
      }
      
      // Fetch all artifacts
      for (const artifactId of allArtifactIds) {
        const artifact = await ctx.db.get(artifactId);
        if (artifact) {
          artifacts.push(artifact);
        }
      }
      console.log(`[getArtifactsByVersion] Retrieved ${artifacts.length} artifacts from snapshot for version ${args.versionNumber}`);
      return artifacts;
    }

    // Fallback: if no snapshot, return current artifacts

    // Fallback: if no snapshot, return current artifacts
    console.log(`[getArtifactsByVersion] No snapshot for version ${args.versionNumber}, falling back to current artifacts`);
    const currentArtifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("isCurrent"), true))
      .collect();

    return currentArtifacts;
  },
});

// ─── GET LATEST VERSION INFO ───────────────────────────────────────────────────

/**
 * Get the latest version number for a workflow
 */
export const getLatestVersionInfo = query({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    const versionRecord = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .first();

    if (!versionRecord) {
      return { versionNumber: 1, hasSnapshot: false };
    }

    return {
      versionNumber: versionRecord.versionNumber,
      hasSnapshot: !!(versionRecord.artifactSnapshot && Object.keys(versionRecord.artifactSnapshot).length > 0),
      changeSummary: versionRecord.changeSummary,
      createdAt: versionRecord.createdAt,
      completedAt: versionRecord.completedAt,
    };
  },
});

// ─── ENSURE VERSION RECORDS EXIST ──────────────────────────────────────────────

/**
 * Ensures that version records exist for a workflow.
 * If no version records exist, creates an initial version with current artifact snapshot.
 * This is useful for workflows that were created before versioning was implemented.
 */
export const ensureVersionRecords = mutation({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if version records already exist
    const existingVersion = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .first();

    if (existingVersion) {
      console.log(`[ensureVersionRecords] Version records already exist for workflow ${args.workflowId}`);
      return { created: false, versionNumber: existingVersion.versionNumber };
    }

    // Get the workflow
    const workflow = await ctx.db.get(args.workflowId);
    if (!workflow) {
      throw new Error("Workflow not found");
    }

    // Get current artifacts for snapshot
    const currentArtifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("isCurrent"), true))
      .collect();

    const snapshot: Record<string, Id<"artifacts">[]> = {};
    for (const artifact of currentArtifacts) {
      if (!snapshot[artifact.type]) {
        snapshot[artifact.type] = [];
      }
      snapshot[artifact.type].push(artifact._id);
    }

    // Create workflow group
    const groupId = await ctx.db.insert("workflowGroups", {
      name: workflow.productName || workflow.workflowName || "Untitled",
      description: workflow.description,
      createdBy: workflow.userEmail,
      createdAt: workflow.createdAt || now,
      updatedAt: now,
    });

    // Create initial version record
    await ctx.db.insert("workflowVersions", {
      workflowGroupId: groupId,
      workflowId: args.workflowId,
      versionNumber: 1,
      changeSummary: "Initial version",
      changeType: "initial",
      artifactSnapshot: snapshot,
      createdBy: workflow.userEmail,
      createdAt: workflow.createdAt || now,
      completedAt: workflow.completedAt || now,
    });

    // Update the workflow with the group ID
    await ctx.db.patch(args.workflowId, {
      workflowGroupId: groupId,
    });

    console.log(`[ensureVersionRecords] Created version 1 with ${Object.keys(snapshot).length} artifacts for workflow ${args.workflowId}`);

    return { created: true, versionNumber: 1, artifactCount: Object.keys(snapshot).length };
  },
});
