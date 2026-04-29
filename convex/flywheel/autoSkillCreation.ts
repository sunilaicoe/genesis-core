/**
 * @module flywheel/autoSkillCreation
 * @description Auto Skill Creation — generate skills from gaps
 * 
 * When demand threshold is met:
 * 1. Gap is promoted to Skill Creator Agent
 * 2. Agent generates: SKILL.md, template.md, contracts.yaml, references/
 * 3. Generated skill goes through quality testing
 * 4. If quality score >= 80 → registered in Skill Registry
 * 5. If quality score < 80 → sent to Skill Improver Agent
 */

import { mutation } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// SKILL GENERATION
// ============================================

export interface GeneratedSkill {
  name: string;
  description: string;
  domain: string;
  files: {
    skillMd: string;
    templateMd: string;
    contractsYaml: string;
    references: Record<string, string>;
  };
  qualityScore: number;
}

/**
 * Generate a skill from a gap
 */
export const generateSkillFromGap = mutation({
  args: {
    gapId: v.string(),
    skillName: v.string(),
    domain: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    // Generate SKILL.md content
    const skillMd = `# ${args.skillName}

## Description
${args.description}

## Instructions
Generate ${args.skillName} content following these guidelines:
1. Address all requirements from the problem statement
2. Follow domain best practices for ${args.domain}
3. Include specific, actionable details
4. Use proper formatting and structure

## Output Format
- Markdown with clear headings
- Bullet lists for requirements
- Tables for comparisons
- Code blocks for technical content
`;

    // Generate template
    const templateMd = `# ${args.skillName}

## Overview
[Description of what this document covers]

## Requirements
[List of requirements]

## Details
[Detailed content]

## Summary
[Executive summary]
`;

    // Generate contracts
    const contractsYaml = `agent_id: "${args.skillName}"
agent_name: "${args.skillName}"
must_address:
  - req_id: "REQ-1"
    description: "Primary requirement"
    keywords: ["${args.domain}", "requirement"]
structure:
  min_words: 300
  max_words: 5000
`;

    // Store the generated skill
    const skillId = await ctx.db.insert("skills", {
      name: args.skillName,
      description: args.description,
      domain: args.domain,
      version: "1.0.0",
      status: "testing",
      files: {
        skillMd,
        templateMd,
        contractsYaml,
        references: {},
      },
      metadata: {
        author: "auto-generated",
        domain: args.domain,
        complianceStandards: [],
        requiredAgents: [],
        outputArtifactType: args.skillName,
        qualityScore: 0,
        usageCount: 0,
        avgContractPassRate: 0,
      },
      dependencies: [],
      qualityScore: 0,
      usageCount: 0,
      tags: ["auto-generated", args.domain],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return skillId;
  },
});

/**
 * Update skill quality score
 */
export const updateSkillQuality = mutation({
  args: {
    skillId: v.string(),
    score: v.number(),
  },
  handler: async (ctx, args) => {
    const newStatus = args.score >= 80 ? "active" : "draft";
    await ctx.db.patch(args.skillId as any, {
      qualityScore: args.score,
      status: newStatus,
      updatedAt: Date.now(),
    });
  },
});
