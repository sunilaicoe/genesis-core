/**
 * Contract Definition: User Personas Agent
 * Genesis Core — Contract-Gated Quality Protocol
 *
 * Agent ID: agent-02 (User Personas)
 * Pipeline Position: Foundation → Strategy & Core
 * Dependencies: Vision & Strategy (agent-01)
 */

import type { ContractDefinition } from "../types";

export const userPersonasContract: ContractDefinition = {
  agentId: "agent-02",
  agentName: "User Personas",

  mustAddress: [
    {
      reqId: "REQ-PERSONA-PRIMARY",
      description: "At least 2 primary user personas with demographics",
      keywords: [
        "persona", "primary", "user", "age", "occupation", "background",
        "demographic", "profile",
      ],
      minMatches: 3,
    },
    {
      reqId: "REQ-PERSONA-GOALS",
      description: "User goals and motivations for each persona",
      keywords: ["goal", "motivation", "want", "need", "desire", "objective"],
      minMatches: 2,
    },
    {
      reqId: "REQ-PERSONA-PAINPOINTS",
      description: "Pain points and frustrations per persona",
      keywords: [
        "pain point", "frustration", "challenge", "problem", "struggle",
        "difficulty", "obstacle",
      ],
      minMatches: 2,
    },
    {
      reqId: "REQ-PERSONA-SCENARIOS",
      description: "Usage scenarios and user journeys",
      keywords: [
        "scenario", "journey", "workflow", "step", "use case",
        "interaction", "flow",
      ],
      minMatches: 2,
    },
    {
      reqId: "REQ-PERSONA-CONTEXT",
      description: "User context from vision statement (cross-ref)",
      keywords: ["vision", "target", "market", "audience", "segment"],
      minMatches: 1,
    },
  ],

  structure: {
    mustHaveSections: [
      "Primary Personas",
      "User Goals",
      "Pain Points",
      "Usage Scenarios",
    ],
    minSections: 4,
    maxSections: 12,
    minWords: 400,
    maxWords: 4000,
  },

  crossReferences: [
    {
      reqId: "REQ-PERSONA-CONTEXT",
      upstreamAgentId: "agent-01",
      upstreamField: "vision_statement",
      description: "Personas must align with target market from Vision & Strategy",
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
      name: "persona_format",
      description: "Each persona has a name and structured fields",
      validate: (output: string) => {
        const hasName =
          output.includes("**Name**") ||
          output.includes("**Persona") ||
          output.includes("## ") ||
          output.includes("### ");
        return {
          passed: hasName,
          detail: hasName
            ? "Personas have structured format"
            : "Personas lack structured format with names",
        };
      },
    },
  ],
};
