# Plan: Improving Architecture Generation with a Knowledge Graph

**Date:** 2026-03-04  
**Author:** Srinivas Karri (via Genesis AI session)  
**Status:** Draft — Ready for Implementation  
**Revised:** 2026-03-04 — Cloud service map redesigned as tiered system (not a flat static table)  
**Revised:** 2026-03-04 — UltraContext integration layer added for versioned, agent-facing techSignals

---

## UltraContext Integration: The Missing Layer

This section was added after reviewing the live codebase. It explains **how UltraContext fits into the knowledge graph design** and why it is the right layer for maintaining `techSignals` content across the 20-agent pipeline.

### How UltraContext Is Currently Used in Genesis

Genesis already uses UltraContext as its **session memory system**:

- Every workflow has a root `contextId` stored in the `workflows` table
- When each of the 20 agents runs, `buildAgentContext()` **forks** the root UC context into an execution-specific child context
- The fork receives the agent's full input (contextSnapshot + user message) as appended messages
- After generation, the draft is appended; if validation fails, the rejection + feedback cycle is also appended in-place using `ucUpdate`
- This creates a **tree of versioned contexts**: root → agent_fork_01 → agent_fork_02 → etc.
- The `convex/lib/uc.ts` module exposes `ucCreate`, `ucGet`, `ucAppend`, `ucUpdate` used directly in `convex/actions.ts`

**Key insight:** UltraContext is already where session-level, evolving, agent-facing memory lives. The `techSignals` extraction is exactly this type of data.

### The Problem with Storing techSignals Only in Convex

The plan (Steps 2 and 10) proposes a `techSignals` Convex table with a `getTechSignals` query. This is correct for **database queries** (UI display, analytics, admin). But **Convex tables are static database records** — they don't give agents:

- **Versioning**: If the user corrects the cloud provider from `aws` → `gcp` after agent-09 runs, there's no record of what agent-09 saw vs what agent-10 will see
- **Time-travel**: You can't ask "what were the techSignals at the moment agent-09 ran?" in Convex
- **Pre-formatted context**: Each downstream agent would need to re-query the DB and re-format the constraint block every time

UltraContext solves all three. The fix is **not to replace the Convex table** — it's to add UltraContext as the **agent-facing, versioned carrier** for the formatted constraint block.

### The Hybrid Architecture: Convex + UltraContext

```
┌─────────────────────────────────────────────────────────────────────┐
│  CONVEX TABLES (query layer)                                        │
│  • techSignals           → structured JSON, queryable by UI/admin   │
│  • complianceRules       → Tier 2 rule database, indexed by domain  │
│  • cloudServiceCatalog   → Tier 3 BOM catalog, queried by agent-19  │
│  • workflows.cloudProvider → user-confirmed provider override       │
├─────────────────────────────────────────────────────────────────────┤
│  ULTRACONTEXT (agent memory layer — NEW: techSignalsContextId)      │
│  • message[0]: { type: "raw_signals", cloudProvider, compliance[]…} │
│  • message[1]: { type: "constraint_prompt", content: "=== CLOUD…"}  │
│  → Versioned: user correction → ucUpdate → new version created      │
│  → Time-travel: what did agent-09 see before the user corrected it? │
│  → Shared: all agents 09–19 read from the same context              │
└─────────────────────────────────────────────────────────────────────┘
```

The `techSignalsContextId` is stored on the `workflows` table (one new field), alongside the existing `contextId`.

### How the techSignals UC Context Is Used

#### 1. Creation — After `extractTechSignals` Runs (new Step 5a)

After extracting signals and querying `complianceRules`, the action creates a dedicated UC context for this workflow's tech signals:

```ts
// convex/extractTechSignals.ts — after extraction and rule-formatting

const ucContext = await ucCreate({
  metadata: {
    workflowId: String(workflowId),
    stage: "tech_signals",
    cloudProvider: signals.cloudProvider,
    confidence: signals.cloudProviderConfidence,
  },
}, workflow.ultraContextKeyIndex);

// Message 0: Raw structured signals (for inspection, updates)
// Message 1: Pre-formatted constraint block (injected directly into agent prompts)
await ucAppend(ucContext.id, [
  {
    type: "raw_signals",
    role: "system",
    cloudProvider: signals.cloudProvider,
    cloudProviderConfidence: signals.cloudProviderConfidence,
    domain: signals.domain,
    compliance: signals.complianceRequirements,
    scale: signals.scaleTargets,
    pattern: signals.recommendedPattern,
    integrations: signals.integrationRequirements,
    extractedAt: Date.now(),
  },
  {
    type: "constraint_prompt",
    role: "system",
    content: formattedConstraintBlock,  // output of formatRulesForPrompt()
    rulesCount: applicableRules.length,
    tier1Provider: signals.cloudProvider,
    tier2RulesApplied: applicableRules.map(r => r._id),
  },
], workflow.ultraContextKeyIndex);

// Store the new context ID on the workflow
await ctx.runMutation(api.workflows.updateContextLineage, {
  workflowId,
  techSignalsContextId: ucContext.id,
});
```

#### 2. Consumption — In `buildAgentContext()` for Agents 09–19

```ts
// convex/actions.ts — buildAgentContext() — add this block

const TECH_SIGNAL_AGENTS = new Set([
  "agent-09-techArchitecture",
  "agent-10-databaseDesign",
  "agent-11-apiDesign",
  "agent-12-securitySpec",
  "agent-13-devops",
  "agent-14-testingStrategy",  // optional — add if needed
  "agent-19-bom",
]);

let techConstraintBlock = "";

if (
  TECH_SIGNAL_AGENTS.has(args.agentId) &&
  workflow.techSignalsContextId &&
  isUltraContextConfigured(workflow.ultraContextKeyIndex)
) {
  try {
    const tcCtx = await ucGet(
      workflow.techSignalsContextId,
      {},
      workflow.ultraContextKeyIndex,
    );
    const constraintMsg = tcCtx.data.find(m => m.type === "constraint_prompt");
    if (constraintMsg?.content) {
      techConstraintBlock = String(constraintMsg.content);
    }
  } catch (error) {
    console.warn("[buildAgentContext] Failed to read techSignals UC context:", error);
    // Graceful degradation: agent runs without constraint block
  }
}
```

Then inject `techConstraintBlock` into the prompt (after `"## Dependency Summaries"`, before `"## Skill Template"`):

```ts
// In the prompt array inside buildAgentContext():
techConstraintBlock ? "\n## Technology Constraints (Knowledge Graph)" : "",
techConstraintBlock || "",
```

#### 3. User Correction — UC Versioning in Action

When the user changes cloud provider in the Tech Signal Review card (Step 8), the `updateCloudProvider` mutation now also:

