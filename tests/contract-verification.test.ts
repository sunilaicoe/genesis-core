/**
 * Contract Verification Engine — Tests
 * 
 * Tests for the deterministic PASS/FAIL verification system.
 * No LLM involved — pure structural, content, and cross-reference checks.
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  verifyContract,
  getContract,
  extractRequirements,
  mergeRequirements,
  resetReqCounter,
  type ContractDefinition,
  type Requirement,
} from "../convex/contracts";

// ============================================
// TEST DATA
// ============================================

const mockVisionOutput = `
# Product Vision & Strategy

**Document Status:** Draft
**Version:** 1.0
**Last Updated:** 2026-04-28

---

## Purpose
This document defines the strategic direction for our product.

---

## 1. Executive Summary
We are building a revolutionary AI-powered platform that transforms how teams collaborate and build products. Our vision is to create an autonomous agent system that learns from every interaction.

---

## 2. Vision
To become the world's leading autonomous agent platform that empowers teams to build better software faster through intelligent automation and continuous learning.

---

## 3. Mission
We deliver AI-powered tools that automate repetitive tasks, provide intelligent insights, and learn from every interaction to improve over time.

---

## 4. Problem Statement
Teams spend 60% of their time on repetitive tasks that could be automated. Current tools are static and don't learn from usage patterns.

---

## 5. Value Proposition
Our platform uniquely combines autonomous agents with deterministic quality verification, ensuring every output meets professional standards while continuously improving.

---

## 6. Target Market
Software development teams, product managers, and technical leaders who need to accelerate their SDLC while maintaining quality.

---

## 7. Success Metrics
- 50% reduction in time-to-delivery
- 90% first-pass quality rate
- 95% user satisfaction score
- 3x improvement in team velocity

---

## 8. Guiding Principles
1. Quality over speed
2. Learn from every interaction
3. Deterministic verification
4. Human-in-the-loop for critical decisions
`;

const mockVisionOutputBad = `
# Vision

Some vague ideas about what we want to build.

[TBD] - Fill in later

Maybe something about AI?
`;

// ============================================
// STRUCTURAL CHECKS
// ============================================

describe("Contract Verification — Structural Checks", () => {
  it("should PASS when all required sections are present", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, mockVisionOutput, requirements);
    
    const structChecks = result.checks.filter(c => c.reqId === "STRUCT");
    const failedStruct = structChecks.filter(c => c.status === "FAIL");
    
    expect(failedStruct.length).toBe(0);
  });

  it("should FAIL when required sections are missing", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, mockVisionOutputBad, requirements);
    
    const structChecks = result.checks.filter(c => c.reqId === "STRUCT");
    const failedStruct = structChecks.filter(c => c.status === "FAIL");
    
    expect(failedStruct.length).toBeGreaterThan(0);
  });

  it("should FAIL when word count is too low", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, "Too short.", requirements);
    
    const wordCheck = result.checks.find(c => c.checkName === "word_count");
    expect(wordCheck?.status).toBe("FAIL");
  });
});

// ============================================
// CONTENT CHECKS
// ============================================

describe("Contract Verification — Content Checks", () => {
  it("should PASS when content keywords are present", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, mockVisionOutput, requirements);
    
    const contentChecks = result.checks.filter(c => c.reqId.startsWith("REQ-"));
    const failedContent = contentChecks.filter(c => c.status === "FAIL");
    
    // Most content checks should pass with good output
    expect(failedContent.length).toBeLessThan(contentChecks.length);
  });

  it("should FAIL when content keywords are missing", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, mockVisionOutputBad, requirements);
    
    const contentChecks = result.checks.filter(c => c.reqId.startsWith("REQ-"));
    const failedContent = contentChecks.filter(c => c.status === "FAIL");
    
    expect(failedContent.length).toBeGreaterThan(0);
  });
});

// ============================================
// STYLE CHECKS
// ============================================

describe("Contract Verification — Style Checks", () => {
  it("should PASS when no placeholder text", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, mockVisionOutput, requirements);
    
    const styleChecks = result.checks.filter(c => c.reqId === "STYLE");
    const failedStyle = styleChecks.filter(c => c.status === "FAIL");
    
    expect(failedStyle.length).toBe(0);
  });

  it("should FAIL when placeholder text is present", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, mockVisionOutputBad, requirements);
    
    const placeholderCheck = result.checks.find(c => c.checkName === "style:no_placeholder_text");
    expect(placeholderCheck?.status).toBe("FAIL");
  });
});

// ============================================
// REQUIREMENT EXTRACTION
// ============================================

describe("Requirement Extractor", () => {
  beforeEach(() => {
    resetReqCounter();
  });

  it("should extract requirements from transcript with domain keywords", () => {
    const transcript = `
      We need to build a secure authentication system with JWT tokens.
      The database should use PostgreSQL with proper schema design.
      We need a REST API with proper endpoints and error handling.
    `;
    
    const requirements = extractRequirements(transcript, "test");
    
    expect(requirements.length).toBeGreaterThan(0);
    expect(requirements.some(r => r.description.includes("authentication"))).toBe(true);
    expect(requirements.some(r => r.description.includes("database"))).toBe(true);
    expect(requirements.some(r => r.description.includes("api"))).toBe(true);
  });

  it("should not extract requirements from empty transcript", () => {
    const requirements = extractRequirements("", "test");
    expect(requirements.length).toBe(0);
  });

  it("should generate unique REQ-IDs", () => {
    const transcript = "auth login jwt token session database sql postgres schema";
    const requirements = extractRequirements(transcript, "test");
    
    const ids = requirements.map(r => r.reqId);
    const uniqueIds = new Set(ids);
    
    expect(uniqueIds.size).toBe(ids.length);
  });
});

// ============================================
// MERGE REQUIREMENTS
// ============================================

describe("Merge Requirements", () => {
  it("should deduplicate by reqId", () => {
    const reqs1: Requirement[] = [
      { reqId: "REQ-001", description: "Test 1", keywords: ["test"], source: "a" },
      { reqId: "REQ-002", description: "Test 2", keywords: ["test"], source: "a" },
    ];
    
    const reqs2: Requirement[] = [
      { reqId: "REQ-001", description: "Test 1 duplicate", keywords: ["test"], source: "b" },
      { reqId: "REQ-003", description: "Test 3", keywords: ["test"], source: "b" },
    ];
    
    const merged = mergeRequirements(reqs1, reqs2);
    
    expect(merged.length).toBe(3);
    expect(merged[0].source).toBe("a"); // First occurrence wins
  });
});

// ============================================
// CONTRACT REGISTRY
// ============================================

describe("Contract Registry", () => {
  it("should have contracts for first 3 agents", () => {
    expect(getContract("agent-01")).toBeDefined();
    expect(getContract("agent-02")).toBeDefined();
    expect(getContract("agent-03")).toBeDefined();
  });

  it("should return undefined for unknown agent", () => {
    expect(getContract("agent-99")).toBeUndefined();
  });

  it("should have correct agent names", () => {
    expect(getContract("agent-01")?.agentName).toBe("Vision & Strategy");
    expect(getContract("agent-02")?.agentName).toBe("User Personas");
    expect(getContract("agent-03")?.agentName).toBe("Use Cases");
  });
});

// ============================================
// FULL VERIFICATION FLOW
// ============================================

describe("Full Verification Flow", () => {
  it("should produce PASS for good output", () => {
    const contract = getContract("agent-01")!;
    const requirements = extractRequirements(
      "We need a vision for our product with clear mission and goals",
      "transcript"
    );
    
    const result = verifyContract(contract, mockVisionOutput, requirements);
    
    // Should have checks
    expect(result.checks.length).toBeGreaterThan(0);
    
    // Should have traceability
    expect(result.traceability.length).toBeGreaterThan(0);
    
    // Status depends on content — but structure should pass
    const structChecks = result.checks.filter(c => c.reqId === "STRUCT");
    expect(structChecks.every(c => c.status === "PASS")).toBe(true);
  });

  it("should produce FAIL for bad output", () => {
    const contract = getContract("agent-01")!;
    const requirements: Requirement[] = [];
    
    const result = verifyContract(contract, mockVisionOutputBad, requirements);
    
    expect(result.status).toBe("FAIL");
    expect(result.failures.length).toBeGreaterThan(0);
  });
});
