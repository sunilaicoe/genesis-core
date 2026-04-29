/**
 * @module skillsSystem
 * @description Dynamic Skill System — runtime skill loading, registry, compliance, tenant, deps, versions
 * 
 * Skills are NOT hardcoded to agents. They are loaded at runtime based on:
 * - Domain (healthcare → HIPAA skill)
 * - Compliance requirements (PCI-DSS → PCI-DSS skill)
 * - User preferences (AWS → AWS architecture skill)
 * - Gap detection (high-demand gaps → auto-created skills)
 * 
 * Architecture:
 * ```
 * Skill Registry (all available skills)
 *       ↓
 * Skill Loader (selects skills for agent)
 *   ├── Base Skills (always loaded)
 *   ├── Domain Skills (by domain)
 *   ├── Compliance Skills (by regulatory standard)
 *   ├── Tenant Skills (user preferences)
 *   └── Auto-Created Skills (from flywheel)
 *       ↓
 * Dependency Resolver (topological sort)
 *       ↓
 * Version Manager (reproducibility)
 * ```
 */

export { loadSkillsForAgent, loadSkillsForAgentQuery } from "./loader";
export {
  listSkills,
  getSkill,
  searchSkills,
  registerSkill,
  updateSkillStatus,
  updateQualityScore,
  incrementUsage,
} from "./registry";
export {
  loadComplianceSkillsForStandards,
  getComplianceRules,
  isComplianceStandardSupported,
  listSupportedStandards,
} from "./compliance";
export {
  getTenantPreferences,
  setTenantSkillPreference,
  resetTenantPreferences,
} from "./tenant";
export {
  resolveDependencies,
  wouldCreateCycle,
  getDependencyTree,
} from "./dependencies";
export {
  createSkillVersion,
  getSkillVersions,
  getActiveVersion,
  rollbackSkillVersion,
} from "./versions";
export type {
  Skill,
  SkillFiles,
  SkillMetadata,
  SkillRegistryEntry,
  SkillVersion,
  TenantSkillPreference,
} from "./types";
