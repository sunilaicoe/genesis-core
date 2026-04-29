/**
 * @module tests/modelRouter.test
 * @description Tests for the Multi-Model Orchestration system
 */

import { describe, it, expect } from "vitest";
import {
  selectModelForAgent,
  getModelWithFailover,
  calculateWorkflowCost,
  MODELS,
} from "../convex/models/router";

describe("Model Router", () => {
  describe("selectModelForAgent", () => {
    it("should select flash model for intent router", () => {
      const model = selectModelForAgent("intent-router");
      expect(model.tier).toBe("flash");
      expect(model.id).toBe("google/gemini-2.0-flash");
    });

    it("should select premium model for architecture", () => {
      const model = selectModelForAgent("agent-06-architecture");
      expect(model.tier).toBe("premium");
      expect(model.id).toBe("anthropic/claude-sonnet-4");
    });

    it("should select local model for HIPAA compliance", () => {
      const model = selectModelForAgent("agent-07-hipaa");
      expect(model.tier).toBe("local");
      expect(model.costPer1kInput).toBe(0);
    });

    it("should fallback to pro model for unknown agent", () => {
      const model = selectModelForAgent("unknown-agent", "medium");
      expect(model.tier).toBe("pro");
    });

    it("should select flash model for simple tasks", () => {
      const model = selectModelForAgent("unknown-agent", "simple");
      expect(model.tier).toBe("flash");
    });

    it("should select premium model for complex tasks", () => {
      const model = selectModelForAgent("unknown-agent", "complex");
      expect(model.tier).toBe("premium");
    });

    it("should respect budget constraints", () => {
      const model = selectModelForAgent("agent-06-architecture", "medium", 0.001);
      // Should downgrade from premium to stay within budget
      expect(model.costPer1kInput + model.costPer1kOutput).toBeLessThan(0.01);
    });
  });

  describe("getModelWithFailover", () => {
    it("should return primary and fallback models", () => {
      const { primary, fallback } = getModelWithFailover("agent-06-architecture");

      expect(primary.id).not.toBe(fallback.id);
      expect(primary.capabilities.length).toBeGreaterThan(0);
      expect(fallback.capabilities.length).toBeGreaterThan(0);
    });
  });

  describe("calculateWorkflowCost", () => {
    it("should calculate cost for a workflow", () => {
      const { totalCost, breakdown } = calculateWorkflowCost(
        ["intent-router", "agent-01-vision", "agent-06-architecture"],
        "medium"
      );

      expect(totalCost).toBeGreaterThan(0);
      expect(breakdown.length).toBe(3);
      expect(breakdown.every((b) => b.cost >= 0)).toBe(true);
    });

    it("should show cheaper costs for simple workflows", () => {
      const simple = calculateWorkflowCost(["intent-router"], "simple");
      const complex = calculateWorkflowCost(["intent-router"], "complex");

      expect(simple.totalCost).toBeLessThan(complex.totalCost);
    });
  });

  describe("MODELS", () => {
    it("should have all tier models defined", () => {
      expect(MODELS["gemini-flash"]).toBeDefined();
      expect(MODELS["gemini-pro"]).toBeDefined();
      expect(MODELS["claude-sonnet"]).toBeDefined();
      expect(MODELS["llama-local"]).toBeDefined();
    });

    it("should have correct cost ordering (flash < pro < premium)", () => {
      const flash = MODELS["gemini-flash"];
      const pro = MODELS["gemini-pro"];
      const premium = MODELS["claude-sonnet"];

      expect(flash.costPer1kInput).toBeLessThan(pro.costPer1kInput);
      expect(pro.costPer1kInput).toBeLessThan(premium.costPer1kInput);
    });

    it("should have local model with zero cost", () => {
      const local = MODELS["llama-local"];
      expect(local.costPer1kInput).toBe(0);
      expect(local.costPer1kOutput).toBe(0);
    });
  });
});
