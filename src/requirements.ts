import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";

// ============================================
// BATCH QUERIES & MUTATIONS
// ============================================

export const listBatches = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("requirementBatches")
        .withIndex("by_status", (q: any) => q.eq("status", args.status))
        .collect();
    }
    return await ctx.db.query("requirementBatches").order("desc").collect();
  },
});

export const getBatch = query({
  args: { batchId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("requirementBatches")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .first();
  },
});

// ============================================
// REQUIREMENT QUERIES & MUTATIONS
// ============================================

export const listRequirements = query({
  args: { batchId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("requirements")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .collect();
  },
});

export const getRequirement = query({
  args: { reqId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("requirements")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .first();
  },
});

/**
 * Get full requirement with its test cases
 */
export const getRequirementWithTests = query({
  args: { reqId: v.string() },
  handler: async (ctx, args) => {
    const req = await ctx.db
      .query("requirements")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .first();

    if (!req) return null;

    const testCases = await ctx.db
      .query("testCases")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .collect();

    const mockups = await ctx.db
      .query("requirementMockups")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .collect();

    return { ...req, testCases, mockups: mockups.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)) };
  },
});

/**
 * Get full batch: batch + all requirements + all test cases (hierarchical)
 */
export const getBatchFull = query({
  args: { batchId: v.string() },
  handler: async (ctx, args) => {
    const batch = await ctx.db
      .query("requirementBatches")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .first();

    if (!batch) return null;

    const reqs = await ctx.db
      .query("requirements")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .collect();

    const reqsWithTests = await Promise.all(
      reqs.map(async (req) => {
        const testCases = await ctx.db
          .query("testCases")
          .withIndex("by_reqId", (q: any) => q.eq("reqId", req.reqId))
          .collect();
        const mockups = await ctx.db
          .query("requirementMockups")
          .withIndex("by_reqId", (q: any) => q.eq("reqId", req.reqId))
          .collect();
        return {
          ...req,
          testCases,
          mockups: mockups.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)),
        };
      })
    );

    // Sort by reqId descending (latest first)
    reqsWithTests.sort((a, b) => {
      const numA = parseInt(a.reqId.replace(/\D/g, ""));
      const numB = parseInt(b.reqId.replace(/\D/g, ""));
      return numB - numA;
    });

    // Stats
    const totalTests = reqsWithTests.reduce((sum, r) => sum + r.testCases.length, 0);
    const passedTests = reqsWithTests.reduce(
      (sum, r) => sum + r.testCases.filter((t) => t.result === "pass").length,
      0
    );
    const pendingTests = reqsWithTests.reduce(
      (sum, r) => sum + r.testCases.filter((t) => t.result === "pending").length,
      0
    );
    const totalMockups = reqsWithTests.reduce((sum, r) => sum + r.mockups.length, 0);
    const approvedMockups = reqsWithTests.reduce(
      (sum, r) => sum + r.mockups.filter((m) => m.status === "approved").length,
      0
    );

    return {
      ...batch,
      requirements: reqsWithTests,
      stats: {
        totalRequirements: reqs.length,
        doneRequirements: reqs.filter((r) => r.status === "done").length,
        totalTests,
        passedTests,
        pendingTests,
        failedTests: totalTests - passedTests - pendingTests,
        totalMockups,
        approvedMockups,
      },
    };
  },
});

// ============================================
// TEST CASE QUERIES
// ============================================

export const listTestCases = query({
  args: { reqId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("testCases")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .collect();
  },
});

// ============================================
// MUTATIONS: Add / Update
// ============================================

export const addBatch = mutation({
  args: {
    batchId: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("requirementBatches")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .first();

    if (existing) {
      return { success: true, message: "Batch already exists", id: existing._id };
    }

    const now = Date.now();
    const id = await ctx.db.insert("requirementBatches", {
      batchId: args.batchId,
      title: args.title,
      description: args.description,
      status: "active",
      createdAt: now,
      updatedAt: now,
    });

    return { success: true, message: `Created batch ${args.batchId}`, id };
  },
});

