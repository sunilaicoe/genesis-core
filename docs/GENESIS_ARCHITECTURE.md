# Genesis V4 — Unified Architecture Document

**Version:** 4.0 — Final
**Date:** 29 April 2026
**Authors:** Rohith Bollineni (CTO), Srinivas Karri (CEO)
**Status:** Approved Architecture — Implementation Starting

---

## 1. What Genesis Is Becoming

Genesis today is a **static 20-agent pipeline** that turns a 5-minute voice conversation into 20 documents. Same pipeline, same agents, same output format — regardless of whether you're building a healthcare app, a fintech platform, or a marketing campaign.

**Genesis V4 is a dynamic autonomous agent platform.** It:

1. **Listens** to the user (voice or text)
2. **Understands** what domain, what problem, what artifacts are needed
3. **Plans** a dynamic workflow — selecting agents, skills, and tools based on the specific request
4. **Executes** with quality verification at every step — auto-fixing failures, escalating to humans when needed
5. **Learns** from every session — creating new skills, improving existing ones, accumulating domain knowledge
6. **Remembers** across sessions — agent memory, tenant preferences, domain patterns

**Think Hermes, not Jenkins.** A super-agent that orchestrates specialized sub-agents, each with skills, memory, tools, and quality contracts — running on a durable graph workflow with deterministic verification.

---

## 2. The 10 Problems We're Solving

From the April 28, 2026 team meeting — these are the fundamental limitations of Genesis V3:

| # | Problem | Impact | V4 Solution |
|---|---------|--------|-------------|
| 1 | **No agent memory** | BRD agent makes same mistakes every session | Agent Memory System (session/pattern/feedback/contract-failure) |
| 2 | **No quality verification** | Garbage output goes undetected | Contract-Gated Quality Protocol (deterministic PASS/FAIL) |
| 3 | **No delegation** | Architecture agent can't spawn research sub-agent | Agent Delegation (max 2 levels, Convex actions) |
| 4 | **No learning** | Session 100 = Session 1 | Flywheel (gap detection → demand ranking → auto skill creation) |
| 5 | **No traceability** | Can't map REQ-AUTH → BRD §3.2 → TC-007 | Traceability Graph (REQ-ID → artifact section → test case) |
| 6 | **No human gates** | Pipeline runs even when quality is poor | DAG approval + contract escalation + mid-execution checkpoints |
| 7 | **No dynamic routing** | Same pipeline for healthcare, fintech, software | Intent Router → Domain Swarm selection → Dynamic DAG |
| 8 | **No durability** | Server crash at agent 14 = restart from agent 1 | Convex Workflow Component (durable, resumable, idempotent) |
| 9 | **No inter-agent communication** | Agents can't validate upstream or ask questions | output_key pattern + inter-agent validation protocol |
| 10 | **Domain-agnostic output** | BRD writes same way for all domains | Domain Swarms with domain-specific skills and knowledge |

---

## 3. The Five Pillars

### Pillar 1: Convex Agent Platform (Base Layer)

Every Genesis agent is a **Convex Agent Component** — not a raw function call.

```
┌─────────────────────────────────────────────────────┐
│  CONVEX AGENT COMPONENT                              │
│  ┌─────────────────────────────────────────────┐    │
│  │  Thread      — persistent conversation log   │    │
│  │  Messages    — automatic history + search    │    │
│  │  Streaming   — real-time response to UI      │    │
│  │  Tools       — function calling + MCP        │    │
│  │  Skills/     — loaded at runtime by domain   │    │
│  │  Memory/     — persistent, searchable        │    │
│  │  Contracts/  — quality verification rules    │    │
│  │  Delegation/ — spawn sub-agents              │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

**Key difference from V3:** Agents are entities with state, not stateless function calls. They have threads, message history, tools, and can delegate to sub-agents.

**Agent Definition Pattern:**
```typescript
import { Agent } from "@convex-dev/agents";
import { openai } from "@ai-sdk/openai";
import { components } from "../_generated/api";

const brdAgent = new Agent(components.agent, {
  name: "Business Requirements Document Agent",
  chat: openai.chat("gpt-4o"),
  instructions: `You generate comprehensive Business Requirements Documents.
    Follow the SKILL.md template exactly. Address all REQ-IDs from the
    problem statement. Include functional requirements, non-functional
    requirements, constraints, and assumptions.`,
  tools: {
    requirementLookup,    // Look up REQ-IDs from upstream
    templateLoader,       // Load SKILL.md template
    contractChecker,      // Self-check against contract
    vendorCatalogueQuery, // Query vendor catalogues
    delegateToSubagent,   // Spawn sub-agent for parallel work
  },
});
```

### Pillar 2: UltraContext (Shared Memory)

Four layers of context, each with different scope and lifetime:

```
┌─────────────────────────────────────────────────────┐
│  GLOBAL CONTEXT (shared across all tenants)           │
│  ├── Vendor Catalogues (AWS, Azure, GCP, SaaS)       │
│  ├── Regulatory KBs (GDPR, HIPAA, SOC2, ISO 27001)  │
│  ├── Domain Knowledge (industry patterns)             │
│  └── Platform State (agent registry, skill versions)  │
├─────────────────────────────────────────────────────┤
│  AGENT CONTEXT (per agent)                            │
│  ├── Skills (loaded from convex/skills/ at runtime)   │
│  ├── Memory (loaded from agentMemories table)         │
│  ├── Contracts (loaded from contracts/)               │
│  └── Tools (configured per agent + MCP)               │
├─────────────────────────────────────────────────────┤
│  TENANT CONTEXT (per customer)                        │
│  ├── Preferences (tech stack, compliance, budget)     │
│  ├── History (past sessions, past artifacts)          │
│  ├── Branding (company name, logo, style)             │
│  └── Integrations (connected services, APIs)          │
├─────────────────────────────────────────────────────┤
│  SESSION CONTEXT (per workflow run)                   │
│  ├── Transcript (voice intake)                        │
│  ├── Artifacts (all generated documents)              │
│  ├── State dict (agent outputs via output_key)        │
│  ├── Decisions (user choices and overrides)           │
│  └── Feedback (user corrections and approvals)        │
└─────────────────────────────────────────────────────┘
```

**output_key Pattern (from ADK v2 session.state):**
```typescript
// Each agent declares what state key it writes
const visionAgent = new Agent(components.agent, {
  name: "Vision & Strategy",
  output_key: "vision_statement",  // Auto-saved to session state
  instructions: "Create a compelling vision statement...",
});

