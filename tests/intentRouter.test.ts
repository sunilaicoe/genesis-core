/**
 * @module tests/intentRouter.test
 * @description Tests for the Intent Router system
 */

import { describe, it, expect } from "vitest";
import {
  classifyIntent,
  classifyDomainRegex,
  classifyProblemType,
  extractEntities,
} from "../convex/intentRouter";

describe("Intent Router", () => {
  describe("classifyDomainRegex", () => {
    it("should detect software domain", () => {
      const result = classifyDomainRegex(
        "Build a web application with React and Node.js"
      );
      expect(result.domain).toBe("software");
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it("should detect healthcare domain", () => {
      const result = classifyDomainRegex(
        "Build a HIPAA-compliant patient portal for a hospital"
      );
      expect(result.domain).toBe("healthcare");
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it("should detect fintech domain", () => {
      const result = classifyDomainRegex(
        "Create a PCI-DSS compliant payment processing platform"
      );
      expect(result.domain).toBe("fintech");
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it("should detect marketing domain", () => {
      const result = classifyDomainRegex(
        "Develop a comprehensive marketing strategy with content marketing, social media campaign, and brand awareness for our SaaS product"
      );
      expect(result.domain).toBe("marketing");
      expect(result.confidence).toBeGreaterThan(0.3);
    });

    it("should detect legal domain", () => {
      const result = classifyDomainRegex(
        "Review this contract for compliance with GDPR regulations"
      );
      expect(result.domain).toBe("legal");
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it("should detect research domain", () => {
      const result = classifyDomainRegex(
        "Conduct a literature review on AI agent architectures"
      );
      expect(result.domain).toBe("research");
      expect(result.confidence).toBeGreaterThan(0.5);
    });
  });

  describe("classifyProblemType", () => {
    it("should detect strategy", () => {
      expect(classifyProblemType("What's our vision for the product?")).toBe("strategy");
    });

    it("should detect documentation", () => {
      expect(classifyProblemType("Write a PRD for the new feature")).toBe("documentation");
    });

    it("should detect implementation", () => {
      expect(classifyProblemType("Build the authentication system")).toBe("implementation");
    });

    it("should detect research", () => {
      expect(classifyProblemType("Research the best database for this use case")).toBe("research");
    });

    it("should detect analysis", () => {
      expect(classifyProblemType("Analyze the current market trends")).toBe("analysis");
    });
  });

  describe("extractEntities", () => {
    it("should extract compliance requirements", () => {
      const entities = extractEntities(
        "Build a HIPAA-compliant healthcare app with PCI-DSS payment processing"
      );
      expect(entities.compliance).toContain("HIPAA");
      expect(entities.compliance).toContain("PCI-DSS");
    });

    it("should extract cloud provider", () => {
      const entities = extractEntities(
        "Deploy this application on AWS with Terraform"
      );
      expect(entities.cloudProvider).toBe("aws");
    });

    it("should extract tech stack", () => {
      const entities = extractEntities(
        "Build a React frontend with Node.js backend and PostgreSQL database"
      );
      expect(entities.techStack).toContain("react");
      expect(entities.techStack).toContain("node");
      expect(entities.techStack).toContain("postgresql");
    });

    it("should extract product name", () => {
      const entities = extractEntities(
        "Build a patient portal for healthcare"
      );
      expect(entities.productName).toBeDefined();
    });
  });

  describe("classifyIntent (full)", () => {
    it("should classify healthcare intent with HIPAA", () => {
      const intent = classifyIntent(
        "Build a HIPAA-compliant patient portal using React and PostgreSQL on AWS"
      );
      expect(intent.domain).toBe("healthcare");
      expect(intent.entities.compliance).toContain("HIPAA");
      expect(intent.entities.cloudProvider).toBe("aws");
      expect(intent.entities.techStack).toContain("react");
      expect(intent.entities.techStack).toContain("postgresql");
      expect(intent.confidence).toBeGreaterThan(0.5);
    });

    it("should classify software intent", () => {
      const intent = classifyIntent(
        "Create a SaaS platform for project management with React and Node.js"
      );
      expect(intent.domain).toBe("software");
      expect(intent.entities.techStack).toContain("react");
      expect(intent.entities.techStack).toContain("node");
    });
  });
});