export const updateBatch = mutation({
  args: {
    batchId: v.string(),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const batch = await ctx.db
      .query("requirementBatches")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .first();

    if (!batch) {
      return { success: false, message: `Batch ${args.batchId} not found` };
    }

    const patch: Record<string, any> = { updatedAt: Date.now() };
    if (args.title !== undefined) patch.title = args.title;
    if (args.description !== undefined) patch.description = args.description;
    if (args.status !== undefined) patch.status = args.status;

    await ctx.db.patch(batch._id, patch);
    return { success: true, message: `Batch ${args.batchId} updated` };
  },
});

export const addRequirement = mutation({
  args: {
    batchId: v.string(),
    reqId: v.string(),
    title: v.string(),
    phase: v.string(),
    status: v.string(),
    files: v.optional(v.array(v.string())),
    implPlan: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("requirements")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        title: args.title,
        phase: args.phase,
        status: args.status as any,
        files: args.files,
        implPlan: args.implPlan,
        updatedAt: now,
      });
      return { success: true, message: `Updated ${args.reqId}`, id: existing._id };
    }

    const id = await ctx.db.insert("requirements", {
      batchId: args.batchId,
      reqId: args.reqId,
      title: args.title,
      phase: args.phase,
      status: args.status as any,
      files: args.files,
      implPlan: args.implPlan,
      createdAt: now,
      updatedAt: now,
    });

    return { success: true, message: `Created ${args.reqId}`, id };
  },
});

export const addTestCase = mutation({
  args: {
    batchId: v.string(),
    reqId: v.string(),
    tcId: v.string(),
    description: v.string(),
    expectedResult: v.string(),
    testScript: v.optional(v.string()),
    testScriptType: v.optional(v.string()),
    result: v.string(),
    resultOutput: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("testCases")
      .withIndex("by_req_and_tc", (q: any) => q.eq("reqId", args.reqId).eq("tcId", args.tcId))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        description: args.description,
        expectedResult: args.expectedResult,
        testScript: args.testScript,
        testScriptType: args.testScriptType,
        result: args.result as any,
        resultOutput: args.resultOutput,
        testedAt: args.result !== "pending" ? now : undefined,
        updatedAt: now,
      });
      return { success: true, message: `Updated ${args.tcId}`, id: existing._id };
    }

    const id = await ctx.db.insert("testCases", {
      batchId: args.batchId,
      reqId: args.reqId,
      tcId: args.tcId,
      description: args.description,
      expectedResult: args.expectedResult,
      testScript: args.testScript,
      testScriptType: args.testScriptType,
      result: args.result as any,
      resultOutput: args.resultOutput,
      testedAt: args.result !== "pending" ? now : undefined,
      createdAt: now,
      updatedAt: now,
    });

    return { success: true, message: `Created ${args.tcId}`, id };
  },
});

export const updateTestResult = mutation({
  args: {
    tcId: v.string(),
    reqId: v.string(),
    result: v.string(),
    resultOutput: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const tc = await ctx.db
      .query("testCases")
      .withIndex("by_req_and_tc", (q: any) => q.eq("reqId", args.reqId).eq("tcId", args.tcId))
      .first();

    if (!tc) {
      return { success: false, message: `Test case ${args.tcId} not found` };
    }

    await ctx.db.patch(tc._id, {
      result: args.result as any,
      resultOutput: args.resultOutput,
      testedAt: Date.now(),
      updatedAt: Date.now(),
    });

    return { success: true, message: `Updated ${args.tcId} → ${args.result}` };
  },
});

