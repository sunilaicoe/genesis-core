/**
 * @module workflow/planner
 * @description DAG Planner — composes dynamic workflows from intent classification
 * 
 * Takes the Intent Classification from the Intent Router and builds a DAG:
 * 1. Select agents based on domain
 * 2. Load skills based on domain + compliance
 * 3. Detect gaps (skills needed but not available)
 * 4. Compose DAG (dependency order, parallel batches)
 * 5. Add contract verification nodes
 * 6. Add human gates at critical points
 */

import { action, query } from "../_generated/server";
import { api } from "../_generated/api";
import { v } from "convex/values";
import { DOMAIN_CONFIGS } from "../intentRouter/domains";
import type { IntentClassification } from "../intentRouter/types";
import type {
  DAG,
  DAGNode,
  DAGEdge,
  DAGBatch,
  DAGGap,
  DAGCompositionResult,
} from "./types";

// ============================================
// DAG COMPOSITION
// ============================================

/**
 * Compose a DAG from intent classification
 */
export function composeDAG(
  intent: IntentClassification & { filteredAgents?: any[] },
  availableSkills: string[] = []
): DAGCompositionResult {
  const config = DOMAIN_CONFIGS[intent.domain];
  if (!config) {
    throw new Error(`Unknown domain: ${intent.domain}`);
  }

  // Step 1: Select agents (use filtered agents if provided by artifact selection)
  const agents = intent.filteredAgents
    ? intent.filteredAgents
    : selectAgents(intent, config);

  // Step 2: Build nodes
  const nodes = agents.map((agent) => buildNode(agent, intent));

  // Step 3: Build edges from dependencies
  const edges = buildEdges(nodes);

  // Step 4: Detect gaps
  const gaps = detectGaps(intent, availableSkills);

  // Step 5: Organize into parallel batches
  const batches = organizeIntoBatches(nodes, edges);

  // Step 6: Calculate estimates
  const totalCost = nodes.reduce((sum, n) => sum + n.estimatedCost, 0);
  const totalDuration = batches.reduce(
    (sum, b) => sum + b.estimatedDuration,
    0
  );

  // Step 7: Generate rationale
  const rationale = generateRationale(intent, nodes, gaps);

  const dag: DAG = {
    dagId: `dag-${Date.now()}`,
    workflowId: "",
    nodes,
    edges,
    batches,
    totalEstimatedCost: totalCost,
    totalEstimatedDuration: totalDuration,
    rationale,
  };

  return { dag, gaps, rationale };
}

// ============================================
// AGENT SELECTION
// ============================================

/**
 * Select agents based on intent and domain config
 */
function selectAgents(
  intent: IntentClassification,
  config: ReturnType<typeof getDomainConfig>
): typeof config.agents {
  let agents = [...config.agents];

  // Filter based on problem type
  switch (intent.problemType) {
    case "strategy":
      // Strategy: only vision, personas, gtm
      agents = agents.filter((a) =>
        ["agent-01-vision", "agent-03-personas", "agent-19-gtm"].includes(
          a.agentId
        ) || a.required
      );
      break;
    case "analysis":
      // Analysis: skip design, mockups
      agents = agents.filter(
        (a) =>
          !a.agentId.includes("design") &&
          !a.agentId.includes("mockup") &&
          !a.agentId.includes("style")
      );
      break;
    case "documentation":
      // Documentation: full set minus implementation
      agents = agents.filter(
        (a) => !a.agentId.includes("implementation")
      );
      break;
    case "research":
      // Research: research-focused agents only
      agents = agents.filter((a) =>
        a.agentId.includes("research") ||
        a.agentId.includes("analysis") ||
        a.required
      );
      break;
    case "implementation":
      // Implementation: full set
      break;
  }

  // Add compliance agents if needed
  for (const standard of intent.entities.compliance || []) {
    const complianceAgent = findComplianceAgent(standard, config);
    if (complianceAgent && !agents.find((a) => a.agentId === complianceAgent.agentId)) {
      agents.push(complianceAgent);
    }
  }

  return agents;
}