```ts
// convex/techSignals.ts — updateCloudProvider mutation

if (workflow.techSignalsContextId) {
  // Re-query compliance rules for the new provider
  const newRules = await ctx.runQuery(api.complianceRules.getApplicableRules, {
    complianceStandards: signals.complianceRequirements,
    domain: signals.domain,
    provider: args.cloudProvider,
  });
  const newConstraintBlock = formatRulesForPrompt(newRules);

  // Update index 0 (raw signals) — creates UC version N
  await ucUpdate(
    workflow.techSignalsContextId,
    { index: 0, cloudProvider: args.cloudProvider, cloudProviderConfidence: "user-confirmed" },
    { correctedAt: Date.now(), previousProvider: signals.cloudProvider },
    workflow.ultraContextKeyIndex,
  );

  // Update index 1 (formatted constraint block) — creates UC version N+1
  await ucUpdate(
    workflow.techSignalsContextId,
    { index: 1, content: newConstraintBlock, tier1Provider: args.cloudProvider },
    { reason: "user_correction" },
    workflow.ultraContextKeyIndex,
  );
}
```

**Result:**

- Agent-09 (already ran): used the old constraint block — visible at `ucGet(techSignalsContextId, { version: 1 })`
- Agent-10 onward: reads the latest version — sees the corrected AWS → GCP constraint block
- Full audit trail of every correction, automatically versioned

#### 4. Audit & Debugging

```ts
// See full history of techSignals evolution for a workflow
const { data, versions } = await ucGet(workflow.techSignalsContextId, { history: true });
// versions shows: create → user_correction_1 → user_correction_2

// What did agent-09 see?
const { data: agent09View } = await ucGet(workflow.techSignalsContextId, { version: 1 });
// data[1].content → the constraint block at the time agent-09 ran
```

This answers: *"Why did the architecture diagram show Azure services when we wanted AWS?"*

### Schema Change: Add `techSignalsContextId` to `workflows`

```ts
// convex/schema.ts — add to workflows table
techSignalsContextId: v.optional(v.string()),  // UltraContext context ID for tech signals
```

And add to `updateContextLineage` mutation in `convex/workflows.ts`:

```ts
// convex/workflows.ts — updateContextLineage mutation
techSignalsContextId: v.optional(v.string()),
// In handler:
if (args.techSignalsContextId !== undefined) {
  updates.techSignalsContextId = args.techSignalsContextId;
}
```

### Summary: What UltraContext Adds to the Knowledge Graph

| Concern | Without UltraContext | With UltraContext |
| --- | --- | --- |
| Agent-09 gets wrong provider, user corrects it | Agent-10+ also wrong — no versioning | ucUpdate → agents 10+ see the correction |
| Why did agent-09 pick the wrong tech stack? | No audit trail | ucGet(id, { version: 1 }) shows exactly what it saw |
| Formatting constraint block for each agent | Re-query DB + re-format on every agent call | ucGet → data[1].content — pre-formatted, shared |
| User corrects cloud provider 3 times during session | Convex stores only the latest value | UC stores all 3 versions with timestamps and reasons |
| Downstream agents share the same tech context | Each re-infers from DB independently | All read the same techSignalsContextId — guaranteed consistency |

## Problem Statement

The Tech Architecture agent (`agent-09-techArchitecture`) has four core weaknesses:

1. **900-char PRD truncation** — the architecture agent sees almost nothing of the PRD (which is 3,000+ words). Technical constraints in sections 7 & 8 are almost certainly beyond the cutoff.
2. **No structured signal capture** — tech preferences buried in free-form transcript/text with no extraction mechanism.
3. **LLM fills gaps with guesses** — when input is thin, Gemini invents plausible but possibly wrong tech choices.
4. **No cloud provider awareness** — the architecture uses generic component names (e.g. "Object Storage", "Cache") instead of provider-specific service names (e.g. AWS S3, GCP Cloud Storage, Oracle Object Storage). Customers want architectures that reflect their actual cloud platform.

A knowledge graph solves all four by extracting **structured, typed signals** from all upstream artifacts — including an explicit cloud provider preference — and mapping them to **provider-specific tech decisions** before the architecture agent ever runs.

## Focus-First Summary (for non-experts)

If you only remember one thing, the plan is trying to do this:

1. **Capture the important tech signals early** — especially cloud provider, compliance, scale, and integrations.
2. **Store those signals in one shared place** — so every downstream agent sees the same facts.
3. **Turn the signals into clear constraints** — so the architecture agent stops guessing and uses the right provider-specific services.
4. **Add review and admin tooling after the core flow works** — so users can correct mistakes and the team can improve the rules over time.

### Priority Guide: What matters first vs later

This priority table is a rollout guide. **Must-have** items are the minimum needed to improve architecture quality. **Nice-to-have** items improve trust and usability. **Future** items are productization and scaling work.

| Priority | Capability | Why it matters | Main document areas |
| --- | --- | --- | --- |
| Must-have | Capture cloud provider and core tech signals from workflow inputs | Fixes the biggest problem: the architecture agent is missing key facts and fills gaps with guesses | Steps 1, 4, 5, 10 |
| Must-have | Store tech signals in Convex as a structured source of truth | Gives the UI and downstream queries one reliable place to read workflow-level tech decisions | Steps 2, 10 |
| Must-have | Store the shared constraint block in UltraContext with version history | Lets agents 09–19 share the same versioned tech context and preserves correction history | UltraContext section, Step 5, Step 10 |
| Must-have | Inject provider and compliance constraints into downstream agent prompts | Directly improves generated architecture, database, API, security, DevOps, and BOM outputs | Steps 6, 9 |
| Must-have | Increase context for `agent-09-techArchitecture` | Reduces the current 900-character bottleneck and gives the architect more real project detail | Step 7 |
| Nice-to-have | Add a Tech Signal Review card with a simple stack preview | Lets users confirm or correct the detected setup before generation starts | Step 8 |
| Nice-to-have | Ask for cloud provider in the voice flow and support account defaults | Improves detection quality and reduces repeated manual input across projects | Step 4 |
| Nice-to-have | Log user corrections as analytics | Helps improve extraction quality over time by showing where auto-detection is weak | Step 11 |
| Future | Expand admin tooling for managing rules in the UI | Useful once the rule set grows and non-developers need to maintain it safely | Step 12, Phase 6 |
| Future | Expand the BOM service catalog and procurement-grade pricing coverage | Valuable for mature BOM output, but not required to fix the first architecture-quality issues | Tier 3, Phase 2, Phase 6 |

## Implementation Plan

### Step 1: Add Cloud Provider Preference to Schema — Two Levels

Cloud provider preference lives in two places:

#### 1a. Account-Level Default — `userPreferences` table

