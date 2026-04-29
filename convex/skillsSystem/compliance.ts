/**
 * @module skillsSystem/compliance
 * @description Compliance Skill Loading — load regulatory skills by detected compliance
 * 
 * When the Intent Router detects compliance requirements (HIPAA, PCI-DSS, GDPR),
 * this module loads the corresponding compliance skills with:
 * - Regulatory rules and checklists
 * - Domain-specific requirements
 * - Audit trail templates
 * - Contract definitions for compliance verification
 */

import { query } from "../_generated/server";

// ============================================
// COMPLIANCE SKILL MAPPING
// ============================================

const COMPLIANCE_SKILL_MAP: Record<string, string[]> = {
  HIPAA: [
    "aicoe-hipaa-compliance",
    "hipaa-security-rule",
    "hipaa-privacy-rule",
    "phi-handling",
  ],
  "PCI-DSS": [
    "aicoe-pci-dss-compliance",
    "pci-dss-requirements",
    "cardholder-data-protection",
  ],
  GDPR: [
    "aicoe-gdpr-compliance",
    "data-protection",
    "consent-management",
  ],
  SOC2: [
    "aicoe-soc2-compliance",
    "trust-principles",
    "audit-logging",
  ],
  "ISO 27001": [
    "aicoe-iso27001",
    "information-security",
    "risk-management",
  ],
};

// ============================================
// COMPLIANCE LOADING
// ============================================

/**
 * Load compliance skills for detected standards
 */
export async function loadComplianceSkillsForStandards(
  ctx: any,
  standards: string[]
): Promise<Array<{ skillId: string; name: string; prompt: string; standard: string }>> {
  const skills: Array<{ skillId: string; name: string; prompt: string; standard: string }> = [];

  for (const standard of standards) {
    const skillNames = COMPLIANCE_SKILL_MAP[standard] || [];

    for (const skillName of skillNames) {
      // Query skill from registry
      const skill = await ctx.db
        .query("skills")
        .filter((q: any) => q.eq(q.field("name"), skillName))
        .filter((q: any) => q.eq(q.field("status"), "active"))
        .first();

      if (skill) {
        skills.push({
          skillId: skill._id,
          name: skill.name,
          prompt: skill.files?.skillMd || "",
          standard,
        });
      }
    }
  }

  return skills;
}

/**
 * Get compliance rules for a standard
 */
export async function getComplianceRules(
  ctx: any,
  standard: string
): Promise<string[]> {
  // Query knowledge blocks for compliance rules
  const blocks = await ctx.db
    .query("knowledgeBlocks")
    .filter((q: any) => q.eq(q.field("category"), "compliance"))
    .filter((q: any) => q.eq(q.field("domain"), standard))
    .collect();

  return blocks.map((b: any) => b.content);
}

/**
 * Check if a standard is supported
 */
export function isComplianceStandardSupported(standard: string): boolean {
  return standard in COMPLIANCE_SKILL_MAP;
}

/**
 * List all supported compliance standards
 */
export function listSupportedStandards(): string[] {
  return Object.keys(COMPLIANCE_SKILL_MAP);
}
