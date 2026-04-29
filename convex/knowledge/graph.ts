/**
 * @module knowledge/graph
 * @description Knowledge Graph — techSignals, complianceRules
 * 
 * Extracts structured technology signals from the conversation:
 * - Cloud provider (confirmed by user)
 * - Domain (detected by Intent Router)
 * - Compliance requirements (HIPAA, PCI-DSS, etc.)
 * - Scale (users, requests/second, data volume)
 * - Integrations (third-party services)
 * - Architecture patterns (microservices, monolith, etc.)
 */

import { query, mutation } from "../_generated/server";
import { v } from "convex/values";

// ============================================
// KNOWLEDGE GRAPH TYPES
// ============================================

export interface TechSignal {
  workflowId: string;
  cloudProvider?: string;
  domain: string;
  compliance: string[];
  scale?: {
    users?: number;
    requestsPerSecond?: number;
    dataVolume?: string;
  };
  integrations: string[];
  pattern?: string;
  extractedAt: number;
}

export interface ComplianceRule {
  standard: string;
  category: string;
  ruleId: string;
  description: string;
  required: boolean;
  applicableDomains: string[];
}

// ============================================
// TECH SIGNAL EXTRACTION
// ============================================

/**
 * Extract tech signals from workflow context
 */
export const extractTechSignals = mutation({
  args: {
    workflowId: v.string(),
    transcript: v.string(),
    intent: v.any(),
  },
  handler: async (ctx, args) => {
    const signals: TechSignal = {
      workflowId: args.workflowId,
      domain: args.intent?.domain || "software",
      compliance: args.intent?.entities?.compliance || [],
      cloudProvider: args.intent?.entities?.cloudProvider,
      integrations: args.intent?.entities?.integrations || [],
      extractedAt: Date.now(),
    };

    // Store in knowledge graph
    await ctx.db.insert("techSignals", signals as any);

    return signals;
  },
});

/**
 * Get tech signals for a workflow
 */
export const getTechSignals = query({
  args: { workflowId: v.string() },
  handler: async (ctx, args) => {
    return ctx.db
      .query("techSignals")
      .filter((q) => q.eq(q.field("workflowId"), args.workflowId))
      .first();
  },
});

// ============================================
// COMPLIANCE RULES
// ============================================

const COMPLIANCE_RULES: ComplianceRule[] = [
  // HIPAA Rules
  { standard: "HIPAA", category: "Access Control", ruleId: "§164.312(a)", description: "Access control procedures", required: true, applicableDomains: ["healthcare"] },
  { standard: "HIPAA", category: "Audit", ruleId: "§164.312(b)", description: "Audit controls", required: true, applicableDomains: ["healthcare"] },
  { standard: "HIPAA", category: "Integrity", ruleId: "§164.312(c)", description: "Integrity controls", required: true, applicableDomains: ["healthcare"] },
  { standard: "HIPAA", category: "Transmission", ruleId: "§164.312(e)", description: "Transmission security", required: true, applicableDomains: ["healthcare"] },

  // PCI-DSS Rules
  { standard: "PCI-DSS", category: "Network", ruleId: "Req 1", description: "Install and maintain network security controls", required: true, applicableDomains: ["fintech"] },
  { standard: "PCI-DSS", category: "Data", ruleId: "Req 3", description: "Protect stored account data", required: true, applicableDomains: ["fintech"] },
  { standard: "PCI-DSS", category: "Encryption", ruleId: "Req 4", description: "Encrypt transmission of cardholder data", required: true, applicableDomains: ["fintech"] },

  // GDPR Rules
  { standard: "GDPR", category: "Consent", ruleId: "Art. 7", description: "Conditions for consent", required: true, applicableDomains: ["software", "healthcare", "fintech"] },
  { standard: "GDPR", category: "Erasure", ruleId: "Art. 17", description: "Right to erasure", required: true, applicableDomains: ["software", "healthcare", "fintech"] },
  { standard: "GDPR", category: "Portability", ruleId: "Art. 20", description: "Right to data portability", required: true, applicableDomains: ["software", "healthcare", "fintech"] },
];

/**
 * Get compliance rules for a standard and domain
 */
export const getComplianceRulesForDomain = query({
  args: {
    standard: v.string(),
    domain: v.string(),
  },
  handler: async (ctx, args) => {
    return COMPLIANCE_RULES.filter(
      (r) =>
        r.standard === args.standard &&
        r.applicableDomains.includes(args.domain)
    );
  },
});

/**
 * Get all applicable compliance rules for a workflow
 */
export function getApplicableRules(
  standards: string[],
  domain: string
): ComplianceRule[] {
  return COMPLIANCE_RULES.filter(
    (r) =>
      standards.includes(r.standard) &&
      r.applicableDomains.includes(domain)
  );
}