Add `preferredCloudProvider` as a persistent setting per user. This is their organisation's default cloud:

```ts
// convex/schema.ts — add to userPreferences table
preferredCloudProvider: v.optional(v.union(
  v.literal("aws"),
  v.literal("gcp"),
  v.literal("azure"),
  v.literal("oracle"),
  v.literal("multi-cloud"),
)),
```

Also add to `DEFAULT_PREFERENCES` in `convex/userPreferences.ts`:

```ts
preferredCloudProvider: undefined,  // no default — must be explicitly set
```

#### 1b. Per-Workflow Override — `workflows` table

Add a workflow-level override so individual projects can differ from the account default:

```ts
// convex/schema.ts — add to workflows table
cloudProvider: v.optional(v.union(
  v.literal("aws"),
  v.literal("gcp"),
  v.literal("azure"),
  v.literal("oracle"),
  v.literal("multi-cloud"),
)),
cloudProviderConfidence: v.optional(v.union(
  v.literal("user-confirmed"),   // user explicitly selected it
  v.literal("explicit"),         // user said it in the voice call / document
  v.literal("inferred"),         // extracted from transcript/doc keywords
  v.literal("default"),          // fell back to account-level preference
)),
```

**Files to change:** `convex/schema.ts`, `convex/userPreferences.ts`

### Step 2: Add a `techSignals` Table to the Convex Schema

A structured store for all extracted technology signals per workflow:

```ts
// convex/schema.ts
techSignals: defineTable({
  workflowId: v.id("workflows"),

  // Cloud provider — the most important signal
  cloudProvider: v.optional(v.union(
    v.literal("aws"),
    v.literal("gcp"),
    v.literal("azure"),
    v.literal("oracle"),
    v.literal("multi-cloud"),
  )),
  cloudProviderConfidence: v.optional(v.string()), // "user-confirmed" | "explicit" | "inferred" | "default"

  // Domain and compliance
  domain: v.optional(v.string()),              // "healthcare", "fintech", "ecommerce"
  complianceRequirements: v.array(v.string()), // ["HIPAA", "PCI DSS", "GDPR"]

  // Explicit tech mentions from transcript/document
  explicitTechMentions: v.array(v.object({
    layer: v.string(),       // "frontend", "database", "cloud", "cache", "queue"
    technology: v.string(),  // "React", "PostgreSQL", "Kafka"
    confidence: v.string(),  // "explicit" | "inferred" | "default"
    source: v.string(),      // "transcript", "document", "prd"
  })),

  // Scale signals
  scaleTargets: v.object({
    concurrentUsers: v.optional(v.number()),
    requestsPerSecond: v.optional(v.number()),
    dataVolumeGb: v.optional(v.number()),
  }),

  // Integration and pattern signals
  integrationRequirements: v.array(v.string()), // ["Stripe", "HL7/FHIR", "Salesforce"]
  recommendedPattern: v.optional(v.string()),   // "microservices", "monolith", "serverless"

  createdAt: v.number(),
  updatedAt: v.number(),
})
.index("by_workflow", ["workflowId"])
```

**Files to change:** `convex/schema.ts`

### Step 3: Build the Knowledge Graph in `convex/lib/knowledgeGraph.ts`

#### Why NOT a flat static service map

A static TypeScript object with 100+ services per provider would have serious problems:

- **Maintenance burden** — cloud providers add, rename, and retire services constantly. A hardcoded file goes stale.
- **Token waste** — injecting all 100+ entries into every agent prompt uses context window on rows that are irrelevant to this specific product.
- **Wrong abstraction** — the LLM (Gemini Flash) already knows AWS/GCP/Azure/Oracle service names from training data. Replicating that knowledge in a lookup table duplicates what the model already does well.
- **Stale pricing** — cloud pricing changes quarterly; a static file can never be accurate for BOM generation.

#### The Tiered Design

Instead, the Knowledge Graph is split into three tiers, each with a different purpose and storage mechanism:

```
┌─────────────────────────────────────────────────────────────────────┐
│  TIER 1: LLM Knowledge + Provider Constraint (zero storage)         │
│  "Cloud Provider: AWS. Use ONLY official AWS service names."        │
│  Handles: ~90% of service naming (LLM already knows these)         │
├─────────────────────────────────────────────────────────────────────┤
│  TIER 2: Compliance Rules DB (Convex table — admin-editable)        │
│  Hundreds of guardrails: HIPAA, PCI DSS, FedRAMP, GDPR, SOC 2...  │
│  Indexed by compliance × provider — only relevant rules fetched     │
│  Seeded with ~240 rules, grows without code deploys                 │
├─────────────────────────────────────────────────────────────────────┤
│  TIER 3: BOM Service Catalog (Convex table, queryable by provider)  │
│  SKUs, pricing tiers, metric units — needed for procurement docs    │
│  Handles: exact procurement data for agent-19-bom                   │
│  Admin-editable without code changes                                │
└─────────────────────────────────────────────────────────────────────┘
```

#### Tier 1 — LLM Constraint Prompt (no code needed)

The architecture agent is already calling Gemini Flash which has strong internal knowledge of cloud service names. Instead of a lookup table, we inject a simple hard constraint into the prompt:

```
CLOUD PROVIDER CONSTRAINT (MANDATORY):
  Selected provider: AWS
  You MUST use official AWS service names throughout this document.
  Examples of correct naming:
    ✅ "Amazon S3" not "Object Storage"
    ✅ "Amazon EKS" not "Kubernetes Cluster"
    ✅ "Amazon ElastiCache" not "Redis Cache"
    ✅ "AWS Lambda" not "Serverless Functions"
    ✅ "Amazon CloudFront" not "CDN"
  Do NOT use generic component names. Do NOT use competitor service names.
```

This single instruction — injected from the `techSignals.cloudProvider` field — handles the vast majority of service naming correctly, for free, using knowledge the LLM already has.

#### Tier 2 — Compliance Rules Database (`complianceRules` Convex table)

There could be **hundreds of guardrails** across HIPAA, PCI DSS, FedRAMP, GDPR, SOC 2, COPPA, ISO 27001 — each varying by cloud provider. A TypeScript file has the same maintenance problem as the big static service map: it goes stale, requires code deploys to update, and can't be managed by non-developers.

**The right design: a queryable Convex table, seeded with rules, admin-editable, queried selectively at runtime.**

##### Schema — `complianceRules` table

