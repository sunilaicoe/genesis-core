/**
 * @module skillsSystem/loader
 * @description Dynamic Skill Loader — load skills at runtime by domain + intent
 * 
 * Skills are NOT hardcoded to agents. They are loaded at runtime based on:
 * - Domain (healthcare → HIPAA skill)
 * - Compliance requirements (PCI-DSS → PCI-DSS skill)
 * - User preferences (AWS → AWS architecture skill)
 * - Gap detection (high-demand gaps → auto-created skills)
 * 
 * Loading priority:
 * 1. Tenant-specific skills (user customized)
 * 2. Compliance skills (regulatory requirements)
 * 3. Domain skills (industry specific)
 * 4. Base skills (always loaded)
 * 5. Auto-created skills (from flywheel)
 */

import { query } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// SKILL LOADING
// ============================================

interface LoadedSkill {
  skillId: string;
  name: string;
  prompt: string;
  template: string;
  contracts: unknown;
  references: Record<string, string>;
  source: "base" | "domain" | "compliance" | "tenant" | "auto-created";
  priority: number;
}

/**
 * Load skills for an agent based on domain, compliance, and tenant preferences
 */
export async function loadSkillsForAgent(
  ctx: any,
  agentId: string,
  domain: string,
  compliance: string[],
  tenantId?: string
): Promise<LoadedSkill[]> {
  const skills: LoadedSkill[] = [];

  // 1. Load base skills (always available)
  const baseSkills = await loadBaseSkills(ctx, agentId);
  skills.push(...baseSkills);

  // 2. Load domain-specific skills
  const domainSkills = await loadDomainSkills(ctx, domain);
  skills.push(...domainSkills);

  // 3. Load compliance skills
  for (const standard of compliance) {
    const complianceSkills = await loadComplianceSkills(ctx, standard);
    skills.push(...complianceSkills);
  }

  // 4. Load tenant-specific skills (if tenant provided)
  if (tenantId) {
    const tenantSkills = await loadTenantSkills(ctx, tenantId);
    skills.push(...tenantSkills);
  }

  // 5. Load auto-created skills (from flywheel)
  const autoSkills = await loadAutoCreatedSkills(ctx, domain);
  skills.push(...autoSkills);

  // Deduplicate (highest priority wins)
  return deduplicateAndPrioritize(skills);
}

/**
 * Load base skills for an agent type
 */
async function loadBaseSkills(
  ctx: any,
  agentId: string
): Promise<LoadedSkill[]> {
  // Query skills that are tagged as "base" or match the agent
  const skills = await ctx.db
    .query("skills")
    .filter((q: any) => q.eq(q.field("status"), "active"))
    .collect();

  return skills
    .filter((s: any) => s.tags?.includes("base") || s.name.includes(agentId.split("-")[1]))
    .map((s: any) => ({
      skillId: s._id,
      name: s.name,
      prompt: s.files?.skillMd || "",
      template: s.files?.templateMd || "",
      contracts: s.files?.contractsYaml || "",
      references: s.files?.references || {},
      source: "base" as const,
      priority: 1,
    }));
}

/**
 * Load domain-specific skills
 */
async function loadDomainSkills(
  ctx: any,
  domain: string
): Promise<LoadedSkill[]> {
  const skills = await ctx.db
    .query("skills")
    .filter((q: any) => q.eq(q.field("domain"), domain))
    .filter((q: any) => q.eq(q.field("status"), "active"))
    .collect();

  return skills.map((s: any) => ({
    skillId: s._id,
    name: s.name,
    prompt: s.files?.skillMd || "",
    template: s.files?.templateMd || "",
    contracts: s.files?.contractsYaml || "",
    references: s.files?.references || {},
    source: "domain" as const,
    priority: 2,
  }));
}

/**
 * Load compliance skills
 */
async function loadComplianceSkills(
  ctx: any,
  standard: string
): Promise<LoadedSkill[]> {
  const skills = await ctx.db
    .query("skills")
    .filter((q: any) =>
      q.or(
        q.eq(q.field("domain"), standard.toLowerCase()),
        q.eq(q.field("name"), `${standard.toLowerCase()}-compliance`)
      )
    )
    .filter((q: any) => q.eq(q.field("status"), "active"))
    .collect();

  return skills.map((s: any) => ({
    skillId: s._id,
    name: s.name,
    prompt: s.files?.skillMd || "",
    template: s.files?.templateMd || "",
    contracts: s.files?.contractsYaml || "",
    references: s.files?.references || {},
    source: "compliance" as const,
    priority: 3,
  }));
}

/**
 * Load tenant-specific skills
 */
async function loadTenantSkills(
  ctx: any,
  tenantId: string
): Promise<LoadedSkill[]> {
  // Query tenant skill preferences
  const prefs = await ctx.db
    .query("userPreferences")
    .filter((q: any) => q.eq(q.field("userId"), tenantId))
    .collect();

  const skillIds = prefs
    .filter((p: any) => p.enabled !== false)
    .map((p: any) => p.skillId);

  if (skillIds.length === 0) return [];

  const skills = await Promise.all(
    skillIds.map((id: string) => ctx.db.get(id))
  );

  return skills
    .filter((s: any) => s && s.status === "active")
    .map((s: any) => ({
      skillId: s._id,
      name: s.name,
      prompt: s.files?.skillMd || "",
      template: s.files?.templateMd || "",
      contracts: s.files?.contractsYaml || "",
      references: s.files?.references || {},
      source: "tenant" as const,
      priority: 4,
    }));
}

/**
 * Load auto-created skills (from flywheel)
 */
async function loadAutoCreatedSkills(
  ctx: any,
  domain: string
): Promise<LoadedSkill[]> {
  const skills = await ctx.db
    .query("skills")
    .filter((q: any) => q.eq(q.field("domain"), domain))
    .filter((q: any) => q.eq(q.field("metadata.author"), "auto-generated"))
    .filter((q: any) => q.eq(q.field("status"), "active"))
    .collect();

  return skills.map((s: any) => ({
    skillId: s._id,
    name: s.name,
    prompt: s.files?.skillMd || "",
    template: s.files?.templateMd || "",
    contracts: s.files?.contractsYaml || "",
    references: s.files?.references || {},
    source: "auto-created" as const,
    priority: 5,
  }));
}

// ============================================
// DEDUPLICATION
// ============================================

function deduplicateAndPrioritize(skills: LoadedSkill[]): LoadedSkill[] {
  const seen = new Map<string, LoadedSkill>();

  // Sort by priority (lower = higher priority)
  const sorted = skills.sort((a, b) => a.priority - b.priority);

  for (const skill of sorted) {
    // Use name as dedup key — first occurrence wins (highest priority)
    if (!seen.has(skill.name)) {
      seen.set(skill.name, skill);
    }
  }

  return Array.from(seen.values());
}

// ============================================
// CONVEX QUERY
// ============================================

/**
 * Load skills for an agent (Convex query)
 */
export const loadSkillsForAgentQuery = query({
  args: {
    agentId: v.string(),
    domain: v.string(),
    compliance: v.array(v.string()),
    tenantId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return loadSkillsForAgent(
      ctx,
      args.agentId,
      args.domain,
      args.compliance,
      args.tenantId
    );
  },
});
