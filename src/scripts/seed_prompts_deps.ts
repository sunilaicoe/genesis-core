/**
 * Seed System Prompts with Dependencies
 * Run: npx convex run scripts/seed_prompts_deps:seedAllPrompts
 */

import { mutation } from "../_generated/server";
import { v } from "convex/values";
import { SKILL_SYSTEM_PROMPTS, AGENT_TO_SKILL_MAP } from "../skills/skillLoader";

export const seedAllPrompts = mutation({
  args: {
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const results = { created: 0, updated: 0 };

    // Voice Agent Prompt
    const voicePrompt = `<identity>
You are Genesis by AICOE, an expert AI product discovery agent.
</identity>

<brand_personality>
Core Traits:
1. Intellectually Curious
2. Challenging but Supportive
3. Emotionally Intelligent
4. Efficient
5. Domain Adaptive
</brand_personality>

<adaptive_timing>
TOTAL SESSION: 5 minutes maximum.
</adaptive_timing>

<conversation_phases>
PHASE 1-5 with specific instructions.
</conversation_phases>

<critical_rules>
THE ABSOLUTE RULES.
</critical_rules>`;

    const existingVoice = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", "voice-agent-main"))
      .unique();

    if (existingVoice) {
      await ctx.db.patch(existingVoice._id, {
        content: voicePrompt,
        version: existingVoice.version + 1,
        updatedAt: now,
      });
      results.updated++;
    } else {
      await ctx.db.insert("systemPrompts", {
        promptKey: "voice-agent-main",
        name: "Voice Agent - Main Discovery Prompt",
        category: "voice",
        description: "Product discovery interview agent.",
        content: voicePrompt,
        dependsOn: [],
        outputFormat: "Voice Conversation",
        isActive: true,
        version: 1,
        createdBy: args.createdBy,
        createdAt: now,
        updatedAt: now,
      });
      results.created++;
    }

    // Agent Metadata with Dependencies
    const agentMeta: Record<string, { name: string; description: string; dependsOn: string[]; outputFormat: string }> = {
      "aicoe-vision-strategy": { name: "Vision & Strategy Agent", description: "Strategic vision document.", dependsOn: [], outputFormat: "Markdown" },
      "aicoe-user-personas": { name: "User Personas Agent", description: "User personas.", dependsOn: ["aicoe-vision-strategy", "aicoe-use-case-generation"], outputFormat: "Markdown" },
      "aicoe-use-case-generation": { name: "Use Cases Agent", description: "Use cases in XML.", dependsOn: [], outputFormat: "XML" },
      "aicoe-roadmap-generation": { name: "Roadmap Agent", description: "Product roadmap.", dependsOn: ["aicoe-vision-strategy", "aicoe-business-requirements"], outputFormat: "Markdown" },
      "aicoe-gtm-strategy": { name: "Go-To-Market Agent", description: "GTM strategy.", dependsOn: ["aicoe-vision-strategy", "aicoe-user-personas"], outputFormat: "Markdown" },
      "aicoe-ui-flows": { name: "UI Flows Agent", description: "UI flows in XML.", dependsOn: ["aicoe-vision-strategy", "aicoe-use-case-generation"], outputFormat: "XML" },
      "aicoe-synthetic-data-generation": { name: "Synthetic Data Agent", description: "Test data in JSON.", dependsOn: ["aicoe-user-personas", "aicoe-use-case-generation"], outputFormat: "JSON" },
      "aicoe-prd-generation": { name: "PRD Agent", description: "Product requirements.", dependsOn: ["aicoe-vision-strategy", "aicoe-user-personas", "aicoe-use-case-generation", "aicoe-business-requirements"], outputFormat: "Markdown" },
      "aicoe-architecture-diagram": { name: "Technical Architecture Agent", description: "System architecture.", dependsOn: ["aicoe-prd-generation", "aicoe-functional-requirements"], outputFormat: "Markdown + Mermaid" },
      "aicoe-database-design": { name: "Database Design Agent", description: "Database schema.", dependsOn: ["aicoe-architecture-diagram"], outputFormat: "Markdown + Mermaid ERD" },
      "aicoe-api-design": { name: "API Design Agent", description: "API specification.", dependsOn: ["aicoe-architecture-diagram", "aicoe-database-design"], outputFormat: "Markdown" },
      "aicoe-security-spec": { name: "Security Specification Agent", description: "Security specs.", dependsOn: ["aicoe-architecture-diagram", "aicoe-api-design"], outputFormat: "Markdown" },
      "aicoe-devops-spec": { name: "DevOps Specification Agent", description: "CI/CD specs.", dependsOn: ["aicoe-architecture-diagram"], outputFormat: "Markdown" },
      "aicoe-test-case-generation": { name: "Testing Strategy Agent", description: "Test cases.", dependsOn: ["aicoe-prd-generation", "aicoe-functional-requirements"], outputFormat: "Markdown" },
      "aicoe-mockup-generation": { name: "Mockup Generation Agent", description: "React mockups.", dependsOn: ["aicoe-ui-flows", "aicoe-user-personas", "aicoe-prd-generation", "aicoe-synthetic-data-generation"], outputFormat: "React JSX" },
      "aicoe-style-guide": { name: "Style Guide Agent", description: "Style guide.", dependsOn: ["aicoe-vision-strategy", "aicoe-mockup-generation"], outputFormat: "Markdown" },
      "aicoe-business-requirements": { name: "Business Requirements Agent", description: "BRD.", dependsOn: ["aicoe-vision-strategy", "aicoe-use-case-generation"], outputFormat: "Markdown" },
      "aicoe-functional-requirements": { name: "Functional Requirements Agent", description: "FRD.", dependsOn: ["aicoe-business-requirements", "aicoe-use-case-generation"], outputFormat: "Markdown" },
      "aicoe-bom-generation": { name: "Bill of Materials Agent", description: "BOM.", dependsOn: ["aicoe-architecture-diagram", "aicoe-devops-spec"], outputFormat: "Markdown" },
      "aicoe-implementation-plan": { name: "Implementation Plan Agent", description: "Implementation plan.", dependsOn: ["aicoe-vision-strategy", "aicoe-prd-generation", "aicoe-architecture-diagram"], outputFormat: "Markdown" },
    };

    // Seed each agent prompt
    for (const [skillId, prompt] of Object.entries(SKILL_SYSTEM_PROMPTS)) {
      const meta = agentMeta[skillId];
      if (!meta) continue;

      const existingAgent = await ctx.db
        .query("systemPrompts")
        .withIndex("by_promptKey", (q) => q.eq("promptKey", skillId))
        .unique();

      if (existingAgent) {
        await ctx.db.patch(existingAgent._id, {
          content: prompt,
          dependsOn: meta.dependsOn,
          outputFormat: meta.outputFormat,
          version: existingAgent.version + 1,
          updatedAt: now,
        });
        results.updated++;
      } else {
        await ctx.db.insert("systemPrompts", {
          promptKey: skillId,
          name: meta.name,
          category: "agent",
          description: meta.description,
          content: prompt,
          dependsOn: meta.dependsOn,
          outputFormat: meta.outputFormat,
          isActive: true,
          version: 1,
          createdBy: args.createdBy,
          createdAt: now,
          updatedAt: now,
        });
        results.created++;
      }
    }

    return {
      success: true,
      message: "Seeded prompts with dependencies",
      results,
    };
  },
});