```ts
// convex/schema.ts — add this table
complianceRules: defineTable({

  // ── Trigger conditions ─────────────────────────────────────────
  // All non-null fields must match for the rule to apply.
  // null means "applies regardless of this dimension"
  compliance: v.optional(v.string()),
  // "HIPAA" | "PCI DSS" | "FedRAMP" | "GDPR" | "SOC 2" |
  // "COPPA" | "FERPA" | "ISO 27001" | "IRAP" | "PIPEDA" | ...
  // null = domain-level rule, applies to domain regardless of compliance standard

  domain: v.optional(v.string()),
  // "healthcare" | "fintech" | "government" | "edtech" | ...
  // null = compliance-only rule, applies to any domain with this compliance flag

  provider: v.union(
    v.literal("aws"),
    v.literal("gcp"),
    v.literal("azure"),
    v.literal("oracle"),
    v.literal("all"),  // applies to every provider
  ),

  // ── Rule content ───────────────────────────────────────────────
  ruleType: v.union(
    v.literal("required"),      // MUST include this service/component
    v.literal("forbidden"),     // MUST NOT use this service/component
    v.literal("prefer"),        // prefer this over the generic LLM choice
    v.literal("config"),        // must be configured in a specific way
    v.literal("region"),        // must use a specific region or cloud tier
    v.literal("note"),          // informational — include in architecture notes section
  ),

  component: v.string(),
  // The architecture layer this rule targets:
  // "database" | "encryption" | "audit" | "network" | "storage" |
  // "compute" | "identity" | "secrets" | "monitoring" | "cicd" | "messaging"

  instruction: v.string(),
  // The exact rule text injected into the agent prompt.
  // Written as a directive the LLM can act on directly.
  // Example: "Use Amazon RDS (PostgreSQL) not DynamoDB for PHI data storage"

  reason: v.string(),
  // Why this rule exists — helps the LLM understand and apply it correctly.
  // Example: "PHI requires structured, auditable, ACID-compliant relational storage"

  regulationRef: v.optional(v.string()),
  // Citation to the actual regulation section — builds trust with auditors.
  // Example: "HIPAA §164.312(a)(2)(iv)" | "PCI DSS Requirement 6.4.1"

  severity: v.union(
    v.literal("mandatory"),      // Non-negotiable — legal/security requirement
    v.literal("recommended"),    // Strong best practice for this compliance framework
    v.literal("informational"),  // Context the architect should note
  ),

  // ── Management ─────────────────────────────────────────────────
  isActive: v.boolean(),
  createdBy: v.string(),         // admin email who created/last edited
  source: v.optional(v.string()), // "AICOE manual" | "HIPAA Security Rule" | "CIS Benchmark"
  createdAt: v.number(),
  updatedAt: v.number(),

}).index("by_compliance", ["compliance"])
  .index("by_compliance_provider", ["compliance", "provider"])
  .index("by_domain", ["domain"])
  .index("by_domain_provider", ["domain", "provider"])
  .index("by_provider", ["provider"])
  .index("by_active", ["isActive"])
  .index("by_component", ["component"])
```

##### Query Pattern — Selective at Runtime

With hundreds of rules in the table, we never load all of them. At signal extraction time, we know the product's `compliance[]`, `domain`, and `provider`. We run **three targeted queries** and union the results:

```ts
// convex/complianceRules.ts

export const getApplicableRules = query({
  args: {
    complianceStandards: v.array(v.string()),  // ["HIPAA", "PCI DSS"]
    domain: v.optional(v.string()),             // "healthcare"
    provider: v.string(),                       // "aws"
  },
  handler: async (ctx, args) => {
    const results: ComplianceRule[] = [];

    // Query 1: Rules specific to compliance + this provider
    for (const standard of args.complianceStandards) {
      const specific = await ctx.db
        .query("complianceRules")
        .withIndex("by_compliance_provider", q =>
          q.eq("compliance", standard).eq("provider", args.provider as any))
        .filter(q => q.eq(q.field("isActive"), true))
        .collect();
      results.push(...specific);
    }

    // Query 2: Rules for compliance + all providers (cross-cloud rules)
    for (const standard of args.complianceStandards) {
      const crossProvider = await ctx.db
        .query("complianceRules")
        .withIndex("by_compliance_provider", q =>
          q.eq("compliance", standard).eq("provider", "all"))
        .filter(q => q.eq(q.field("isActive"), true))
        .collect();
      results.push(...crossProvider);
    }

    // Query 3: Domain-level rules (e.g. "healthcare" rules not tied to a specific compliance)
    if (args.domain) {
      const domainSpecific = await ctx.db
        .query("complianceRules")
        .withIndex("by_domain_provider", q =>
          q.eq("domain", args.domain!).eq("provider", args.provider as any))
        .filter(q =>
          q.and(
            q.eq(q.field("isActive"), true),
            q.eq(q.field("compliance"), undefined), // domain-only rules
          ))
        .collect();
      results.push(...domainSpecific);
    }

    // Deduplicate by _id, sort mandatory first
    const unique = Array.from(new Map(results.map(r => [r._id, r])).values());
    return unique.sort((a, b) => {
      const order = { mandatory: 0, recommended: 1, informational: 2 };
      return order[a.severity] - order[b.severity];
    });
  },
});
```

A HIPAA + AWS product might return **30-50 rules**. A multi-framework product (HIPAA + PCI DSS + SOC 2) might return **80-100 rules**. Still manageable.

##### Prompt Injection — Compact Format

The queried rules are formatted into a compact, scannable block before being injected into the agent prompt. The format is designed to be brief per rule so even 80 rules stay within reasonable token limits:

```ts
// convex/lib/formatComplianceRules.ts

export function formatRulesForPrompt(rules: ComplianceRule[]): string {
  const mandatory   = rules.filter(r => r.severity === "mandatory");
  const recommended = rules.filter(r => r.severity === "recommended");
  const info        = rules.filter(r => r.severity === "informational");

  const formatRule = (r: ComplianceRule) => {
    const tag = r.ruleType.toUpperCase();  // REQUIRED | FORBIDDEN | CONFIG | etc.
    const ref = r.regulationRef ? ` [${r.regulationRef}]` : "";
    return `  [${tag}] ${r.instruction}${ref}`;
  };

  const lines = [
    "=== COMPLIANCE GUARDRAILS (MANDATORY — do not omit) ===",
    ...mandatory.map(formatRule),
  ];

  if (recommended.length > 0) {
    lines.push("", "=== COMPLIANCE GUARDRAILS (RECOMMENDED) ===");
    lines.push(...recommended.map(formatRule));
  }

  if (info.length > 0) {
    lines.push("", "=== ARCHITECTURE NOTES (informational) ===");
    lines.push(...info.map(formatRule));
  }

  return lines.join("\n");
}
```

**Example output for a HIPAA + AWS healthcare product (~30 rules):**

