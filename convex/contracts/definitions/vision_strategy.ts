/**
 * Contract Definition: Vision & Strategy Agent
 * Genesis Core — Contract-Gated Quality Protocol
 *
 * Agent ID: agent-01 (Vision & Strategy)
 * Pipeline Position: Foundation (no dependencies)
 */

import type { ContractDefinition } from "../types";

export const visionStrategyContract: ContractDefinition = {
  agentId: "agent-01",
  agentName: "Vision & Strategy",

  mustAddress: [
    {
      reqId: "REQ-VISION",
      description: "Clear vision and mission statements",
      keywords: ["vision", "mission", "strategic", "direction", "north star"],
      minMatches: 2,
    },
    {
      reqId: "REQ-PROBLEM",
      description: "Problem statement defining the pain point",
      keywords: ["problem", "pain point", "challenge", "gap", "need"],
      minMatches: 2,
    },
    {
      reqId: "REQ-VALUE",
      description: "Value proposition and unique differentiators",
      keywords: [
        "value proposition", "differentiator", "unique", "advantage",
        "competitive", "benefit",
      ],
      minMatches: 2,
    },
    {
      reqId: "REQ-MARKET",
      description: "Target market and audience definition",
      keywords: [
        "target market", "audience", "user", "customer", "segment",
        "persona", "demographic",
      ],
      minMatches: 2,
    },
    {
      reqId: "REQ-METRICS",
      description: "Success metrics and KPIs",
      keywords: [
        "metric", "kpi", "measure", "success", "goal", "target",
        "objective", "okr",
      ],
      minMatches: 2,
    },
  ],

  structure: {
    mustHaveSections: [
      "Executive Summary",
      "Vision",
      "Mission",
      "Problem Statement",
      "Value Proposition",
      "Target Market",
      "Success Metrics",
    ],
    minSections: 6,
    maxSections: 15,
    minWords: 500,
    maxWords: 5000,
  },

  crossReferences: [], // No upstream dependencies for foundation agent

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
  ],
};
