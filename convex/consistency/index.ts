/**
 * @module consistency
 * @description Cross-Artifact Consistency Engine — Layer E in Quality Protocol
 * 
 * Checks consistency ACROSS all artifacts in a workflow:
 * - Extracts entities from each artifact (features, tech stack, compliance, etc.)
 * - Maps same entities across artifacts (using synonyms and fuzzy matching)
 * - Detects contradictions (same entity described differently)
 * - Calculates consistency score (0-100)
 * 
 * This catches issues like:
 * - BRD says "OAuth 2.0" but PRD says "email/password"
 * - Architecture uses PostgreSQL but BRD mentions MongoDB
 * - HIPAA compliance mentioned in BRD but missing from PRD
 * 
 * Usage:
 * ```typescript
 * import { checkConsistency, extractEntitiesFromArtifact } from "./consistency";
 * 
 * const result = await checkConsistency([
 *   { id: "brd-1", text: brdContent, type: "brd" },
 *   { id: "prd-1", text: prdContent, type: "prd" },
 *   { id: "arch-1", text: archContent, type: "architecture" },
 * ]);
 * 
 * if (result.consistencyScore < 70) {
 *   console.log("Contradictions found:", result.contradictions);
 * }
 * ```
 */

export {
  checkConsistency,
  checkConsistencyAction,
  extractEntitiesFromArtifact,
  detectContradictions,
  calculateConsistencyScore,
} from "./engine";
export type {
  ExtractedEntities,
  Contradiction,
  ConsistencyResult,
  EntityType,
  ArtifactEntity,
} from "./types";
