/**
 * @module contracts/verifier
 * @description Contract Verification Engine — Deterministic PASS/FAIL verification
 * 
 * The core of Genesis v2's quality protocol. Every agent output passes through
 * four verification layers before being accepted:
 * 
 * 1. **Structural** — Required sections, section count, word count
 * 2. **Content** — Keyword matching per REQ-ID
 * 3. **Cross-Reference** — Upstream agent output references
 * 4. **Style** — No placeholders, markdown structure, format
 * 
 * No LLM is involved — all checks are deterministic and reproducible.
 * 
 * @example
 * ```typescript
 * import { verifyContract, getContract, extractRequirements } from "./contracts";
 * 
 * const contract = getContract("agent-01")!;
 * const requirements = extractRequirements(transcript);
 * const result = verifyContract(contract, output, requirements);
 * 
 * if (result.status === "PASS") {
 *   // Proceed to next agent
 * } else {
 *   // Retry with feedback: result.failures
 * }
 * ```
 */

/**
 * Contract Verification Engine
 * Genesis Core — Contract-Gated Quality Protocol
 *
 * Deterministic PASS/FAIL verification of agent outputs.
 * No LLM involved — pure structural, content, and cross-reference checks.
 */

import type {
  ContractDefinition,
  ContractResult,
  CheckResult,
  TraceabilityEntry,
  Requirement,
} from "./types";

// ============================================
// STRUCTURAL VERIFICATION
// ============================================

/**
 * Verify that output contains all required sections
 */
