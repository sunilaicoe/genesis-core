import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  workflows: defineTable({
    userId: v.optional(v.string()),
    userEmail: v.optional(v.string()),
    organizationId: v.optional(v.id("organizations")), // Multi-tenant org tracking
    workflowName: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed")
    ),
    currentStep: v.number(),
    totalSteps: v.number(),
    transcript: v.optional(v.string()),
    productName: v.optional(v.string()),
    sessionId: v.optional(v.string()),
    contextId: v.optional(v.string()),
    contextVersion: v.optional(v.number()),
    parentContextId: v.optional(v.string()),
    ultraContextKeyIndex: v.optional(v.number()),
    uploadedDocumentText: v.optional(v.string()),
    uploadedDocumentName: v.optional(v.string()),
    startedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    // Workflow versioning - links to workflow group
    workflowGroupId: v.optional(v.id("workflowGroups")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_user_email", ["userEmail"])
    .index("by_status", ["status"])
    .index("by_session", ["sessionId"])
    .index("by_organization", ["organizationId"]),

  artifacts: defineTable({
    workflowId: v.id("workflows"),
    /** The workflow version this artifact belongs to. This enables independent document versioning per workflow version. */
    workflowVersionNumber: v.optional(v.number()), // Which workflow version this artifact belongs to (for version-scoped documents)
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
    content: v.string(), // Markdown or Code string
    title: v.string(),
    version: v.number(), // Legacy: total version count (deprecated)
    documentVersion: v.optional(v.number()), // Document version within this workflow version (e.g., 1, 2, 3)
    isCurrent: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_workflow", ["workflowId"])
    .index("by_workflow_type", ["workflowId", "type"])
    .index("by_workflow_version_type", ["workflowId", "workflowVersionNumber", "type"])
    .index("by_workflow_type_version", ["workflowId", "type", "documentVersion"]),

  agentExecutions: defineTable({
    workflowId: v.id("workflows"),
    agentId: v.string(),
    userId: v.optional(v.string()),
    messageContextId: v.optional(v.string()),
    contextId: v.optional(v.string()),
    contextVersion: v.optional(v.number()),
    parentContextId: v.optional(v.string()),
    executionNumber: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed")
    ),
    dependsOn: v.optional(v.array(v.string())),
    inputContexts: v.optional(v.array(v.any())),
    outputContent: v.optional(v.string()),
    outputArtifactId: v.optional(v.id("artifacts")),
    validationPassed: v.optional(v.boolean()),
    validationIssues: v.optional(v.array(v.string())),
    regenerationCount: v.optional(v.number()),
    retryCount: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    duration: v.optional(v.number()),
    startedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    createdAt: v.optional(v.number()),
  }).index("by_workflow", ["workflowId"])
    .index("by_status", ["status"])
    .index("by_agent", ["agentId"]),

  progress: defineTable({
    workflowId: v.id("workflows"),
    userId: v.optional(v.string()),
    currentStep: v.number(),
    totalSteps: v.number(),
    currentAgent: v.string(),
    message: v.string(),
    percentage: v.number(),
    dependencies: v.optional(v.array(v.string())),
    updatedAt: v.number(),
  }).index("by_workflow", ["workflowId"])
    .index("by_user", ["userId"]),

  agentConfigs: defineTable({
    agentId: v.string(),
    agentName: v.string(),
    order: v.number(),
    phase: v.number(),
    description: v.string(),
    systemPrompt: v.optional(v.string()),
    dependsOn: v.array(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_agent_id", ["agentId"])
    .index("by_active", ["isActive"])
    .index("by_order", ["order"])
    .index("by_phase", ["phase"]),

  shareTokens: defineTable({
    workflowId: v.id("workflows"),
    artifactId: v.optional(v.id("artifacts")),
    token: v.string(),
    // Which artifact types to include (empty = all)
    artifactTypes: v.optional(v.array(v.string())),
    expiresAt: v.optional(v.number()),
    isActive: v.boolean(),
    createdAt: v.number(),
    accessCount: v.number(),
    createdBy: v.optional(v.string()),
  }).index("by_token", ["token"])
    .index("by_workflow", ["workflowId"]),

  users: defineTable({
    email: v.string(),
    name: v.string(),
    role: v.optional(v.union(v.literal("admin"), v.literal("user"))), // "admin" | "user"
    createdAt: v.number(),
    lastSeen: v.number(),
    // OB-001: Onboarding tracking
    hasCompletedOnboarding: v.optional(v.boolean()),
    onboardingCompletedAt: v.optional(v.number()),
    // Profile fields
    organisation: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    phone: v.optional(v.string()),
    addressLine1: v.optional(v.string()),
    addressLine2: v.optional(v.string()),
    city: v.optional(v.string()),
    state: v.optional(v.string()),
    country: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    website: v.optional(v.string()),
    bio: v.optional(v.string()),
  }).index("by_email", ["email"])
    .index("by_role", ["role"]),

  // Organizations — multi-tenancy support
  organizations: defineTable({
    name: v.string(),
    slug: v.string(),                    // URL-safe identifier
    ownerId: v.string(),                 // userId of the org creator
    plan: v.optional(v.union(
      v.literal("free"),
      v.literal("pro"),
      v.literal("enterprise"),
    )),
    memberCount: v.optional(v.number()),
    settings: v.optional(v.any()),       // Org-level settings (domain defaults, etc.)
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_slug", ["slug"])
    .index("by_owner", ["ownerId"]),

  // Organization membership — links users to orgs
  orgMemberships: defineTable({
    organizationId: v.id("organizations"),
    userId: v.string(),                  // matches users.userId / auth userId
    userEmail: v.optional(v.string()),
    role: v.union(
      v.literal("owner"),
      v.literal("admin"),
      v.literal("member"),
      v.literal("viewer"),
    ),
    joinedAt: v.number(),
  }).index("by_org_user", ["organizationId", "userId"])
    .index("by_user", ["userId"])
    .index("by_org", ["organizationId"]),

  comments: defineTable({
    artifactId: v.id("artifacts"),
    userId: v.id("users"),
    content: v.string(),
    highlight: v.optional(v.object({
      text: v.string(),
      startOffset: v.number(),
      endOffset: v.number(),
      context: v.optional(v.string()),
    })),
    status: v.union(v.literal("active"), v.literal("resolved")),
    parentId: v.optional(v.id("comments")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_artifact", ["artifactId"])
    .index("by_user", ["userId"])
    .index("by_parent", ["parentId"]),

  magicLinks: defineTable({
    email: v.string(),
    token: v.string(),
    expiresAt: v.number(),
    used: v.boolean(),
    createdAt: v.number(),
    name: v.optional(v.string()),
  }).index("by_email", ["email"])
    .index("by_token", ["token"]),

  sessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    createdAt: v.number(),
    lastSeenAt: v.number(),
  }).index("by_token", ["token"])
    .index("by_user", ["userId"]),

  // ============================================
  // REQUIREMENTS TRACKING (Admin View)
  // ============================================

  // Parent: a fix/feature batch (e.g. "3-1-SK-fixes")
  requirementBatches: defineTable({
    batchId: v.string(),              // e.g. "3-1-SK-fixes"
    title: v.string(),                // e.g. "Whitelist Auth & Access Request Flow"
    description: v.optional(v.string()),
    assignedTo: v.optional(v.string()), // admin email — cascades to all requirements
    status: v.union(v.literal("active"), v.literal("completed"), v.literal("archived")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_batchId", ["batchId"])
    .index("by_status", ["status"]),

  // Requirements within a batch
  requirements: defineTable({
    batchId: v.string(),              // FK to requirementBatches.batchId
    reqId: v.string(),                // e.g. "SK-001"
    title: v.string(),
    phase: v.string(),                // e.g. "Schema", "Backend", "Frontend", "Seed Data", "QA"
    status: v.union(
      v.literal("pending"),
      v.literal("in_progress"),
      v.literal("done"),
      v.literal("blocked")
    ),
    assignedTo: v.optional(v.string()),      // admin user email
    files: v.optional(v.array(v.string())),  // e.g. ["convex/schema.ts"]
    implPlan: v.array(v.string()),           // ordered implementation steps
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_batchId", ["batchId"])
    .index("by_reqId", ["reqId"])
    .index("by_status", ["status"])
    .index("by_batch_and_req", ["batchId", "reqId"]),

  // Test cases under a requirement
  testCases: defineTable({
    batchId: v.string(),              // FK to batch
    reqId: v.string(),                // FK to requirement
    tcId: v.string(),                 // e.g. "SK-001-TC1"
    description: v.string(),
    expectedResult: v.string(),
    testScript: v.optional(v.string()),     // Playwright / test script code
    testScriptType: v.optional(v.string()), // e.g. "playwright", "bash", "curl", "manual"
    result: v.union(
      v.literal("pass"),
      v.literal("fail"),
      v.literal("pending"),
      v.literal("skipped")
    ),
    resultOutput: v.optional(v.string()),   // actual test output
    testedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_reqId", ["reqId"])
    .index("by_batchId", ["batchId"])
    .index("by_result", ["result"])
    .index("by_req_and_tc", ["reqId", "tcId"]),

  // Mockups / Prototypes linked to requirements
  requirementMockups: defineTable({
    batchId: v.string(),              // FK to batch
    reqId: v.string(),                // FK to requirement
    mockupId: v.string(),             // e.g. "SK-005-M1"
    title: v.string(),                // e.g. "Login Page – Pending State"
    description: v.optional(v.string()),
    type: v.union(
      v.literal("image"),             // external image URL
      v.literal("html"),              // inline HTML/CSS prototype
      v.literal("figma"),             // Figma embed URL
      v.literal("code"),              // React/TSX component code
      v.literal("markdown"),          // markdown wireframe description
    ),
    content: v.string(),              // URL for image/figma, or raw code/HTML/markdown
    thumbnailUrl: v.optional(v.string()), // optional thumbnail for quick preview
    storageId: v.optional(v.id("_storage")), // Convex file storage (for uploaded images)
    sortOrder: v.optional(v.number()),       // display order within a requirement
    status: v.union(
      v.literal("draft"),
      v.literal("review"),
      v.literal("approved"),
      v.literal("rejected"),
    ),
    createdBy: v.optional(v.string()),  // email of who created it
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_reqId", ["reqId"])
    .index("by_batchId", ["batchId"])
    .index("by_req_and_mockup", ["reqId", "mockupId"])
    .index("by_status", ["status"]),

  // ============================================

  accessRequests: defineTable({
    email: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected")
    ),
    requestedAt: v.number(),
    reviewedAt: v.optional(v.number()),
    reviewedBy: v.optional(v.string()),
  }).index("by_email", ["email"])
    .index("by_status", ["status"]),

  whitelist: defineTable({
    email: v.string(),
    role: v.optional(v.union(v.literal("admin"), v.literal("user"))), // pre-assigned role on sign-up
    addedBy: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  // ============================================
  // AUTH AUDIT LOG
  // ============================================
  authEvents: defineTable({
    event: v.union(
      v.literal("magic_link_requested"),
      v.literal("magic_link_reused"),       // existing unexpired token returned
      v.literal("magic_link_not_whitelisted"),
      v.literal("magic_link_verified"),
      v.literal("magic_link_failed"),       // token not found / invalid
      v.literal("magic_link_expired"),      // token found but expired
      v.literal("magic_link_already_used"), // token already consumed
      v.literal("magic_link_cleanup"),      // expired/used tokens deleted
      v.literal("session_created"),
      v.literal("session_expired"),
      v.literal("session_logout"),
    ),
    email: v.optional(v.string()),
    tokenPrefix: v.optional(v.string()),    // first 8 chars of token for correlation
    reason: v.optional(v.string()),         // failure reason / extra detail
    ip: v.optional(v.string()),             // from x-forwarded-for (logged by API route)
    userAgent: v.optional(v.string()),      // from request headers (logged by API route)
    metadata: v.optional(v.any()),          // any extra context
    timestamp: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_event", ["event"])
    .index("by_timestamp", ["timestamp"])
    .index("by_email_timestamp", ["email", "timestamp"]),

  // ============================================
  // NOTIFICATIONS & USER PREFERENCES (Menu System)
  // ============================================

  notifications: defineTable({
    userId: v.id("users"),
    type: v.union(
      v.literal("pipeline_complete"),
      v.literal("agent_error"),
      v.literal("artifact_shared"),
      v.literal("session_timeout"),
      v.literal("system_announcement")
    ),
    title: v.string(),
    message: v.string(),
    workflowId: v.optional(v.id("workflows")),
    artifactType: v.optional(v.string()),
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_read", ["userId", "read"])
    .index("by_user_created", ["userId", "createdAt"]),

  userPreferences: defineTable({
    userId: v.id("users"),
    language: v.string(),
    voice: v.string(),
    languageHint: v.string(),
    defaultDomain: v.string(),
    autoGenerate: v.boolean(),
    emailNotifications: v.boolean(),
    preferredInputMode: v.union(
      v.literal("voice"),
      v.literal("document"),
      v.literal("text")
    ),
    // ── New preference fields ─────────────────────────────────────
    theme: v.optional(v.union(v.literal("light"), v.literal("dark"), v.literal("system"))),
    compactView: v.optional(v.boolean()),
    defaultDocumentSet: v.optional(v.array(v.string())),
    timezone: v.optional(v.string()),
    dateFormat: v.optional(v.union(
      v.literal("DD/MM/YYYY"),
      v.literal("MM/DD/YYYY"),
      v.literal("YYYY-MM-DD")
    )),
    pipelineConcurrency: v.optional(v.union(v.literal("parallel"), v.literal("sequential"))),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"]),

  analytics: defineTable({
    type: v.union(
      v.literal("login"),
      v.literal("workflow_created"),
      v.literal("workflow_resumed"),
      v.literal("artifact_viewed"),
      v.literal("page_view")
    ),
    userId: v.optional(v.string()),
    userEmail: v.optional(v.string()),
    workflowId: v.optional(v.id("workflows")),
    metadata: v.optional(v.any()),
    timestamp: v.number(),
  })
    .index("by_type", ["type"])
    .index("by_email", ["userEmail"])
    .index("by_timestamp", ["timestamp"]),

  // ============================================
  // WORKFLOW CONTINUATION & VERSIONING
  // ============================================

  // Project Groups: Groups related workflow versions together
  workflowGroups: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    createdBy: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_createdBy", ["createdBy"])
    .index("by_createdAt", ["createdAt"]),

  // Workflow Versions: Tracks each version within a group
  workflowVersions: defineTable({
    workflowGroupId: v.id("workflowGroups"),
    workflowId: v.id("workflows"),
    versionNumber: v.number(),
    parentVersionId: v.optional(v.id("workflowVersions")),
    changeSummary: v.optional(v.string()),
    changeType: v.union(
      v.literal("initial"),      // First version
      v.literal("continuation"), // Continued conversation
      v.literal("regeneration"), // Selective artifact regeneration
      v.literal("correction"),   // User correction
    ),
    // Snapshot of artifact IDs that were current when this version was completed
    // Can be either:
    // - New format: { "vision": ["id1", "id2"], "prd": ["id3"] } (arrays for multiple versions per type)
    // - Legacy format: { "vision": "id1", "prd": "id2" } (single IDs)
    // Code handles both formats for backward compatibility
    artifactSnapshot: v.optional(v.any()),
    artifactsRegenerated: v.optional(v.array(v.string())), // Which artifact types were regenerated
    createdBy: v.optional(v.string()),
    createdAt: v.number(),
    completedAt: v.optional(v.number()), // When this version's pipeline completed
  })
    .index("by_group", ["workflowGroupId"])
    .index("by_workflow", ["workflowId"])
    .index("by_group_version", ["workflowGroupId", "versionNumber"]),

  // Conversation Sessions: Individual input sessions within a workflow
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
    createdBy: v.optional(v.string()),
  })
    .index("by_group", ["workflowGroupId"])
    .index("by_workflow", ["workflowId"])
    .index("by_status", ["status"]),

  // Change Requests: Tracks requested changes and their status
  changeRequests: defineTable({
    workflowGroupId: v.id("workflowGroups"),
    workflowId: v.id("workflows"),
    requestedBy: v.optional(v.string()),
    changeDescription: v.string(),
    affectedArtifacts: v.array(v.string()), // Which artifact types need updating
    priority: v.optional(v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
    )),
    status: v.union(
      v.literal("pending"),
      v.literal("analyzing"),
      v.literal("approved"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("rejected"),
    ),
    analysisResult: v.optional(v.string()), // AI analysis of the change
    approvedBy: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_group", ["workflowGroupId"])
    .index("by_workflow", ["workflowId"])
    .index("by_status", ["status"]),

  // ============================================
  // API KEYS
  // ============================================

  apiKeys: defineTable({
    userId: v.id("users"),
    name: v.string(),                   // User-defined name for the key
    key: v.string(),                    // The 24-char API key (hashed or partial display)
    keyPrefix: v.string(),              // First 8 chars for display/identification
    expiresAt: v.optional(v.number()),  // Custom expiration time (null = never expires)
    lastUsedAt: v.optional(v.number()), // Track last usage
    isActive: v.boolean(),              // Can be revoked without deleting
    createdAt: v.number(),
    revokedAt: v.optional(v.number()),  // When the key was revoked
  })
    .index("by_user", ["userId"])
    .index("by_key", ["key"])
    .index("by_keyPrefix", ["keyPrefix"])
    .index("by_user_active", ["userId", "isActive"]),

  // ============================================
  // ADMIN PROMPT MANAGEMENT
  // ============================================

  // System Prompts: Centralized management of all AI prompts
  systemPrompts: defineTable({
    promptKey: v.string(),           // Unique identifier (e.g., "aicoe-vision-strategy", "voice-agent-main")
    name: v.string(),                // Human-readable name
    category: v.string(),            // Category: "agent", "voice", "system"
    description: v.string(),         // What this prompt does
    content: v.string(),             // The actual prompt content
    dependsOn: v.optional(v.array(v.string())), // Which other prompts this depends on (promptKeys)
    outputFormat: v.optional(v.string()), // Output format: "Markdown", "XML", "JSON", "React JSX"
    isActive: v.boolean(),           // Whether this prompt is active
    version: v.number(),             // Version number for tracking changes
    createdBy: v.optional(v.string()), // Email of admin who created/updated
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_promptKey", ["promptKey"])
    .index("by_category", ["category"])
    .index("by_active", ["isActive"]),

  // ============================================
  // CONTRACT VERIFICATION (v2 — Contract-Gated Quality Protocol)
  // ============================================

  // Contract verification results — PASS/FAIL per agent output
  contractVerifications: defineTable({
    workflowId: v.id("workflows"),
    agentId: v.string(),
    documentId: v.optional(v.id("artifacts")),
    status: v.union(v.literal("PASS"), v.literal("FAIL")),
    retryCount: v.number(),
    checks: v.array(v.object({
      reqId: v.string(),
      checkName: v.string(),
      expected: v.string(),
      actual: v.string(),
      status: v.union(v.literal("PASS"), v.literal("FAIL")),
      detail: v.string(),
    })),
    traceability: v.array(v.object({
      reqId: v.string(),
      artefactSection: v.string(),
      sourceAgent: v.string(),
      status: v.string(),
    })),
    failures: v.array(v.string()),
    createdAt: v.number(),
  })
    .index("by_workflow", ["workflowId"])
    .index("by_agent", ["agentId"])
    .index("by_workflow_agent", ["workflowId", "agentId"])
    .index("by_status", ["status"]),

  // Agent memory — persistent learning per agent per tenant
  agentMemories: defineTable({
    agentId: v.string(),
    tenantId: v.optional(v.id("users")),
    memoryType: v.union(
      v.literal("session"),
      v.literal("pattern"),
      v.literal("feedback"),
      v.literal("contract-failure")
    ),
    content: v.string(),
    domain: v.optional(v.string()),
    confidence: v.number(),      // 0.0 - 1.0
    accessCount: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_agent", ["agentId"])
    .index("by_tenant", ["tenantId"])
    .index("by_agent_tenant", ["agentId", "tenantId"])
    .index("by_domain", ["domain"])
    .index("by_type", ["memoryType"]),

  // Gap list — flywheel gap detection
  gapList: defineTable({
    gapId: v.string(),
    description: v.string(),
    proposedCapability: v.string(),
    domain: v.string(),
    fitsRelease: v.string(),
    hitCount: v.number(),
    priority: v.number(),
    demandScore: v.number(),
    status: v.union(
      v.literal("open"),
      v.literal("in-progress"),
      v.literal("implemented"),
      v.literal("deferred")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_domain", ["domain"])
    .index("by_status", ["status"])
    .index("by_demand", ["demandScore"]),

  // Workflow DAG nodes — graph-based workflow engine
  workflowDagNodes: defineTable({
    workflowId: v.id("workflows"),
    nodeId: v.string(),
    agentId: v.string(),
    nodeType: v.union(
      v.literal("sequential"),
      v.literal("parallel"),
      v.literal("conditional"),
      v.literal("loop")
    ),
    dependencies: v.array(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("retrying")
    ),
    retryCount: v.number(),
    maxRetries: v.number(),
    outputKey: v.string(),
    contractResult: v.optional(v.string()),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_workflow", ["workflowId"])
    .index("by_agent", ["agentId"])
    .index("by_status", ["status"]),

  // ============================================
  // NEW TABLES
  // ============================================

  skills: defineTable({
    name: v.string(),
    description: v.string(),
    domain: v.string(),
    version: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("deprecated"),
      v.literal("testing"),
      v.literal("draft")
    ),
    files: v.any(),
    metadata: v.any(),
    dependencies: v.array(v.string()),
    qualityScore: v.optional(v.number()),
    usageCount: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_domain", ["domain"])
    .index("by_status", ["status"])
    .index("by_name", ["name"]),

  skillVersions: defineTable({
    skillId: v.string(),
    version: v.string(),
    changelog: v.string(),
    files: v.any(),
    status: v.union(v.literal("active"), v.literal("archived")),
    createdAt: v.number(),
    createdBy: v.string(),
  })
    .index("by_skill", ["skillId"]),

  techSignals: defineTable({
    workflowId: v.string(),
    cloudProvider: v.optional(v.string()),
    domain: v.string(),
    compliance: v.array(v.string()),
    scale: v.optional(v.any()),
    integrations: v.array(v.string()),
    pattern: v.optional(v.string()),
    extractedAt: v.number(),
  })
    .index("by_workflow", ["workflowId"]),

  trajectoryEvaluations: defineTable({
    workflowId: v.string(),
    qualityScore: v.number(),
    contractPassRate: v.number(),
    trajectoryDeviation: v.number(),
    costBreakdown: v.any(),
    gapsDetected: v.array(v.string()),
    recommendations: v.array(v.string()),
    evaluatedAt: v.number(),
  })
    .index("by_workflow", ["workflowId"]),

  feedback: defineTable({
    workflowId: v.string(),
    artifactId: v.string(),
    agentId: v.string(),
    feedbackType: v.union(
      v.literal("rating"),
      v.literal("useful"),
      v.literal("comment"),
      v.literal("correction")
    ),
    value: v.any(),
    userId: v.string(),
    timestamp: v.number(),
  })
    .index("by_workflow", ["workflowId"])
    .index("by_artifact", ["artifactId"]),

  // ============================================
  // HUMAN GATES & WORKFLOW ENGINE
  // ============================================

  // Human Gates — HITL approval system
  humanGates: defineTable({
    gateId: v.string(),
    workflowId: v.string(),
    graphId: v.string(),
    gateType: v.union(
      v.literal("dag_approval"),
      v.literal("contract_escalation"),
      v.literal("mid_checkpoint")
    ),
    nodeId: v.optional(v.string()),
    agentId: v.optional(v.string()),
    reason: v.string(),
    context: v.any(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("skipped")
    ),
    createdAt: v.number(),
    resolvedAt: v.optional(v.number()),
    resolvedBy: v.optional(v.string()),
    resolution: v.optional(v.string()),
    userGuidance: v.optional(v.string()),
  })
    .index("by_workflow", ["workflowId"])
    .index("by_gateId", ["gateId"])
    .index("by_status", ["status"]),

  // Workflow Checkpoints — partial resume support
  workflowCheckpoints: defineTable({
    checkpointId: v.string(),
    workflowId: v.string(),
    graphId: v.string(),
    batchIndex: v.number(),
    nodeStates: v.any(),
    state: v.any(),
    completedNodes: v.array(v.string()),
    failedNodes: v.array(v.string()),
    createdAt: v.number(),
  })
    .index("by_workflow", ["workflowId"])
    .index("by_checkpointId", ["checkpointId"]),

  // Pending Executions — paused at human gate
  pendingExecutions: defineTable({
    workflowId: v.id("workflows"),
    intent: v.any(),
    dagResult: v.any(),
    transcript: v.string(),
    gateId: v.string(),
    organizationId: v.optional(v.id("organizations")), // Propagate org through gate flow
    createdAt: v.number(),
  })
    .index("by_workflow", ["workflowId"]),

  // Execution Graphs — persisted DAG state for partial resume
  executionGraphs: defineTable({
    graphId: v.string(),
    workflowId: v.id("workflows"),
    dagId: v.string(),
    organizationId: v.optional(v.id("organizations")), // Multi-tenant tracking
    nodes: v.any(),           // ExecutionNode[]
    edges: v.any(),           // ExecutionEdge[]
    batches: v.any(),         // ExecutionBatch[]
    state: v.any(),           // Record<string, string> — output_key → output
    status: v.string(),       // WorkflowStatus
    currentBatchIndex: v.number(),
    rationale: v.optional(v.string()),
    totalCost: v.number(),
    totalTokens: v.any(),     // { input: number, output: number }
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_graphId", ["graphId"])
    .index("by_workflow", ["workflowId"])
    .index("by_organization", ["organizationId"]),

  // Artifact Plans — persisted document selection plans
  // Created before DAG execution so users can select which documents to produce.
  // Survives page refreshes and can be referenced for audit trails.
  artifactPlans: defineTable({
    planId: v.string(),                // Unique plan ID
    workflowId: v.optional(v.id("workflows")),
    userId: v.optional(v.string()),
    organizationId: v.optional(v.id("organizations")),
    domain: v.string(),
    problemType: v.string(),
    confidence: v.number(),
    transcript: v.string(),            // Original transcript used for classification
    required: v.any(),                 // ArtifactOption[]
    suggested: v.any(),                // ArtifactOption[]
    reference: v.any(),                // ArtifactOption[]
    selectedKeys: v.optional(v.array(v.string())), // User's final selection
    selectionMode: v.optional(v.string()),          // "selected" | "recommended" | "all"
    status: v.union(
      v.literal("pending"),            // Awaiting user selection
      v.literal("approved"),           // User approved, pipeline running
      v.literal("expired"),            // Stale — plan too old
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_planId", ["planId"])
    .index("by_workflow", ["workflowId"])
    .index("by_user", ["userId"])
    .index("by_organization", ["organizationId"])
    .index("by_status", ["status"]),

});
