/**
 * @module contracts/verifier
 * @description Contract Verifier — Deterministic PASS/FAIL verification
 *
 * Five verification layers:
 * A. Structural — Required sections, section count, word count
 * B. Content — Keyword matching per requirement
 * C. Cross-Reference — Upstream agent output references
 * D. Style — No placeholders, markdown structure, format
 * E. Domain — Domain-specific rules (healthcare, fintech, etc.)
 *
 * No LLM involved — all checks are deterministic and reproducible.
 */

import type {
  ContractDefinition,
  ContractResult,
  CheckResult,
  TraceabilityEntry,
} from "./types";

// ============================================
// MAIN VERIFICATION FUNCTION
// ============================================

/**
 * Verify agent output against contract definition.
 * Works with both extracted requirements and contract-defined requirements.
 */
export function verifyContract(
  contract: ContractDefinition,
  output: string,
  _requirements?: any[],
  upstreamOutputs?: Record<string, string>
): ContractResult {
  const checks: CheckResult[] = [];

  // Layer A: Structural verification
  checks.push(...verifyStructure(output, contract));

  // Layer B: Content verification
  checks.push(...verifyContent(output, contract));

  // Layer C: Cross-reference verification
  if (upstreamOutputs) {
    checks.push(...verifyCrossReferences(output, contract, upstreamOutputs));
  }

  // Layer D: Style verification
  checks.push(...verifyStyle(output, contract));

  // Layer E: Domain rules
  if (contract.domainRules && contract.domainRules.length > 0) {
    checks.push(...verifyDomainRules(output, contract));
  }

  // Calculate status and score
  const failures = checks.filter((c) => c.status === "FAIL");
  const passes = checks.filter((c) => c.status === "PASS");
  const score = Math.round(
    (passes.length / Math.max(checks.length, 1)) * 100
  );
  const status = failures.length === 0 ? "PASS" : "FAIL";

  // Build traceability
  const traceability = buildTraceability(output, contract);

  return {
    agentId: contract.agentId,
    status,
    score,
    retryCount: 0,
    checks,
    traceability,
    failures: failures.map((f) => `${f.checkName}: ${f.detail}`),
    selfHealAttempted: false,
    timestamp: Date.now(),
  };
}

// ============================================
// LAYER A: STRUCTURAL VERIFICATION
// ============================================

