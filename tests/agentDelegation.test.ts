/**
 * @module tests/agentDelegation.test
 * @description Tests for the Agent Delegation system
 */

import { describe, it, expect } from "vitest";
import {
  executeDelegation,
  executeParallelDelegations,
  buildDelegationContext,
} from "../convex/agents/delegation";
import type { DelegationRequest } from "../convex/agents/types";

describe("Agent Delegation", () => {
  describe("buildDelegationContext", () => {
    it("should build context for depth 0", () => {
      const request: DelegationRequest = {
        parentAgentId: "orchestrator",
        task: "Coordinate workflow",
        context: "Healthcare app project",
        depth: 0,
        workflowId: "wf-123",
      };

      const context = buildDelegationContext(request);

      expect(context.depth).toBe(0);
      expect(context.ownContext.task).toBe("Coordinate workflow");
      expect(context.tools.canDelegate).toBe(true);
      expect(context.tools.available).toContain("delegateToSubagent");
    });

    it("should build context for depth 1", () => {
      const request: DelegationRequest = {
        parentAgentId: "agent-06-architecture",
        task: "Research cloud providers",
        context: "Compare AWS vs GCP",
        depth: 1,
        workflowId: "wf-123",
      };

      const context = buildDelegationContext(request);

      expect(context.depth).toBe(1);
      expect(context.tools.canDelegate).toBe(true); // Can still delegate at depth 1
    });

    it("should build context for depth 2 (max)", () => {
      const request: DelegationRequest = {
        parentAgentId: "agent-06-sub-1",
        task: "Analyze AWS pricing",
        context: "Detailed cost comparison",
        depth: 2,
        workflowId: "wf-123",
      };

      const context = buildDelegationContext(request);

      expect(context.depth).toBe(2);
      expect(context.tools.canDelegate).toBe(false); // Cannot delegate at depth 2
      expect(context.tools.available).not.toContain("delegateToSubagent");
    });

    it("should inherit context from parent", () => {
      const parentContext = buildDelegationContext({
        parentAgentId: "orchestrator",
        task: "Build healthcare app",
        context: "HIPAA compliant patient portal",
        depth: 0,
        workflowId: "wf-123",
      });

      const childRequest: DelegationRequest = {
        parentAgentId: "agent-06",
        task: "Research compliance",
        context: "Find HIPAA rules",
        depth: 1,
        workflowId: "wf-123",
      };

      const childContext = buildDelegationContext(childRequest, parentContext);

      expect(childContext.inheritedContext.parentTask).toBe("Build healthcare app");
    });

    it("should generate unique delegation IDs", () => {
      const request: DelegationRequest = {
        parentAgentId: "agent-01",
        task: "Task 1",
        context: "Context 1",
        depth: 0,
        workflowId: "wf-123",
      };

      const ctx1 = buildDelegationContext(request);
      const ctx2 = buildDelegationContext({ ...request, task: "Task 2" });

      expect(ctx1.delegationId).not.toBe(ctx2.delegationId);
    });
  });

  describe("executeDelegation", () => {
    it("should execute a single delegation", async () => {
      const request: DelegationRequest = {
        parentAgentId: "orchestrator",
        task: "Research cloud providers",
        context: "Compare AWS vs GCP for healthcare",
        depth: 1,
        workflowId: "wf-123",
      };

      const result = await executeDelegation(request);

      expect(result.status).toBe("completed");
      expect(result.output).toBeDefined();
      expect(result.duration).toBeGreaterThanOrEqual(0);
    });

    it("should reject depth > 2", async () => {
      const request: DelegationRequest = {
        parentAgentId: "agent-06-sub-2",
        task: "Too deep",
        context: "This should fail",
        depth: 3 as any, // Invalid depth
        workflowId: "wf-123",
      };

      const result = await executeDelegation(request);

      expect(result.status).toBe("failed");
    });
  });

  describe("executeParallelDelegations", () => {
    it("should execute multiple delegations in parallel", async () => {
      const requests: DelegationRequest[] = [
        {
          parentAgentId: "agent-06",
          task: "Research AWS",
          context: "AWS pricing",
          depth: 1,
          workflowId: "wf-123",
        },
        {
          parentAgentId: "agent-06",
          task: "Research GCP",
          context: "GCP pricing",
          depth: 1,
          workflowId: "wf-123",
        },
      ];

      const results = await executeParallelDelegations(requests);

      expect(results.length).toBe(2);
      expect(results.every((r) => r.status === "completed")).toBe(true);
    });
  });
});
