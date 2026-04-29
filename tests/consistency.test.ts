/**
 * @module tests/consistency.test
 * @description Tests for the Cross-Artifact Consistency Engine
 */

import { describe, it, expect } from "vitest";
import {
  extractEntitiesFromArtifact,
  detectContradictions,
  calculateConsistencyScore,
  checkConsistency,
} from "../convex/consistency";

describe("Consistency Engine", () => {
  describe("extractEntitiesFromArtifact", () => {
    it("should extract features", () => {
      const entities = extractEntitiesFromArtifact(
        "Feature: User Authentication\nFeature: Dashboard\nMust support login with OAuth",
        "brd"
      );
      expect(entities.features.length).toBeGreaterThan(0);
    });

    it("should extract tech stack", () => {
      const entities = extractEntitiesFromArtifact(
        "Technology: React frontend, Node.js backend, PostgreSQL database, AWS cloud",
        "architecture"
      );
      expect(entities.techStack.length).toBeGreaterThan(0);
      expect(entities.techStack.some((t) => t.name === "react")).toBe(true);
      expect(entities.techStack.some((t) => t.name === "postgresql")).toBe(true);
    });

    it("should extract compliance", () => {
      const entities = extractEntitiesFromArtifact(
        "This system must comply with HIPAA and GDPR regulations",
        "brd"
      );
      expect(entities.compliance.length).toBeGreaterThan(0);
      expect(entities.compliance.some((c) => c.rule === "HIPAA")).toBe(true);
    });
  });

  describe("detectContradictions", () => {
    it("should detect tech stack contradictions", () => {
      const allEntities = new Map([
        ["brd-1", extractEntitiesFromArtifact("Using PostgreSQL for data storage", "brd")],
        ["prd-1", extractEntitiesFromArtifact("Using MongoDB for data storage", "prd")],
      ]);
      
      const contradictions = detectContradictions(allEntities);
      
      // Should find contradiction between PostgreSQL and MongoDB
      expect(contradictions.length).toBeGreaterThan(0);
      expect(contradictions.some((c) => c.entity === "database")).toBe(true);
    });

    it("should not flag consistent artifacts", () => {
      const allEntities = new Map([
        ["brd-1", extractEntitiesFromArtifact("Using PostgreSQL for data storage", "brd")],
        ["prd-1", extractEntitiesFromArtifact("Using PostgreSQL for data storage", "prd")],
      ]);
      
      const contradictions = detectContradictions(allEntities);
      
      // No contradictions when artifacts are consistent
      expect(contradictions.length).toBe(0);
    });

    it("should detect compliance contradictions", () => {
      const allEntities = new Map([
        ["brd-1", extractEntitiesFromArtifact("Must comply with HIPAA", "brd")],
        ["prd-1", extractEntitiesFromArtifact("Must comply with GDPR only", "prd")],
      ]);
      
      const contradictions = detectContradictions(allEntities);
      
      // Should find contradiction between HIPAA and GDPR
      expect(contradictions.length).toBeGreaterThan(0);
    });
  });

  describe("calculateConsistencyScore", () => {
    it("should return 100 for no contradictions", () => {
      const score = calculateConsistencyScore([], 10);
      expect(score).toBe(100);
    });

    it("should reduce score for critical contradictions", () => {
      const score = calculateConsistencyScore(
        [
          {
            id: "1",
            severity: "critical",
            entity: "auth",
            entityType: "feature",
            artifactA: "brd",
            artifactB: "prd",
            descriptionA: "OAuth",
            descriptionB: "email/password",
            suggestedFix: "resolve",
          },
        ],
        10
      );
      expect(score).toBeLessThan(100);
    });

    it("should reduce score more for multiple contradictions", () => {
      const scoreOne = calculateConsistencyScore(
        [{ id: "1", severity: "critical", entity: "a", entityType: "feature", artifactA: "x", artifactB: "y", descriptionA: "1", descriptionB: "2", suggestedFix: "fix" }],
        10
      );
      const scoreMany = calculateConsistencyScore(
        [
          { id: "1", severity: "critical", entity: "a", entityType: "feature", artifactA: "x", artifactB: "y", descriptionA: "1", descriptionB: "2", suggestedFix: "fix" },
          { id: "2", severity: "critical", entity: "b", entityType: "feature", artifactA: "x", artifactB: "y", descriptionA: "3", descriptionB: "4", suggestedFix: "fix" },
          { id: "3", severity: "critical", entity: "c", entityType: "feature", artifactA: "x", artifactB: "y", descriptionA: "5", descriptionB: "6", suggestedFix: "fix" },
        ],
        10
      );
      expect(scoreMany).toBeLessThan(scoreOne);
    });
  });

  describe("checkConsistency (full)", () => {
    it("should check consistency of consistent artifacts", async () => {
      const result = await checkConsistency([
        { id: "brd-1", text: "Using React and PostgreSQL", type: "brd" },
        { id: "prd-1", text: "Built with React and PostgreSQL", type: "prd" },
      ]);
      
      expect(result.consistencyScore).toBe(100);
      expect(result.contradictions.length).toBe(0);
      expect(result.status).toBe("passed");
    });

    it("should check consistency of contradictory artifacts", async () => {
      const result = await checkConsistency([
        { id: "brd-1", text: "Using PostgreSQL for database", type: "brd" },
        { id: "prd-1", text: "Using MongoDB for database", type: "prd" },
      ]);
      
      expect(result.consistencyScore).toBeLessThan(100);
      expect(result.contradictions.length).toBeGreaterThan(0);
      expect(result.status).not.toBe("passed");
    });
  });
});
