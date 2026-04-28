import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

/**
 * Helper to get the workflow version number to use.
 * If not provided, fetches the latest version for this workflow.
 */
async function getTargetWorkflowVersion(
  ctx: { db: any },
  workflowId: Id<"workflows">,
  workflowVersionNumber?: number,
): Promise<{ versionNumber: number; versionId?: Id<"workflowVersions"> } | null> {
  if (workflowVersionNumber !== undefined) {
    const version = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q: any) => q.eq("workflowId", workflowId))
      .filter((q: any) => q.eq(q.field("versionNumber"), workflowVersionNumber))
      .first();
    
    if (version) {
      return { versionNumber: workflowVersionNumber, versionId: version._id };
    }
    return null;
  }
  
  // Get the latest version
  const latestVersion = await ctx.db
    .query("workflowVersions")
    .withIndex("by_workflow", (q: any) => q.eq("workflowId", workflowId))
    .order("desc")
    .first();
  
  if (latestVersion) {
    return { versionNumber: latestVersion.versionNumber, versionId: latestVersion._id };
  }
  
  // No version records exist - return version 1 (will be created later)
  return { versionNumber: 1 };
}

/**
 * Helper to get the next document version for a type within a specific workflow version.
 * Document versions are SCOPED to workflow versions (each workflow version starts from v1).
 */
async function getNextDocumentVersion(
  ctx: { db: any },
  workflowId: Id<"workflows">,
  workflowVersionNumber: number,
  type: string,
): Promise<number> {
  // Get artifacts from the workflow version's snapshot only
  const version = await ctx.db
    .query("workflowVersions")
    .withIndex("by_workflow", (q: any) => q.eq("workflowId", workflowId))
    .filter((q: any) => q.eq(q.field("versionNumber"), workflowVersionNumber))
    .first();
  
  if (!version?.artifactSnapshot) {
    // No snapshot yet - this is the first version
    return 1;
  }
  
  const snapshot = version.artifactSnapshot as Record<string, Id<"artifacts">[]>;
  const artifactIds = snapshot[type] || [];
  
  if (artifactIds.length === 0) {
    return 1;
  }
  
  // Count existing versions in the snapshot
  return artifactIds.length + 1;
}

