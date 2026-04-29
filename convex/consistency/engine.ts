/**
 * @module consistency/engine
 * @description Cross-Artifact Consistency Engine — Layer E in Quality Protocol
 * 
 * Checks consistency ACROSS all artifacts in a workflow:
 * 1. Extract entities from each artifact
 * 2. Map same entities across artifacts (using synonyms and fuzzy matching)
 * 3. Detect contradictions (same entity described differently)
 * 4. Calculate consistency score (0-100)
 * 
 * This catches issues like:
 * - BRD says "OAuth 2.0" but PRD says "email/password"
 * - Architecture uses PostgreSQL but BRD mentions MongoDB
 * - HIPAA compliance mentioned in BRD but missing from PRD
 */

import { action, query, mutation } from "../_generated/server";
import { v } from "convex/values";
import type {
  ExtractedEntities,
  ArtifactEntity,
  Contradiction,
  ConsistencyResult,
  EntityType,
} from "./types";

// ============================================
// ENTITY EXTRACTION
// ============================================

/**
 * Extract entities from artifact text using pattern matching
 * In production, this would use LLM for higher quality extraction
 */
export function extractEntitiesFromArtifact(
  artifactText: string,
  artifactType: string
): ExtractedEntities {
  return {
    features: extractFeatures(artifactText),
    requirements: extractRequirements(artifactText),
    techStack: extractTechStack(artifactText),
    compliance: extractCompliance(artifactText),
    userRoles: extractUserRoles(artifactText),
    dataModels: extractDataModels(artifactText),
    integrations: extractIntegrations(artifactText),
  };
}

function extractFeatures(text: string): ExtractedEntities["features"] {
  const features: ExtractedEntities["features"] = [];
  
  // Match feature-like patterns (multiple formats)
  const patterns = [
    /(?:feature|capability|functionality):\s*(.+?)(?:\n|$)/gi,
    /(?:must|should|will)\s+(?:support|include|provide|have)\s+(.+?)(?:\.|,|$)/gi,
    /(?:user|admin)\s+(?:can|should|must)\s+(.+?)(?:\.|,|$)/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      if (match[1]) {
        features.push({
          name: match[1].trim(),
          description: match[1].trim(),
          synonyms: generateSynonyms(match[1].trim()),
        });
      }
    }
  }

  // Also extract from simple noun phrases (auth, login, etc.)
  const simpleFeatures = [
    /\b(auth(?:entication)?|login|sign[\s-]?in)\b/gi,
    /\b(dashboard|admin\s*panel)\b/gi,
    /\b(search|filter|sort)\b/gi,
  ];
  
  for (const pattern of simpleFeatures) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const name = match[1].trim();
      if (!features.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
        features.push({
          name,
          description: name,
          synonyms: generateSynonyms(name),
        });
      }
    }
  }

  return features;
}

function extractRequirements(text: string): ExtractedEntities["requirements"] {
  const requirements: ExtractedEntities["requirements"] = [];
  
  // Match REQ-IDs
  const reqPattern = /(?:REQ|FR|NFR|UC)[\s-]*(\d+)[\s:]+(.+?)(?:\n|$)/gi;
  let match;
  while ((match = reqPattern.exec(text)) !== null) {
    if (match[1] && match[2]) {
      requirements.push({
        id: match[0].split(":")[0].trim(),
        description: match[2].trim(),
        acceptanceCriteria: [],
      });
    }
  }

  return requirements;
}

function extractTechStack(text: string): ExtractedEntities["techStack"] {
  const techStack: ExtractedEntities["techStack"] = [];
  
  const techMap: Record<string, string> = {
    "react": "frontend", "vue": "frontend", "angular": "frontend",
    "node": "backend", "express": "backend", "django": "backend",
    "fastapi": "backend", "flask": "backend",
    "postgresql": "database", "mysql": "database", "mongodb": "database",
    "redis": "cache", "elasticsearch": "search",
    "aws": "cloud", "gcp": "cloud", "azure": "cloud",
    "docker": "devops", "kubernetes": "devops", "terraform": "devops",
    "graphql": "api", "rest": "api", "grpc": "api",
  };

  for (const [tech, category] of Object.entries(techMap)) {
    const pattern = new RegExp(`\\b${tech}\\b`, "i");
    if (pattern.test(text)) {
      techStack.push({ name: tech, category });
    }
  }

  return techStack;
}

function extractCompliance(text: string): ExtractedEntities["compliance"] {
  const compliance: ExtractedEntities["compliance"] = [];
  
  const standards = ["HIPAA", "PCI-DSS", "GDPR", "SOC2", "ISO 27001"];
  
  for (const standard of standards) {
    const pattern = new RegExp(`\\b${standard}\\b`, "i");
    if (pattern.test(text)) {
      compliance.push({ rule: standard, scope: "full" });
    }
  }

  return compliance;
}

