/**
 * @module contracts
 * @description Contract Verification System — Public API
 * 
 * The contract system provides deterministic quality verification for all
 * Genesis agent outputs. It's the core of the Contract-Gated Quality Protocol.
 * 
 * ## Quick Start
 * 
 * ```typescript
 * import {
 *   getContract,
 *   verifyContract,
 *   extractRequirements,
 *   mergeRequirements,
 *   registerContract,
 * } from "./contracts";
 * 
 * // Get a contract
 * const contract = getContract("agent-01");
 * 
 * // Verify an output
 * const result = verifyContract(contract, output, requirements);
 * 
 * // Register a new contract
 * registerContract(myNewContract);
 * ```
 * 
 * ## Contract Definitions
 * 
 * Each agent has a contract definition in `contracts/definitions/`. Contracts
 * define what the agent output MUST contain:
 * 
 * - **mustAddress** — Content areas with keyword matching
 * - **structure** — Required sections, word count limits
 * - **crossReferences** — Upstream agent references
 * - **styleChecks** — Format and style validation
 * 
 * ## Adding a New Contract
 * 
 * 1. Create `src/contracts/definitions/my-agent.ts`
 * 2. Define `ContractDefinition` with all checks
 * 3. Register in `src/contracts/index.ts`
 * 
 * @see {@link ./types} for TypeScript types
 * @see {@link ./verifier} for verification logic
 * @see {@link ./extractor} for requirement extraction
 */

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