// Subsequent agents reference it via {variable_name}
const brdAgent = new Agent(components.agent, {
  name: "BRD Agent",
  instructions: "Create a BRD based on the vision: {vision_statement}",
});
```

**UltraContext Versioning:**
- User corrections create new versions
- Old agents' context is preserved (time-travel debugging)
- Full audit trail of every correction

### Pillar 3: Contract-Gated Quality Protocol

Every agent output passes through four verification layers:

```
Agent Output
      ↓
┌─────────────────────────────────────────┐
│ LAYER A: Requirement Extraction          │
│ Extract structured REQ-IDs from input    │
│ (problem statement, upstream artifacts)  │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│ LAYER B: Contract Verification           │
│ Check output against quality rules:      │
│ - Structural (sections, word count)      │
│ - Content (REQ-IDs addressed)            │
│ - Cross-reference (matches upstream)     │
│ - Style (template compliance)            │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│ LAYER C: Test-as-Ground-Truth            │
│ Generate acceptance tests from REQ-IDs   │
│ Run tests against the output             │
│ PASS/FAIL per requirement                │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│ LAYER D: Traceability Graph              │
│ Map REQ-ID → Artifact Section → Source   │
│ Full audit trail for compliance          │
└─────────────────────────────────────────┘
      ↓
  Loop Pattern (from ADK v2 LoopAgent):
  If FAIL → Agent regenerates with feedback
  Max 3 iterations → escalate to Human Gate
      ↓
  Next Agent (if all PASS)
```

**Contract Definition Example:**
```yaml
agent_id: "agent-04"
agent_name: "Business Requirements Document"

must_address:
  - req_id: "REQ-AUTH"
    description: "Authentication mechanism"
    keywords: ["JWT", "auth", "login", "token"]
  - req_id: "REQ-DATA"
    description: "Data storage requirements"
    keywords: ["database", "PostgreSQL", "storage", "schema"]

structure:
  must_have_sections:
    - "Executive Summary"
    - "Functional Requirements"
    - "Non-Functional Requirements"
    - "Constraints"
    - "Assumptions"
  min_requirements: 5
  max_requirements: 50

cross_references:
  must_reference_upstream:
    - agent_id: "agent-12"
      field: "vision_statement"
```

### Pillar 4: Graph-Based Workflow Engine

Replace the static linear pipeline with a dynamic DAG:

```
┌─────────────────────────────────────────────────────────────┐
│  PLANNING ZONE (LLM-free, read-only)                        │
│  Input: Transcript + Tenant Context + Agent Skills + Memory  │
│    ↓                                                         │
│  Intent Router classifies domain                             │
│    ↓                                                         │
│  DAG Planner composes workflow                               │
│  (which agents, in what order, what skills to load)          │
│    ↓                                                         │
│  Surfaces gaps (skills needed but not available)             │
│    ↓                                                         │
│  Output: Plan DAG + Gap List + Rationale                     │
├─────────────────────────────────────────────────────────────┤
│  HUMAN GATE (optional)                                       │
│  User reviews and approves/modifies the DAG                  │
├─────────────────────────────────────────────────────────────┤
│  EXECUTION ZONE (Convex Workflow Component, durable)         │
│  Input: Approved Plan DAG                                    │
│    ↓                                                         │
│  Convex Workflow walks the DAG                               │
│    ↓                                                         │
│  For each node:                                              │
│    1. Load agent context (skills, memory, contracts)         │
│    2. Run agent via Convex Agent Component                   │
│    3. Run contract verification (loop, max 3)                │
│    4. If FAIL after 3 retries → Human Gate                   │
│    5. If PASS → save artifact, update memory, emit event     │
│    6. Real-time UI update via Convex reactive subscriptions  │
│    ↓                                                         │
│  Immutable audit log (every step recorded)                   │
│    ↓                                                         │
│  Output: All artifacts + Traceability Graph + Audit Log      │
└─────────────────────────────────────────────────────────────┘
```

**Dynamic DAG Example:**
```
Problem Statement
      ↓
[Intent Router] → domain=healthcare, compliance=HIPAA
      ↓
[Use Cases] → [Requirements] → [BRD + HIPAA Agent]
      ↓                              ↓
[Architecture] → [HIPAA Compliance Check] → [Design]
      ↓
[Code] → [Contract Check] → FAIL → [Code] (retry)
      ↓
[Tests] → [Contract Check] → PASS
      ↓
[Human Gate] → Approve → [Delivery]
```

**Key difference:** The DAG is **composed at runtime** based on the specific problem. Healthcare adds HIPAA agent. Fintech adds PCI-DSS agent. Software adds architecture agent. The pipeline adapts.

### Pillar 5: Flywheel & Learning

The platform gets smarter from every session:

```
Session Run
    ↓
Gap List (automatically generated)
  - "Needed HIPAA compliance skill but didn't have it"
  - "Architecture agent needed cloud provider info but wasn't available"
    ↓
Demand Ranking (hit-count × priority)
  - HIPAA gap: 4 sessions × priority high = demand score 12
  - Cloud provider gap: 2 sessions × priority medium = demand score 6
    ↓