export const updateTestScript = mutation({
  args: {
    tcId: v.string(),
    reqId: v.string(),
    testScript: v.string(),
    testScriptType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const tc = await ctx.db
      .query("testCases")
      .withIndex("by_req_and_tc", (q: any) => q.eq("reqId", args.reqId).eq("tcId", args.tcId))
      .first();

    if (!tc) {
      return { success: false, message: `Test case ${args.tcId} not found` };
    }

    await ctx.db.patch(tc._id, {
      testScript: args.testScript,
      testScriptType: args.testScriptType || "playwright",
      updatedAt: Date.now(),
    });

    return { success: true, message: `Updated script for ${args.tcId}` };
  },
});

export const updateBatchStatus = mutation({
  args: {
    batchId: v.string(),
    status: v.union(v.literal("active"), v.literal("completed"), v.literal("archived")),
  },
  handler: async (ctx, args) => {
    const batch = await ctx.db
      .query("requirementBatches")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .first();

    if (!batch) {
      return { success: false, message: `Batch ${args.batchId} not found` };
    }

    await ctx.db.patch(batch._id, {
      status: args.status,
      updatedAt: Date.now(),
    });

    return { success: true, message: `Batch ${args.batchId} → ${args.status}` };
  },
});

export const updateRequirementStatus = mutation({
  args: {
    reqId: v.string(),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const req = await ctx.db
      .query("requirements")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .first();

    if (!req) {
      return { success: false, message: `Requirement ${args.reqId} not found` };
    }

    await ctx.db.patch(req._id, {
      status: args.status as any,
      updatedAt: Date.now(),
    });

    return { success: true, message: `${args.reqId} → ${args.status}` };
  },
});

// ============================================
// MOCKUP / PROTOTYPE QUERIES & MUTATIONS
// ============================================

export const listMockups = query({
  args: { reqId: v.string() },
  handler: async (ctx, args) => {
    const mockups = await ctx.db
      .query("requirementMockups")
      .withIndex("by_reqId", (q: any) => q.eq("reqId", args.reqId))
      .collect();
    // Sort by sortOrder, then by createdAt
    return mockups.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || a.createdAt - b.createdAt);
  },
});

export const listMockupsByBatch = query({
  args: { batchId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("requirementMockups")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .collect();
  },
});

export const getMockup = query({
  args: { reqId: v.string(), mockupId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("requirementMockups")
      .withIndex("by_req_and_mockup", (q: any) => q.eq("reqId", args.reqId).eq("mockupId", args.mockupId))
      .first();
  },
});

export const addMockup = mutation({
  args: {
    batchId: v.string(),
    reqId: v.string(),
    mockupId: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    type: v.string(),
    content: v.string(),
    thumbnailUrl: v.optional(v.string()),
    storageId: v.optional(v.id("_storage")),
    sortOrder: v.optional(v.number()),
    status: v.optional(v.string()),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("requirementMockups")
      .withIndex("by_req_and_mockup", (q: any) => q.eq("reqId", args.reqId).eq("mockupId", args.mockupId))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        title: args.title,
        description: args.description,
        type: args.type as any,
        content: args.content,
        thumbnailUrl: args.thumbnailUrl,
        storageId: args.storageId,
        sortOrder: args.sortOrder,
        status: (args.status as any) || existing.status,
        updatedAt: now,
      });
      return { success: true, message: `Updated mockup ${args.mockupId}`, id: existing._id };
    }

    const id = await ctx.db.insert("requirementMockups", {
      batchId: args.batchId,
      reqId: args.reqId,
      mockupId: args.mockupId,
      title: args.title,
      description: args.description,
      type: args.type as any,
      content: args.content,
      thumbnailUrl: args.thumbnailUrl,
      storageId: args.storageId,
      sortOrder: args.sortOrder ?? 0,
      status: (args.status as any) || "draft",
      createdBy: args.createdBy,
      createdAt: now,
      updatedAt: now,
    });

    return { success: true, message: `Created mockup ${args.mockupId}`, id };
  },
});