export const saveArtifact = mutation({
  args: {
    workflowId: v.id("workflows"),
    type: v.union(
      v.literal("vision"),
      v.literal("personas"),
      v.literal("roadmap"),
      v.literal("gtm"),
      v.literal("useCases"),
      v.literal("uiFlows"),
      v.literal("syntheticData"),
      v.literal("prd"),
      v.literal("techArchitecture"),
      v.literal("databaseDesign"),
      v.literal("apiDesign"),
      v.literal("securitySpec"),
      v.literal("testingStrategy"),
      v.literal("devops"),
      v.literal("mockup"),
      v.literal("styleGuide"),
      v.literal("brd"),
      v.literal("functionalRequirements"),
      v.literal("bom"),
      v.literal("implementationPlan")
    ),
    content: v.string(),
    title: v.string(),
    workflowVersionNumber: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    
    // Get the target workflow version
    const targetVersion = await getTargetWorkflowVersion(ctx, args.workflowId, args.workflowVersionNumber);
    const targetVersionNumber = targetVersion?.versionNumber ?? 1;
    
    // Mark previous versions of this type as not current (within this workflow version's snapshot)
    if (targetVersion?.versionId) {
      const version = await ctx.db.get(targetVersion.versionId);
      if (version?.artifactSnapshot) {
        const snapshot = version.artifactSnapshot as Record<string, Id<"artifacts">[]>;
        const artifactIds = snapshot[args.type] || [];
        for (const artifactId of artifactIds) {
          const artifact = await ctx.db.get(artifactId);
          if (artifact?.isCurrent) {
            await ctx.db.patch(artifactId, { isCurrent: false });
          }
        }
      }
    }
    
    // Also mark any current artifacts of this type (for backwards compatibility)
    const currentArtifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => 
        q.and(
          q.eq(q.field("type"), args.type),
          q.eq(q.field("isCurrent"), true)
        )
      )
      .collect();
    
    for (const doc of currentArtifacts) {
      await ctx.db.patch(doc._id, { isCurrent: false });
    }

    // Get the next document version scoped to this workflow version
    const newDocumentVersion = await getNextDocumentVersion(
      ctx,
      args.workflowId,
      targetVersionNumber,
      args.type
    );

    const artifactId = await ctx.db.insert("artifacts", {
      workflowId: args.workflowId,
      workflowVersionNumber: targetVersionNumber,
      type: args.type,
      content: args.content,
      title: args.title,
      version: newDocumentVersion, // Use documentVersion as the primary version
      documentVersion: newDocumentVersion,
      isCurrent: true,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`[saveArtifact] Created artifact ${artifactId} v${newDocumentVersion} for workflow version ${targetVersionNumber}`);

    // Update the workflow version's snapshot to include this artifact
    if (targetVersion?.versionId) {
      const version = await ctx.db.get(targetVersion.versionId);
      if (version) {
        const snapshot = (version.artifactSnapshot || {}) as Record<string, Id<"artifacts">[]>;
        const existingIds = snapshot[args.type] || [];
        snapshot[args.type] = [...existingIds, artifactId];
        await ctx.db.patch(targetVersion.versionId, { artifactSnapshot: snapshot });
        console.log(`[saveArtifact] Updated snapshot for version ${targetVersionNumber}: ${args.type} now has ${snapshot[args.type].length} versions`);
      }
    }

    return artifactId;
  },
});

export const listArtifacts = query({
  args: { 
    workflowId: v.id("workflows"),
    workflowVersionNumber: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // If workflowVersionNumber is provided, get artifacts from that version's snapshot
    if (args.workflowVersionNumber !== undefined) {
      const version = await ctx.db
        .query("workflowVersions")
        .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
        .filter((q: any) => q.eq(q.field("versionNumber"), args.workflowVersionNumber))
        .first();
      
      if (!version?.artifactSnapshot) {
        console.log(`[listArtifacts] No snapshot for version ${args.workflowVersionNumber}`);
        return [];
      }
      
      const snapshot = version.artifactSnapshot as Record<string, Id<"artifacts">[]>;
      const artifacts = [];
      
      // Get the LATEST (current) artifact of each type from the snapshot
      for (const [type, ids] of Object.entries(snapshot)) {
        if (Array.isArray(ids) && ids.length > 0) {
          // Get the last (most recent) artifact in the array
          const artifact = await ctx.db.get(ids[ids.length - 1]);
          if (artifact) {
            artifacts.push(artifact);
          }
        }
      }
      
      console.log(`[listArtifacts] Retrieved ${artifacts.length} current artifacts from version ${args.workflowVersionNumber}`);
      return artifacts;
    }
    
    // Get the latest workflow version
    const latestVersion = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .first();
    
    // If we have a version with a snapshot, use it
    if (latestVersion?.artifactSnapshot) {
      const snapshot = latestVersion.artifactSnapshot as Record<string, Id<"artifacts">[]>;
      const artifacts = [];
      
      // Get the LATEST (current) artifact of each type from the snapshot
      for (const [type, ids] of Object.entries(snapshot)) {
        if (Array.isArray(ids) && ids.length > 0) {
          // Get the last (most recent) artifact in the array
          const artifact = await ctx.db.get(ids[ids.length - 1]);
          if (artifact) {
            artifacts.push(artifact);
          }
        }
      }
      
      console.log(`[listArtifacts] Retrieved ${artifacts.length} current artifacts from latest version ${latestVersion.versionNumber}`);
      return artifacts;
    }
    
    // Fallback: return artifacts marked as current (for backwards compatibility)
    console.log(`[listArtifacts] No version snapshot, falling back to isCurrent artifacts`);
    return await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("isCurrent"), true))
      .order("desc")
      .collect();
  },
});