New Capability Created (when demand threshold met)
  - Auto-generate: SKILL.md, template.md, contracts/requirements.yaml, references/
  - Register in skill system
  - Available to all future sessions
    ↓
Agent Memory Updated
  - Session learnings: what worked, what didn't
  - Patterns: domain-specific discoveries
  - Feedback: user corrections
  - Contract failures: what failed and how it was fixed
    ↓
Better Next Session
```

---

## 4. Intent Router — The Brain

The Intent Router is the first agent that runs. It analyzes the user's input and determines:

```typescript
interface IntentClassification {
  domain: "software" | "healthcare" | "fintech" | "marketing" | "legal" | "research" | "custom";
  problemType: "strategy" | "analysis" | "documentation" | "research" | "implementation";
  confidence: number;  // 0-1
  entities: {
    productName?: string;
    targetAudience?: string;
    constraints?: string[];
    compliance?: string[];  // ["HIPAA", "PCI-DSS", "GDPR"]
    cloudProvider?: "aws" | "gcp" | "azure" | "oracle" | "multi-cloud";
  };
  recommendedSwarm: string;
  requiredArtifacts: string[];
  suggestedSkills: string[];  // Skills that should be loaded
}
```

**Intent Router Implementation:**
```typescript
export const analyzeIntent = action({
  args: {
    transcript: v.string(),
    contextId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const prompt = `
      Analyze this user request and classify:
      1. Domain (software, healthcare, fintech, marketing, legal, research)
      2. Problem Type (strategy, analysis, documentation, research, implementation)
      3. Key entities (product name, target audience, constraints, compliance needs)
      4. Required artifacts (what outputs does user need?)
      5. Suggested skills (what domain knowledge is needed?)

      User Request: """${args.transcript}"""

      Return JSON: { domain, problemType, confidence, entities,
                     recommendedSwarm, requiredArtifacts, suggestedSkills }
    `;
    const result = await callLLM(prompt);
    return JSON.parse(result);
  },
});
```

---

## 5. DAG Planner — Dynamic Workflow Composition

The DAG Planner takes the Intent Classification and composes a workflow:

```typescript
export const composeDag = action({
  args: {
    intent: v.object({ /* IntentClassification */ }),
    tenantId: v.id("users"),
    availableAgents: v.array(v.string()),
    availableSkills: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    // 1. Select agents based on domain + intent
    const selectedAgents = selectAgents(args.intent);

    // 2. Load skills based on domain + suggested skills
    const loadedSkills = loadSkills(args.intent.suggestedSkills);

    // 3. Detect gaps (skills needed but not available)
    const gaps = detectGaps(args.intent.suggestedSkills, args.availableSkills);

    // 4. Compose DAG (dependency order, parallel batches)
    const dag = buildDag(selectedAgents, loadedSkills);

    // 5. Add contract verification nodes after each agent
    const verifiedDag = addContractNodes(dag);

    // 6. Add human gates at critical points
    const gatedDag = addHumanGates(verifiedDag);

    return {
      dag: gatedDag,
      gaps: gaps,
      rationale: explainChoices(args.intent, selectedAgents, loadedSkills),
    };
  },
});
```

**Dynamic Agent Selection:**
```
domain=software → [Vision, UseCases, Personas, BRD, PRD, Architecture, ...]
domain=healthcare → [Vision, UseCases, HIPAA-Compliance, BRD, PRD, Architecture, ...]
domain=marketing → [MarketResearch, AudienceAnalysis, BrandStrategy, ContentStrategy, ...]
domain=fintech → [Vision, UseCases, PCI-DSS-Compliance, BRD, PRD, Architecture, ...]
```

---

## 6. Dynamic Skill System

Skills are NOT hardcoded to agents. They are loaded at runtime based on:
- Domain (healthcare → HIPAA skill)
- Compliance requirements (PCI-DSS → PCI-DSS skill)
- User preferences (AWS → AWS architecture skill)
- Gap detection (high-demand gaps → auto-created skills)

### 6.1 Skill Structure
```
convex/skills/
├── aicoe-hipaa-compliance/
│   ├── SKILL.md              — Agent instructions
│   ├── template.md           — Output template
│   ├── contracts/
│   │   └── requirements.yaml — Quality verification rules
│   └── references/
│       ├── hipaa-checklist.md
│       └── phi-handling.md
├── aicoe-pci-dss/
│   ├── SKILL.md
│   ├── template.md
│   ├── contracts/
│   │   └── requirements.yaml
│   └── references/
│       └── pci-dss-v4.md
└── ... (auto-created skills appear here)
```

### 6.2 Dynamic Skill Loading
```typescript
export function loadSkillsForAgent(
  agentId: string,
  domain: string,
  compliance: string[],
  tenantPreferences: TenantPreferences
): Skill[] {
  const skills: Skill[] = [];

  // 1. Load base skills for agent type
  skills.push(...loadBaseSkills(agentId));

  // 2. Load domain-specific skills
  skills.push(...loadDomainSkills(domain));

  // 3. Load compliance skills
  for (const standard of compliance) {
    skills.push(...loadComplianceSkills(standard));
  }

  // 4. Load tenant-specific skills
  skills.push(...loadTenantSkills(tenantPreferences));

  // 5. Load auto-created skills (from flywheel)
  skills.push(...loadAutoCreatedSkills(domain));

  return deduplicateAndPrioritize(skills);
}
```

### 6.3 Auto Skill Creation (Flywheel)
```typescript
export async function createSkillFromGap(gap: Gap): Promise<Skill> {
  const skill = await generateSkill({
    name: gap.proposedCapability,
    description: gap.description,
    domain: gap.domain,
    references: gap.suggestedReferences,
  });

  const skillPath = `convex/skills/${skill.name}/`;
  await createFolder(skillPath, {
    "SKILL.md": skill.instructions,
    "template.md": skill.outputTemplate,
    "contracts/requirements.yaml": skill.qualityContracts,
    "references/": skill.referenceMaterials,
  });

  await registerSkill(skill);
  return skill;
}
```

---

## 7. Agent Delegation & Inter-Agent Communication

### 7.1 Delegation (Sub-Agent Spawning)

Agents can spawn sub-agents for parallel work (max 2 levels deep):

```
Architecture Agent
  ├── Needs research on cloud providers
  │   └── Spawns Research Sub-Agent (Level 1)
  │       └── Can spawn Data Analysis Sub-Agent (Level 2)
  └── Needs compliance verification
      └── Spawns Compliance Sub-Agent (Level 1)