```
=== COMPLIANCE GUARDRAILS (MANDATORY — do not omit) ===
  [REQUIRED] AWS CloudTrail — log all API calls and data access [HIPAA §164.312(b)]
  [REQUIRED] AWS KMS with customer-managed keys — encryption at rest [HIPAA §164.312(a)(2)(iv)]
  [FORBIDDEN] Amazon DynamoDB for PHI — use Amazon RDS (PostgreSQL) instead [HIPAA §164.312]
  [REQUIRED] Amazon VPC with private subnets — no PHI processing in public subnets
  [REQUIRED] AWS WAF — network perimeter for PHI environments [HIPAA §164.312(e)(1)]
  [CONFIG] Amazon RDS Multi-AZ enabled — availability for PHI systems [HIPAA §164.312(a)(2)(ii)]
  [REQUIRED] AWS Secrets Manager — no hardcoded credentials in code [HIPAA §164.312(a)(2)(i)]
  [REQUIRED] Amazon S3 server-side encryption enabled — no unencrypted PHI in object storage
  [FORBIDDEN] Public S3 buckets for any PHI data
  [REQUIRED] AWS Config — continuous compliance monitoring [HIPAA §164.308(a)(1)]
  [REQUIRED] Amazon GuardDuty — threat detection [HIPAA §164.308(a)(6)]
  [CONFIG] Minimum 6-year CloudTrail log retention [HIPAA §164.316(b)(2)]
  [REQUIRED] HL7/FHIR API layer — standard healthcare interoperability protocol
  [CONFIG] HTTPS/TLS 1.2+ for all data in transit [HIPAA §164.312(e)(2)(ii)]

=== COMPLIANCE GUARDRAILS (RECOMMENDED) ===
  [PREFER] Amazon Macie — automated PHI detection and classification in S3
  [PREFER] AWS Security Hub — centralised compliance dashboard and scoring
  [PREFER] Amazon Inspector — automated vulnerability scanning for EC2/containers
  [CONFIG] Enable deletion protection on RDS — prevent accidental PHI loss

=== ARCHITECTURE NOTES (informational) ===
  [NOTE] A Business Associate Agreement (BAA) with AWS is required before storing PHI
  [NOTE] AWS GovCloud may be required for certain government healthcare contracts
```

This is ~2,500 chars for 20 rules — very reasonable token usage. Each rule is a single scannable line.

##### Seed Data Strategy

Initial seed covers the major compliance frameworks. Grows over time:

| Framework | Scope | Estimated Rules |
| --- | --- | --- |
| HIPAA | AWS, GCP, Azure, Oracle, all | ~60 rules |
| PCI DSS | AWS, GCP, Azure, Oracle, all | ~50 rules |
| FedRAMP | AWS, Azure, Oracle | ~30 rules |
| GDPR | all (provider-agnostic) | ~25 rules |
| SOC 2 | all | ~20 rules |
| COPPA / FERPA | all | ~15 rules |
| ISO 27001 | all | ~20 rules |
| Domain: healthcare | oracle (specific) | ~10 rules |
| Domain: government | all | ~10 rules |
| Total initial seed |  | ~240 rules |

Seeded via `convex/seedComplianceRules.ts` — a one-time seeding action (similar to existing `convex/seed.ts`). Admins can add more through the UI without code changes.

#### Domain, Compatibility, and Scale graphs — small TypeScript file

These stay lean — they're **signal detectors**, not rule stores. The Domain graph tells us which compliance standards to trigger; the Compliance Rules database holds what those standards actually require:

```ts
// convex/lib/knowledgeGraph.ts — lightweight signal detectors only

export const DOMAIN_GRAPH: Record<string, {
  compliance: string[];
  preferredCloud?: string[];
  architectureHints: string[];
}> = {
  "healthcare": {
    compliance: ["HIPAA"],
    preferredCloud: ["aws", "azure"],
    architectureHints: ["HL7/FHIR API layer", "audit trail mandatory", "structured DB required"],
  },
  "fintech": {
    compliance: ["PCI DSS", "SOC 2"],
    architectureHints: ["WAF mandatory", "secrets manager required", "fraud detection layer"],
  },
  "government": {
    compliance: ["FedRAMP", "ISO 27001"],
    preferredCloud: ["aws", "azure", "oracle"],
    architectureHints: ["sovereign region required", "zero-trust network"],
  },
  "ecommerce": {
    compliance: ["PCI DSS"],
    architectureHints: ["CDN mandatory", "session cache", "payment gateway"],
  },
  "edtech": {
    compliance: ["COPPA", "FERPA"],
    architectureHints: ["video streaming layer", "progress tracking", "content delivery"],
  },
};

// Tech mention → implied components (~10 entries — stays small by design)
export const TECH_COMPAT_GRAPH: Record<string, {
  implies: string[];
  compliance?: string[];
}> = {
  "kafka":        { implies: ["event-streaming layer", "schema registry"] },
  "kubernetes":   { implies: ["container registry", "load balancer", "ingress controller"] },
  "stripe":       { implies: ["webhook handler", "idempotency layer"], compliance: ["PCI DSS"] },
  "react-native": { implies: ["mobile API gateway", "push notification service"] },
};

// Scale → architectural pattern (3 tiers — intentionally simple)
export const SCALE_PATTERN_GRAPH = [
  { maxUsers: 1_000,   pattern: "monolith",         hints: ["single DB", "minimal cache"] },
  { maxUsers: 50_000,  pattern: "modular-monolith",  hints: ["read replicas", "cache layer"] },
  { maxUsers: Infinity, pattern: "microservices",    hints: ["event bus", "API gateway", "per-service DB"] },
];
```

**Files to create:** `convex/lib/knowledgeGraph.ts`, `convex/complianceRules.ts`, `convex/lib/formatComplianceRules.ts`, `convex/seedComplianceRules.ts`

#### Tier 3 — BOM Service Catalog (Convex table, admin-editable)

The BOM agent (`agent-19`) is the **only** place where exact SKUs, pricing tiers, and metric units matter — because it generates procurement documents. This data belongs in a Convex table, not TypeScript, because:

- Pricing changes quarterly and should be updatable without a code deploy
- Only the ~10-15 services actually used in a given architecture need to be fetched
- AICOE admins should be able to update it via a UI

```ts
// convex/schema.ts — new table
cloudServiceCatalog: defineTable({
  provider: v.union(v.literal("aws"), v.literal("gcp"), v.literal("azure"), v.literal("oracle")),
  componentType: v.string(),   // "managed-sql-db", "object-storage", "cache", etc.
  serviceName: v.string(),     // "Amazon RDS", "Oracle Autonomous Database"
  sku: v.string(),             // "db.t3.medium", "ECPU-serverless"
  pricingModel: v.string(),    // "per-hour", "per-request", "per-GB"
  estimatedMonthlyCost: v.optional(v.string()), // "$150-400/month typical"
  pricingUrl: v.optional(v.string()),
  lastUpdated: v.number(),
  isActive: v.boolean(),
})
.index("by_provider", ["provider"])
.index("by_provider_component", ["provider", "componentType"])
```

