/**
 * @module skillsSystem/dependencies
 * @description Skill Dependency Resolution — resolve skill A requires skill B
 * 
 * Skills can declare dependencies on other skills:
 * - hipaa-compliance requires phi-handling
 * - architecture-diagram requires style-guide
 * - test-case-generation requires business-requirements
 * 
 * The dependency resolver:
 * 1. Reads skill dependencies
 * 2. Topologically sorts them
 * 3. Loads in correct order
 * 4. Detects circular dependencies
 */

// ============================================
// DEPENDENCY RESOLUTION
// ============================================

interface SkillWithDeps {
  skillId: string;
  name: string;
  dependencies: string[];
}

/**
 * Resolve skill dependencies and return ordered list
 */
export function resolveDependencies(
  skills: SkillWithDeps[],
  availableSkillIds: string[]
): { ordered: string[]; missing: string[]; circular: string[] } {
  const ordered: string[] = [];
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const missing: string[] = [];
  const circular: string[] = [];

  const skillMap = new Map(skills.map((s) => [s.name, s]));

  function visit(skillName: string) {
    if (visited.has(skillName)) return;
    if (visiting.has(skillName)) {
      circular.push(skillName);
      return;
    }

    const skill = skillMap.get(skillName);
    if (!skill) {
      if (!availableSkillIds.includes(skillName)) {
        missing.push(skillName);
      }
      return;
    }

    visiting.add(skillName);

    // Visit dependencies first
    for (const dep of skill.dependencies) {
      visit(dep);
    }

    visiting.delete(skillName);
    visited.add(skillName);
    ordered.push(skill.skillId);
  }

  // Visit all skills
  for (const skill of skills) {
    visit(skill.name);
  }

  return { ordered, missing, circular };
}

/**
 * Check if adding a skill would create a circular dependency
 */
export function wouldCreateCycle(
  existingSkills: SkillWithDeps[],
  newSkill: SkillWithDeps
): boolean {
  const allSkills = [...existingSkills, newSkill];
  const { circular } = resolveDependencies(allSkills, allSkills.map((s) => s.skillId));
  return circular.length > 0;
}

/**
 * Get dependency tree for a skill (all transitive dependencies)
 */
export function getDependencyTree(
  skill: SkillWithDeps,
  allSkills: Map<string, SkillWithDeps>
): string[] {
  const tree: string[] = [];
  const visited = new Set<string>();

  function traverse(skillName: string) {
    if (visited.has(skillName)) return;
    visited.add(skillName);

    const s = allSkills.get(skillName);
    if (!s) return;

    for (const dep of s.dependencies) {
      traverse(dep);
      if (!tree.includes(dep)) {
        tree.push(dep);
      }
    }
  }

  traverse(skill.name);
  return tree;
}