```

```typescript
// convex/agents/delegation.ts
export const delegateToSubagent = action({
  args: {
    parentAgentId: v.string(),
    task: v.string(),
    context: v.string(),
    maxDepth: v.number(),  // Max 2
  },
  handler: async (ctx, args) => {
    if (args.maxDepth <= 0) throw new Error("Max delegation depth reached");

    const subagent = new Agent(components.agent, {
      name: `Sub-agent for ${args.parentAgentId}`,
      instructions: args.task,
      tools: {
        // Sub-agents get limited tools
        webSearch,
        documentReader,
        // Can delegate further (if depth allows)
        delegateToSubagent: args.maxDepth > 1 ? delegateToSubagent : undefined,
      },
    });

    const result = await subagent.run(args.context);
    return result;
  },
});
```

### 7.2 Inter-Agent Validation

Agents can validate upstream output and request fixes:

```typescript
// Agent receives upstream output and validates it
const validation = await validateUpstreamOutput({
  upstreamAgentId: "agent-01-vision",
  output: upstreamOutput,
  expectedFields: ["vision_statement", "target_market", "success_metrics"],
  qualityChecks: [
    { field: "vision_statement", minLength: 100, mustContain: ["problem", "solution"] },
    { field: "target_market", mustContain: ["segment", "size"] },
  ],
});

if (validation.status === "REJECT") {
  // Send feedback to upstream agent for regeneration
  return {
    status: "REJECTED",
    feedback: validation.failures,
    requestRegeneration: true,
  };
}
```

---

## 8. Human Gates & HITL

Three levels of human-in-the-loop:

### 8.1 DAG Approval Gate (Before Execution)
```
Planning Zone → DAG composed → User reviews → Approve/Modify → Execution Zone
```
The user sees the planned workflow and can:
- Approve the DAG as-is
- Remove agents they don't want
- Add agents they want
- Modify agent parameters

### 8.2 Contract Escalation Gate (During Execution)
```
Agent → Contract → FAIL → Retry 1 → FAIL → Retry 2 → FAIL → HUMAN GATE
```
When an agent fails contract verification 3 times, the pipeline pauses and asks the human to:
- Review the failures
- Provide guidance for regeneration
- Skip the agent
- Accept the output as-is

### 8.3 Mid-Execution Checkpoint (At Key Phases)
```
Phase 1 complete → Auto-pause → User reviews Phase 1 artifacts → Approve → Phase 2
```
Critical phase transitions auto-pause for human review.

---

## 9. Domain Swarms

Each domain has a pre-configured swarm of agents:

### 9.1 Software Swarm (Current 20 agents, enhanced)
```yaml
name: "Product Development"
domain: software
agents:
  - id: vision-agent, phase: 1, dependsOn: []
  - id: use-cases-agent, phase: 2, dependsOn: [vision-agent]
  - id: personas-agent, phase: 2, dependsOn: [vision-agent]
  - id: brd-agent, phase: 3, dependsOn: [use-cases-agent]
  - id: prd-agent, phase: 3, dependsOn: [use-cases-agent, personas-agent]
  - id: architecture-agent, phase: 4, dependsOn: [prd-agent]
  - id: design-agent, phase: 4, dependsOn: [prd-agent]
  - id: bom-agent, phase: 5, dependsOn: [architecture-agent]
  - id: implementation-agent, phase: 6, dependsOn: [all]
```

### 9.2 Marketing Swarm (New)
```yaml
name: "Marketing & Growth"
domain: marketing
agents:
  - id: market-research-agent, phase: 1, dependsOn: []
  - id: audience-analysis-agent, phase: 1, dependsOn: []
  - id: brand-strategy-agent, phase: 2, dependsOn: [market-research-agent]
  - id: content-strategy-agent, phase: 3, dependsOn: [brand-strategy-agent]
  - id: campaign-planning-agent, phase: 4, dependsOn: [content-strategy-agent]
  - id: creative-generation-agent, phase: 4, dependsOn: [campaign-planning-agent]
  - id: analytics-agent, phase: 5, dependsOn: [all]
```

### 9.3 Legal Swarm (New)
```yaml
name: "Legal & Compliance"
domain: legal
agents:
  - id: intake-agent, phase: 1, dependsOn: []
  - id: legal-research-agent, phase: 2, dependsOn: [intake-agent]
  - id: document-analysis-agent, phase: 2, dependsOn: [intake-agent]
  - id: compliance-check-agent, phase: 3, dependsOn: [legal-research-agent]
  - id: contract-drafting-agent, phase: 4, dependsOn: [compliance-check-agent]
  - id: risk-assessment-agent, phase: 4, dependsOn: [compliance-check-agent]
  - id: recommendation-agent, phase: 5, dependsOn: [all]
```

### 9.4 Research Swarm (New)
```yaml
name: "Research & Analysis"
domain: research
agents:
  - id: query-planning-agent, phase: 1, dependsOn: []
  - id: search-agent, phase: 2, dependsOn: [query-planning-agent]
  - id: analysis-agent, phase: 3, dependsOn: [search-agent]
  - id: synthesis-agent, phase: 4, dependsOn: [analysis-agent]
  - id: report-writing-agent, phase: 5, dependsOn: [synthesis-agent]
  - id: citation-agent, phase: 5, dependsOn: [synthesis-agent]
