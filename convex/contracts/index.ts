/**
 * @module contracts
 * @description Contract Verification — Deterministic PASS/FAIL verification
 *
 * Single unified module. No V1/V2 — just contracts.
 *
 * Five verification layers:
 * A. Structural — Required sections, section count, word count
 * B. Content — Keyword matching per requirement
 * C. Cross-Reference — Upstream agent output references
 * D. Style — No placeholders, markdown structure, format
 * E. Domain — Domain-specific rules
 *
 * Plus retry loop (max 3 attempts -> human gate) and self-healing.
 */

export { verifyContract } from "./verifier";
export {
  getContract,
  getContractForAgent,
  getAllContracts,
  AGENT_CONTRACTS,
} from "./definitions";
export {
  extractRequirements,
  mergeRequirements,
  resetReqCounter,
} from "./extractor";
export {
  verifyWithRetry,
  searchMemoriesForFix,
  createHumanGateRequest,
} from "./retry";
export type {
  ContractDefinition,
  ContractResult,
  CheckResult,
  Requirement,
  TraceabilityEntry,
  ContractRetryState,
  StructureCheck,
  CrossReferenceCheck,
  StyleCheck,
  DomainRule,
} from "./types";
export type { RetryResult, HumanGateRequest } from "./retry";