At BOM generation time, `extractTechSignals` already knows the cloud provider and which ~10-15 component types the architecture uses. The query is:

```ts
// Fetch only the rows we actually need — not the entire catalog
ctx.db.query("cloudServiceCatalog")
  .withIndex("by_provider", q => q.eq("provider", techSignals.cloudProvider))
  .filter(q => identifiedComponents.includes(q.field("componentType")))
  .collect()
// Returns ~10-15 rows, not 100+
```

**Files to change:** `convex/schema.ts`  
**Files to create:** `convex/cloudServiceCatalog.ts` (queries + admin mutations)

### Step 4: Capture Cloud Provider at Three Points

#### 4a. Voice Call — AI Asks Directly

Update the Ultravox voice agent system prompt to ask about cloud provider early in the discovery call:

> *"Which cloud platform does your organisation use — AWS, Google Cloud, Azure, Oracle Cloud, or are you cloud-agnostic?"*

This is the highest-confidence capture. The answer goes into the transcript and gets extracted by `extractTechSignals`.

**Files to change:** `app/api/ultravox/` (voice agent system prompt)

#### 4b. Pre-Pipeline UI Selector — Before "Generate Documents"

In the workspace UI, before the pipeline starts, show a cloud provider selector as part of the "Tech Signal Review" card (Step 8 below):

```
┌─────────────────────────────────────────────────────┐
│ ☁️  Cloud Provider                                   │
│                                                      │
│  ○ AWS    ○ Google Cloud    ○ Azure    ○ Oracle      │
│  ○ Multi-Cloud / Provider-Agnostic                   │
│                                                      │
│  Detected from your input: AWS  (change?)            │
└─────────────────────────────────────────────────────┘
```

User can confirm the auto-detected provider or override it. Selection is saved to `workflows.cloudProvider` with `confidence: "user-confirmed"`.

#### 4c. Account Preferences — Persistent Default

In the user preferences page, add a "Default Cloud Provider" setting. When set, every new workflow inherits it unless overridden. Stored in `userPreferences.preferredCloudProvider`.

**Files to change:** `app/dashboard/settings/` or `app/components/preferences/`

### Step 5: Create `extractTechSignals` Convex Action

A new step that runs **after the PRD completes** and **before `agent-09` starts**. It:

1. Reads the **full** transcript, uploaded document, PRD, BRD, and functional requirements (no 900-char limit)
2. Resolves the cloud provider: `user-confirmed` → `explicit` → `inferred` → `userPreferences default`
3. Calls Gemini with a structured extraction prompt — output is valid JSON with domain, scale, compliance, tech, and integration signals
4. Runs the JSON through the Knowledge Graph to enrich inferred signals using the Domain and Compat graphs
5. Saves to the `techSignals` table on the workflow

Trigger: In `queue.ts` after `agent-08-prd` completes, before scheduling `agent-09-techArchitecture`.

**Files to create:** `convex/extractTechSignals.ts`  
**Files to change:** `convex/queue.ts`

### Step 6: Modify `buildAgentContext` for `agent-09-techArchitecture`

In `convex/actions.ts`, when building context for `agent-09`, apply all three tiers in sequence and inject a compact, focused block into the prompt:

#### What gets injected (the full block is ~300 chars, not 3,000):

```
=== CLOUD PROVIDER & ARCHITECTURE CONSTRAINTS ===

TIER 1 — PROVIDER CONSTRAINT (mandatory):
  Cloud Provider: AWS (user-confirmed)
  Use ONLY official AWS service names throughout.
  Examples: "Amazon S3" not "Object Storage", "Amazon EKS" not "Kubernetes",
  "Amazon ElastiCache" not "Redis", "AWS Lambda" not "Serverless Functions".
  Do NOT use generic names. Do NOT use competitor service names.

TIER 2 — COMPLIANCE-REQUIRED SERVICES (from knowledge graph, cannot be omitted):
  Domain: Healthcare | Compliance: HIPAA
  • MUST include: AWS CloudTrail (immutable audit log — HIPAA mandatory)
  • MUST include: AWS KMS with customer-managed keys (HIPAA encryption requirement)
  • MUST use: Amazon RDS not DynamoDB for PHI data (structured + auditable)
  • MUST include: AWS WAF (PCI DSS Req 6.4 — also best practice for health data)

TIER 3 — SCALE & PATTERN:
  Concurrent Users: ~5,000 → Pattern: Modular Monolith (not full microservices)
  Required additions: read replicas, ElastiCache caching layer
  Integration requirements: HL7/FHIR API layer, EHR system connectors

=== END CONSTRAINTS — generate architecture using ONLY AWS services ===
```

This block is:

- **Small** — ~300 chars regardless of how many services exist in the catalog
- **Precise** — only the compliance rules relevant to THIS product's domain
- **Actionable** — the LLM knows AWS service names from training; it just needs permission and constraints

The LLM handles the rest using its internal knowledge. No lookup table needed for `Amazon SQS` vs generic "Message Queue" — the provider constraint instruction covers that.

**Files to change:** `convex/actions.ts` → `buildAgentContext()`

### Step 7: Increase Dependency Context for `agent-09`

Add `agent-09-techArchitecture` to `EXTRA_CONTEXT_ARTIFACTS_BY_AGENT` in `convex/actions.ts`:

```ts
"agent-09-techArchitecture": [
  "prd",                    // currently its only dependency — business requirements
  "brd",                    // often contains tech constraints and vendor preferences
  "functionalRequirements", // explicit system-level requirements
  "useCases",               // reveals integration touchpoints and external systems
],
```

Also raise the truncation limit from **900 → 2,000 chars** for architecture's dependency summaries.

**Files to change:** `convex/actions.ts`

### Step 8: Tech Signal Review UI Card

Between voice call completion and "Generate Documents", show a review card that lets customers confirm or override all detected signals — especially cloud provider:

```
┌──────────────────────────────────────────────────────────────────┐
│ 🔍 Detected Technology Profile                      [Edit] [✓]   │
├──────────────────────────────────────────────────────────────────┤
│ ☁️  Cloud Provider      AWS              [detected] [change ▾]   │
│ 🏥  Domain              Healthcare                               │
│ 🔒  Compliance          HIPAA                                    │
│ 📐  Architecture        Microservices                            │
│ 👥  Scale               ~5,000 concurrent users                  │
│ 🔗  Integrations        HL7/FHIR, EHR systems                    │
├──────────────────────────────────────────────────────────────────┤
│ Resolved Stack Preview:                                          │
│   Database → Amazon RDS (PostgreSQL)                             │
│   Cache    → Amazon ElastiCache                                  │
│   Storage  → Amazon S3                                           │
│   CI/CD    → AWS CodePipeline                                    │
│                                      [Confirm & Generate ▶]      │
└──────────────────────────────────────────────────────────────────┘
```

