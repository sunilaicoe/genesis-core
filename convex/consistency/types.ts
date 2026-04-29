/**
 * @module consistency/types
 * @description Type definitions for the Cross-Artifact Consistency Engine
 * 
 * Layer E in the Quality Protocol — checks consistency ACROSS all artifacts
 * in a workflow, not just within a single artifact.
 */

/** Entity extracted from an artifact */
export interface ArtifactEntity {
  id: string;
  name: string;
  description: string;
  type: EntityType;
  sourceArtifact: string;
  synonyms: string[];
  metadata: Record<string, unknown>;
}

/** Types of entities we track */
export type EntityType =
  | "feature"
  | "requirement"
  | "tech-stack"
  | "compliance"
  | "user-role"
  | "data-model"
  | "integration";

/** Full entity extraction result from an artifact */
export interface ExtractedEntities {
  features: FeatureEntity[];
  requirements: RequirementEntity[];
  techStack: TechEntity[];
  compliance: ComplianceEntity[];
  userRoles: RoleEntity[];
  dataModels: DataEntity[];
  integrations: IntegrationEntity[];
}

export interface FeatureEntity {
  name: string;
  description: string;
  synonyms: string[];
}

export interface RequirementEntity {
  id: string;
  description: string;
  acceptanceCriteria: string[];
}

export interface TechEntity {
  name: string;
  category: string; // "database", "framework", "cloud", etc.
}

export interface ComplianceEntity {
  rule: string;
  scope: string;
}

export interface RoleEntity {
  name: string;
  permissions: string[];
}

export interface DataEntity {
  entity: string;
  fields: string[];
}

export interface IntegrationEntity {
  name: string;
  type: string;
}

/** A contradiction between artifacts */
export interface Contradiction {
  id: string;
  severity: "critical" | "warning" | "info";
  entity: string;
  entityType: EntityType;
  artifactA: string;
  artifactB: string;
  descriptionA: string;
  descriptionB: string;
  suggestedFix: string;
}

/** Consistency check result */
export interface ConsistencyResult {
  workflowId: string;
  artifacts: string[];
  entities: Map<string, ArtifactEntity[]>;
  contradictions: Contradiction[];
  consistencyScore: number; // 0-100
  checkedAt: number;
  status: "pending" | "running" | "passed" | "failed" | "warning";
}
