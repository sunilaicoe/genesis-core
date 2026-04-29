/**
 * @module contractsV2/retry
 * @description Contract Retry Loop — max 3 attempts → human gate
 * 
 * Retry flow:
 * 1. Agent produces output
 * 2. Contract verification runs
 * 3. If FAIL → retry with failure feedback (max 3 times)
 * 4. If still FAIL after 3 → check memory for similar past fixes
 * 5. If memory has fix → auto-apply
 * 6. If no fix → escalate to human gate
 */

import type {
  ContractDefinitionV2,
  ContractResultV2,
  ContractRetryState,
} from "./types";
import { verifyContractV2 } from "./verifier";

// ============================================
// RETRY CONFIGURATION
// ============================================

const MAX_RETRIES = 3;
const SELF_HEAL_CONFIDENCE_THRESHOLD = 0.8;

// ============================================
// RETRY LOOP
// ============================================

export interface RetryResult {
  finalResult: ContractResultV2;
  attempts: number;
  selfHealed: boolean;
  escalatedToHuman: boolean;
  feedback: string[];
}

/**
 * Run contract verification with retry loop
 */
export async function verifyWithRetry(
  contract: ContractDefinitionV2,
  output: string,
  agentRun: (feedback: string[]) => Promise<string>,
  searchMemory?: (failures: string[]) => Promise<Array<{ fix: string; confidence: number }>>,
  maxAttempts: number = MAX_RETRIES
): Promise<RetryResult> {
  let currentOutput = output;
  let attempt = 0;
  const allFeedback: string[] = [];
  let selfHealed = false;

  while (attempt < maxAttempts) {
    // Verify
    const result = verifyContractV2(contract, currentOutput);

    if (result.status === "PASS") {
      result.retryCount = attempt;
      return {
        finalResult: result,
        attempts: attempt + 1,
        selfHealed: false,
        escalatedToHuman: false,
        feedback: allFeedback,
      };
    }

    // Failed — prepare retry
    attempt++;
    allFeedback.push(...result.failures);

    if (attempt < maxAttempts) {
      // Try to self-heal from memory
      if (searchMemory) {
        const fixes = await searchMemory(result.failures);
        if (fixes.length > 0 && fixes[0].confidence >= SELF_HEAL_CONFIDENCE_THRESHOLD) {
          // Auto-apply fix
          currentOutput = await agentRun([`Apply fix: ${fixes[0].fix}`]);
          selfHealed = true;
          continue;
        }
      }

      // Retry with failure feedback
      currentOutput = await agentRun(result.failures);
    }
  }

  // All retries exhausted
  const finalResult = verifyContractV2(contract, currentOutput);
  finalResult.retryCount = attempt;
  finalResult.selfHealAttempted = selfHealed;

  return {
    finalResult,
    attempts: attempt,
    selfHealed,
    escalatedToHuman: true,
    feedback: allFeedback,
  };
}

// ============================================
// SELF-HEALING
// ============================================

/**
 * Search agent memories for similar past fixes
 */
export async function searchMemoriesForFix(
  memories: Array<{
    memoryType: string;
    content: { failures?: string[]; fix?: string };
    confidence: number;
  }>,
  currentFailures: string[]
): Promise<Array<{ fix: string; confidence: number }>> {
  const relevant = memories
    .filter((m) => m.memoryType === "contract-failure")
    .filter((m) => m.content.failures)
    .map((m) => {
      // Calculate similarity between past failures and current failures
      const pastFailures = m.content.failures || [];
      const overlap = pastFailures.filter((f) =>
        currentFailures.some((cf) => cf.includes(f) || f.includes(cf))
      );
      const similarity = overlap.length / Math.max(pastFailures.length, currentFailures.length);

      return {
        fix: m.content.fix || "",
        confidence: m.confidence * similarity,
      };
    })
    .filter((f) => f.fix && f.confidence > 0)
    .sort((a, b) => b.confidence - a.confidence);

  return relevant;
}

// ============================================
// HUMAN GATE
// ============================================

export interface HumanGateRequest {
  agentId: string;
  workflowId: string;
  failures: string[];
  attemptedFixes: string[];
  retryCount: number;
  output: string;
  timestamp: number;
}

/**
 * Create a human gate request (escalation)
 */
export function createHumanGateRequest(
  agentId: string,
  workflowId: string,
  failures: string[],
  attemptedFixes: string[],
  retryCount: number,
  output: string
): HumanGateRequest {
  return {
    agentId,
    workflowId,
    failures,
    attemptedFixes,
    retryCount,
    output,
    timestamp: Date.now(),
  };
}
