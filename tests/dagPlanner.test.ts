/**
 * @module tests/dagPlanner.test
 * @description Tests for the DAG Planner system
 */

import { describe, it, expect } from "vitest";
import { composeDAG } from "../convex/dagPlanner/planner";
import { classifyIntent } from "../convex/intentRouter";
import type { IntentClassification } from "../convex/intentRouter/types";

describe("DAG Planner", () => {
  describe("composeDAG", () => {
    it("should compose a software DAG", () => {
      const intent: IntentClassification = classifyIntent(
        "Build a SaaS project management tool with React and Node.js"
      );
      
      const { dag, gaps, rationale } = composeDAG(intent);
      
      expect(dag.nodes.length).toBeGreaterThan(0);
      expect(dag.batches.length).toBeGreaterThan(0);
      expect(rationale).toContain("software");
    });

    it("should compose a healthcare DAG with HIPAA agent", () => {
      const intent: IntentClassification = classifyIntent(
        "Build a HIPAA-compliant patient portal"
      );
      
      const { dag } = composeDAG(intent);
      
      // Should include HIPAA compliance agent
      const hipaaAgent = dag.nodes.find(
        (n) => n.agentId === "agent-07-hipaa"
      );
      expect(hipaaAgent).toBeDefined();
    });

    it("should organize nodes into parallel batches", () => {
      const intent: IntentClassification = classifyIntent(
        "Build a complete software platform"
      );
      
      const { dag } = composeDAG(intent);
      
      // Phase 1 should have only vision agent
      const phase1 = dag.batches.find((b) => b.phase === 1);
      expect(phase1).toBeDefined();
      expect(phase1!.nodeIds.length).toBe(1); // Only vision agent
      
      // Phase 2 should have use cases + personas (parallel)
      const phase2 = dag.batches.find((b) => b.phase === 2);
      expect(phase2).toBeDefined();
      expect(phase2!.nodeIds.length).toBeGreaterThanOrEqual(2);
    });

    it("should detect skill gaps", () => {
      const intent: IntentClassification = classifyIntent(
        "Build a HIPAA-compliant patient portal"
      );
      
      const { gaps } = composeDAG(intent, []); // No available skills
      
      // Should find gaps including HIPAA-related skills
      expect(gaps.length).toBeGreaterThan(0);
      const hipaaGap = gaps.find((g) => g.skillId.toLowerCase().includes("hipaa"));
      expect(hipaaGap).toBeDefined();
    });

    it("should calculate estimated costs", () => {
      const intent: IntentClassification = classifyIntent(
        "Build a software application"
      );
      
      const { dag } = composeDAG(intent);
      
      expect(dag.totalEstimatedCost).toBeGreaterThan(0);
      expect(dag.totalEstimatedDuration).toBeGreaterThan(0);
    });

    it("should handle marketing domain", () => {
      const intent: IntentClassification = classifyIntent(
        "Create a marketing campaign for our new product launch"
      );
      
      const { dag } = composeDAG(intent);
      
      expect(dag.nodes.length).toBeGreaterThan(0);
      // Marketing should have fewer agents than software
      expect(dag.nodes.length).toBeLessThan(20);
    });
  });
});