/**
 * Find compliance agent for a given standard
 */
function findComplianceAgent(
  standard: string,
  config: ReturnType<typeof getDomainConfig>
): typeof config.agents[0] | null {
  const complianceMap: Record<string, string> = {
    HIPAA: "agent-07-hipaa",
    "PCI-DSS": "agent-07-pcidss",
    GDPR: "agent-07-gdpr",
  };

  const agentId = complianceMap[standard];
  if (!agentId) return null;

  return config.agents.find((a) => a.agentId === agentId) || null;
}

function getDomainConfig(domain: string) {
  return DOMAIN_CONFIGS[domain] || DOMAIN_CONFIGS.software;
}

// ============================================
// NODE BUILDING
// ============================================

/**
 * Build a DAG node from an agent config
 */
function buildNode(
  agent: { agentId: string; name: string; phase: number; dependencies: string[]; model: string; outputKey?: string; artifactType?: string },
  intent: IntentClassification
): DAGNode {
  // Estimate cost based on model
  const costEstimates: Record<string, number> = {
    "google/gemini-2.0-flash": 0.01,
    "google/gemini-2.5-pro": 0.05,
    "anthropic/claude-sonnet-4": 0.15,
    "ollama/llama3.3:70b": 0.0, // Local, no API cost
  };

  // Estimate duration based on model
  const durationEstimates: Record<string, number> = {
    "google/gemini-2.0-flash": 5,
    "google/gemini-2.5-pro": 15,
    "anthropic/claude-sonnet-4": 30,
    "ollama/llama3.3:70b": 20,
  };

  return {
    nodeId: agent.agentId,
    agentId: agent.agentId,
    agentName: agent.name,
    phase: agent.phase,
    dependencies: agent.dependencies,
    model: agent.model,
    skills: intent.suggestedSkills.filter((s) =>
      s.includes(agent.agentId.split("-")[1])
    ),
    status: "pending",
    required: true,
    estimatedCost: costEstimates[agent.model] || 0.05,
    estimatedDuration: durationEstimates[agent.model] || 15,
    outputKey: agent.outputKey || agent.agentId,
    artifactType: agent.artifactType || agent.agentId,
  };
}

// ============================================
// EDGE BUILDING
// ============================================

/**
 * Build edges from node dependencies
 */
function buildEdges(nodes: DAGNode[]): DAGEdge[] {
  const edges: DAGEdge[] = [];
  const nodeIds = new Set(nodes.map((n) => n.nodeId));

  for (const node of nodes) {
    for (const depId of node.dependencies) {
      // Only add edge if dependency exists in our DAG
      if (nodeIds.has(depId)) {
        edges.push({
          from: depId,
          to: node.nodeId,
          type: "dependency",
        });
      }
    }
  }

  return edges;
}

// ============================================
// GAP DETECTION
// ============================================

/**
 * Detect skills needed but not available
 */
function detectGaps(
  intent: IntentClassification,
  availableSkills: string[]
): DAGGap[] {
  const gaps: DAGGap[] = [];

  for (const skill of intent.suggestedSkills) {
    if (!availableSkills.includes(skill)) {
      gaps.push({
        skillId: skill,
        description: `Skill "${skill}" needed for ${intent.domain} domain but not available`,
        severity: "warning",
        suggestedFix: `Create skill or use fallback prompt for ${skill}`,
      });
    }
  }

  return gaps;
}

// ============================================
// BATCH ORGANIZATION
// ============================================

/**
 * Organize nodes into parallel execution batches.
 *
 * Within each topological batch, required nodes run FIRST as a sub-batch.
 * If any required node fails, optional nodes in the same phase are skipped,
 * saving tokens and time. Optional nodes only run if all required nodes
 * in the same batch succeed.
 */