```

---

## 10. Knowledge Graph

The Knowledge Graph extracts structured technology signals from the conversation:

```
Voice/Text Input
    ↓
extractTechSignals (runs after PRD, before Architecture)
    ↓
┌─────────────────────────────────────────────┐
│  techSignals (Convex table)                  │
│  ├── cloudProvider: "aws" (user-confirmed)   │
│  ├── domain: "healthcare"                    │
│  ├── compliance: ["HIPAA"]                   │
│  ├── scale: { users: 10000, rps: 500 }      │
│  ├── integrations: ["HL7/FHIR", "Stripe"]   │
│  └── pattern: "microservices"                │
├─────────────────────────────────────────────┤
│  complianceRules (Convex table)              │
│  ├── HIPAA + AWS → 47 rules                  │
│  ├── HIPAA + AWS + database → 12 rules       │
│  └── Selective query at runtime              │
├─────────────────────────────────────────────┤
│  UltraContext (versioned agent memory)       │
│  ├── Message 0: Raw signals                  │
│  ├── Message 1: Formatted constraint block   │
│  └── Versioned: corrections create versions  │
└─────────────────────────────────────────────┘
    ↓
Agents 09-19 read techSignalsContextId
  → Provider-specific service names (AWS S3, not "Object Storage")
  → Compliance constraints injected into prompts
  → Versioned: what did agent-09 see before user correction?
```

---

## 11. Durability & Resilience

### 11.1 Convex Workflow Component
- **Durable**: Survives server restarts
- **Resumable**: Resume from failed node, not restart from scratch
- **Idempotent**: Each step can be safely retried
- **Auditable**: Every step recorded automatically

### 11.2 Retry Patterns
```
Agent execution → Contract check → FAIL
  → Retry 1 (with failure feedback) → Contract check → FAIL
  → Retry 2 (with more feedback) → Contract check → FAIL
  → Retry 3 → Contract check → FAIL
  → Human Gate (escalate)
```

### 11.3 Circuit Breakers
- Per-agent failure tracking
- After 5 consecutive failures → circuit opens → skip agent
- After 60 seconds → half-open → try again
- After success → circuit closes

### 11.4 Cost Management
- Per-workflow budget limits (trial: $2, default: $10, enterprise: $50)
- Model selection by task complexity (fast model for simple tasks, powerful for complex)
- Cost tracking per agent per workflow
- Alert when budget 80% consumed

---

## 12. Multi-Model Orchestration

Different agents can use different LLMs based on task complexity:

```typescript
const MODEL_ROUTING = {
  // Fast, cheap models for simple tasks
  "intent-router": "google/gemini-2.0-flash",          // Classification
  "requirement-extractor": "google/gemini-2.0-flash",   // Extraction
  "contract-verifier": "google/gemini-2.0-flash",       // Verification

  // Balanced models for medium tasks
  "use-cases": "google/gemini-2.5-pro",                 // Generation
  "personas": "google/gemini-2.5-pro",                  // Generation
  "brd": "google/gemini-2.5-pro",                       // Generation

  // Powerful models for complex tasks
  "architecture": "anthropic/claude-sonnet-4",          // Complex reasoning
  "prd": "anthropic/claude-sonnet-4",                   // Complex reasoning
  "implementation-plan": "anthropic/claude-sonnet-4",   // Complex reasoning

  // Local models for sensitive data
  "hipaa-compliance": "ollama/llama3.3:70b",            // PHI handling
  "pci-dss": "ollama/llama3.3:70b",                    // Financial data
};
```

---

## 13. Observability & Evaluation

### 13.1 Agent Traces
Every agent execution produces a trace:
```typescript
interface AgentTrace {
  agentId: string;
  workflowId: string;
  startTime: number;
  endTime: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  model: string;
  contractResult: "PASS" | "FAIL" | "SKIPPED";
  retryCount: number;
  delegationDepth: number;
  skillsLoaded: string[];
  memoryHits: number;
}
```

### 13.2 Trajectory Evaluation (from ADK v2)
```
Expected trajectory: [vision → use-cases → brd → architecture]
Actual trajectory:   [vision → use-cases → brd → hipaa-agent → architecture]
Deviation: +1 agent (hipaa-agent added dynamically)
Quality: PASS (HIPAA compliance was needed)
```

### 13.3 Evaluation Metrics
- **Contract pass rate** per agent (target: >90%)
- **Average retries** per agent (target: <1.5)
- **Gap detection accuracy** (target: >80%)
- **Skill creation success rate** (target: >70%)
- **User satisfaction** per artifact (1-5 rating)
- **Cost per workflow** (target: <$10)

---

## 14. World-Class Features & Suggestions

These are capabilities that would make Genesis the most advanced agent platform in the market. Each is designed to compound — the more sessions run, the better the platform gets.

### 14.1 Self-Healing Contracts
When a contract fails 3 times, instead of just escalating to human:
1. Search `agentMemories` for similar past failures
2. Extract the fix that worked before
3. Apply the fix automatically
4. If still fails → escalate to human with full context (what was tried, what failed, suggested fix)

```typescript
async function selfHeal(agentId: string, failures: ContractFailure[]): Promise<HealResult> {
  // 1. Search memory for similar failures
  const pastFixes = await searchMemories({
    agentId,
    memoryType: "contract-failure",
    similarTo: failures,
    limit: 5,
  });

  // 2. If we have a proven fix, apply it
  if (pastFixes.length > 0 && pastFixes[0].confidence > 0.8) {
    return { action: "auto-fix", fix: pastFixes[0].content.fix };
  }

  // 3. Otherwise, escalate with full context
  return {
    action: "escalate",
    context: { failures, attemptedFixes: pastFixes, recommendation: "manual-review" },
  };
}
```

### 14.2 Semantic Artifact Search
Convex has built-in vector search. Use it to:
- Search across all past artifacts for similar products
- Find relevant patterns from past sessions
- Provide "similar projects" context to agents
- Enable "find me a BRD we wrote for a similar healthcare app"

```typescript
// Embed every artifact when it's created
const embedding = await embed(artifact.content);
await ctx.db.insert("artifactEmbeddings", {
  documentId: artifact._id,
  embedding,
  domain: artifact.domain,
  artifactType: artifact.docType,
});

