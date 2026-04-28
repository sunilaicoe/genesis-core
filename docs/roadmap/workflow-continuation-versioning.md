# Workflow Continuation & Versioning Feature

> **Feature ID**: WFV-001
> **Created**: 2025-03-15
> **Status**: Planning

## Overview

Enable users to continue conversations with existing workflows, make incremental changes, and view document version history.

## Current Limitations

1. **One-time conversation**: Voice/text/document input is single-use
2. **No version viewing**: Artifact versions exist in DB but no UI
3. **No workflow linking**: Each workflow is standalone
4. **No change tracking**: Can't see what changed between versions

## Architecture Changes

### Phase 1: Database Schema Updates

#### 1.1 Add `workflowGroups` Table
Groups related workflow versions together.

```typescript
workflowGroups: defineTable({
  name: v.string(),                    // "MedTrack AI"
  description: v.optional(v.string()),
  createdBy: v.string(),               // user email
  createdAt: v.number(),
  updatedAt: v.number(),
}).index("by_creator", ["createdBy"])
  .index("by_updated", ["updatedAt"]);
```

#### 1.2 Add `workflowVersions` Table
Tracks each "iteration" of a workflow.

```typescript
workflowVersions: defineTable({
  workflowGroupId: v.id("workflowGroups"),
  workflowId: v.id("workflows"),       // The actual workflow
  versionNumber: v.number(),           // 1, 2, 3...
  changeSummary: v.optional(v.string()), // "Added authentication requirements"
  changeType: v.union(
    v.literal("initial"),              // First version
    v.literal("voice_continuation"),   // Continued via voice
    v.literal("document_update"),      // Uploaded new doc
    v.literal("text_amendment"),       // Text input addition
    v.literal("selective_regen"),      // Regenerated specific artifacts
  ),
  parentVersionId: v.optional(v.id("workflowVersions")),
  changedArtifactTypes: v.optional(v.array(v.string())), // Which artifacts changed
  createdAt: v.number(),
}).index("by_group", ["workflowGroupId"])
  .index("by_workflow", ["workflowId"]);
```

#### 1.3 Update `artifacts` Table
Add metadata for version tracking.

```typescript
// Add to existing artifacts table:
workflowVersionId: v.optional(v.id("workflowVersions")),
changeReason: v.optional(v.string()),    // Why this version was created
previousVersionId: v.optional(v.id("artifacts")), // Link to previous version
```

#### 1.4 Add `conversationSessions` Table
Tracks individual conversation sessions within a workflow.

```typescript
conversationSessions: defineTable({
  workflowGroupId: v.id("workflowGroups"),
  workflowId: v.id("workflows"),
  sessionType: v.union(
    v.literal("voice"),
    v.literal("document"),
    v.literal("text"),
  ),
  transcript: v.optional(v.string()),
  documentText: v.optional(v.string()),
  documentName: v.optional(v.string()),
  ultraContextId: v.optional(v.string()),
  ultraContextVersion: v.optional(v.number()),
  status: v.union(
    v.literal("active"),
    v.literal("completed"),
    v.literal("cancelled"),
  ),
  startedAt: v.number(),
  completedAt: v.optional(v.number()),
}).index("by_group", ["workflowGroupId"])
  .index("by_workflow", ["workflowId"]);
```

### Phase 2: Artifact Versioning API

#### 2.1 New Convex Queries

```typescript
// convex/artifacts.ts

// List all versions of a specific artifact type
listArtifactVersions: query({
  args: { workflowId: v.id("workflows"), type: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .filter((q) => q.eq(q.field("type"), args.type))
      .order("desc")
      .collect();
  }
});

// Get specific artifact version
getArtifactVersion: query({
  args: { artifactId: v.id("artifacts") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.artifactId);
  }
});

// Compare two artifact versions (returns diff metadata)
compareArtifactVersions: query({
  args: {
    artifactId1: v.id("artifacts"),
    artifactId2: v.id("artifacts"),
  },
  handler: async (ctx, args) => {
    const a1 = await ctx.db.get(args.artifactId1);
    const a2 = await ctx.db.get(args.artifactId2);
    return {
      version1: a1?.version,
      version2: a2?.version,
      lengthDiff: (a2?.content?.length || 0) - (a1?.content?.length || 0),
      updatedAt1: a1?.updatedAt,
      updatedAt2: a2?.updatedAt,
    };
  }
});
```

#### 2.2 New Convex Mutations

```typescript
// convex/workflowGroups.ts

// Create a new workflow group (project)
createWorkflowGroup: mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("workflowGroups", {
      name: args.name,
      description: args.description,
      createdBy: ctx.auth?.userEmail || "unknown",
      createdAt: now,
      updatedAt: now,
    });
  }
});

// Continue existing workflow (create new version)
continueWorkflow: mutation({
  args: {
    parentWorkflowId: v.id("workflows"),
    continuationType: v.union(
      v.literal("voice"),
      v.literal("document"),
      v.literal("text"),
    ),
    changeSummary: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // 1. Get parent workflow
    // 2. Create new workflow linked to same group
    // 3. Create workflowVersion record
    // 4. Fork UltraContext
    // 5. Return new workflow ID
  }
});
```

### Phase 3: Continue Conversation UI

