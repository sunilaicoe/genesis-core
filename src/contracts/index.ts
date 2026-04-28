/**
 * Contract Registry
 * Genesis Core — Contract-Gated Quality Protocol
 *
 * Central registry mapping agent IDs to their contract definitions.
 * Load a contract by agent ID for verification.
 */

import type { ContractDefinition } from "./types";
import { visionStrategyContract } from "./definitions/vision-strategy";
import { userPersonasContract } from "./definitions/user-personas";
import { useCasesContract } from "./definitions/use-cases";

// ============================================
// CONTRACT REGISTRY
// ============================================

const contractRegistry: Map<string, ContractDefinition> = new Map();

// Register built-in contracts
contractRegistry.set("agent-01", visionStrategyContract);
contractRegistry.set("agent-02", userPersonasContract);
contractRegistry.set("agent-03", useCasesContract);

// ============================================
// PUBLIC API
// ============================================

/**
 * Get contract definition for an agent.
 * Returns undefined if no contract exists for this agent.
 */
export function getContract(agentId: string): ContractDefinition | undefined {
  return contractRegistry.get(agentId);
}

/**
 * Check if a contract exists for an agent.
 */
export function hasContract(agentId: string): boolean {
  return contractRegistry.has(agentId);
}

/**
 * Register a new contract definition.
 */
export function registerContract(contract: ContractDefinition): void {
  contractRegistry.set(contract.agentId, contract);
}

/**
 * Get all registered agent IDs with contracts.
 */
export function getRegisteredAgents(): string[] {
  return Array.from(contractRegistry.keys());
}

/**
 * Get all contract definitions.
 */
export function getAllContracts(): ContractDefinition[] {
  return Array.from(contractRegistry.values());
}

// ============================================
// RE-EXPORTS
// ============================================

export { verifyContract, verifyWithRetry } from "./verifier";
export {
  extractRequirements,
  extractFromContract,
  mergeRequirements,
  resetReqCounter,
} from "./extractor";
export type {
  ContractDefinition,
  ContractResult,
  CheckResult,
  TraceabilityEntry,
  Requirement,
} from "./types";