// Search for similar artifacts
const similar = await ctx.vectorSearch("artifactEmbeddings", "by_embedding", {
  vector: await embed(query),
  limit: 10,
  filter: (q) => q.eq("domain", "healthcare"),
});
```

### 14.3 Real-Time Collaboration
Convex reactive subscriptions enable:
- Multiple users viewing the same workflow in real-time
- Collaborative DAG editing (two people modify the workflow together)
- Shared artifact review (PM reviews PRD while engineer reviews Architecture)
- Live cursor positions and presence indicators
- Comment threads on artifacts (inline feedback)

### 14.4 Plugin Architecture & Skill Marketplace
Allow third-party developers to build Genesis skills:

**Skill SDK:**
```typescript
// Third-party skill definition
import { defineSkill } from "@genesis/sdk";

export default defineSkill({
  name: "hipaa-compliance",
  version: "1.2.0",
  domain: "healthcare",
  author: "aicoe-team",
  agents: ["brd", "architecture", "security-spec"],
  instructions: "./SKILL.md",
  template: "./template.md",
  contracts: "./contracts/requirements.yaml",
  references: ["./references/hipaa-checklist.md"],
  tools: ["compliance-db-query", "phi-detector"],
  pricing: { type: "free" },  // or { type: "paid", price: 49.99 }
});
```

**Marketplace Features:**
- Browse, search, filter skills by domain, rating, price
- Install with one click → available to all sessions
- Version management (update, rollback, pin)
- Ratings and reviews from users
- Revenue sharing with skill creators (70/30 split)
- Skill analytics (install count, usage, quality score)

### 14.5 Compliance Mode (Enterprise)
For enterprise customers with regulatory requirements:

**SOC2 Compliance:**
- Every action logged with timestamp, user, IP
- Immutable audit trail (append-only)
- Access control with role-based permissions
- Data retention policies

**HIPAA Compliance:**
- PII detection before memory save (auto-redact)
- PHI never stored in agent memory
- Encryption at rest (AES-256) and in transit (TLS 1.3)
- Business Associate Agreement (BAA) support
- Local model routing for PHI data (Ollama, not external APIs)

**GDPR Compliance:**
- Right to erasure (delete all user data)
- Data portability (export all artifacts)
- Consent management
- Data Processing Agreement (DPA)

### 14.6 Voice Persona Adaptation
Different voice personalities per domain:
- **Healthcare**: professional, empathetic, patient-focused
- **Fintech**: precise, data-driven, risk-aware
- **Marketing**: creative, energetic, brand-conscious
- **Legal**: formal, thorough, compliance-focused
- **Research**: analytical, methodical, citation-aware

```typescript
const VOICE_PERSONAS = {
  healthcare: {
    tone: "professional-empathetic",
    pace: "measured",
    vocabulary: "medical-precise",
    greeting: "I'll help you document your healthcare application. Let's start with the patient experience.",
  },
  marketing: {
    tone: "creative-energetic",
    pace: "dynamic",
    vocabulary: "marketing-modern",
    greeting: "Let's craft something amazing! Tell me about your brand and audience.",
  },
};
```

### 14.7 Auto-Evaluation Pipeline
After every session, automatically:
1. Run trajectory evaluation (did agents take right steps?)
2. Run contract verification on all outputs
3. Calculate quality score (0-100)
4. Update agent memory with learnings
5. Log gaps for flywheel
6. Generate quality report for user

```typescript
async function evaluateSession(workflowId: string): Promise<SessionEvaluation> {
  const artifacts = await getArtifacts(workflowId);
  const traces = await getTraces(workflowId);

  return {
    qualityScore: calculateQualityScore(artifacts),
    contractPassRate: calculatePassRate(artifacts),
    trajectoryDeviation: calculateDeviation(traces),
    costBreakdown: calculateCosts(traces),
    gapsDetected: detectGaps(traces),
    recommendations: generateRecommendations(artifacts, traces),
  };
}
```

### 14.8 Cross-Session Learning
Agents learn across sessions (not just within):
- "In past healthcare sessions, users always want HIPAA compliance"
- "Fintech users prefer PostgreSQL over MongoDB"
- "Marketing users need competitive analysis before strategy"
- "Users in India prefer AWS over GCP"

```typescript
// Nightly batch consolidation (Srinivas's requirement)
export const consolidateMemories = cronJob({
  schedule: "0 2 * * *",  // 2 AM daily
  handler: async (ctx) => {
    const sessions = await getRecentSessions(24); // Last 24 hours

    for (const session of sessions) {
      // Extract patterns
      const patterns = extractPatterns(session);

      // Update domain knowledge
      for (const pattern of patterns) {
        await updateDomainKnowledge(pattern);
      }

      // Consolidate agent memories
      for (const agentId of session.agentsUsed) {
        await consolidateAgentMemory(agentId, session);
      }

      // Update demand scores
      await updateDemandScores(session.gaps);
    }
  },
});
```

### 14.9 Agent Composition DSL
Declarative way to define agent swarms instead of hardcoding:

```yaml
# convex/swarms/healthcare.yaml
name: "Healthcare Product Development"
domain: healthcare
description: "End-to-end healthcare product with HIPAA compliance"