When the user changes the cloud provider, the "Resolved Stack Preview" updates live using `CLOUD_SERVICE_MAP` — before the pipeline even starts.

**Files to change:** `app/dashboard/` or `app/components/` (workspace view)

### Step 9: Share `techSignals` with All Phase 4 Downstream Agents

The same compact constraint block — provider + applicable compliance rules — is injected into every Phase 4 agent. Each agent applies Tier 1 and Tier 2 for their specific scope:

| Agent | Tier 1 (provider) | Tier 2 (compliance rules injected) | Tier 3 (BOM catalog) |
| --- | --- | --- | --- |
| agent-10-databaseDesign | "Use AWS database service names" | HIPAA: use RDS not DynamoDB for PHI | ❌ not needed |
| agent-11-apiDesign | "Use AWS API service names" | HIPAA: include CloudTrail hooks in API design | ❌ not needed |
| agent-12-securitySpec | "Use AWS security service names" | All HIPAA compliance rules injected | ❌ not needed |
| agent-13-devops | "Use AWS DevOps service names" | FedRAMP if applicable: GovCloud region | ❌ not needed |
| agent-19-bom | "Use AWS service names + SKUs" | All rules — full compliance context | ✅ queries catalog for SKUs and pricing |

Agent-19 (BOM) is the **only** agent that queries the Tier 3 `cloudServiceCatalog` table. It fetches only the rows matching `provider=aws` and the ~10-15 component types identified in `techSignals`, never the full catalog.

**Files to change:** `convex/actions.ts` → `buildAgentContext()` for agents 10–13, 19

### Step 10: Add a `getTechSignals` Query

A simple Convex query to expose signals to the frontend:

```ts
export const getTechSignals = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    return ctx.db.query("techSignals")
      .withIndex("by_workflow", q => q.eq("workflowId", args.workflowId))
      .first();
  }
});

export const updateCloudProvider = mutation({
  args: {
    workflowId: v.id("workflows"),
    cloudProvider: v.union(
      v.literal("aws"), v.literal("gcp"),
      v.literal("azure"), v.literal("oracle"), v.literal("multi-cloud")
    ),
  },
  handler: async (ctx, args) => {
    // Update workflow
    await ctx.db.patch(args.workflowId, {
      cloudProvider: args.cloudProvider,
      cloudProviderConfidence: "user-confirmed",
    });
    // Update techSignals if exists
    const signals = await ctx.db.query("techSignals")
      .withIndex("by_workflow", q => q.eq("workflowId", args.workflowId))
      .first();
    if (signals) {
      await ctx.db.patch(signals._id, {
        cloudProvider: args.cloudProvider,
        cloudProviderConfidence: "user-confirmed",
        updatedAt: Date.now(),
      });
    }
  }
});
```

**Files to create:** `convex/techSignals.ts`

### Step 11: Feed User Corrections Back as Analytics

When users correct the cloud provider or any other signal, log it as an analytics event. Over time this reveals:

- Which cloud providers are most common by domain
- Which auto-detections are most frequently wrong
- Industry-specific patterns to improve the Knowledge Graph

**Files to change:** `convex/analytics.ts`

### Step 12: Add a `knowledgeGraphRules` Admin Table (Optional)

An optional Convex table so AICOE admins can update domain→tech and provider→service mappings through a UI without code changes — making the Knowledge Graph editable as a product feature:

```ts
knowledgeGraphRules: defineTable({
  ruleType: v.union(
    v.literal("domain"),
    v.literal("cloudServiceMap"),
    v.literal("techCompat"),
    v.literal("scalePattern"),
  ),
  trigger: v.string(),           // "healthcare", "oracle", "supabase", ">10000 users"
  implications: v.array(v.string()),
  cloudProvider: v.optional(v.string()), // for cloudServiceMap rules
  priority: v.number(),
  createdBy: v.string(),
  isActive: v.boolean(),
  createdAt: v.number(),
})
```

**Files to change:** `convex/schema.ts`

## Design Principle: Don't Replicate What the LLM Knows

The key insight driving the tiered design:

| Concern | Wrong approach | Right approach |
| --- | --- | --- |
| Service naming | Static lookup table with 100+ entries | Tier 1 provider constraint — LLM knows the names |
| Compliance rules | Hope LLM gets it right | Tier 2 curated overrides — ~25 rules for the cases it gets wrong |
| BOM pricing/SKUs | Hardcode in TypeScript | Tier 3 Convex table — admin-editable, queried selectively |
| Context size | Inject all 100+ rows | Inject ~300 char constraint block + only applicable compliance rules |

The Knowledge Graph's real job is **signal extraction and constraint injection**, not being a service catalog.

## Summary of What Changes

| Layer | Before | After |
| --- | --- | --- |
| Architecture service names | Generic ("Object Storage", "Cache") | Provider-specific via Tier 1 constraint prompt |
| Compliance-required services | Never guaranteed | Tier 2 rules force required components for domain/compliance |
| Cloud provider selection | Never captured — LLM guesses | Captured at 3 points: voice call, UI selector, account preferences |
| PRD context to agent-09 | 900 chars truncated free text | Structured JSON signals (~300 char constraint block) |
| BOM SKUs and pricing | Generic or stale | Tier 3 Convex table, admin-editable, fetched selectively |
| Context window usage | Potentially wasted on irrelevant rows | Only the applicable ~25 rules injected, not the full catalog |
| Downstream agents (10–13, 19) | Each re-infers from scratch | All share same techSignals + same Tier 1/2 constraint block |
| User corrections | Re-run whole pipeline | Single signal review card — change provider, preview, confirm |

## Files Affected

