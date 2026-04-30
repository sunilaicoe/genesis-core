/**
 * @module swarms/executor
 * @description Executes a swarm definition as a DAG through the workflow engine.
 * Resolves phases, runs parallel batches, handles human gates.
 */

import { action, mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { getSwarm, listSwarms, ALL_SWARMS } from "./definitions";
import type { SwarmDefinition, SwarmExecutionState, SwarmAgent } from "./types";

/**
 * Get execution plan for a swarm — returns phases with parallel batches.
 * Phase 1 agents run first, then Phase 2, etc.
 * Within a phase, agents with no unmet dependencies run in parallel.
 */
export function getExecutionPlan(swarmId: string): {
  swarm: SwarmDefinition;
  phases: Array<{
    phase: number;
    agents: string[];
    parallel: boolean;
  }>;
  humanGatePoints: string[];
} | null {
  const swarm = getSwarm(swarmId);
  if (!swarm) return null;

  // Group agents by phase
  const phaseMap = new Map<number, SwarmAgent[]>();
  for (const agent of swarm.agents) {
    const existing = phaseMap.get(agent.phase) || [];
    existing.push(agent);
    phaseMap.set(agent.phase, existing);
  }

  const phases = Array.from(phaseMap.entries())
    .sort(([a], [b]) => a - b)
    .map(([phase, agents]) => ({
      phase,
      agents: agents.map(a => a.id),
      parallel: agents.some(a => a.type === "parallel"),
    }));

  const humanGatePoints = swarm.humanGates.map(g => g.after);

  return { swarm, phases, humanGatePoints };
}

/**
 * Validate a swarm definition — check for circular dependencies, missing refs.
 */
export function validateSwarm(swarmId: string): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const swarm = getSwarm(swarmId);
  if (!swarm) return { valid: false, errors: [`Swarm '${swarmId}' not found`], warnings: [] };

  const errors: string[] = [];
  const warnings: string[] = [];
  const agentIds = new Set(swarm.agents.map(a => a.id));

  // Check for missing dependency references
  for (const agent of swarm.agents) {
    for (const dep of agent.dependsOn) {
      if (!agentIds.has(dep)) {
        errors.push(`Agent '${agent.id}' depends on unknown agent '${dep}'`);
      }
    }
  }

  // Check for circular dependencies (topological sort)
  const visited = new Set<string>();
  const visiting = new Set<string>();
  function hasCycle(id: string): boolean {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    const agent = swarm!.agents.find(a => a.id === id);
    if (agent) {
      for (const dep of agent.dependsOn) {
        if (hasCycle(dep)) return true;
      }
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  }
  for (const agent of swarm.agents) {
    if (hasCycle(agent.id)) {
      errors.push(`Circular dependency detected involving agent '${agent.id}'`);
    }
  }

  // Check human gate references
  for (const gate of swarm.humanGates) {
    if (!agentIds.has(gate.after)) {
      errors.push(`Human gate references unknown agent '${gate.after}'`);
    }
  }

  // Check contract references
  for (const contract of swarm.contracts) {
    if (!agentIds.has(contract.agent)) {
      errors.push(`Contract references unknown agent '${contract.agent}'`);
    }
  }

  // Warnings
  if (swarm.agents.length === 0) warnings.push("Swarm has no agents");
  if (swarm.humanGates.length === 0) warnings.push("Swarm has no human gates (risky for production)");

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Get a specific agent definition from a swarm.
 */
export function getSwarmAgent(swarmId: string, agentId: string): SwarmAgent | undefined {
  const swarm = getSwarm(swarmId);
  return swarm?.agents.find(a => a.id === agentId);
}

/**
 * Get all agents that can run in parallel at a given phase.
 */
export function getParallelBatch(swarmId: string, phase: number): SwarmAgent[] {
  const swarm = getSwarm(swarmId);
  if (!swarm) return [];
  return swarm.agents.filter(a => a.phase === phase && a.type === "parallel");
}

// ============================================================
// CONVEX QUERIES — expose swarm data to frontend
// ============================================================

/** List all available swarms */
export const listAvailableSwarms = query({
  args: {},
  handler: async () => {
    return Object.values(ALL_SWARMS).map(s => ({
      id: s.id,
      name: s.name,
      domain: s.domain,
      description: s.description,
      agentCount: s.agents.length,
      estimatedCost: s.estimatedCost,
      tags: s.tags,
    }));
  },
});

/** Get full swarm definition */
export const getSwarmDefinition = query({
  args: { swarmId: v.string() },
  handler: async (_, args) => {
    return getSwarm(args.swarmId) ?? null;
  },
});

/** Get execution plan for a swarm */
export const getSwarmPlan = query({
  args: { swarmId: v.string() },
  handler: async (_, args) => {
    return getExecutionPlan(args.swarmId);
  },
});

/** Validate a swarm */
export const validateSwarmDefinition = query({
  args: { swarmId: v.string() },
  handler: async (_, args) => {
    return validateSwarm(args.swarmId);
  },
});