function organizeIntoBatches(
  nodes: DAGNode[],
  edges: DAGEdge[]
): DAGBatch[] {
  const batches: DAGBatch[] = [];
  const completed = new Set<string>();
  const remaining = new Set(nodes.map((n) => n.nodeId));

  let batchId = 0;

  while (remaining.size > 0) {
    // Find nodes whose dependencies are all completed
    const ready: string[] = [];

    for (const nodeId of Array.from(remaining)) {
      const node = nodes.find((n) => n.nodeId === nodeId);
      if (!node) continue;

      const depsComplete = node.dependencies.every(
        (dep) => completed.has(dep) || !remaining.has(dep)
      );

      if (depsComplete) {
        ready.push(nodeId);
      }
    }

    if (ready.length === 0) {
      // Circular dependency or error — break with remaining nodes
      break;
    }

    // Split ready nodes into required-first sub-batches
    const requiredReady = ready.filter((id) => {
      const node = nodes.find((n) => n.nodeId === id);
      return node?.required !== false;
    });
    const optionalReady = ready.filter((id) => {
      const node = nodes.find((n) => n.nodeId === id);
      return node?.required === false;
    });

    // Batch 1: Required nodes
    if (requiredReady.length > 0) {
      const batchDuration = Math.max(
        ...requiredReady.map((nodeId) => {
          const node = nodes.find((n) => n.nodeId === nodeId);
          return node?.estimatedDuration || 0;
        })
      );
      const phase = nodes.find((n) => n.nodeId === requiredReady[0])?.phase || batchId;

      batches.push({
        batchId,
        nodeIds: requiredReady,
        phase,
        estimatedDuration: batchDuration,
      });
      batchId++;
    }

    // Batch 2: Optional nodes (only runs if all required nodes in same phase pass)
    if (optionalReady.length > 0) {
      const batchDuration = Math.max(
        ...optionalReady.map((nodeId) => {
          const node = nodes.find((n) => n.nodeId === nodeId);
          return node?.estimatedDuration || 0;
        })
      );
      const phase = nodes.find((n) => n.nodeId === optionalReady[0])?.phase || batchId;

      batches.push({
        batchId,
        nodeIds: optionalReady,
        phase,
        estimatedDuration: batchDuration,
      });
      batchId++;
    }

    // Mark all as completed for dependency resolution
    for (const nodeId of ready) {
      completed.add(nodeId);
      remaining.delete(nodeId);
    }
  }

  return batches;
}

// ============================================
// RATIONALE GENERATION
// ============================================

/**
 * Generate human-readable rationale for DAG choices
 */
function generateRationale(
  intent: IntentClassification,
  nodes: DAGNode[],
  gaps: DAGGap[]
): string {
  const lines: string[] = [];

  lines.push(`Domain: ${intent.domain} (${Math.round(intent.confidence * 100)}% confidence)`);
  lines.push(`Problem type: ${intent.problemType}`);
  lines.push(`Agents selected: ${nodes.length}`);

  if (intent.entities.compliance?.length) {
    lines.push(`Compliance: ${intent.entities.compliance.join(", ")}`);
  }

  if (intent.entities.cloudProvider) {
    lines.push(`Cloud: ${intent.entities.cloudProvider}`);
  }

  if (gaps.length > 0) {
    lines.push(`Gaps detected: ${gaps.length}`);
    for (const gap of gaps) {
      lines.push(`  - ${gap.description}`);
    }
  }

  return lines.join("\n");
}

// ============================================
// CONVEX ACTIONS
// ============================================

/**
 * Compose DAG Action — callable from frontend
 */
export const composeDAGAction = action({
  args: {
    intent: v.any(),
    availableSkills: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const intent = args.intent as IntentClassification;
    const result = composeDAG(intent, args.availableSkills || []);

    // Store DAG in database
    const dagId = await ctx.runMutation(api.workflow.planner.storeDAG, {
      dag: result.dag,
      rationale: result.rationale,
    });

    return {
      dagId,
      ...result,
    };
  },
});

/**
 * Query: Get DAG by ID
 */
export const getDAG = query({
  args: { dagId: v.string() },
  handler: async (ctx, args) => {
    // TODO: Query from dagWorkflows table
    return null;
  },
});