agents:
  - id: vision
    type: sequential
    skills: [product-strategy, healthcare-domain]

  - id: use-cases
    type: sequential
    dependsOn: [vision]
    skills: [user-research, healthcare-workflows]

  - id: hipaa-compliance
    type: sequential
    dependsOn: [use-cases]
    skills: [hipaa-compliance, phi-handling]
    tools: [compliance-db-query]
    model: ollama/llama3.3:70b  # PHI stays local

  - id: brd
    type: sequential
    dependsOn: [use-cases, hipaa-compliance]
    skills: [brd-generation, healthcare-brd-template]

  - id: architecture
    type: parallel-with: [security-spec]
    dependsOn: [brd]
    skills: [system-design, aws-architecture]

  - id: security-spec
    type: parallel-with: [architecture]
    dependsOn: [brd]
    skills: [security-design, hipaa-security]

contracts:
  - agent: brd
    file: contracts/hipaa-brd.yaml
  - agent: architecture
    file: contracts/hipaa-architecture.yaml

human_gates:
  - after: hipaa-compliance
    reason: "Review HIPAA compliance requirements before proceeding"
  - after: architecture
    reason: "Review technical architecture for HIPAA compliance"
```

### 14.10 Streaming Artifact Generation
Real-time streaming of document generation to the UI:

```typescript
// Agent streams output token by token
const stream = await agent.stream(prompt);

for await (const chunk of stream) {
  // Update UI in real-time
  await ctx.runMutation(api.artifacts.updateContent, {
    documentId,
    content: chunk.text,
    isComplete: false,
  });
}

// Mark complete
await ctx.runMutation(api.artifacts.updateContent, {
  documentId,
  content: fullContent,
  isComplete: true,
});
```

### 14.11 Undo/Rollback
User can rollback any artifact to a previous version:

```typescript
// Every artifact change is versioned
await ctx.runMutation(api.artifacts.rollback, {
  documentId,
  version: 3,  // Rollback to version 3
  reason: "User preferred the earlier vision statement",
});

// Downstream artifacts are flagged for re-generation
await flagDownstreamForRegeneration(documentId);
```

### 14.12 A/B Testing for Skills
Test different skill versions and compare quality:

```typescript
// Split traffic between skill versions
const skillVersion = Math.random() > 0.5 ? "v1.0" : "v1.1";

// Track quality per version
await trackSkillPerformance({
  skillId: "hipaa-compliance",
  version: skillVersion,
  contractPassRate: result.passRate,
  userSatisfaction: result.rating,
});

// After 100 sessions, pick the winner
if (usageCount >= 100) {
  const winner = pickWinner(skillId);
  await setDefaultVersion(skillId, winner);
}
```

### 14.13 Cost Prediction
Before DAG execution, estimate the cost:

```typescript
async function estimateCost(dag: DagNode[]): Promise<CostEstimate> {
  let totalCost = 0;

  for (const node of dag) {
    const model = MODEL_ROUTING[node.agentId];
    const avgTokens = getAverageTokens(node.agentId);
    const pricePerToken = MODEL_PRICING[model];

    totalCost += avgTokens * pricePerToken;
  }

  return {
    estimatedCost: totalCost,
    breakdown: dag.map(n => ({
      agent: n.agentId,
      model: MODEL_ROUTING[n.agentId],
      estimatedCost: calculateNodeCost(n),
    })),
    budgetRemaining: await getBudgetRemaining(),
    warning: totalCost > budgetRemaining ? "Exceeds budget" : null,
  };
}
```

### 14.14 Session Replay
Full replay of a session's execution (like a debugger):

```typescript
// Record every step
const replay = await getReplay(workflowId);

// Step through execution
for (const step of replay.steps) {
  console.log(`[${step.timestamp}] Agent: ${step.agentId}`);
  console.log(`  Input: ${step.input.substring(0, 200)}...`);
  console.log(`  Output: ${step.output.substring(0, 200)}...`);
  console.log(`  Contract: ${step.contractResult}`);
  console.log(`  Duration: ${step.duration}ms`);
  console.log(`  Cost: $${step.cost}`);
}
```

### 14.15 Natural Language DAG Editing
User says "add a security review step" and DAG updates:

```typescript
// User: "Add a security review after the architecture step"
const modification = await interpretDagModification(
  currentDag,
  "Add a security review after the architecture step"
);
// Result: { action: "insert", afterNode: "architecture", newNode: { agentId: "security-spec" } }

// Apply modification
const updatedDag = applyDagModification(currentDag, modification);