| File | Change Type | UltraContext Touch? |
| --- | --- | --- |
| convex/schema.ts | Add complianceRules, techSignals, cloudServiceCatalog tables; add cloudProvider + techSignalsContextId to workflows; add preferredCloudProvider to userPreferences | ✅ techSignalsContextId field |
| convex/userPreferences.ts | Add preferredCloudProvider to DEFAULT_PREFERENCES | — |
| convex/workflows.ts | Add techSignalsContextId to updateContextLineage mutation | ✅ stores UC context ID |
| convex/lib/knowledgeGraph.ts | New — domain graph, tech compat graph, scale pattern graph (lightweight signal detectors only) | — |
| convex/lib/formatComplianceRules.ts | New — formats queried rules into compact prompt block | ✅ output stored as UC message[1] |
| convex/complianceRules.ts | New — getApplicableRules query + admin CRUD mutations | — |
| convex/seedComplianceRules.ts | New — seeds ~240 initial rules (HIPAA, PCI DSS, FedRAMP, GDPR, SOC 2, COPPA, ISO 27001) | — |
| convex/extractTechSignals.ts | New — extraction action; queries compliance rules; creates techSignalsContextId UC context with 2 messages; stores in both Convex and UC | ✅ ucCreate + ucAppend |
| convex/techSignals.ts | New — getTechSignals query + updateCloudProvider mutation; mutation runs ucUpdate to version the correction | ✅ ucUpdate on correction |
| convex/cloudServiceCatalog.ts | New — Tier 3 BOM catalog queries + admin mutations | — |
| convex/actions.ts | buildAgentContext(): add TECH_SIGNAL_AGENTS set + ucGet(techSignalsContextId) block; inject techConstraintBlock; raise truncation 900→2000; update EXTRA_CONTEXT_ARTIFACTS_BY_AGENT for agent-09 | ✅ ucGet per agent |
| convex/lib/constants.ts | Add agent-09-techArchitecture to EXTRA_CONTEXT_ARTIFACTS_BY_AGENT | — |
| convex/queue.ts | Trigger extractTechSignals after agent-08-prd completes | — |
| convex/analytics.ts | Log cloud provider corrections | — |
| app/api/ultravox/ | Add cloud provider question to voice agent prompt | — |
| app/dashboard/ or app/components/ | Add Tech Signal Review card with cloud provider selector | — |
| app/dashboard/settings/ | Add preferred cloud provider to account preferences UI | — |
| app/admin/compliance-rules/ | New — Admin UI to browse, add, edit, disable compliance rules | — |

## Quick Tracking Checklist (simple view)

This section mirrors the detailed implementation order below, but in a way that is easier to track for a non-expert.

### Phase 1 — Core data foundation

- [ ] Add cloud provider fields to `userPreferences` and `workflows`
- [ ] Add the `techSignals` table
- [ ] Add `techSignalsContextId` support to workflow context lineage
- [ ] Add the lightweight knowledge-graph helper files

### Phase 2 — Rules and catalog data

- [ ] Add the `complianceRules` query layer and seed data
- [ ] Add the BOM service catalog query layer and seed data
- [ ] Keep compliance rules editable without hardcoding everything in prompt logic

### Phase 3 — Extraction and shared tech context

- [ ] Add `getTechSignals` and `updateCloudProvider`
- [ ] Build `extractTechSignals` so it reads full upstream artifacts, enriches the signals, and saves them
- [ ] Create the dedicated UltraContext tech-signals context for each workflow
- [ ] Store both raw signals and the formatted constraint block

### Phase 4 — Prompt injection for downstream agents

- [ ] Update `buildAgentContext()` to read the shared tech-signals context
- [ ] Inject provider and compliance constraints into agents 09–13 and 19
- [ ] Increase architecture context size and include more upstream artifacts for agent-09

### Phase 5 — User-facing capture and review

- [ ] Ask about cloud provider during the voice interview
- [ ] Add the Tech Signal Review card before document generation
- [ ] Add account-level default cloud provider preferences

### Phase 6 — Operations, analytics, and admin tooling

- [ ] Log user corrections for learning and reporting
- [ ] Add admin tooling for managing compliance rules over time
- [ ] Expand the productized management layer only after the core generation flow is stable

## Suggested Implementation Order

### Phase 1: Schema & Static Foundation (no pipeline impact)

1. `convex/schema.ts` — add `complianceRules`, `techSignals`, `cloudServiceCatalog` tables; add `cloudProvider` + `techSignalsContextId` to `workflows`; add `preferredCloudProvider` to `userPreferences`
2. `convex/userPreferences.ts` — add `preferredCloudProvider` to `DEFAULT_PREFERENCES`
3. `convex/workflows.ts` — add `techSignalsContextId` to `updateContextLineage` mutation
4. `convex/lib/knowledgeGraph.ts` — domain/compat/scale graphs (pure TypeScript, no side effects)
5. `convex/lib/formatComplianceRules.ts` — rule formatter utility (used by extraction + UC update)

### Phase 2: Rule Database & Seeding

6. `convex/complianceRules.ts` — `getApplicableRules` query + admin CRUD mutations
7. `convex/seedComplianceRules.ts` — seed ~240 initial rules, run once
8. `convex/cloudServiceCatalog.ts` — Tier 3 BOM catalog queries + admin mutations + seed data

### Phase 3: Signal Extraction + UltraContext Integration (core of the plan)

9. `convex/techSignals.ts` — `getTechSignals` query + `updateCloudProvider` mutation (includes UC update logic)
10. `convex/extractTechSignals.ts` — signal extraction action: reads artifacts → calls Gemini → queries `getApplicableRules` → formats block → **creates `techSignalsContextId` UC context** → stores both in Convex and UC
11. `convex/queue.ts` — wire `extractTechSignals` into pipeline after agent-08-prd completes, before agent-09 is scheduled

### Phase 4: Agent Prompt Injection (leverage the UC context)

12. `convex/actions.ts` — add `TECH_SIGNAL_AGENTS` set + `ucGet(techSignalsContextId)` block in `buildAgentContext()`; inject `techConstraintBlock` into prompt for agents 09–13, 19; raise truncation limit 900 → 2,000 chars; add `agent-09` to `EXTRA_CONTEXT_ARTIFACTS_BY_AGENT`
13. `convex/lib/constants.ts` — add `agent-09-techArchitecture` entry to `EXTRA_CONTEXT_ARTIFACTS_BY_AGENT`

### Phase 5: Voice & UI Capture

14. `app/api/ultravox/` — add cloud provider question to Ultravox voice agent system prompt
15. UI — Tech Signal Review card (workspace view) with cloud provider selector + "Resolved Stack Preview"
16. `app/dashboard/settings/` — account-level cloud provider preference (reads/writes `userPreferences.preferredCloudProvider`)

### Phase 6: Admin & Analytics

17. `convex/analytics.ts` — log cloud provider correction events
18. `app/admin/compliance-rules/` — Admin UI to browse, filter, add, edit, disable, bulk import rules

### UltraContext Integration Checklist

- [ ] `techSignalsContextId` field added to `workflows` schema
- [ ] `updateContextLineage` mutation handles `techSignalsContextId`
- [ ] `extractTechSignals` creates UC context with 2 messages (raw signals + formatted block)
- [ ] `buildAgentContext()` reads `techSignalsContextId` via `ucGet` for agents 09–19
- [ ] `updateCloudProvider` mutation runs `ucUpdate` to version the correction
- [ ] Graceful degradation: if UC fails, agent continues without constraint block (existing pattern)
- [ ] `getTechSignals` Convex query updated to also return `techSignalsContextId` for frontend use