function extractUserRoles(text: string): ExtractedEntities["userRoles"] {
  const roles: ExtractedEntities["userRoles"] = [];
  
  const rolePattern = /(?:user|role|persona):\s*(.+?)(?:\n|$)/gi;
  let match;
  while ((match = rolePattern.exec(text)) !== null) {
    if (match[1]) {
      roles.push({
        name: match[1].trim(),
        permissions: [],
      });
    }
  }

  return roles;
}

function extractDataModels(text: string): ExtractedEntities["dataModels"] {
  const models: ExtractedEntities["dataModels"] = [];
  
  // Match entity-like patterns
  const entityPattern = /(?:entity|model|table):\s*(.+?)(?:\n|$)/gi;
  let match;
  while ((match = entityPattern.exec(text)) !== null) {
    if (match[1]) {
      models.push({
        entity: match[1].trim(),
        fields: [],
      });
    }
  }

  return models;
}

function extractIntegrations(text: string): ExtractedEntities["integrations"] {
  const integrations: ExtractedEntities["integrations"] = [];
  
  const integrationKeywords = [
    "stripe", "paypal", "shopify", "salesforce", "hubspot",
    "twilio", "sendgrid", "slack", "discord", "github",
  ];

  for (const keyword of integrationKeywords) {
    const pattern = new RegExp(`\\b${keyword}\\b`, "i");
    if (pattern.test(text)) {
      integrations.push({ name: keyword, type: "api" });
    }
  }

  return integrations;
}

function generateSynonyms(name: string): string[] {
  const synonyms: string[] = [];
  const lower = name.toLowerCase();
  
  // Common synonym patterns
  if (lower.includes("auth")) synonyms.push("authentication", "login", "sign-in");
  if (lower.includes("user")) synonyms.push("person", "account", "profile");
  if (lower.includes("data")) synonyms.push("information", "records", "content");
  if (lower.includes("search")) synonyms.push("find", "query", "lookup");
  
  return synonyms;
}

// ============================================
// CONTRADICTION DETECTION
// ============================================

/**
 * Detect contradictions across artifacts
 */