export const updateMockupStatus = mutation({
  args: {
    reqId: v.string(),
    mockupId: v.string(),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const mockup = await ctx.db
      .query("requirementMockups")
      .withIndex("by_req_and_mockup", (q: any) => q.eq("reqId", args.reqId).eq("mockupId", args.mockupId))
      .first();

    if (!mockup) {
      return { success: false, message: `Mockup ${args.mockupId} not found` };
    }

    await ctx.db.patch(mockup._id, {
      status: args.status as any,
      updatedAt: Date.now(),
    });

    return { success: true, message: `${args.mockupId} → ${args.status}` };
  },
});

export const deleteMockup = mutation({
  args: {
    reqId: v.string(),
    mockupId: v.string(),
  },
  handler: async (ctx, args) => {
    const mockup = await ctx.db
      .query("requirementMockups")
      .withIndex("by_req_and_mockup", (q: any) => q.eq("reqId", args.reqId).eq("mockupId", args.mockupId))
      .first();

    if (!mockup) {
      return { success: false, message: `Mockup ${args.mockupId} not found` };
    }

    await ctx.db.delete(mockup._id);
    return { success: true, message: `Deleted mockup ${args.mockupId}` };
  },
});

// Generate upload URL for image mockups (Convex file storage)
export const generateMockupUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Get a serving URL for a stored mockup image
export const getMockupImageUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

// ============================================
// ASSIGNMENT
// ============================================

/**
 * List admin users (for assignment dropdowns)
 */
export const listAdminUsers = query({
  args: {},
  handler: async (ctx) => {
    const admins = await ctx.db
      .query("users")
      .withIndex("by_role", (q: any) => q.eq("role", "admin"))
      .collect();
    return admins.map((u) => ({ email: u.email, name: u.name }));
  },
});

/**
 * Assign an entire batch to an admin user.
 * Cascades: sets assignedTo on the batch AND all its requirements.
 */
export const assignBatch = mutation({
  args: {
    batchId: v.string(),
    assignedTo: v.optional(v.string()), // email or undefined to unassign
  },
  handler: async (ctx, args) => {
    const batch = await ctx.db
      .query("requirementBatches")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .first();

    if (!batch) {
      return { success: false, message: `Batch ${args.batchId} not found` };
    }

    // If assigning, verify the target is an admin
    if (args.assignedTo) {
      const targetUser = await ctx.db
        .query("users")
        .withIndex("by_email", (q: any) => q.eq("email", args.assignedTo))
        .first();

      if (!targetUser || targetUser.role !== "admin") {
        return { success: false, message: `${args.assignedTo} is not an admin user` };
      }
    }

    const now = Date.now();

    // Update the batch itself
    await ctx.db.patch(batch._id, {
      assignedTo: args.assignedTo,
      updatedAt: now,
    });

    // Cascade to all requirements in this batch
    const reqs = await ctx.db
      .query("requirements")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", args.batchId))
      .collect();

    for (const req of reqs) {
      await ctx.db.patch(req._id, {
        assignedTo: args.assignedTo,
        updatedAt: now,
      });
    }

    return {
      success: true,
      message: args.assignedTo
        ? `Assigned batch ${args.batchId} (${reqs.length} requirements) to ${args.assignedTo}`
        : `Unassigned batch ${args.batchId} (${reqs.length} requirements)`,
      updated: reqs.length,
    };
  },
});

// ============================================
// SEED: 3-1-SK-fixes data
// ============================================