export const getArtifact = query({
  args: { 
    workflowId: v.id("workflows"),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const artifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => 
        q.and(
          q.eq(q.field("type"), args.type),
          q.eq(q.field("isCurrent"), true)
        )
      )
      .first();
    return artifacts;
  },
});

export const deleteArtifact = mutation({
  args: { 
    artifactId: v.id("artifacts"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.artifactId);
  },
});

/**
 * Update an artifact's content and title
 * Creates a new version and marks it as current
 */
export const updateArtifact = mutation({
  args: {
    artifactId: v.id("artifacts"),
    content: v.optional(v.string()),
    title: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const artifact = await ctx.db.get(args.artifactId);
    if (!artifact) {
      throw new Error("Artifact not found");
    }

    const now = Date.now();
    const updates: {
      content?: string;
      title?: string;
      updatedAt: number;
      version: number;
    } = {
      updatedAt: now,
      version: artifact.version + 1,
    };

    if (args.content !== undefined) {
      updates.content = args.content;
    }
    if (args.title !== undefined) {
      updates.title = args.title;
    }

    await ctx.db.patch(args.artifactId, updates);

    return { success: true, version: updates.version };
  },
});

/**
 * Update artifact content by workflow and type (for when you don't have the artifactId)
 * Creates a NEW artifact record to preserve historical versions.
 * 
 * IMPORTANT: Document versions are SCOPED to workflow versions.
 * Each workflow version has its own document version sequence starting from 1.
 * 
 * @param workflowVersionNumber - Optional. The workflow version to update. If not provided, updates the latest.
 *                                This allows editing documents within ANY workflow version, not just the latest.
 */
