import { internalMutation, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// SEED AGENT CONFIGURATIONS
// ============================================

export const seedAgentConfigs = internalMutation({
  handler: async (ctx) => {
    // Check if already seeded
    const existingConfigs = await ctx.db.query("agentConfigs").collect();
    if (existingConfigs.length > 0) {
      // Already seeded — sync missing agents (e.g. new agents added after initial seed)
      const result = await syncMissingAgents(ctx, existingConfigs);
      if (result.added === 0 && result.updated === 0) {
        console.log("Agent configs already seeded and up to date");
        return { skipped: true };
      }
      return { synced: true, added: result.added, updated: result.updated };
    }

    console.log("[seedAgentConfigs] Seeding agent configurations...");
    const now = Date.now();

    const agents = [
      // ================================================================
      // PHASE 1: FOUNDATION (1 agent)
      // Vision & Strategy is the foundation - extracted from voice conversation
      // ================================================================
      {
        agentId: "agent-01-vision",
        agentName: "Vision & Strategy",
        order: 1,
        phase: 1,
        description:
          "Define product vision and strategic direction from voice conversation",
        dependsOn: [],
        isActive: true,
      },

      // ================================================================
      // PHASE 2: USER & REQUIREMENTS CORE (5 agents)
      // All extracted from Vision - defines users and requirements
      // ================================================================
      {
        agentId: "agent-03-useCases",
        agentName: "Use Cases",
        order: 2,
        phase: 2,
        description: "Extract key user scenarios and use cases from vision",
        dependsOn: ["agent-01-vision"],
        isActive: true,
      },
      {
        agentId: "agent-02-personas",
        agentName: "User Personas",
        order: 3,
        phase: 2,
        description:
          "Derive user personas from use cases - understand WHO the users are",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },
      {
        agentId: "agent-17-brd",
        agentName: "Business Requirements",
        order: 4,
        phase: 2,
        description:
          "Define business requirements based on use cases - business needs from user scenarios",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },
      {
        agentId: "agent-06-uiFlows",
        agentName: "UI Flows",
        order: 5,
        phase: 2,
        description: "Design user interface flows from use cases",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },
      {
        agentId: "agent-07-syntheticData",
        agentName: "Synthetic Data",
        order: 6,
        phase: 2,
        description: "Generate test data schemas from use cases",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },

      // ================================================================
      // PHASE 3: CONSOLIDATION (5 agents)
      // Combines requirements into specifications and product definition
      // ================================================================
      {
        agentId: "agent-18-functionalRequirements",
        agentName: "Functional Requirements",
        order: 7,
        phase: 3,
        description:
          "Define detailed functional specifications - system behaviors from use cases + business needs + user types",
        dependsOn: ["agent-03-useCases", "agent-17-brd", "agent-02-personas"],
        isActive: true,
      },
      {
        agentId: "agent-04-roadmap",
        agentName: "Product Roadmap",
        order: 8,
        phase: 3,
        description:
          "Create product development roadmap from use cases and business priorities",
        dependsOn: ["agent-03-useCases", "agent-17-brd"],
        isActive: true,
      },
      {
        agentId: "agent-05-gtm",
        agentName: "GTM Strategy",
        order: 9,
        phase: 3,
        description:
          "Define go-to-market strategy from user scenarios and personas",
        dependsOn: ["agent-03-useCases", "agent-02-personas"],
        isActive: true,
      },
      {
        agentId: "agent-14-testingStrategy",
        agentName: "Testing Strategy",
        order: 10,
        phase: 3,
        description:
          "Define QA and testing plans based on functional requirements",
        dependsOn: ["agent-18-functionalRequirements"],
        isActive: true,
      },
      {
        agentId: "agent-08-prd",
        agentName: "PRD",
        order: 11,
        phase: 3,
        description:
          "Product Requirements Document - consolidates ALL requirements into product spec",
        dependsOn: [
          "agent-04-roadmap",
          "agent-05-gtm",
          "agent-06-uiFlows",
          "agent-18-functionalRequirements",
          "agent-07-syntheticData",
        ],
        isActive: true,
      },

      // ================================================================
      // PHASE 4: TECHNICAL DESIGN (6 agents)
      // Technical architecture and specifications derived from PRD
      // ================================================================
      {
        agentId: "agent-09-techArchitecture",
        agentName: "Tech Architecture",
        order: 12,
        phase: 4,
        description: "Technical architecture design from product requirements",
        dependsOn: ["agent-08-prd"],
        isActive: true,
      },
      {
        agentId: "agent-10-databaseDesign",
        agentName: "Database Design",
        order: 13,
        phase: 4,
        description: "Database schema and design from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-11-apiDesign",
        agentName: "API Design",
        order: 14,
        phase: 4,
        description: "API specifications from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-12-securitySpec",
        agentName: "Security Spec",
        order: 15,
        phase: 4,
        description: "Security specifications from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-13-devops",
        agentName: "DevOps",
        order: 16,
        phase: 4,
        description:
          "DevOps and deployment strategy from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-19-bom",
        agentName: "Bill of Materials",
        order: 17,
        phase: 4,
        description:
          "Generate cost analysis and service breakdown from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },

      // ================================================================
      // PHASE 5: DESIGN & DELIVERY (3 agents)
      // Visual design and implementation planning
      // ================================================================
      {
        agentId: "agent-15-mockup",
        agentName: "Mockup",
        order: 18,
        phase: 5,
        description:
          "Interactive UI mockups grounded in vision, BRD/FR, use cases, personas, synthetic data, UI flows, and PRD",
        dependsOn: ["agent-06-uiFlows", "agent-08-prd"],
        isActive: true,
      },
      {
        agentId: "agent-16-styleGuide",
        agentName: "Style Guide",
        order: 19,
        phase: 5,
        description: "Design system and style guide from mockups",
        dependsOn: ["agent-15-mockup"],
        isActive: true,
      },
      {
        agentId: "agent-20-implementationPlan",
        agentName: "Implementation Plan",
        order: 20,
        phase: 5,
        description:
          "Create step-by-step implementation plan from all specifications",
        dependsOn: [
          "agent-08-prd",
          "agent-18-functionalRequirements",
          "agent-09-techArchitecture",
          "agent-19-bom",
        ],
        isActive: true,
      },
    ];

    for (const agent of agents) {
      await ctx.db.insert("agentConfigs", {
        ...agent,
        createdAt: now,
        updatedAt: now,
      });
    }

    console.log(
      `[seedAgentConfigs] Created ${agents.length} agent configurations`,
    );
    return { created: agents.length };
  },
});

// ============================================
// CANONICAL AGENT LIST (the source of truth for all 20 agents)
// ============================================
const CANONICAL_AGENTS = [
  {
    agentId: "agent-01-vision",
    agentName: "Vision & Strategy",
    order: 1,
    phase: 1,
    description: "Define product vision and strategic direction from voice conversation",
    dependsOn: [] as string[],
    isActive: true,
  },
  {
    agentId: "agent-03-useCases",
    agentName: "Use Cases",
    order: 2,
    phase: 2,
    description: "Extract key user scenarios and use cases from vision",
    dependsOn: ["agent-01-vision"],
    isActive: true,
  },
  {
    agentId: "agent-02-personas",
    agentName: "User Personas",
    order: 3,
    phase: 2,
    description: "Derive user personas from use cases - understand WHO the users are",
    dependsOn: ["agent-03-useCases"],
    isActive: true,
  },
  {
    agentId: "agent-17-brd",
    agentName: "Business Requirements",
    order: 4,
    phase: 2,
    description: "Define business requirements based on use cases - business needs from user scenarios",
    dependsOn: ["agent-03-useCases"],
    isActive: true,
  },
  {
    agentId: "agent-06-uiFlows",
    agentName: "UI Flows",
    order: 5,
    phase: 2,
    description: "Design user interface flows from use cases",
    dependsOn: ["agent-03-useCases"],
    isActive: true,
  },
  {
    agentId: "agent-07-syntheticData",
    agentName: "Synthetic Data",
    order: 6,
    phase: 2,
    description: "Generate test data schemas from use cases",
    dependsOn: ["agent-03-useCases"],
    isActive: true,
  },
  {
    agentId: "agent-18-functionalRequirements",
    agentName: "Functional Requirements",
    order: 7,
    phase: 3,
    description: "Define detailed functional specifications - system behaviors from use cases + business needs + user types",
    dependsOn: ["agent-03-useCases", "agent-17-brd", "agent-02-personas"],
    isActive: true,
  },
  {
    agentId: "agent-04-roadmap",
    agentName: "Product Roadmap",
    order: 8,
    phase: 3,
    description: "Create product development roadmap from use cases and business priorities",
    dependsOn: ["agent-03-useCases", "agent-17-brd"],
    isActive: true,
  },
  {
    agentId: "agent-05-gtm",
    agentName: "GTM Strategy",
    order: 9,
    phase: 3,
    description: "Define go-to-market strategy from user scenarios and personas",
    dependsOn: ["agent-03-useCases", "agent-02-personas"],
    isActive: true,
  },
  {
    agentId: "agent-14-testingStrategy",
    agentName: "Testing Strategy",
    order: 10,
    phase: 3,
    description: "Define QA and testing plans based on functional requirements",
    dependsOn: ["agent-18-functionalRequirements"],
    isActive: true,
  },
  {
    agentId: "agent-08-prd",
    agentName: "PRD",
    order: 11,
    phase: 3,
    description: "Product Requirements Document - consolidates ALL requirements into product spec",
    dependsOn: [
      "agent-04-roadmap",
      "agent-05-gtm",
      "agent-06-uiFlows",
      "agent-18-functionalRequirements",
      "agent-07-syntheticData",
    ],
    isActive: true,
  },
  {
    agentId: "agent-09-techArchitecture",
    agentName: "Tech Architecture",
    order: 12,
    phase: 4,
    description: "Technical architecture design from product requirements",
    dependsOn: ["agent-08-prd"],
    isActive: true,
  },
  {
    agentId: "agent-10-databaseDesign",
    agentName: "Database Design",
    order: 13,
    phase: 4,
    description: "Database schema and design from technical architecture",
    dependsOn: ["agent-09-techArchitecture"],
    isActive: true,
  },
  {
    agentId: "agent-11-apiDesign",
    agentName: "API Design",
    order: 14,
    phase: 4,
    description: "API specifications from technical architecture and database design",
    dependsOn: ["agent-09-techArchitecture", "agent-10-databaseDesign"],
    isActive: true,
  },
  {
    agentId: "agent-12-securitySpec",
    agentName: "Security Spec",
    order: 15,
    phase: 4,
    description: "Security specifications from technical architecture",
    dependsOn: ["agent-09-techArchitecture"],
    isActive: true,
  },
  {
    agentId: "agent-13-devops",
    agentName: "DevOps",
    order: 16,
    phase: 4,
    description: "DevOps and deployment strategy from technical architecture",
    dependsOn: ["agent-09-techArchitecture"],
    isActive: true,
  },
  {
    agentId: "agent-19-bom",
    agentName: "Bill of Materials",
    order: 17,
    phase: 4,
    description: "Generate cost analysis and service breakdown from technical architecture",
    dependsOn: ["agent-09-techArchitecture"],
    isActive: true,
  },
  {
    agentId: "agent-15-mockup",
    agentName: "Mockup",
    order: 18,
    phase: 5,
    description: "Interactive UI mockups from UI flows and product requirements",
    dependsOn: ["agent-06-uiFlows", "agent-08-prd"],
    isActive: true,
  },
  {
    agentId: "agent-16-styleGuide",
    agentName: "Style Guide",
    order: 19,
    phase: 5,
    description: "Design system and style guide from mockups",
    dependsOn: ["agent-15-mockup"],
    isActive: true,
  },
  {
    agentId: "agent-20-implementationPlan",
    agentName: "Implementation Plan",
    order: 20,
    phase: 5,
    description: "Create step-by-step implementation plan from all specifications",
    dependsOn: [
      "agent-08-prd",
      "agent-18-functionalRequirements",
      "agent-09-techArchitecture",
      "agent-19-bom",
    ],
    isActive: true,
  },
];

// ============================================
// SYNC MISSING AGENTS — adds new agents & updates order/deps of existing ones
// ============================================
async function syncMissingAgents(ctx: any, existingConfigs: any[]) {
  const now = Date.now();
  const existingMap = new Map(existingConfigs.map((c) => [c.agentId, c]));
  let added = 0;
  let updated = 0;

  for (const agent of CANONICAL_AGENTS) {
    const existing = existingMap.get(agent.agentId);
    if (!existing) {
      // Agent doesn't exist — insert it
      await ctx.db.insert("agentConfigs", {
        ...agent,
        createdAt: now,
        updatedAt: now,
      });
      added++;
      console.log(`[syncAgents] Added new agent: ${agent.agentId} (${agent.agentName})`);
    } else {
      // Agent exists — check if order, dependsOn, or phase changed
      const needsUpdate =
        existing.order !== agent.order ||
        existing.phase !== agent.phase ||
        existing.isActive !== agent.isActive ||
        JSON.stringify(existing.dependsOn) !== JSON.stringify(agent.dependsOn) ||
        existing.description !== agent.description;

      if (needsUpdate) {
        await ctx.db.patch(existing._id, {
          order: agent.order,
          phase: agent.phase,
          dependsOn: agent.dependsOn,
          description: agent.description,
          isActive: agent.isActive,
          updatedAt: now,
        });
        updated++;
        console.log(`[syncAgents] Updated agent: ${agent.agentId} (order: ${existing.order} → ${agent.order})`);
      }
    }
  }

  console.log(`[syncAgents] Sync complete: ${added} added, ${updated} updated`);
  return { added, updated };
}

// Public mutation to manually trigger seeding (now also syncs missing agents)
export const initializeAgentConfigs = mutation({
  handler: async (ctx) => {
    // Check if already seeded
    const existingConfigs = await ctx.db.query("agentConfigs").collect();
    if (existingConfigs.length > 0) {
      // Already seeded — but we may need to add new agents that were introduced
      // after the initial seed (e.g. the 4 new agents: BRD, FR, BOM, Implementation Plan)
      const result = await syncMissingAgents(ctx, existingConfigs);
      if (result.added === 0 && result.updated === 0) {
        console.log("[initializeAgentConfigs] All agents already up to date");
        return { skipped: true, message: "Agent configs already initialized" };
      }
      return {
        synced: true,
        added: result.added,
        updated: result.updated,
        message: `Synced agents: ${result.added} added, ${result.updated} updated`,
      };
    }

    console.log(
      "[initializeAgentConfigs] Initializing agent configurations...",
    );
    const now = Date.now();

    const agents = [
      // ================================================================
      // PHASE 1: FOUNDATION (1 agent)
      // Vision & Strategy is the foundation - extracted from voice conversation
      // ================================================================
      {
        agentId: "agent-01-vision",
        agentName: "Vision & Strategy",
        order: 1,
        phase: 1,
        description:
          "Define product vision and strategic direction from voice conversation",
        dependsOn: [],
        isActive: true,
      },

      // ================================================================
      // PHASE 2: USER & REQUIREMENTS CORE (5 agents)
      // All extracted from Vision - defines users and requirements
      // ================================================================
      {
        agentId: "agent-03-useCases",
        agentName: "Use Cases",
        order: 2,
        phase: 2,
        description: "Extract key user scenarios and use cases from vision",
        dependsOn: ["agent-01-vision"],
        isActive: true,
      },
      {
        agentId: "agent-02-personas",
        agentName: "User Personas",
        order: 3,
        phase: 2,
        description:
          "Derive user personas from use cases - understand WHO the users are",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },
      {
        agentId: "agent-17-brd",
        agentName: "Business Requirements",
        order: 4,
        phase: 2,
        description:
          "Define business requirements based on use cases - business needs from user scenarios",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },
      {
        agentId: "agent-06-uiFlows",
        agentName: "UI Flows",
        order: 5,
        phase: 2,
        description: "Design user interface flows from use cases",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },
      {
        agentId: "agent-07-syntheticData",
        agentName: "Synthetic Data",
        order: 6,
        phase: 2,
        description: "Generate test data schemas from use cases",
        dependsOn: ["agent-03-useCases"],
        isActive: true,
      },

      // ================================================================
      // PHASE 3: CONSOLIDATION (5 agents)
      // Combines requirements into specifications and product definition
      // ================================================================
      {
        agentId: "agent-18-functionalRequirements",
        agentName: "Functional Requirements",
        order: 7,
        phase: 3,
        description:
          "Define detailed functional specifications - system behaviors from use cases + business needs + user types",
        dependsOn: ["agent-03-useCases", "agent-17-brd", "agent-02-personas"],
        isActive: true,
      },
      {
        agentId: "agent-04-roadmap",
        agentName: "Product Roadmap",
        order: 8,
        phase: 3,
        description:
          "Create product development roadmap from use cases and business priorities",
        dependsOn: ["agent-03-useCases", "agent-17-brd"],
        isActive: true,
      },
      {
        agentId: "agent-05-gtm",
        agentName: "GTM Strategy",
        order: 9,
        phase: 3,
        description:
          "Define go-to-market strategy from user scenarios and personas",
        dependsOn: ["agent-03-useCases", "agent-02-personas"],
        isActive: true,
      },
      {
        agentId: "agent-14-testingStrategy",
        agentName: "Testing Strategy",
        order: 10,
        phase: 3,
        description:
          "Define QA and testing plans based on functional requirements",
        dependsOn: ["agent-18-functionalRequirements"],
        isActive: true,
      },
      {
        agentId: "agent-08-prd",
        agentName: "PRD",
        order: 11,
        phase: 3,
        description:
          "Product Requirements Document - consolidates ALL requirements into product spec",
        dependsOn: [
          "agent-04-roadmap",
          "agent-05-gtm",
          "agent-06-uiFlows",
          "agent-18-functionalRequirements",
          "agent-07-syntheticData",
        ],
        isActive: true,
      },

      // ================================================================
      // PHASE 4: TECHNICAL DESIGN (6 agents)
      // Technical architecture and specifications derived from PRD
      // ================================================================
      {
        agentId: "agent-09-techArchitecture",
        agentName: "Tech Architecture",
        order: 12,
        phase: 4,
        description: "Technical architecture design from product requirements",
        dependsOn: ["agent-08-prd"],
        isActive: true,
      },
      {
        agentId: "agent-10-databaseDesign",
        agentName: "Database Design",
        order: 13,
        phase: 4,
        description: "Database schema and design from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-11-apiDesign",
        agentName: "API Design",
        order: 14,
        phase: 4,
        description: "API specifications from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-12-securitySpec",
        agentName: "Security Spec",
        order: 15,
        phase: 4,
        description: "Security specifications from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-13-devops",
        agentName: "DevOps",
        order: 16,
        phase: 4,
        description:
          "DevOps and deployment strategy from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },
      {
        agentId: "agent-19-bom",
        agentName: "Bill of Materials",
        order: 17,
        phase: 4,
        description:
          "Generate cost analysis and service breakdown from technical architecture",
        dependsOn: ["agent-09-techArchitecture"],
        isActive: true,
      },

      // ================================================================
      // PHASE 5: DESIGN & DELIVERY (3 agents)
      // Visual design and implementation planning
      // ================================================================
      {
        agentId: "agent-15-mockup",
        agentName: "Mockup",
        order: 18,
        phase: 5,
        description:
          "Interactive UI mockups grounded in vision, BRD/FR, use cases, personas, synthetic data, UI flows, and PRD",
        dependsOn: ["agent-06-uiFlows", "agent-08-prd"],
        isActive: true,
      },
      {
        agentId: "agent-16-styleGuide",
        agentName: "Style Guide",
        order: 19,
        phase: 5,
        description: "Design system and style guide from mockups",
        dependsOn: ["agent-15-mockup"],
        isActive: true,
      },
      {
        agentId: "agent-20-implementationPlan",
        agentName: "Implementation Plan",
        order: 20,
        phase: 5,
        description:
          "Create step-by-step implementation plan from all specifications",
        dependsOn: [
          "agent-08-prd",
          "agent-18-functionalRequirements",
          "agent-09-techArchitecture",
          "agent-19-bom",
        ],
        isActive: true,
      },
    ];

    for (const agent of agents) {
      await ctx.db.insert("agentConfigs", {
        ...agent,
        createdAt: now,
        updatedAt: now,
      });
    }

    console.log(
      `[initializeAgentConfigs] Created ${agents.length} agent configurations`,
    );
    return {
      created: agents.length,
      message: `Successfully initialized ${agents.length} agents`,
    };
  },
});

// ============================================
// MIGRATE USER ROLES (SK-020)
// One-time migration: assign "admin" to seed emails, "user" to everyone else.
// Idempotent — safe to run multiple times.
// ============================================

const ADMIN_EMAILS = [
  "hi@aicoe.io",
  "rohith@aicoe.io",
  "sunil@aicoe.io",
];

export const migrateUserRoles = mutation({
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    let admins = 0;
    let regularUsers = 0;
    let skipped = 0;

    for (const user of users) {
      const isAdminEmail = ADMIN_EMAILS.includes(user.email.toLowerCase());
      const targetRole = isAdminEmail ? "admin" : "user";

      if ((user as any).role === targetRole) {
        skipped++;
        continue;
      }

      await ctx.db.patch(user._id, { role: targetRole } as any);

      if (isAdminEmail) {
        admins++;
        console.log(`[migrateUserRoles] Set admin: ${user.email}`);
      } else {
        regularUsers++;
      }
    }

    // Also update whitelist entries for admin emails to include role
    for (const email of ADMIN_EMAILS) {
      const entry = await ctx.db
        .query("whitelist")
        .withIndex("by_email", (q: any) => q.eq("email", email))
        .first();

      if (entry && !(entry as any).role) {
        await ctx.db.patch(entry._id, { role: "admin" } as any);
        console.log(`[migrateUserRoles] Set whitelist role for: ${email}`);
      }
    }

    console.log(`[migrateUserRoles] Done: ${admins} admins, ${regularUsers} users, ${skipped} skipped`);
    return { admins, users: regularUsers, skipped, total: users.length };
  },
});