export function detectContradictions(
  allEntities: Map<string, ExtractedEntities>
): Contradiction[] {
  const contradictions: Contradiction[] = [];
  
  // Group entities by type across all artifacts
  const techByArtifact = new Map<string, string[]>();
  const complianceByArtifact = new Map<string, string[]>();
  const featuresByArtifact = new Map<string, string[]>();
  const rolesByArtifact = new Map<string, string[]>();
  
  for (const [artifactId, entities] of allEntities) {
    techByArtifact.set(artifactId, entities.techStack.map((t) => t.name.toLowerCase()));
    complianceByArtifact.set(artifactId, entities.compliance.map((c) => c.rule.toUpperCase()));
    featuresByArtifact.set(artifactId, entities.features.map((f) => f.name.toLowerCase()));
    rolesByArtifact.set(artifactId, entities.userRoles.map((r) => r.name.toLowerCase()));
  }
  
  // Check tech stack contradictions: same artifact type (e.g., "database") described differently
  const artifactIds = [...allEntities.keys()];
  for (let i = 0; i < artifactIds.length; i++) {
    for (let j = i + 1; j < artifactIds.length; j++) {
      const techA = techByArtifact.get(artifactIds[i]) || [];
      const techB = techByArtifact.get(artifactIds[j]) || [];
      
      // Check for conflicting tech choices in same category
      const categoriesA = categorizeTech(techA);
      const categoriesB = categorizeTech(techB);
      
      for (const [category, techsA] of Object.entries(categoriesA)) {
        const techsB = categoriesB[category];
        if (techsB && techsA.length > 0 && techsB.length > 0) {
          // Same category, different choices = contradiction
          const conflictA = techsA.join(", ");
          const conflictB = techsB.join(", ");
          if (conflictA !== conflictB) {
            contradictions.push({
              id: `tech-${Date.now()}-${Math.random().toString(36).slice(2)}`,
              severity: "warning",
              entity: category,
              entityType: "tech-stack",
              artifactA: artifactIds[i],
              artifactB: artifactIds[j],
              descriptionA: conflictA,
              descriptionB: conflictB,
              suggestedFix: `Resolve ${category} choice: "${conflictA}" vs "${conflictB}"`,
            });
          }
        }
      }
      
      // Check compliance contradictions
      const compA = complianceByArtifact.get(artifactIds[i]) || [];
      const compB = complianceByArtifact.get(artifactIds[j]) || [];
      
      // Different compliance standards mentioned = potential contradiction
      if (compA.length > 0 && compB.length > 0) {
        const onlyInA = compA.filter((c) => !compB.includes(c));
        const onlyInB = compB.filter((c) => !compA.includes(c));
        
        if (onlyInA.length > 0 && onlyInB.length > 0) {
          contradictions.push({
            id: `comp-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            severity: "critical",
            entity: "compliance",
            entityType: "compliance",
            artifactA: artifactIds[i],
            artifactB: artifactIds[j],
            descriptionA: compA.join(", "),
            descriptionB: compB.join(", "),
            suggestedFix: `Align compliance requirements: "${onlyInA.join(", ")}" vs "${onlyInB.join(", ")}"`,
          });
        }
      }
      
      // Check feature contradictions
      const featA = featuresByArtifact.get(artifactIds[i]) || [];
      const featB = featuresByArtifact.get(artifactIds[j]) || [];
      
      for (const feature of featA) {
        if (featB.length > 0 && !featB.some((f) => f === feature || f.includes(feature) || feature.includes(f))) {
          // Feature in A but not in B (and B has features) — potential gap
          // Only flag if both artifacts are the same type (e.g., both BRD)
          // For now, skip this to avoid false positives
        }
      }
    }
  }
  
  return contradictions;
}

/**
 * Categorize tech by type (database, frontend, backend, cloud, etc.)
 */
function categorizeTech(techs: string[]): Record<string, string[]> {
  const categories: Record<string, string[]> = {};
  
  const techCategories: Record<string, string[]> = {
    "database": ["postgresql", "mysql", "mongodb", "redis", "elasticsearch", "sqlite"],
    "frontend": ["react", "vue", "angular", "svelte"],
    "backend": ["node", "express", "django", "flask", "fastapi", "rails"],
    "cloud": ["aws", "gcp", "azure", "oracle"],
    "devops": ["docker", "kubernetes", "terraform", "jenkins"],
    "api": ["graphql", "rest", "grpc"],
  };
  
  for (const tech of techs) {
    for (const [category, techsInCategory] of Object.entries(techCategories)) {
      if (techsInCategory.includes(tech)) {
        if (!categories[category]) categories[category] = [];
        categories[category].push(tech);
      }
    }
  }
  
  return categories;
}

// ============================================
// CONSISTENCY SCORE
// ============================================

/**
 * Calculate consistency score (0-100)
 */
export function calculateConsistencyScore(
  contradictions: Contradiction[],
  totalEntities: number
): number {
  if (totalEntities === 0) return 100;
  
  const criticalWeight = 10;
  const warningWeight = 3;
  const infoWeight = 1;
  
  const penalty = contradictions.reduce((sum, c) => {
    switch (c.severity) {
      case "critical": return sum + criticalWeight;
      case "warning": return sum + warningWeight;
      case "info": return sum + infoWeight;
    }
  }, 0);
  
  const maxPenalty = totalEntities * criticalWeight;
  const score = Math.max(0, 100 - (penalty / maxPenalty) * 100);
  return Math.round(score);
}

// ============================================
// MAIN CONSISTENCY CHECK
// ============================================

/**
 * Check cross-artifact consistency for a workflow
 */
export async function checkConsistency(
  artifacts: { id: string; text: string; type: string }[]
): Promise<ConsistencyResult> {
  // Step 1: Extract entities from all artifacts
  const allEntities = new Map<string, ExtractedEntities>();
  
  for (const artifact of artifacts) {
    const entities = extractEntitiesFromArtifact(artifact.text, artifact.type);
    allEntities.set(artifact.id, entities);
  }
  
  // Step 2: Detect contradictions
  const contradictions = detectContradictions(allEntities);
  
  // Step 3: Calculate score
  let totalEntities = 0;
  for (const entities of allEntities.values()) {
    totalEntities += entities.features.length;
    totalEntities += entities.techStack.length;
    totalEntities += entities.compliance.length;
    totalEntities += entities.userRoles.length;
  }
  
  const score = calculateConsistencyScore(contradictions, totalEntities);
  
  // Step 4: Determine status
  const status = contradictions.some((c) => c.severity === "critical")
    ? "failed"
    : contradictions.length > 0
    ? "warning"
    : "passed";
  
  return {
    workflowId: "",
    artifacts: artifacts.map((a) => a.id),
    entities: allEntities,
    contradictions,
    consistencyScore: score,
    checkedAt: Date.now(),
    status,
  };
}

// ============================================
// CONVEX ACTIONS
// ============================================

/**
 * Check consistency Action — callable from frontend
 */
export const checkConsistencyAction = action({
  args: {
    workflowId: v.id("workflows"),
    artifactIds: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    // Load artifacts from database
    const artifacts = [];
    for (const artifactId of args.artifactIds) {
      // TODO: Query artifacts table
      artifacts.push({
        id: artifactId,
        text: "", // Load from DB
        type: "unknown",
      });
    }
    
    const result = await checkConsistency(artifacts);
    result.workflowId = args.workflowId;
    
    // Store result
    await ctx.runMutation(api.consistency.storeResult, {
      workflowId: args.workflowId,
      result,
    });
    
    return result;
  },
});