export const updateArtifactByType = mutation({
  args: {
    workflowId: v.id("workflows"),
    type: v.string(),
    content: v.string(),
    title: v.optional(v.string()),
    workflowVersionNumber: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    
    // Get the target workflow version
    const targetVersion = await getTargetWorkflowVersion(ctx, args.workflowId, args.workflowVersionNumber);
    if (!targetVersion) {
      throw new Error(`Workflow version not found for workflow ${args.workflowId}`);
    }
    const targetVersionNumber = targetVersion.versionNumber;
    
    // Get the workflow version record to access the snapshot
    const versionRecord = targetVersion.versionId 
      ? await ctx.db.get(targetVersion.versionId)
      : await ctx.db
          .query("workflowVersions")
          .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
          .filter((q: any) => q.eq(q.field("versionNumber"), targetVersionNumber))
          .first();

    // Find the current artifact of this type WITHIN this workflow version
    let currentArtifact: any = null;
    if (versionRecord?.artifactSnapshot) {
      const snapshot = versionRecord.artifactSnapshot as Record<string, Id<"artifacts">[]>;
      const artifactIds = snapshot[args.type] || [];
      
      // Find the most recent (current) artifact in this version's snapshot
      for (const artifactId of [...artifactIds].reverse()) {
        const artifact = await ctx.db.get(artifactId);
        if (artifact?.isCurrent) {
          currentArtifact = artifact;
          break;
        }
      }
    }
    
    // Fallback: look for any current artifact of this type (for backwards compatibility)
    if (!currentArtifact) {
      currentArtifact = await ctx.db
        .query("artifacts")
        .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
        .filter((q) => 
          q.and(
            q.eq(q.field("type"), args.type),
            q.eq(q.field("isCurrent"), true)
          )
        )
        .first();
    }

    if (!currentArtifact) {
      throw new Error(`No current artifact found for type: ${args.type}`);
    }

    // Get the next document version scoped to this workflow version
    const newDocumentVersion = await getNextDocumentVersion(
      ctx,
      args.workflowId,
      targetVersionNumber,
      args.type
    );

    // CRITICAL: Mark the current artifact as NOT current
    await ctx.db.patch(currentArtifact._id, { isCurrent: false });
    console.log(`[updateArtifactByType] Marked artifact ${currentArtifact._id} as isCurrent: false`);

    // Create a NEW artifact record with the updated content
    const newArtifactId = await ctx.db.insert("artifacts", {
      workflowId: args.workflowId,
      workflowVersionNumber: targetVersionNumber,
      type: currentArtifact.type,
      content: args.content,
      title: args.title ?? currentArtifact.title,
      version: newDocumentVersion,
      documentVersion: newDocumentVersion,
      isCurrent: true,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`[updateArtifactByType] Created artifact ${newArtifactId} v${newDocumentVersion} for workflow version ${targetVersionNumber}`);

    // Update the workflow version's snapshot to include this artifact
    if (versionRecord) {
      const snapshot = (versionRecord.artifactSnapshot || {}) as Record<string, Id<"artifacts">[]>;
      const existingIds = snapshot[args.type] || [];
      snapshot[args.type] = [...existingIds, newArtifactId];
      await ctx.db.patch(versionRecord._id, { artifactSnapshot: snapshot });
      console.log(`[updateArtifactByType] Updated snapshot for version ${targetVersionNumber}: ${args.type} now has ${snapshot[args.type].length} versions`);
    }

    return { 
      success: true, 
      version: newDocumentVersion, 
      documentVersion: newDocumentVersion, 
      artifactId: newArtifactId,
      previousArtifactId: currentArtifact._id,
      workflowVersionNumber: targetVersionNumber,
    };
  },
});

// ─── VERSION HISTORY ──────────────────────────────────────────────────────────

/**
 * List all versions of a specific artifact type within a workflow version
 * If workflowVersionNumber is provided, only returns artifacts from that specific workflow version's snapshot
 * If workflowVersionNumber is NOT provided, fetches the LATEST workflow version and uses its snapshot
 * IMPORTANT: Each workflow version has its own independent artifact version history.
 */
export const listArtifactVersions = query({
  args: {
    workflowId: v.id("workflows"),
    type: v.string(),
    workflowVersionNumber: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Determine which workflow version to use
    let targetVersionNumber = args.workflowVersionNumber;
    let isLatestVersion = args.workflowVersionNumber === undefined;
    
    // If no workflowVersionNumber provided, get the latest version
    if (targetVersionNumber === undefined) {
      const latestVersion = await ctx.db
        .query("workflowVersions")
        .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
        .order("desc")
        .first();
      
      if (!latestVersion) {
        console.log(`[listArtifactVersions] No workflow versions found for workflow ${args.workflowId}, falling back to current artifacts`);
        // No version records exist yet - fall back to current artifacts
        return await ctx.db
          .query("artifacts")
          .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
          .filter((q) => q.eq(q.field("type"), args.type))
          .order("desc")
          .collect();
      }
      
      targetVersionNumber = latestVersion.versionNumber;
      console.log(`[listArtifactVersions] No versionNumber provided, using latest version: ${targetVersionNumber}`);
    }

    // Get the workflow version record
    const workflowVersion = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("versionNumber"), targetVersionNumber))
      .first();

    if (!workflowVersion) {
      console.log(`[listArtifactVersions] Workflow version ${targetVersionNumber} not found`);
      return [];
    }

    // Get artifact IDs from the snapshot (now stores arrays)
    const artifactSnapshot = workflowVersion.artifactSnapshot || {};
    const artifactIds = artifactSnapshot[args.type] || [];
    
    // If viewing the latest version and it doesn't have a snapshot yet (pipeline still running or not finalized),
    // fall back to current artifacts of this type
    if (isLatestVersion && (!Array.isArray(artifactIds) || artifactIds.length === 0)) {
      console.log(`[listArtifactVersions] Latest version ${targetVersionNumber} has no snapshot for type ${args.type}, falling back to current artifacts`);
      return await ctx.db
        .query("artifacts")
        .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
        .filter((q) => q.eq(q.field("type"), args.type))
        .filter((q) => q.eq(q.field("isCurrent"), true))
        .order("desc")
        .collect();
    }
    
    if (!Array.isArray(artifactIds) || artifactIds.length === 0) {
      console.log(`[listArtifactVersions] No artifacts found for type ${args.type} in workflow version ${targetVersionNumber}`);
      return [];
    }

    // Fetch the actual artifacts from the snapshot IDs only
    const artifacts = [];
    for (const artifactId of artifactIds) {
      const artifact = await ctx.db.get(artifactId);
      if (artifact) {
        artifacts.push(artifact);
      } else {
        console.log(`[listArtifactVersions] Artifact ${artifactId} not found in database`);
      }
    }

    console.log(`[listArtifactVersions] Returning ${artifacts.length} artifacts for type ${args.type} in workflow version ${targetVersionNumber}`);
    // Sort by version number descending (newest first)
    return artifacts.sort((a: any, b: any) => (b.version ?? 0) - (a.version ?? 1));
  },
});