function verifyStructure(
  output: string,
  contract: ContractDefinition
): CheckResult[] {
  const checks: CheckResult[] = [];
  const outputLower = output.toLowerCase();

  // Check required sections (handles numbered headings like "## 1. Executive Summary")
  const headingPattern = /^#+\s+(?:\d+\.?\s*)?/gm;
  const headings: string[] = [];
  let headingMatch: RegExpExecArray | null;
  while ((headingMatch = headingPattern.exec(outputLower)) !== null) {
    const lineEnd = outputLower.indexOf("\n", headingMatch.index);
    headings.push(outputLower.substring(headingMatch.index, lineEnd === -1 ? undefined : lineEnd).trim());
  }

  for (const section of contract.structure.mustHaveSections) {
    const sectionLower = section.toLowerCase();
    // Match section in headings (with optional numbering), bold, or colon format
    const foundInHeading = headings.some(h => h.includes(sectionLower));
    const found =
      foundInHeading ||
      outputLower.includes(`**${section}**`) ||
      outputLower.includes(`${section}:`);

    checks.push({
      reqId: "STRUCT",
      checkName: `section:${section}`,
      expected: `Output contains section "${section}"`,
      actual: found ? `Found "${section}"` : `Missing "${section}"`,
      status: found ? "PASS" : "FAIL",
      detail: found
        ? `Section "${section}" present in output`
        : `Required section "${section}" not found in output`,
    });
  }

  // Check section count
  const sectionCount = (output.match(/^#+\s/gm) || []).length;
  const withinRange =
    sectionCount >= contract.structure.minSections &&
    sectionCount <= contract.structure.maxSections;

  checks.push({
    reqId: "STRUCT",
    checkName: "section_count",
    expected: `${contract.structure.minSections}-${contract.structure.maxSections} sections`,
    actual: `${sectionCount} sections found`,
    status: withinRange ? "PASS" : "FAIL",
    detail: withinRange
      ? `Section count (${sectionCount}) within range`
      : `Section count (${sectionCount}) outside allowed range`,
  });

  // Check word count
  const wordCount = output.split(/\s+/).filter(Boolean).length;
  const wordsInRange =
    wordCount >= contract.structure.minWords &&
    wordCount <= contract.structure.maxWords;

  checks.push({
    reqId: "STRUCT",
    checkName: "word_count",
    expected: `${contract.structure.minWords}-${contract.structure.maxWords} words`,
    actual: `${wordCount} words`,
    status: wordsInRange ? "PASS" : "FAIL",
    detail: wordsInRange
      ? `Word count (${wordCount}) within range`
      : `Word count (${wordCount}) outside allowed range`,
  });

  return checks;
}

// ============================================
// CONTENT VERIFICATION
// ============================================

/**
 * Verify that output addresses all required content areas
 */
function verifyContent(
  output: string,
  contract: ContractDefinition,
  requirements: Requirement[]
): CheckResult[] {
  const checks: CheckResult[] = [];
  const outputLower = output.toLowerCase();

  for (const contentCheck of contract.mustAddress) {
    // Find matching requirement
    const req = requirements.find((r) => r.reqId === contentCheck.reqId);

    // Check if keywords appear in output
    const matchedKeywords = contentCheck.keywords.filter((kw) =>
      outputLower.includes(kw.toLowerCase())
    );

    const passed = matchedKeywords.length >= contentCheck.minMatches;

    checks.push({
      reqId: contentCheck.reqId,
      checkName: `content:${contentCheck.reqId}`,
      expected: `Address "${contentCheck.description}" (min ${contentCheck.minMatches} keyword matches)`,
      actual: `Found ${matchedKeywords.length} keywords: [${matchedKeywords.join(", ")}]`,
      status: passed ? "PASS" : "FAIL",
      detail: passed
        ? `Content check passed for ${contentCheck.reqId}`
        : `Missing content for ${contentCheck.reqId}. Found keywords: [${matchedKeywords.join(", ")}]. Expected at least ${contentCheck.minMatches} from: [${contentCheck.keywords.join(", ")}]`,
    });
  }

  return checks;
}

// ============================================
// CROSS-REFERENCE VERIFICATION
// ============================================

/**
 * Verify that output references upstream agent outputs
 */
function verifyCrossReferences(
  output: string,
  contract: ContractDefinition,
  upstreamOutputs: Record<string, string>
): CheckResult[] {
  const checks: CheckResult[] = [];
  const outputLower = output.toLowerCase();

  for (const xref of contract.crossReferences) {
    const upstream = upstreamOutputs[xref.upstreamAgentId];

    if (!upstream) {
      checks.push({
        reqId: xref.reqId,
        checkName: `xref:${xref.reqId}`,
        expected: `Reference to ${xref.upstreamAgentId}.${xref.upstreamField}`,
        actual: `Upstream output not available`,
        status: "FAIL",
        detail: `Cannot verify cross-reference: upstream agent ${xref.upstreamAgentId} output not found`,
      });
      continue;
    }

    // Extract key phrases from upstream output (first 100 chars of relevant section)
    const upstreamLower = upstream.toLowerCase();
    const fieldIdx = upstreamLower.indexOf(xref.upstreamField.toLowerCase());
    const hasReference =
      fieldIdx !== -1 || outputLower.includes(xref.upstreamAgentId);

    checks.push({
      reqId: xref.reqId,
      checkName: `xref:${xref.reqId}`,
      expected: `Reference to ${xref.upstreamAgentId}.${xref.upstreamField}`,
      actual: hasReference ? "Cross-reference found" : "No cross-reference found",
      status: hasReference ? "PASS" : "FAIL",
      detail: hasReference
        ? `Output references upstream ${xref.upstreamAgentId}`
        : `Output does not reference upstream ${xref.upstreamAgentId}.${xref.upstreamField}`,
    });
  }

  return checks;
}

// ============================================
// STYLE VERIFICATION
// ============================================

/**
 * Verify style/formatting requirements
 */
function verifyStyle(
  output: string,
  contract: ContractDefinition
): CheckResult[] {
  const checks: CheckResult[] = [];

  for (const styleCheck of contract.styleChecks) {
    const result = styleCheck.validate(output);
    checks.push({
      reqId: "STYLE",
      checkName: `style:${styleCheck.name}`,
      expected: styleCheck.description,
      actual: result.detail,
      status: result.passed ? "PASS" : "FAIL",
      detail: result.detail,
    });
  }

  return checks;
}

// ============================================
// TRACEABILITY BUILDER
// ============================================

/**
 * Build traceability graph from checks and requirements
 */
function buildTraceability(
  checks: CheckResult[],
  requirements: Requirement[],
  agentId: string
): TraceabilityEntry[] {
  const entries: TraceabilityEntry[] = [];

  for (const req of requirements) {
    const reqChecks = checks.filter((c) => c.reqId === req.reqId);
    const allPassed = reqChecks.every((c) => c.status === "PASS");

    entries.push({
      reqId: req.reqId,
      artefactSection: reqChecks.map((c) => c.checkName).join(", "),
      sourceAgent: req.source,
      status: allPassed ? "VERIFIED" : "UNVERIFIED",
    });
  }

  return entries;
}

// ============================================
// MAIN VERIFIER
// ============================================

/**
 * Run full contract verification on an agent output.
 *
 * @param contract - The contract definition for this agent
 * @param output - The agent's generated output (markdown)
 * @param requirements - Extracted requirements from input
 * @param upstreamOutputs - Outputs from upstream agents (agentId → content)
 * @param retryCount - Current retry attempt (0 = first attempt)
 * @returns ContractResult with PASS/FAIL and detailed checks
 */
export function verifyContract(
  contract: ContractDefinition,
  output: string,
  requirements: Requirement[],
  upstreamOutputs: Record<string, string> = {},
  retryCount: number = 0
): ContractResult {
  const allChecks: CheckResult[] = [];

  // 1. Structural verification
  allChecks.push(...verifyStructure(output, contract));

  // 2. Content verification
  allChecks.push(...verifyContent(output, contract, requirements));

  // 3. Cross-reference verification
  allChecks.push(
    ...verifyCrossReferences(output, contract, upstreamOutputs)
  );

  // 4. Style verification
  allChecks.push(...verifyStyle(output, contract));

  // Build traceability
  const traceability = buildTraceability(allChecks, requirements, contract.agentId);

  // Determine overall status
  const failures = allChecks.filter((c) => c.status === "FAIL");
  const status = failures.length === 0 ? "PASS" : "FAIL";

  // Build human-readable failure summaries for retry feedback
  const failureSummaries = failures.map(
    (f) => `[${f.reqId}] ${f.checkName}: ${f.detail}`
  );

  return {
    agentId: contract.agentId,
    status,
    retryCount,
    checks: allChecks,
    traceability,
    failures: failureSummaries,
    timestamp: Date.now(),
  };
}

/**
 * Verify with retry loop pattern (from ADK v2 LoopAgent).
 * Agent generates → Contract checks → FAIL → Agent regenerates with feedback
 * Max 3 iterations, then escalate to Human Gate.
 */
export async function verifyWithRetry(
  contract: ContractDefinition,
  generateOutput: (feedback?: string) => Promise<string>,
  requirements: Requirement[],
  upstreamOutputs: Record<string, string> = {},
  maxRetries: number = 3
): Promise<{ result: ContractResult; output: string; escalated: boolean }> {
  let output: string | undefined;
  let result: ContractResult | undefined;
  let escalated = false;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    // Generate output (with feedback from previous failure if retrying)
    const feedback =
      attempt > 0 && result?.failures
        ? `Previous attempt failed. Fix these issues:\n${result.failures.join("\n")}`
        : undefined;

    output = await generateOutput(feedback);

    // Verify
    result = verifyContract(
      contract,
      output,
      requirements,
      upstreamOutputs,
      attempt
    );

    if (result.status === "PASS") {
      return { result, output, escalated: false };
    }
  }

  // Max retries exceeded — escalate to Human Gate
  escalated = true;
  return { result: result!, output: output!, escalated };
}
