/**
 * @module skillsSystem/types
 * @description Type definitions for the Dynamic Skill System
 */

export interface Skill {
  id: string;
  name: string;
  description: string;
  domain: string;
  version: string;
  status: "active" | "deprecated" | "testing" | "draft";
  files: SkillFiles;
  metadata: SkillMetadata;
  dependencies: string[];  // Other skill IDs this depends on
  createdAt: number;
  updatedAt: number;
  publishedAt?: number;
}

export interface SkillFiles {
  skillMd: string;        // Agent instructions
  templateMd: string;     // Output template
  contractsYaml: string;  // Quality verification rules
  references: Record<string, string>; // Reference materials
}

export interface SkillMetadata {
  author: string;          // "system" | "auto-generated" | "user"
  domain: string;
  complianceStandards: string[];
  requiredAgents: string[];
  outputArtifactType: string;
  qualityScore?: number;   // 0-100, from testing
  usageCount: number;
  avgContractPassRate: number;
}

export interface SkillRegistryEntry {
  skillId: string;
  name: string;
  domain: string;
  version: string;
  status: Skill["status"];
  qualityScore: number;
  usageCount: number;
  dependencies: string[];
  tags: string[];
}

export interface SkillVersion {
  skillId: string;
  version: string;
  changelog: string;
  files: SkillFiles;
  status: "active" | "archived";
  createdAt: number;
  createdBy: string;
}

export interface TenantSkillPreference {
  tenantId: string;
  skillId: string;
  enabled: boolean;
  priority: "low" | "normal" | "high";
  customConfig?: Record<string, unknown>;
}