export const seed_3_1_SK_fixes = mutation({
  handler: async (ctx) => {
    const batchId = "3-1-SK-fixes";
    const now = Date.now();

    // Check if already seeded
    const existing = await ctx.db
      .query("requirementBatches")
      .withIndex("by_batchId", (q: any) => q.eq("batchId", batchId))
      .first();

    if (existing) {
      return { success: true, message: "Already seeded" };
    }

    // 1. Create batch
    await ctx.db.insert("requirementBatches", {
      batchId,
      title: "Whitelist Auth & Access Request Flow",
      description: "Email whitelist authentication with access request approval flow for non-whitelisted users.",
      status: "active",
      createdAt: now,
      updatedAt: now,
    });

    // 2. Requirements + test cases
    const data = [
      {
        reqId: "SK-001", title: "Add whitelist, magicLinks, sessions, accessRequests tables", phase: "Schema", status: "done",
        files: ["convex/schema.ts"],
        implPlan: [
          "Add whitelist table: email, addedBy, createdAt + by_email index",
          "Add magicLinks table: email, token, expiresAt, used, createdAt + by_email, by_token indexes",
          "Add sessions table: userId, token, expiresAt, createdAt, lastSeenAt + by_token, by_user indexes",
          "Add accessRequests table: email, status, requestedAt, reviewedAt, reviewedBy + by_email, by_status indexes",
        ],
        tests: [
          { tcId: "SK-001-TC1", desc: "Schema deploys without errors", expected: "All tables and indexes created", result: "pass", output: "✔ Added: whitelist.by_email, magicLinks.by_email, magicLinks.by_token, sessions.by_token, sessions.by_user, accessRequests.by_email, accessRequests.by_status" },
          { tcId: "SK-001-TC2", desc: "Query tables returns data", expected: "No errors on empty or seeded tables", result: "pass", output: "list() on all tables returned valid results" },
          { tcId: "SK-001-TC3", desc: "All indexes resolve lookups", expected: "by_email, by_token, by_status all work", result: "pass", output: "isWhitelisted, requestMagicLink, accessRequests.list all use indexes successfully" },
        ],
      },
      {
        reqId: "SK-002", title: "Add whitelist check in requestMagicLink mutation", phase: "Backend", status: "done",
        files: ["convex/auth.ts"],
        implPlan: [
          "After email validation, query whitelist table with email.toLowerCase()",
          "If not found → store access request + return pending",
          "If found → continue magic link flow",
        ],
        tests: [
          { tcId: "SK-002-TC1", desc: "Whitelisted email (hi@aicoe.io)", expected: "{ success: true, token }", result: "pass", output: '{ success: true, token: "45cf17ad..." }' },
          { tcId: "SK-002-TC2", desc: "Non-whitelisted email", expected: "Returns pending (no error)", result: "pass", output: '{ success: false, pending: true, message: "...being reviewed..." }' },
          { tcId: "SK-002-TC3", desc: "Mixed case (Hi@AICOE.io)", expected: "Case-insensitive match", result: "pass", output: '{ success: true, token: "d3fe1b28..." }' },
          { tcId: "SK-002-TC4", desc: "No magic link for non-whitelisted", expected: "Returns before magicLinks insert", result: "pass", output: "Early return — no magicLinks row created" },
        ],
      },
      {
        reqId: "SK-003", title: "Whitelist management mutations: add, remove, list, isWhitelisted", phase: "Backend", status: "done",
        files: ["convex/whitelist.ts"],
        implPlan: [
          "isWhitelisted(email) — boolean, case-insensitive",
          "list() — all whitelisted emails",
          "add(email, addedBy?) — normalize, deduplicate",
          "remove(email) — delete by email",
        ],
        tests: [
          { tcId: "SK-003-TC1", desc: 'add("test@example.com")', expected: "Success, appears in list", result: "pass", output: '{ success: true, message: "Added test@example.com to whitelist" }' },
          { tcId: "SK-003-TC2", desc: 'add("test@example.com") again', expected: '"already whitelisted"', result: "pass", output: '{ success: true, message: "Email already whitelisted" }' },
          { tcId: "SK-003-TC3", desc: 'add("UPPER@Example.COM")', expected: "Stored as upper@example.com", result: "pass", output: '{ message: "Added upper@example.com to whitelist" }' },
          { tcId: "SK-003-TC4", desc: 'remove("test@example.com")', expected: "Success, gone from list", result: "pass", output: '{ success: true, message: "Removed test@example.com" }' },
          { tcId: "SK-003-TC5", desc: 'remove("nonexistent@example.com")', expected: "{ success: false }", result: "pass", output: '{ success: false, message: "Email not found in whitelist" }' },
          { tcId: "SK-003-TC6", desc: 'isWhitelisted("hi@aicoe.io")', expected: "true", result: "pass", output: "true" },
          { tcId: "SK-003-TC7", desc: 'isWhitelisted("unknown@test.com")', expected: "false", result: "pass", output: "false" },
        ],
      },
      {
        reqId: "SK-004", title: "Create seed functions for initial whitelist emails", phase: "Backend", status: "done",
        files: ["convex/whitelist.ts"],
        implPlan: [
          "seedWhitelist as internalMutation",
          "initializeWhitelist as public mutation",
          "Both skip existing entries, return count",
        ],
        tests: [
          { tcId: "SK-004-TC1", desc: "initializeWhitelist on empty DB", expected: "{ added: 3, total: 3 }", result: "pass", output: '{ added: 3, total: 3, message: "Added 3 emails to whitelist" }' },
          { tcId: "SK-004-TC2", desc: "initializeWhitelist again (idempotent)", expected: "{ added: 0 }", result: "pass", output: '{ added: 0, total: 3, message: "Whitelist already initialized" }' },
          { tcId: "SK-004-TC3", desc: 'All 3 seed emails present with addedBy: "system"', expected: "list() returns 3", result: "pass", output: 'All 3 present with addedBy: "system"' },
        ],
      },
      {
        reqId: "SK-005", title: "Update login page error styling for whitelist rejection", phase: "Frontend", status: "done",
        files: ["app/login/page.tsx"],
        implPlan: [
          'Error display checks if message contains "not authorized" → amber style',
          "Other errors → red style (unchanged)",
          "Now superseded by SK-012: non-whitelisted users see blue panel instead",
        ],
        tests: [
          { tcId: "SK-005-TC1", desc: "Non-whitelisted email → pending panel (SK-012 supersedes)", expected: "Blue info panel", result: "pass", output: "Pending panel rendered — amber error no longer triggered" },
          { tcId: "SK-005-TC2", desc: "Invalid email format", expected: "Browser validation blocks submit", result: "pass", output: 'HTML5 type="email" required validation' },
          { tcId: "SK-005-TC3", desc: "Whitelisted email", expected: '"Check Your Email" success panel', result: "pass", output: "{ success: true } → green CheckCircle panel" },
        ],
      },
      {
        reqId: "SK-006", title: "Initial whitelist: hi@aicoe.io, rohith@aicoe.io, sunil@aicoe.io", phase: "Seed Data", status: "done",
        files: ["convex/whitelist.ts"],
        implPlan: [
          "Emails hardcoded in seedWhitelist and initializeWhitelist",
          "Run initializeWhitelist once after deploying",
          "Future emails added via whitelist.add or approval flow",
        ],
        tests: [
          { tcId: "SK-006-TC1", desc: 'isWhitelisted("hi@aicoe.io")', expected: "true", result: "pass", output: "true" },
          { tcId: "SK-006-TC2", desc: 'isWhitelisted("rohith@aicoe.io")', expected: "true", result: "pass", output: "true" },
          { tcId: "SK-006-TC3", desc: 'isWhitelisted("sunil@aicoe.io")', expected: "true", result: "pass", output: "true" },
        ],
      },
      {
        reqId: "SK-007", title: "End-to-end testing: full login flow with whitelist", phase: "QA", status: "done",
        files: [],
        implPlan: [
          "Deploy schema to Convex",
          "Run initializeWhitelist to seed emails",
          "Test all mutations via npx convex run CLI",
          "Verify whitelisted → magic link, non-whitelisted → pending",
          "Verify admin add/remove/approve/reject flow",
        ],
        tests: [
          { tcId: "SK-007-TC1", desc: "Whitelisted user requests magic link", expected: "Token generated", result: "pass", output: '{ success: true, token: "45cf17ad..." }' },
          { tcId: "SK-007-TC2", desc: "Non-whitelisted user requests magic link", expected: "Returns pending", result: "pass", output: '{ success: false, pending: true }' },
          { tcId: "SK-007-TC3", desc: "Admin adds email → user can now log in", expected: "Gets token", result: "pass", output: 'add → success, requestMagicLink → { success: true, token: "686bd0de..." }' },
          { tcId: "SK-007-TC4", desc: "Admin removes email → user blocked", expected: "Gets pending", result: "pass", output: "remove → success, requestMagicLink → { pending: true }" },
        ],
      },
      {
        reqId: "SK-008", title: "Commit and push to srinivas-karri branch", phase: "QA", status: "done",
        files: [],
        implPlan: [
          "git add -A",
          "git commit",
          "git push origin srinivas-karri",
          "PR creation pending — waiting for aicoe-code GitHub access",
        ],
        tests: [
          { tcId: "SK-008-TC1", desc: "All files committed, clean working tree", expected: "git status clean", result: "pass", output: "nothing to commit, working tree clean" },
          { tcId: "SK-008-TC2", desc: "Branch pushed to remote", expected: "git push succeeds", result: "pass", output: "eab31fb..aa10b81 srinivas-karri → srinivas-karri" },
        ],
      },
      {
        reqId: "SK-009", title: "Store non-whitelisted emails as access requests with pending status", phase: "Backend", status: "done",
        files: ["convex/schema.ts", "convex/accessRequests.ts"],
        implPlan: [
          "Added accessRequests table: email, status (pending|approved|rejected), requestedAt, reviewedAt, reviewedBy",
          "Indexes: by_email, by_status",
          "Created convex/accessRequests.ts: submit, list, approve, reject",
          "In requestMagicLink: non-whitelisted emails insert into accessRequests (deduplicated)",
        ],
        tests: [
          { tcId: "SK-009-TC1", desc: "Non-whitelisted email → access request stored", expected: 'accessRequests has entry with status: "pending"', result: "pass", output: 'requestMagicLink("newperson@test.com") → { pending: true }, DB: { email: "newperson@test.com", status: "pending" }' },
          { tcId: "SK-009-TC2", desc: "Same email submits again", expected: "No duplicate row", result: "pass", output: "Second call: still pending, DB row count = 1" },
          { tcId: "SK-009-TC3", desc: 'list("pending") returns pending requests', expected: "Array with emails and timestamps", result: "pass", output: 'list({ status: "pending" }) → [{ email: "newperson@test.com", status: "pending" }]' },
        ],
      },
      {
        reqId: "SK-010", title: "Approval flow: approve → whitelist → notify user", phase: "Backend", status: "done",
        files: ["convex/accessRequests.ts"],
        implPlan: [
          "approve(email, reviewedBy): sets status approved, adds to whitelist",
          "reject(email, reviewedBy): sets status rejected, does NOT add to whitelist",
          "Future: send notification email via Resend on approval",
        ],
        tests: [
          { tcId: "SK-010-TC1", desc: "Admin approves pending request", expected: "Status → approved, email whitelisted", result: "pass", output: 'approve("newperson@test.com") → { success: true }, isWhitelisted → true' },
          { tcId: "SK-010-TC2", desc: "Admin rejects pending request", expected: "Status → rejected, NOT whitelisted", result: "pass", output: 'reject("rejected@test.com") → { success: true }, isWhitelisted → false' },
          { tcId: "SK-010-TC3", desc: "Approved user receives notification email", expected: "Email sent via Resend", result: "pending", output: "Resend integration deferred" },
          { tcId: "SK-010-TC4", desc: "Approved user can request magic link", expected: "{ success: true }", result: "pass", output: 'requestMagicLink("newperson@test.com") → { success: true, token: "d6d85d08..." }' },
        ],
      },
      {
        reqId: "SK-011", title: 'requestMagicLink returns friendly "under review" message instead of error', phase: "Backend", status: "done",
        files: ["convex/auth.ts"],
        implPlan: [
          "Removed throw new Error for non-whitelisted",
          "Inserts/deduplicates access request in accessRequests table",
          "Returns { success: false, pending: true, message: ... }",
          "No magic link created for non-whitelisted",
        ],
        tests: [
          { tcId: "SK-011-TC1", desc: "Non-whitelisted email → pending (no error)", expected: "{ success: false, pending: true }", result: "pass", output: '{ success: false, pending: true, message: "Your access request is being reviewed..." }' },
          { tcId: "SK-011-TC2", desc: "Whitelisted email still works", expected: "{ success: true, token }", result: "pass", output: '{ success: true, token: "45cf17ad..." }' },
          { tcId: "SK-011-TC3", desc: "No magicLink for non-whitelisted", expected: "Returns before magicLinks insert", result: "pass", output: "requestMagicLink returns before magicLinks insert" },
        ],
      },
      {
        reqId: "SK-012", title: 'Login page shows "access under review" panel', phase: "Frontend", status: "done",
        files: ["app/login/page.tsx", "app/api/auth/send-magic-link/route.ts"],
        implPlan: [
          "Updated API route to detect pending: true and return 200",
          "Added pending state to login page",
          'Blue info panel: "Your access request is being reviewed..."',
          '"Try a different email" link to reset',
        ],
        tests: [
          { tcId: "SK-012-TC1", desc: "Non-whitelisted email → blue info panel", expected: '"Access Under Review" panel', result: "pass", output: "API returns { pending: true }, login renders blue panel with Mail icon" },
          { tcId: "SK-012-TC2", desc: "Whitelisted email → success panel", expected: '"Check Your Email" panel', result: "pass", output: "API returns { success: true }, green CheckCircle panel" },
          { tcId: "SK-012-TC3", desc: "Duplicate submit while pending", expected: "Same message, no duplicate row", result: "pass", output: "Second submit: same pending response, DB unchanged" },
        ],
      },
      {
        reqId: "SK-013", title: "Admin notification: alert admin on new access request", phase: "Backend", status: "done",
        files: ["convex/accessRequests.ts"],
        implPlan: [
          "submit() returns isNew: true for new requests (notification trigger)",
          "Duplicate requests return isNew: false (no second notification)",
          "Future: send email to hi@aicoe.io via Resend",
        ],
        tests: [
          { tcId: "SK-013-TC1", desc: "New request returns isNew: true", expected: "submit returns isNew: true", result: "pass", output: 'submit("rejected@test.com") → { isNew: true }' },
          { tcId: "SK-013-TC2", desc: "Duplicate returns isNew: false", expected: "No second notification", result: "pass", output: "Duplicate call: returns pending without creating new row" },
        ],
      },
    ];

    let reqCount = 0;
    let tcCount = 0;

    for (const r of data) {
      await ctx.db.insert("requirements", {
        batchId,
        reqId: r.reqId,
        title: r.title,
        phase: r.phase,
        status: r.status as any,
        files: r.files,
        implPlan: r.implPlan,
        createdAt: now,
        updatedAt: now,
      });
      reqCount++;

      for (const t of r.tests) {
        await ctx.db.insert("testCases", {
          batchId,
          reqId: r.reqId,
          tcId: t.tcId,
          description: t.desc,
          expectedResult: t.expected,
          result: t.result as any,
          resultOutput: t.output,
          testedAt: t.result !== "pending" ? now : undefined,
          createdAt: now,
          updatedAt: now,
        });
        tcCount++;
      }
    }

    return {
      success: true,
      message: `Seeded ${reqCount} requirements and ${tcCount} test cases`,
      requirements: reqCount,
      testCases: tcCount,
    };
  },
});
