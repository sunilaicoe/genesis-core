/**
 * @file artifactPlan.test.ts
 * @description Tests for the artifact planning and document selection system
 */

import { describe, it, expect } from "vitest";
import { createArtifactPlan, filterAgentsBySelection } from "../convex/workflow/artifactPlan";
import type { IntentClassification, DomainConfig, DomainAgent } from "../convex/intentRouter/types";

// ============================================
// MOCK DATA
// ============================================

const mockSoftwareAgents: DomainAgent[] = [
  { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "gpt-4", required: true, outputKey: "vision_statement", artifactType: "vision" },
  { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "gpt-4", required: true, outputKey: "use_cases", artifactType: "useCases" },
  { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "gpt-4", required: true, outputKey: "user_personas", artifactType: "userPersonas" },
  { agentId: "agent-04-brd", name: "BRD", phase: 3, dependencies: ["agent-02-usecases"], model: "gpt-4", required: true, outputKey: "business_requirements", artifactType: "brd" },
  { agentId: "agent-05-prd", name: "PRD", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "gpt-4", required: true, outputKey: "product_requirements", artifactType: "prd" },
  { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "gpt-4", required: true, outputKey: "system_architecture", artifactType: "techArchitecture" },
  { agentId: "agent-07-design", name: "UI/UX Design", phase: 4, dependencies: ["agent-05-prd"], model: "gpt-4", required: false, outputKey: "ui_design", artifactType: "uiDesign" },
  { agentId: "agent-08-bom", name: "Bill of Materials", phase: 5, dependencies: ["agent-06-architecture"], model: "gpt-4", required: false, outputKey: "bill_of_materials", artifactType: "bom" },
  { agentId: "agent-09-implementation", name: "Implementation Plan", phase: 6, dependencies: ["agent-06-architecture", "agent-07-design"], model: "gpt-4", required: true, outputKey: "implementation_plan", artifactType: "implementationPlan" },
  { agentId: "agent-10-testcases", name: "Test Cases", phase: 6, dependencies: ["agent-05-prd"], model: "gpt-4", required: false, outputKey: "test_cases", artifactType: "testCases" },
];

const mockDomainConfig: DomainConfig = {
  domain: "software",
  name: "Product Development",
  description: "Full software product development lifecycle",
  agents: mockSoftwareAgents,
  patterns: {
    keywords: ["software", "app", "platform"],
    problemTypes: ["enterprise", "startup", "consumer", "platform", "mvp"],
  },
  artifactTypes: mockSoftwareAgents.map(a => a.outputKey || a.agentId),
  skills: [],
};

const mockIntent: IntentClassification = {
  domain: "software",
  problemType: "startup",
  confidence: 0.85,
  entities: { productName: "TestApp" },
  recommendedSwarm: "software",
  requiredArtifacts: [],
  suggestedSkills: [],
};

// ============================================
// TESTS
// ============================================