/**
 * Get a specific artifact version by ID
 */
export const getArtifactVersion = query({
  args: {
    artifactId: v.id("artifacts"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.artifactId);
  },
});

/**
 * Get a specific artifact by type and version number
 */
export const getArtifactByVersionNumber = query({
  args: {
    workflowId: v.id("workflows"),
    type: v.string(),
    version: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => 
        q.and(
          q.eq(q.field("type"), args.type),
          q.eq(q.field("version"), args.version)
        )
      )
      .first();
  },
});

/**
 * Compare two artifact versions
 */
export const compareArtifactVersions = query({
  args: {
    artifactId1: v.id("artifacts"),
    artifactId2: v.id("artifacts"),
  },
  handler: async (ctx, args) => {
    const a1 = await ctx.db.get(args.artifactId1);
    const a2 = await ctx.db.get(args.artifactId2);

    if (!a1 || !a2) {
      return null;
    }

    return {
      version1: {
        id: a1._id,
        version: a1.version,
        type: a1.type,
        title: a1.title,
        contentLength: a1.content.length,
        updatedAt: a1.updatedAt,
        isCurrent: a1.isCurrent,
      },
      version2: {
        id: a2._id,
        version: a2.version,
        type: a2.type,
        title: a2.title,
        contentLength: a2.content.length,
        updatedAt: a2.updatedAt,
        isCurrent: a2.isCurrent,
      },
      diff: {
        lengthChange: a2.content.length - a1.content.length,
        lengthChangePercent: a1.content.length > 0 
          ? ((a2.content.length - a1.content.length) / a1.content.length * 100).toFixed(1)
          : 0,
      },
    };
  },
});

/**
 * Get all artifacts across all versions for a workflow
 */
export const listAllArtifactVersions = query({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .collect();
  },
});

/**
 * Get version summary for all artifact types in a workflow
 */
export const getVersionSummary = query({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    const allArtifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();

    // Group by type
    const byType: Record<string, {
      type: string;
      currentVersion: number;
      totalVersions: number;
      latestUpdatedAt: number;
      versions: Array<{ version: number; updatedAt: number; isCurrent: boolean }>;
    }> = {};

    for (const artifact of allArtifacts) {
      if (!byType[artifact.type]) {
        byType[artifact.type] = {
          type: artifact.type,
          currentVersion: 0,
          totalVersions: 0,
          latestUpdatedAt: 0,
          versions: [],
        };
      }

      byType[artifact.type].totalVersions++;
      byType[artifact.type].versions.push({
        version: artifact.version,
        updatedAt: artifact.updatedAt,
        isCurrent: artifact.isCurrent,
      });

      if (artifact.isCurrent) {
        byType[artifact.type].currentVersion = artifact.version;
      }

      if (artifact.updatedAt > byType[artifact.type].latestUpdatedAt) {
        byType[artifact.type].latestUpdatedAt = artifact.updatedAt;
      }
    }

    // Sort versions within each type
    for (const type of Object.keys(byType)) {
      byType[type].versions.sort((a, b) => b.version - a.version);
    }

    return Object.values(byType);
  },
});