#### 3.1 Add "Continue" Button to Workflow Detail

Location: `/home/workflows/[workflowId]/page.tsx`

```tsx
// Add to header actions
<button
  onClick={handleContinueConversation}
  className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white..."
>
  <MessageSquare className="w-4 h-4" />
  Continue Conversation
</button>
```

#### 3.2 Create Continue Session Page

Path: `/home/continue/[workflowId]/page.tsx`

Features:
- Shows previous context summary
- Allows voice/text/document input
- Pre-selects relevant artifacts for regeneration
- Shows change analysis after input

#### 3.3 Change Analysis View

After new input, AI analyzes:
- Which artifacts need updates
- What specifically changed
- Confidence per artifact

```tsx
// ChangeAnalysisPanel.tsx
const changeAnalysis = {
  affectedArtifacts: [
    { type: "prd", reason: "New authentication requirements added", confidence: 0.95 },
    { type: "techArchitecture", reason: "Auth flow needs update", confidence: 0.88 },
    { type: "apiDesign", reason: "New auth endpoints needed", confidence: 0.92 },
  ],
  unchangedArtifacts: ["vision", "personas", "styleGuide"],
  summary: "3 documents need updates based on new requirements.",
};
```

### Phase 4: Version History UI

#### 4.1 Artifact Version Selector

Add to `ArtifactsSandbox.tsx`:

```tsx
// Version dropdown in artifact header
<ArtifactVersionSelector
  artifactType={selectedType}
  currentVersion={currentArtifact.version}
  onSelectVersion={(version) => loadVersion(version)}
/>

// Version timeline view
<ArtifactVersionTimeline
  versions={artifactVersions}
  currentVersion={currentVersion}
  onCompare={(v1, v2) => showDiff(v1, v2)}
/>
```

#### 4.2 Workflow Version Sidebar

Shows all iterations of the project:

```tsx
// WorkflowVersionSidebar.tsx
<WorkflowVersionSidebar
  workflowGroupId={workflowGroupId}
  currentVersion={currentVersion}
  onSelectVersion={(version) => loadWorkflowVersion(version)}
/>
```

#### 4.3 Diff View

Compare two versions side-by-side:

```tsx
// ArtifactDiffView.tsx
<ArtifactDiffView
  version1={artifact1}
  version2={artifact2}
  diffType="highlight" // or "side-by-side"
/>
```

## Implementation Plan

### Week 1: Schema & Backend
- [ ] Add `workflowGroups` table
- [ ] Add `workflowVersions` table
- [ ] Add `conversationSessions` table
- [ ] Update `artifacts` schema
- [ ] Create `convex/workflowGroups.ts`
- [ ] Add version queries to `convex/artifacts.ts`
- [ ] Run `npx convex dev` to deploy schema

### Week 2: Continue Conversation Flow
- [ ] Add `continueWorkflow` mutation
- [ ] Create `/home/continue/[workflowId]` page
- [ ] Add "Continue" button to workflow detail
- [ ] Implement session linking with UltraContext forking
- [ ] Test voice continuation

### Week 3: Change Analysis
- [ ] Create `analyzeChanges` action (LLM-based)
- [ ] Build change analysis panel UI
- [ ] Add selective regeneration flow
- [ ] Implement artifact selection for regen

### Week 4: Version History UI
- [ ] Build `ArtifactVersionSelector` component
- [ ] Build `ArtifactVersionTimeline` component
- [ ] Build `WorkflowVersionSidebar` component
- [ ] Implement diff view (using diff library)
- [ ] Add version comparison feature

### Week 5: Polish & Testing
- [ ] E2E tests for continuation flow
- [ ] E2E tests for version history
- [ ] Performance optimization
- [ ] Documentation

## API Summary

### New Convex Functions

| Function | Type | Purpose |
|----------|------|---------|
| `workflowGroups.create` | mutation | Create new project group |
| `workflowGroups.get` | query | Get group details |
| `workflowGroups.listByUser` | query | List user's project groups |
| `workflowVersions.create` | mutation | Create new version |
| `workflowVersions.listByGroup` | query | List all versions |
| `workflowVersions.getLatest` | query | Get latest version |
| `artifacts.listVersions` | query | List artifact versions |
| `artifacts.getVersion` | query | Get specific version |
| `artifacts.compareVersions` | query | Compare two versions |
| `conversationSessions.create` | mutation | Start new session |
| `conversationSessions.listByGroup` | query | List all sessions |
| `workflows.continue` | mutation | Continue existing workflow |

### New Pages

| Path | Purpose |
|------|---------|
| `/home/projects` | List all project groups |
| `/home/projects/[groupId]` | Project detail with all versions |
| `/home/continue/[workflowId]` | Continue conversation |
| `/home/compare/[artifact1]/[artifact2]` | Compare versions |

## Migration Strategy

1. **Backward Compatible**: All new tables are additive
2. **Legacy Workflows**: Auto-create `workflowGroups` for existing workflows
3. **Default Version**: Existing workflows become version 1
4. **Gradual Rollout**: Feature flag `ENABLE_WORKFLOW_VERSIONING`

## Success Metrics

- Users can continue 3+ conversations per project
- 50% reduction in full pipeline regenerations
- Version history viewed by 70% of users
- Selective regeneration saves 60% compute costs
