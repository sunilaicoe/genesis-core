/**
 * @module contractsV2
 * @description Contract Verification V2 — Deterministic PASS/FAIL verification
 * 
 * Five verification layers:
 * A. Structural — Required sections, section count, word count
 * B. Content — Keyword matching per REQ-ID
 * C. Cross-Reference — Upstream agent output references
 * D. Style — No placeholders, markdown structure, format
 * E. Domain — Domain-specific rules (healthcare, fintech, etc.)
 * 
 * Plus retry loop (max 3 attempts → human gate) and self-healing
 * (search memory for similar past fixes).
 */

export { verifyContractV2 } from "./verifier";
export {
  getContractForAgent,
  getAllContracts,
  AGENT_CONTRACTS,
} from "./definitions";
export {
  verifyWithRetry,
  searchMemoriesForFix,
  createHumanGateRequest,
} from "./retry";
export type {
  ContractDefinitionV2,
  ContractResultV2,
  CheckResultV2,
  TraceabilityEntry,
  ContractRetryState,
} from "./types";