function verifyStructure(
  output: string,
  contract: ContractDefinition
): CheckResult[] {
  const checks: CheckResult[] = [];
  const structure = contract.structure;
  const outputLower = output.toLowerCase();

  // Check required sections (handles numbered headings like "## 1. Executive Summary")
  const headingPattern = /^#+\s+(?:\d+\.?\s*)?(.+)$/gm;
  const headings: string[] = [];
  let headingMatch: RegExpExecArray | null;
  while ((headingMatch = headingPattern.exec(output)) !== null) {
    headings.push(headingMatch[1].trim().toLowerCase());
  }

  for (const section of structure.mustHaveSections) {
    const sectionLower = section.toLowerCase();
    const found = headings.some((h) => h.includes(sectionLower) || sectionLower.includes(h));
    checks.push({
      checkName: `section-${section.toLowerCase().replace(/\s+/g, "-")}`,
      category: "structural",
      reqId: "STRUCT",
      status: found ? "PASS" : "FAIL",
      detail: found
        ? `Section "${section}" found`
        : `Missing required section: "${section}"`,
    });
  }

  // Check section count
  const sectionCount = (output.match(/^#{1,3}\s/gm) || []).length;
  checks.push({
    checkName: "section-count",
    category: "structural",
    reqId: "STRUCT",
    status:
      sectionCount >= structure.minSections &&
      sectionCount <= structure.maxSections
        ? "PASS"
        : "FAIL",
    detail: `Section count: ${sectionCount} (expected ${structure.minSections}-${structure.maxSections})`,
  });

  // Check word count
  const wordCount = output.split(/\s+/).filter((w) => w.length > 0).length;
  checks.push({
    checkName: "word_count",
    category: "structural",
    reqId: "STRUCT",
    status:
      wordCount >= structure.minWords && wordCount <= structure.maxWords
        ? "PASS"
        : wordCount >= structure.minWords
        ? "WARN"
        : "FAIL",
    detail: `Word count: ${wordCount} (expected ${structure.minWords}-${structure.maxWords})`,
  });

  return checks;
}

// ============================================
// LAYER B: CONTENT VERIFICATION
// ============================================

function verifyContent(
  output: string,
  contract: ContractDefinition
): CheckResult[] {
  const checks: CheckResult[] = [];
  const outputLower = output.toLowerCase();

  for (const req of contract.mustAddress) {
    const matchedKeywords = req.keywords.filter((kw) =>
      outputLower.includes(kw.toLowerCase())
    );
    const matchRate = matchedKeywords.length / Math.max(req.keywords.length, 1);
    const minOcc = req.minOccurrences ?? 1;
    const passed = matchRate >= 0.5 && matchedKeywords.length >= minOcc;

    checks.push({
      checkName: `content-${req.reqId}`,
      category: "content",
      status: passed ? "PASS" : "FAIL",
      detail: `REQ ${req.reqId}: ${matchedKeywords.length}/${req.keywords.length} keywords matched (${Math.round(matchRate * 100)}%)`,
      reqId: req.reqId,
    });
  }

  return checks;
}

// ============================================
// LAYER C: CROSS-REFERENCE VERIFICATION
// ============================================

function verifyCrossReferences(
  output: string,
  contract: ContractDefinition,
  upstreamOutputs: Record<string, string>
): CheckResult[] {
  const checks: CheckResult[] = [];

  for (const ref of contract.crossReferences) {
    const upstreamOutput = upstreamOutputs[ref.upstreamAgentId];
    if (!upstreamOutput) {
      checks.push({
        checkName: `crossref-${ref.reqId}`,
        category: "cross-reference",
        status: "WARN",
        detail: `Upstream output from ${ref.upstreamAgentId} not available`,
        reqId: ref.reqId,
      });
      continue;
    }

    const outputLower = output.toLowerCase();
    const refWords = ref.upstreamField.split(/\s+/);
    const referenced = refWords.some((w) => w.length > 3 && outputLower.includes(w.toLowerCase()));

    checks.push({
      checkName: `crossref-${ref.reqId}`,
      category: "cross-reference",
      status: referenced ? "PASS" : "FAIL",
      detail: referenced
        ? `Cross-reference to ${ref.upstreamAgentId} verified`
        : `Missing cross-reference to ${ref.upstreamAgentId}.${ref.upstreamField}`,
      reqId: ref.reqId,
    });
  }

  return checks;
}

// ============================================
// LAYER D: STYLE VERIFICATION
// ============================================

function verifyStyle(
  output: string,
  contract: ContractDefinition
): CheckResult[] {
  const checks: CheckResult[] = [];

  // Run contract-defined style checks (custom validators)
  if (contract.styleChecks && contract.styleChecks.length > 0) {
    for (const styleCheck of contract.styleChecks) {
      const result = styleCheck.validate(output);
      checks.push({
        checkName: `style:${styleCheck.name}`,
        category: "style",
        reqId: "STYLE",
        status: result.passed ? "PASS" : "FAIL",
        detail: result.detail,
      });
    }
  }

  // Default style checks (always run)
  // Check for placeholders (using a broader pattern than the custom check)
  const placeholders = output.match(/\{\{.*?\}\}|\[INSERT\]|TODO|PLACEHOLDER/gi);
  checks.push({
    checkName: "no-placeholders",
    category: "style",
    reqId: "STYLE",
    status: !placeholders ? "PASS" : "FAIL",
    detail: placeholders
      ? `Found placeholders: ${placeholders.join(", ")}`
      : "No placeholders found",
  });

  // Check for markdown structure
  const hasHeadings = /^#{1,3}\s/gm.test(output);
  const hasLists = /^[-*]\s/gm.test(output);
  checks.push({
    checkName: "markdown-structure",
    category: "style",
    reqId: "STYLE",
    status: hasHeadings && hasLists ? "PASS" : "WARN",
    detail: `Headings: ${hasHeadings ? "yes" : "no"}, Lists: ${hasLists ? "yes" : "no"}`,
  });

  return checks;
}

// ============================================
// LAYER E: DOMAIN RULES
// ============================================

function verifyDomainRules(
  output: string,
  contract: ContractDefinition
): CheckResult[] {
  const checks: CheckResult[] = [];
  const outputLower = output.toLowerCase();

  for (const rule of contract.domainRules || []) {
    for (const keyword of rule.requiredKeywords) {
      const found = outputLower.includes(keyword.toLowerCase());
      checks.push({
        checkName: `domain-${rule.domain}-${keyword}`,
        category: "domain",
        status: found ? "PASS" : "FAIL",
        detail: `Domain rule (${rule.domain}): "${keyword}" ${found ? "found" : "missing"}`,
      });
    }

    for (const pattern of rule.forbiddenPatterns) {
      const regex = new RegExp(pattern, "gi");
      const found = regex.test(output);
      checks.push({
        checkName: `domain-forbidden-${rule.domain}`,
        category: "domain",
        status: !found ? "PASS" : "FAIL",
        detail: `Domain rule (${rule.domain}): forbidden pattern "${pattern}" ${found ? "found" : "not found"}`,
      });
    }
  }

  return checks;
}

// ============================================
// TRACEABILITY
// ============================================

function buildTraceability(
  output: string,
  contract: ContractDefinition
): TraceabilityEntry[] {
  const entries: TraceabilityEntry[] = [];
  const outputLower = output.toLowerCase();

  for (const req of contract.mustAddress) {
    const found = req.keywords.some((kw) =>
      outputLower.includes(kw.toLowerCase())
    );
    entries.push({
      reqId: req.reqId,
      artifactSection: found ? "addressed" : "missing",
      sourceAgent: contract.agentId,
      status: found ? "COVERED" : "NOT_COVERED",
    });
  }

  return entries;
}