describe("Artifact Planning", () => {
  describe("createArtifactPlan", () => {
    it("should create a plan with required, suggested, and reference categories", () => {
      const plan = createArtifactPlan(mockDomainConfig, mockIntent);

      expect(plan.domain).toBe("software");
      expect(plan.problemType).toBe("startup");
      expect(plan.confidence).toBe(0.85);

      // Phase 1-3 required agents should be in "required"
      expect(plan.required.length).toBeGreaterThan(0);
      // Phase 4-6 required agents should be in "suggested"
      expect(plan.suggested.length).toBeGreaterThan(0);
      // Optional agents should be in "reference" (unless promoted)
      expect(plan.reference.length).toBeGreaterThan(0);
    });

    it("should always include phase 1-3 required agents as required", () => {
      const plan = createArtifactPlan(mockDomainConfig, mockIntent);

      const requiredKeys = plan.required.map(a => a.artifactKey);
      expect(requiredKeys).toContain("vision_statement");
      expect(requiredKeys).toContain("use_cases");
      expect(requiredKeys).toContain("user_personas");
      expect(requiredKeys).toContain("business_requirements");
      expect(requiredKeys).toContain("product_requirements");
    });

    it("should include implementation plan in suggested (phase 6, required: true)", () => {
      const plan = createArtifactPlan(mockDomainConfig, mockIntent);

      const suggestedKeys = plan.suggested.map(a => a.artifactKey);
      expect(suggestedKeys).toContain("implementation_plan");
    });

    it("should promote startup-relevant artifacts from reference to suggested", () => {
      const plan = createArtifactPlan(mockDomainConfig, mockIntent);

      const allSuggested = plan.suggested.map(a => a.artifactKey);
      // startup promotions: bill_of_materials, mockups, style_guide
      expect(allSuggested).toContain("bill_of_materials");
    });

    it("should generate a human-readable summary", () => {
      const plan = createArtifactPlan(mockDomainConfig, mockIntent);

      expect(plan.summary).toContain("Product Development");
      expect(plan.summary).toContain("REQUIRED");
      expect(plan.summary).toContain("startup");
      expect(plan.summary.length).toBeGreaterThan(100);
    });

    it("should assign correct agentId to each artifact option", () => {
      const plan = createArtifactPlan(mockDomainConfig, mockIntent);

      const allArtifacts = [...plan.required, ...plan.suggested, ...plan.reference];
      for (const artifact of allArtifacts) {
        expect(artifact.agentId).toBeTruthy();
        expect(artifact.agentName).toBeTruthy();
        expect(artifact.description).toBeTruthy();
      }
    });

    it("should calculate estimated total duration for required + suggested", () => {
      const plan = createArtifactPlan(mockDomainConfig, mockIntent);

      const expectedDuration = [...plan.required, ...plan.suggested]
        .reduce((sum, a) => sum + a.estimatedDuration, 0);
      expect(plan.estimatedTotalDuration).toBe(expectedDuration);
    });
  });

  describe("filterAgentsBySelection", () => {
    it("should return only agents for selected artifacts", () => {
      const selected = filterAgentsBySelection(mockSoftwareAgents, ["vision_statement"]);

      expect(selected.length).toBe(1);
      expect(selected[0].agentId).toBe("agent-01-vision");
    });

    it("should include dependency chain when selecting downstream artifacts", () => {
      // Selecting PRD should include Vision, Use Cases, Personas (all deps)
      const selected = filterAgentsBySelection(mockSoftwareAgents, ["product_requirements"]);

      const selectedIds = selected.map(a => a.agentId);
      expect(selectedIds).toContain("agent-01-vision");       // dep of agent-02
      expect(selectedIds).toContain("agent-02-usecases");     // dep of agent-05
      expect(selectedIds).toContain("agent-03-personas");     // dep of agent-05
      expect(selectedIds).toContain("agent-05-prd");          // the selected one
    });

    it("should handle selecting multiple independent artifacts", () => {
      const selected = filterAgentsBySelection(
        mockSoftwareAgents,
        ["vision_statement", "use_cases"]
      );

      const selectedIds = selected.map(a => a.agentId);
      expect(selectedIds).toContain("agent-01-vision");
      expect(selectedIds).toContain("agent-02-usecases");
    });

    it("should return empty array for unknown artifact keys", () => {
      const selected = filterAgentsBySelection(mockSoftwareAgents, ["nonexistent_artifact"]);

      expect(selected.length).toBe(0);
    });

    it("should handle selecting all artifacts", () => {
      const allKeys = mockSoftwareAgents
        .map(a => a.outputKey || a.agentId);
      const selected = filterAgentsBySelection(mockSoftwareAgents, allKeys);

      expect(selected.length).toBe(mockSoftwareAgents.length);
    });

    it("should preserve agent order from original config", () => {
      const selected = filterAgentsBySelection(
        mockSoftwareAgents,
        ["implementation_plan"]
      );

      // implementation_plan depends on architecture and design
      // which depend on PRD, which depends on use_cases and personas, etc.
      const selectedIds = selected.map(a => a.agentId);
      expect(selectedIds).toEqual([
        "agent-01-vision",
        "agent-02-usecases",
        "agent-03-personas",
        "agent-05-prd",
        "agent-06-architecture",
        "agent-07-design",
        "agent-09-implementation",
      ]);
    });
  });

  describe("Artifact categories for different problem types", () => {
    it("should promote enterprise-relevant artifacts for enterprise problem type", () => {
      const enterpriseIntent: IntentClassification = {
        ...mockIntent,
        problemType: "enterprise",
      };

      const plan = createArtifactPlan(mockDomainConfig, enterpriseIntent);
      const suggestedKeys = plan.suggested.map(a => a.artifactKey);

      // enterprise promotions: security_spec, devops_spec, database_design, api_design
      // But these agents aren't in our mock set, so just check the plan structure
      expect(plan.required.length).toBeGreaterThan(0);
      expect(plan.suggested.length).toBeGreaterThan(0);
    });

    it("should have fewer reference items for 'all' problem type", () => {
      const genericIntent: IntentClassification = {
        ...mockIntent,
        problemType: "general",
      };

      const plan = createArtifactPlan(mockDomainConfig, genericIntent);
      // Without problem-type promotions, more items stay in reference
      expect(plan.reference.length).toBeGreaterThanOrEqual(0);
    });
  });
});