// Show diff to user
return { before: currentDag, after: updatedDag, explanation: modification.explanation };
```

### 14.16 Export to External Tools
Push artifacts to external systems:

```typescript
const EXPORT_TARGETS = {
  jira: async (artifacts) => {
    // Create Jira tickets from requirements
    for (const req of extractRequirements(artifacts.brd)) {
      await jiraClient.createIssue({
        project: "GENESIS",
        summary: req.title,
        description: req.description,
        type: "Story",
      });
    }
  },

  confluence: async (artifacts) => {
    // Publish artifacts to Confluence
    for (const artifact of artifacts) {
      await confluenceClient.createPage({
        space: "GENESIS",
        title: artifact.title,
        body: artifact.content,
      });
    }
  },

  github: async (artifacts) => {
    // Create GitHub issues from requirements
    const issues = extractRequirements(artifacts.brd);
    for (const issue of issues) {
      await octokit.issues.create({
        owner: "org",
        repo: "project",
        title: issue.title,
        body: issue.description,
        labels: ["genesis-generated"],
      });
    }
  },

  notion: async (artifacts) => {
    // Export to Notion database
    for (const artifact of artifacts) {
      await notion.pages.create({
        parent: { database_id: NOTION_DB_ID },
        properties: { Name: { title: [{ text: { content: artifact.title } }] } },
      });
    }
  },
};
```

### 14.17 Agent Performance Benchmarking
Track which agents improve over time:

```typescript
interface AgentBenchmark {
  agentId: string;
  period: "daily" | "weekly" | "monthly";
  metrics: {
    contractPassRate: number;      // Target: >90%
    averageRetries: number;        // Target: <1.5
    userSatisfaction: number;      // Target: >4.0/5.0
    averageDuration: number;       // Target: <30s
    averageCost: number;           // Target: <$0.50
    memoryHitRate: number;         // Target: >60%
    delegationRate: number;        // How often it delegates
  };
  trend: "improving" | "stable" | "declining";
  recommendations: string[];
}
```

### 14.18 Context Window Optimization
Smart context management to stay within model limits:

```typescript
async function buildOptimalContext(
  agentId: string,
  maxTokens: number,
  availableContext: ContextLayers
): Promise<string> {
  const priorities = [
    { source: "session.transcript", weight: 1.0 },
    { source: "session.state.{output_key}", weight: 0.9 },
    { source: "agent.memory", weight: 0.8 },
    { source: "tenant.preferences", weight: 0.7 },
    { source: "global.knowledge", weight: 0.6 },
    { source: "session.artifacts", weight: 0.5 },
  ];

  let usedTokens = 0;
  let context = "";

  for (const { source, weight } of priorities) {
    const content = extractContext(availableContext, source);
    const tokens = countTokens(content);

    if (usedTokens + tokens <= maxTokens * weight) {
      context += content;
      usedTokens += tokens;
    } else {
      // Truncate to fit
      const remaining = maxTokens * weight - usedTokens;
      context += truncateToTokenLimit(content, remaining);
      break;
    }
  }

  return context;
}
```

### 14.19 Feedback Loop Analytics
Track how user feedback improves the platform:

```typescript
interface FeedbackLoop {
  feedbackId: string;
  userId: string;
  artifactId: string;
  agentId: string;
  type: "correction" | "approval" | "suggestion";
  originalContent: string;
  correctedContent: string;
  impact: {
    skillUpdated: boolean;
    memoryCreated: boolean;
    contractImproved: boolean;
    patternDetected: boolean;
  };
}
```

### 14.20 Multi-Tenant Isolation
Enterprise-grade tenant isolation:

```typescript
// Every query is tenant-scoped
const artifacts = await ctx.db
  .query("documents")
  .withIndex("by_tenant", q => q.eq("tenantId", ctx.auth.tenantId))
  .collect();

// Memory is tenant-isolated
const memories = await ctx.db
  .query("agentMemories")
  .withIndex("by_tenant", q => q.eq("tenantId", ctx.auth.tenantId))
  .collect();

// Skills can be tenant-private or global
const skills = await ctx.db
  .query("skills")
  .filter(q => q.or(
    q.eq("visibility", "global"),
    q.eq("tenantId", ctx.auth.tenantId)
  ))
  .collect();
```

---

## 15. Technology Stack

```
BACKEND:           Convex (TypeScript, reactive, serverless)
AGENT FRAMEWORK:   Convex Agent Component (@convex-dev/agents)
WORKFLOW ENGINE:   Convex Workflow Component (@convex-dev/workflow)
DATABASE:          Convex (built-in, reactive, with vector search)
AUTH:              Convex Auth (built-in) + Magic Link (Resend)
FILE STORAGE:      Convex File Storage (built-in)
REAL-TIME:         Convex Reactive Subscriptions (built-in)
TOOLS:             MCP (Model Context Protocol) + Custom
MODELS:            OpenAI, Anthropic, Google, Ollama (via AI SDK)
CLIENT LIBRARIES:  TypeScript, Python, Swift, Kotlin, Rust
QUALITY:           Contract-Gated Verification (custom)
LEARNING:          Flywheel + Gap Detection (custom)
VOICE:             Ultravox + Llama 3.3 70B (existing)
KNOWLEDGE:         UltraContext + Knowledge Graph (custom)
DEPLOYMENT:        Convex Cloud (managed) or Self-Hosted (open-source)
```

---

## 16. Competitive Advantages (What ADK Doesn't Have)

| Capability | Genesis V4 | Google ADK v2 | Industry Standard |
|-----------|-----------|---------------|-------------------|
| Agent Orchestration | Graph DAG + Convex Workflow | Graph DAG (Python) | Linear pipelines |
| Quality Verification | Deterministic contracts | Probabilistic trajectory eval | LLM-as-judge |
| Memory | Per-agent, per-tenant, persistent | Session state only | Stateless |
| Context | UltraContext (4 layers) | session.state | Prompt stuffing |
| Durability | Convex Workflow (survives crashes) | N/A | Lost on failure |
| Learning | Flywheel (gap → skill → better) | None | Static |
| Domain Adaptation | Dynamic swarms + intent router | Manual agent selection | Fixed pipeline |
| Delegation | Max 2 levels, Convex actions | sub_agents hierarchy | None |
| Traceability | REQ-ID → artifact → test | Step-level only | None |
| Voice-First | Ultravox + Llama 3.3 70B | Text-only | Text-only |

---

## 17. Open Questions

1. **Skill versioning**: When a skill is updated, old sessions use old version. New sessions use new version. How to handle in-flight sessions?

2. **Memory retention**: 90 days for session memories, indefinite for patterns. PII detection before save?

3. **DAG complexity**: Max number of nodes? Max parallel branches? Performance implications?

4. **Cost per workflow**: Target <$10. How to optimize model selection?

5. **Multi-tenant isolation**: How to ensure tenant A's data never leaks to tenant B?

6. **Open source scope**: What's public? What's proprietary? Srinivas's Coca-Cola analogy.

---

*This document is the single source of truth for Genesis V4 architecture.*
*All other documents (v2 plan, v4 roadmap, vision.md) are superseded by this.*
*Last updated: 29 April 2026*
