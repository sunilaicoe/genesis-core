/**
 * Contract Definition: Use Cases Agent
 * Genesis Core — Contract-Gated Quality Protocol
 *
 * Agent ID: agent-03 (Use Cases)
 * Pipeline Position: Foundation → Strategy & Core
 * Dependencies: Vision & Strategy (agent-01), User Personas (agent-02)
 */

import type { ContractDefinition } from "../types";

export const useCasesContract: ContractDefinition = {
  agentId: "agent-03",
  agentName: "Use Cases",

  mustAddress: [
    {
      reqId: "REQ-UC-PRIMARY",
      description: "At least 3 primary use cases with clear actors",
      keywords: [
        "use case", "actor", "user", "primary", "main", "core",
        "scenario", "happy path",
      ],
      minMatches: 3,
    },
    {
      reqId: "REQ-UC-FLOW",
      description: "Step-by-step flow for each use case",
      keywords: [
        "step", "flow", "sequence", "action", "trigger", "precondition",
        "postcondition", "alternative",
      ],
      minMatches: 3,
    },
    {
      reqId: "REQ-UC-EDGE",
      description: "Edge cases and error scenarios",
      keywords: [
        "edge case", "error", "exception", "failure", "invalid",
        "boundary", "limit", "timeout",
      ],
      minMatches: 2,
    },
    {
      reqId: "REQ-UC-PRIORITIES",
      description: "Priority ranking for use cases",
      keywords: [
        "priority", "p0", "p1", "p2", "must have", "should have",
        "nice to have", "critical", "important",
      ],
      minMatches: 2,
    },
    {
      reqId: "REQ-UC-PERSONA-REF",
      description: "References to user personas (cross-ref)",
      keywords: ["persona", "user type", "actor", "profile"],
      minMatches: 1,
    },
  ],

  structure: {
    mustHaveSections: [
      "Primary Use Cases",
      "Edge Cases",
      "Priority",
    ],
    minSections: 3,
    maxSections: 15,
    minWords: 500,
    maxWords: 6000,
  },

  crossReferences: [
    {
      reqId: "REQ-UC-PERSONA-REF",
      upstreamAgentId: "agent-02",
      upstreamField: "personas",
      description: "Use cases must reference user personas from agent-02",
    },
    {
      reqId: "REQ-UC-VISION-REF",
      upstreamAgentId: "agent-01",
      upstreamField: "vision_statement",
      description: "Use cases must align with product vision from agent-01",
    },
  ],

  styleChecks: [
    {
      name: "no_placeholder_text",
      description: "No placeholder text like [TBD], [TODO], FIXME",
      validate: (output: string) => {
        const placeholders = ["[tbd]", "[todo]", "fixme", "[insert", "[your"];
        const found = placeholders.filter((p) =>
          output.toLowerCase().includes(p)
        );
        return {
          passed: found.length === 0,
          detail:
            found.length === 0
              ? "No placeholder text found"
              : `Found placeholder text: ${found.join(", ")}`,
        };
      },
    },
    {
      name: "has_markdown_structure",
      description: "Uses proper markdown headings",
      validate: (output: string) => {
        const hasHeadings = /^#+\s/gm.test(output);
        return {
          passed: hasHeadings,
          detail: hasHeadings
            ? "Output uses markdown headings"
            : "Output lacks markdown heading structure",
        };
      },
    },
    {
      name: "use_case_format",
      description: "Use cases have numbered or structured format",
      validate: (output: string) => {
        const hasNumbered =
          /UC[- ]?\d/i.test(output) ||
          /Use Case \d/i.test(output) ||
          /^\d+\./m.test(output);
        return {
          passed: hasNumbered,
          detail: hasNumbered
            ? "Use cases have structured/numbered format"
            : "Use cases lack structured numbering",
        };
      },
    },
  ],
};