/**
 * Get artifacts for a specific workflow version
 * Uses the artifact snapshot stored in the workflow version
 * Returns empty array if no snapshot exists (does NOT fall back to current)
 */
export const listArtifactsAtVersion = query({
  args: {
    workflowId: v.id("workflows"),
    versionNumber: v.number(),
  },
  handler: async (ctx, args) => {
    console.log(`[listArtifactsAtVersion] Called with workflowId: ${args.workflowId}, versionNumber: ${args.versionNumber}`);
    
    // Get the specific version record
    const versionRecord = await ctx.db
      .query("workflowVersions")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("versionNumber"), args.versionNumber))
      .first();

    if (!versionRecord) {
      console.log(`[listArtifactsAtVersion] Version ${args.versionNumber} not found for workflow ${args.workflowId}`);
      // Return empty array - UI will show "version not found"
      return [];
    }

    console.log(`[listArtifactsAtVersion] Found version record:`, {
      versionNumber: versionRecord.versionNumber,
      hasSnapshot: !!versionRecord.artifactSnapshot,
      snapshotKeyCount: versionRecord.artifactSnapshot ? Object.keys(versionRecord.artifactSnapshot).length : 0,
    });

    // If we have a snapshot, fetch those specific artifacts
    // The snapshot now stores arrays of artifact IDs per type: { "prd": ["id1", "id2"], "vision": ["id3"] }
    if (versionRecord.artifactSnapshot && Object.keys(versionRecord.artifactSnapshot).length > 0) {
      const artifacts = [];
      for (const [type, ids] of Object.entries(versionRecord.artifactSnapshot)) {
        // Handle both array format (new) and single ID format (legacy)
        const artifactIds = Array.isArray(ids) ? ids : [ids as Id<"artifacts">];
        
        for (const artifactId of artifactIds) {
          const artifact = await ctx.db.get(artifactId);
          if (artifact) {
            artifacts.push(artifact);
          } else {
            console.log(`[listArtifactsAtVersion] Artifact ${type}:${artifactId} not found in database`);
          }
        }
      }
      console.log(`[listArtifactsAtVersion] Retrieved ${artifacts.length} artifacts from snapshot for version ${args.versionNumber}`);
      return artifacts;
    }

    // No snapshot available - return empty array
    // The UI will show "snapshot unavailable" message
    console.log(`[listArtifactsAtVersion] No snapshot for version ${args.versionNumber}, returning empty array (no fallback to current)`);
    return [];
  },
});

/**
 * Get artifacts by their version numbers (for exact version matching)
 * Each artifact type has its own version number that increments
 */
export const listArtifactsByVersionNumbers = query({
  args: {
    workflowId: v.id("workflows"),
    versionNumbers: v.optional(v.record(v.string(), v.number())), // { "vision": 1, "prd": 2, ... }
  },
  handler: async (ctx, args) => {
    // If no version numbers specified, return current artifacts
    if (!args.versionNumbers || Object.keys(args.versionNumbers).length === 0) {
      return await ctx.db
        .query("artifacts")
        .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
        .filter((q) => q.eq(q.field("isCurrent"), true))
        .collect();
    }

    // Get all artifacts for this workflow
    const allArtifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .collect();

    // Filter to match the specified version numbers
    const result: typeof allArtifacts = [];
    
    for (const [type, version] of Object.entries(args.versionNumbers)) {
      const artifact = allArtifacts.find(
        a => a.type === type && a.version === version
      );
      if (artifact) {
        result.push(artifact);
      }
    }

    return result;
  },
});
