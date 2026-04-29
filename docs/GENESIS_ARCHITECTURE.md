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

### 14.4 Autonomous Skill Factory (Agent-Driven, Not Community-Driven)

**Key Decision:** Skills are built and maintained by AICOE's own autonomous agents — NOT by third-party professionals. Managing external contributors, quality control, payments, and consolidation is too complex. Instead, we run **24/7 Skill Agents** that continuously create, test, and improve skills.

```
AUTONOMOUS SKILL FACTORY
├── Skill Creator Agent (24/7)
│   ├── Monitors gap detection feed
│   ├── When demand threshold met → creates new skill
│   ├── Generates: SKILL.md, template.md, contracts/, references/
│   ├── Runs quality checks on generated skill
│   └── Registers in skill registry
│
├── Skill Tester Agent (24/7)
│   ├── Takes newly created skills
│   ├── Runs them against test scenarios
│   ├── Measures contract pass rate
│   ├── Measures user satisfaction
│   └── Reports quality score
│
├── Skill Improver Agent (24/7)
│   ├── Analyzes contract failures across all sessions
│   ├── Identifies patterns in failures
│   ├── Proposes skill improvements
│   ├── A/B tests improvements
│   └── Merges winning improvements
│
└── Skill Curator Agent (24/7)
    ├── Reviews all skill changes
    ├── Ensures consistency across skills
    ├── Removes deprecated skills
    ├── Manages skill versions
    └── Publishes skill changelog
```

**How It Works:**
```
Session runs → Gap detected: "HIPAA compliance skill needed"
    ↓
Demand ranking: 4 sessions × priority high = demand score 12
    ↓
Skill Creator Agent triggered
    ↓
Creates skill: aicoe-hipaa-compliance/
├── SKILL.md (generated from gap description + research)
├── template.md (generated from domain patterns)
├── contracts/requirements.yaml (generated from compliance rules)
└── references/ (auto-collected from knowledge graph)
    ↓
Skill Tester Agent runs test scenarios
    ↓
Quality score: 85/100 → PASS → registered
    ↓
Available to all future sessions
    ↓
Skill Improver Agent monitors usage
    ↓
After 50 sessions: contract pass rate 72% → below threshold
    ↓
Analyzes failures, proposes fix to SKILL.md
    ↓
A/B tests: old version vs new version (25 sessions each)
    ↓
New version wins (89% pass rate) → promoted
```

**Why Agent-Driven > Community-Driven:**

| Aspect | Agent-Driven (Our Approach) | Community-Driven (Old Plan) |
|--------|---------------------------|---------------------------|
| Quality control | Automated testing + verification | Manual review, inconsistent |
| Speed | Skills created in minutes | Days/weeks for contributors |
| Cost | Zero (agent compute only) | Revenue sharing + support |
| Consistency | All skills follow same standards | Varies by contributor |
| Improvement | 24/7 monitoring + auto-fix | Wait for contributor updates |
| Scaling | Add more agents | Recruit more contributors |
| Liability | Full control | IP/legal concerns |

**Skill Library (Pre-Built by AICOE Agents):**

The following skills are pre-built and maintained by our Skill Factory:

```
DOMAIN SKILLS:
├── software-development (20 skills — current Genesis agents)
├── marketing (7 skills — market research through analytics)
├── legal (7 skills — intake through recommendations)
├── research (6 skills — query planning through citations)
├── healthcare (5 skills — HIPAA, PHI handling, clinical)
├── fintech (5 skills — PCI-DSS, fraud detection, payments)
└── ecommerce (4 skills — product catalog, checkout, inventory)

COMPLIANCE SKILLS:
├── hipaa-compliance
├── pci-dss-compliance
├── gdpr-compliance
├── soc2-compliance
├── iso-27001
└── fedramp

CLOUD SKILLS:
├── aws-architecture
├── gcp-architecture
├── azure-architecture
├── oracle-cloud-architecture
└── multi-cloud-architecture

INTEGRATION SKILLS:
├── stripe-integration
├── salesforce-integration
├── hubspot-integration
├── slack-integration
└── github-integration
```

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

## 17. Competitive Advantages (What ADK Doesn't Have)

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

## 18. Multi-Tenant Organization Architecture

Genesis is a **multi-tenant platform** where organizations manage teams, control usage, and maintain isolated data.

### 18.1 Organization Hierarchy

```
GENESIS PLATFORM
├── Organization (Company)
│   ├── Settings (name, logo, domain, billing)
│   ├── Subscription (plan, limits, usage)
│   ├── Team Admin
│   │   ├── Manage members (invite, remove, roles)
│   │   ├── View usage dashboard
│   │   ├── Configure company preferences
│   │   └── Manage API keys
│   ├── Team Members
│   │   ├── Role: Admin (full access)
│   │   ├── Role: Editor (create sessions, edit artifacts)
│   │   ├── Role: Viewer (read-only access)
│   │   └── Role: API (programmatic access only)
│   └── Projects
│       ├── Sessions (voice/text conversations)
│       ├── Artifacts (generated documents)
│       ├── Knowledge Base (company-specific RAG)
│       └── API Keys (for external integrations)
└── Individual User (no org)
    ├── Personal sessions
    ├── Personal artifacts
    └── Upgrade to Organization
```

### 18.2 Schema: Organizations & Teams

```typescript
// convex/schema.ts — Organizations
organizations: defineTable({
  name: v.string(),                    // "Acme Corp"
  slug: v.string(),                    // "acme-corp" (URL-friendly)
  logo: v.optional(v.string()),
  domain: v.optional(v.string()),      // "acme.com"
  plan: v.union(
    v.literal("free"),                 // 5 sessions/month, 1 user
    v.literal("starter"),              // 50 sessions/month, 5 users
    v.literal("growth"),               // 200 sessions/month, 20 users
    v.literal("enterprise"),           // Unlimited, custom
    v.literal("pay-as-you-go"),        // No limits, charged per use
  ),
  limits: v.object({
    sessionsPerMonth: v.number(),      // 5, 50, 200, -1 (unlimited)
    artifactsPerSession: v.number(),   // 20, 20, 20, 20
    teamMembers: v.number(),           // 1, 5, 20, -1 (unlimited)
    storageGb: v.number(),             // 1, 10, 50, 500
    apiCallsPerMonth: v.number(),      // 0, 1000, 10000, -1 (unlimited)
    concurrentSessions: v.number(),    // 1, 3, 10, 50
  }),
  usage: v.object({
    sessionsThisMonth: v.number(),
    artifactsThisMonth: v.number(),
    apiCallsThisMonth: v.number(),
    storageUsedGb: v.number(),
  }),
  billing: v.object({
    stripeCustomerId: v.optional(v.string()),
    billingEmail: v.string(),
    paymentMethod: v.optional(v.string()),
    nextBillingDate: v.optional(v.number()),
    autoRenew: v.boolean(),
  }),
  settings: v.object({
    defaultCloudProvider: v.optional(v.string()),
    defaultCompliance: v.array(v.string()),
    defaultDomain: v.optional(v.string()),
    customBranding: v.optional(v.object({
      primaryColor: v.string(),
      logoUrl: v.string(),
      companyName: v.string(),
    })),
  }),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_slug", ["slug"])
  .index("by_domain", ["domain"])

// Organization Members
orgMembers: defineTable({
  orgId: v.id("organizations"),
  userId: v.id("users"),
  role: v.union(
    v.literal("admin"),      // Full org management
    v.literal("editor"),     // Create sessions, edit artifacts
    v.literal("viewer"),     // Read-only
    v.literal("api"),        // Programmatic access only
  ),
  invitedBy: v.id("users"),
  invitedAt: v.number(),
  joinedAt: v.optional(v.number()),
  status: v.union(
    v.literal("invited"),
    v.literal("active"),
    v.literal("suspended"),
    v.literal("removed"),
  ),
})
  .index("by_org", ["orgId"])
  .index("by_user", ["userId"])
  .index("by_org_user", ["orgId", "userId"])
```

### 18.3 Admin Capabilities

**Company Admin can:**
- Invite/remove team members (up to plan limit)
- Assign roles (admin, editor, viewer, api)
- View company dashboard (sessions, artifacts, costs, usage trends)
- Set company-wide preferences (default cloud provider, compliance, domain)
- Manage API keys (create, revoke, set scopes)
- View audit log (who did what, when)
- Export all company data (GDPR compliance)
- Set spending limits and alerts
- Configure custom branding (enterprise plan)

**Company Dashboard shows:**
- Sessions this month (vs limit)
- Artifacts generated (by type, by user)
- API calls (by endpoint, by key)
- Storage used
- Cost breakdown (by user, by session, by model)
- Team activity feed
- Quality metrics (contract pass rate, user satisfaction)

### 18.4 RBAC (Role-Based Access Control)

```typescript
const PERMISSIONS = {
  admin: [
    "org:manage", "org:billing", "org:members",
    "session:create", "session:read", "session:delete",
    "artifact:create", "artifact:read", "artifact:edit", "artifact:delete",
    "api:key:create", "api:key:revoke", "api:call",
    "knowledge:read", "knowledge:write",
    "dashboard:view", "audit:view",
  ],
  editor: [
    "session:create", "session:read",
    "artifact:create", "artifact:read", "artifact:edit",
    "api:call",
    "knowledge:read",
  ],
  viewer: [
    "session:read",
    "artifact:read",
    "knowledge:read",
    "dashboard:view",
  ],
  api: [
    "session:create",
    "artifact:read",
    "api:call",
  ],
};

function hasPermission(role: string, permission: string): boolean {
  return PERMISSIONS[role]?.includes(permission) ?? false;
}
```

---

## 19. Internal RAG (Retrieval Augmented Generation)

Every organization gets a **Knowledge Base** — a searchable, embeddable store of all their documents, artifacts, and domain knowledge.

### 19.1 What Gets Indexed

```
ORGANIZATION KNOWLEDGE BASE
├── Past Artifacts (all generated documents)
│   ├── Vision & Strategy documents
│   ├── BRDs, PRDs, Architecture docs
│   ├── Test Cases, BOMs, Implementation Plans
│   └── Each artifact embedded + metadata tagged
├── Uploaded Documents (user-provided)
│   ├── PDFs, Word docs, Markdown files
│   ├── Meeting transcripts
│   ├── Requirements documents
│   └── Reference materials
├── Session Transcripts (voice conversations)
│   ├── Full transcripts
│   ├── Key decisions extracted
│   └── Entity mentions tagged
├── Company Knowledge (admin-curated)
│   ├── Company standards and guidelines
│   ├── Architecture decisions
│   ├── Compliance requirements
│   └── Domain-specific patterns
└── Agent Memories (aggregated, anonymized)
    ├── Patterns discovered across sessions
    ├── What works for this company
    └── Common gaps and solutions
```

### 19.2 RAG Architecture

```typescript
// convex/rag/indexer.ts — Index a document
export const indexDocument = action({
  args: {
    orgId: v.id("organizations"),
    sourceType: v.union(
      v.literal("artifact"),       // Generated artifact
      v.literal("upload"),         // User-uploaded document
      v.literal("transcript"),     // Voice session transcript
      v.literal("knowledge"),      // Admin-curated knowledge
    ),
    sourceId: v.string(),
    content: v.string(),
    metadata: v.object({
      title: v.string(),
      domain: v.optional(v.string()),
      artifactType: v.optional(v.string()),
      tags: v.array(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    // 1. Chunk the document
    const chunks = chunkDocument(args.content, {
      maxTokens: 500,
      overlap: 50,
      strategy: "semantic",  // Split at paragraph/section boundaries
    });

    // 2. Embed each chunk
    for (const chunk of chunks) {
      const embedding = await embed(chunk.text);

      // 3. Store in vector index
      await ctx.db.insert("knowledgeChunks", {
        orgId: args.orgId,
        sourceType: args.sourceType,
        sourceId: args.sourceId,
        content: chunk.text,
        embedding,
        metadata: {
          ...args.metadata,
          chunkIndex: chunk.index,
          startOffset: chunk.start,
          endOffset: chunk.end,
        },
        createdAt: Date.now(),
      });
    }

    // 4. Update usage
    await ctx.runMutation(api.organizations.updateUsage, {
      orgId: args.orgId,
      field: "storageUsedGb",
      add: estimateSizeGb(args.content),
    });
  },
});

// convex/rag/search.ts — Search the knowledge base
export const searchKnowledge = action({
  args: {
    orgId: v.id("organizations"),
    query: v.string(),
    filters: v.optional(v.object({
      sourceType: v.optional(v.string()),
      domain: v.optional(v.string()),
      artifactType: v.optional(v.string()),
      dateRange: v.optional(v.object({
        from: v.number(),
        to: v.number(),
      })),
    })),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // 1. Embed the query
    const queryEmbedding = await embed(args.query);

    // 2. Vector search (tenant-isolated)
    const results = await ctx.vectorSearch("knowledgeChunks", "by_embedding", {
      vector: queryEmbedding,
      limit: args.limit ?? 10,
      filter: (q) => {
        let filter = q.eq("orgId", args.orgId);
        if (args.filters?.sourceType) {
          filter = filter.and(q.eq("sourceType", args.filters.sourceType));
        }
        if (args.filters?.domain) {
          filter = filter.and(q.eq("metadata.domain", args.filters.domain));
        }
        return filter;
      },
    });

    // 3. Return results with relevance scores
    return results.map(r => ({
      content: r.content,
      source: r.sourceType,
      title: r.metadata.title,
      relevance: r._score,
      metadata: r.metadata,
    }));
  },
});
```

### 19.3 RAG Integration with Agents

Every agent automatically gets relevant context from the knowledge base:

```typescript
// In buildAgentContext()
async function enrichWithRAG(agentId: string, query: string, orgId: string): Promise<string> {
  // Search for relevant past artifacts and knowledge
  const results = await searchKnowledge({
    orgId,
    query: `${agentId} ${query}`,
    limit: 5,
    filters: {
      sourceType: "artifact",  // Prioritize past artifacts
    },
  });

  if (results.length === 0) return "";

  // Format for agent prompt
  return `
## Relevant Knowledge Base Results
The following are relevant excerpts from your organization's knowledge base:

${results.map((r, i) => `
### [${i + 1}] ${r.title} (${r.source}, relevance: ${r.relevance.toFixed(2)})
${r.content}
`).join("\n---\n")}

Use this context to inform your response, but do not copy directly.
`;
}
```

### 19.4 User-Facing RAG Features

Users can search their knowledge base directly:

- **"Find me the BRD we wrote for the healthcare app last month"**
- **"What cloud provider did we use for the fintech project?"**
- **"Show me all architecture documents that mention microservices"**
- **"What compliance requirements did we document for HIPAA?"**

The search UI shows:
- Relevance-ranked results
- Source type (artifact, upload, transcript, knowledge)
- Preview with highlighted matches
- Click to open full document
- Filter by date, domain, artifact type

---

## 20. Billing & Usage Metering

### 20.1 Pricing Tiers

```
┌─────────────────────────────────────────────────────────────────────┐
│  GENESIS PRICING                                                     │
├──────────────┬──────────────┬──────────────┬────────────────────────┤
│  FREE        │  STARTER     │  GROWTH      │  ENTERPRISE            │
│  $0/month    │  $49/month   │  $199/month  │  Custom                │
├──────────────┼──────────────┼──────────────┼────────────────────────┤
│  5 sessions  │  50 sessions │  200 sessions│  Unlimited sessions    │
│  1 user      │  5 users     │  20 users    │  Unlimited users       │
│  1 GB storage│  10 GB       │  50 GB       │  500 GB+               │
│  No API      │  1K API calls│  10K API calls│ Unlimited API calls   │
│  Basic skills│  All skills  │  All skills  │  Custom skills         │
│  Community   │  Email       │  Priority    │  Dedicated support     │
│  No RAG      │  Basic RAG   │  Full RAG    │  Custom RAG + KG       │
│  No branding │  No branding │  No branding │  Custom branding       │
│  No export   │  PDF export  │  All exports │  API + webhooks        │
│  No compliance│ No compliance│ Basic compliance│ Full compliance    │
└──────────────┴──────────────┴──────────────┴────────────────────────┘
```

### 20.2 Pay-As-You-Go Model

For users who don't want a subscription:

```
PAY-AS-YOU-GO PRICING
├── Session: $2 per session (includes 20 artifacts)
├── Extra artifacts: $0.10 per artifact
├── API call: $0.05 per call
├── Storage: $0.50 per GB/month
├── RAG query: $0.01 per query
├── Premium model (Claude/GPT-4o): +$0.50 per session
└── Compliance mode: +$1 per session
```

### 20.3 Usage Metering Schema

```typescript
// convex/schema.ts — Usage Tracking
usageRecords: defineTable({
  orgId: v.id("organizations"),
  userId: v.id("users"),
  type: v.union(
    v.literal("session"),
    v.literal("artifact"),
    v.literal("api_call"),
    v.literal("rag_query"),
    v.literal("storage"),
    v.literal("premium_model"),
    v.literal("compliance_mode"),
  ),
  quantity: v.number(),
  unitCost: v.number(),           // Cost per unit
  totalCost: v.number(),          // quantity × unitCost
  metadata: v.object({
    sessionId: v.optional(v.string()),
    agentId: v.optional(v.string()),
    model: v.optional(v.string()),
    endpoint: v.optional(v.string()),
  }),
  timestamp: v.number(),
})
  .index("by_org", ["orgId"])
  .index("by_org_type", ["orgId", "type"])
  .index("by_timestamp", ["timestamp"])

// Monthly aggregation (for billing)
usageSummaries: defineTable({
  orgId: v.id("organizations"),
  month: v.string(),              // "2026-04"
  sessions: v.number(),
  artifacts: v.number(),
  apiCalls: v.number(),
  ragQueries: v.number(),
  storageGb: v.number(),
  totalCost: v.number(),
  planCost: v.number(),           // Subscription cost
  overageCost: v.number(),        // Extra charges
  breakdown: v.array(v.object({
    type: v.string(),
    quantity: v.number(),
    cost: v.number(),
  })),
})
  .index("by_org", ["orgId"])
  .index("by_month", ["month"])
```

### 20.4 Billing Integration (Stripe)

```typescript
// convex/billing/stripe.ts
export const createCheckoutSession = action({
  args: {
    orgId: v.id("organizations"),
    plan: v.string(),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.orgId);
    const priceId = PLAN_PRICES[args.plan];

    const session = await stripe.checkout.sessions.create({
      customer: org.billing.stripeCustomerId,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${SITE_URL}/billing/success`,
      cancel_url: `${SITE_URL}/billing/cancel`,
      metadata: { orgId: args.orgId },
    });

    return { url: session.url };
  },
});

// Webhook handler for Stripe events
export const handleStripeWebhook = action({
  args: { event: v.string() },
  handler: async (ctx, args) => {
    const event = JSON.parse(args.event);

    switch (event.type) {
      case "invoice.paid":
        // Update org plan, reset usage counters
        await updateOrgPlan(event.data.object.customer);
        break;
      case "customer.subscription.deleted":
        // Downgrade to free
        await downgradeToFree(event.data.object.customer);
        break;
    }
  },
});
```

### 20.5 Spending Limits & Alerts

```typescript
// convex/billing/alerts.ts
export const checkSpendingAlerts = cronJob({
  schedule: "0 * * * *",  // Every hour
  handler: async (ctx) => {
    const orgs = await ctx.db.query("organizations").collect();

    for (const org of orgs) {
      const usage = org.usage;
      const limits = org.limits;

      // Check if usage is at 80% of limit
      const sessionUsage = usage.sessionsThisMonth / limits.sessionsPerMonth;
      if (sessionUsage >= 0.8 && limits.sessionsPerMonth !== -1) {
        await sendAlert(org, "session", sessionUsage);
      }

      // Check pay-as-you-go spending
      if (org.plan === "pay-as-you-go") {
        const monthlyCost = await getMonthlyCost(org._id);
        if (monthlyCost > (org.settings.spendingLimit ?? 1000)) {
          await sendAlert(org, "spending", monthlyCost);
          // Auto-pause if 2x over limit
          if (monthlyCost > (org.settings.spendingLimit ?? 1000) * 2) {
            await pauseOrg(org._id);
          }
        }
      }
    }
  },
});
```

---

## 21. External API & Triggers

Genesis exposes a **REST API** for external systems to trigger artifact generation programmatically.

### 21.1 API Architecture

```
EXTERNAL SYSTEM
    ↓
POST /api/v1/sessions/trigger
    ↓
API Gateway (rate limiting, auth, validation)
    ↓
Session Created → DAG Planner → Agent Pipeline → Artifacts
    ↓
Webhook Callback (when complete)
    ↓
External System receives artifacts
```

### 21.2 API Endpoints

```yaml
# Genesis API v1

# Authentication
POST   /api/v1/auth/token              # Get API token (from API key)

# Sessions
POST   /api/v1/sessions                # Create session (voice/text)
GET    /api/v1/sessions                # List sessions
GET    /api/v1/sessions/{id}           # Get session details
DELETE /api/v1/sessions/{id}           # Delete session

# Session Trigger (main entry point)
POST   /api/v1/sessions/trigger        # Trigger artifact generation
  Body:
    input_type: "text" | "voice_url" | "document_url"
    content: string                     # Text or URL
    domain: optional string             # Override domain detection
    compliance: optional string[]       # Override compliance
    cloud_provider: optional string     # Override cloud provider
    artifacts: optional string[]        # Specific artifacts to generate
    callback_url: optional string       # Webhook URL for completion
    metadata: optional object           # Custom metadata

# Artifacts
GET    /api/v1/sessions/{id}/artifacts             # List artifacts
GET    /api/v1/sessions/{id}/artifacts/{type}      # Get specific artifact
GET    /api/v1/sessions/{id}/artifacts/{type}/raw  # Get raw content

# Knowledge Base
GET    /api/v1/knowledge/search        # Search knowledge base
POST   /api/v1/knowledge/documents     # Upload document to KB
GET    /api/v1/knowledge/documents     # List documents
DELETE /api/v1/knowledge/documents/{id} # Remove document

# Webhooks
POST   /api/v1/webhooks                # Register webhook
GET    /api/v1/webhooks                # List webhooks
DELETE /api/v1/webhooks/{id}           # Remove webhook

# Organization
GET    /api/v1/org/usage               # Get usage stats
GET    /api/v1/org/members             # List members
GET    /api/v1/org/billing             # Get billing info

# Health
GET    /api/v1/health                  # Health check
GET    /api/v1/status                  # System status
```

### 21.3 API Authentication

```typescript
// API Key → JWT Token flow
// 1. User creates API key in dashboard
// 2. API key is used to get a short-lived JWT token
// 3. JWT token is used for all subsequent requests

// POST /api/v1/auth/token
// Headers: { "Authorization": "Bearer <api_key>" }
// Response: { "token": "eyJ...", "expires_in": 3600 }

// All subsequent requests use JWT:
// Headers: { "Authorization": "Bearer <jwt_token>" }
```

### 21.4 Trigger API (Main Entry Point)

```typescript
// POST /api/v1/sessions/trigger
interface TriggerRequest {
  // Input
  input_type: "text" | "voice_url" | "document_url";
  content: string;  // Text content, or URL to voice/document

  // Overrides (optional)
  domain?: string;           // "healthcare", "fintech", "marketing"
  compliance?: string[];     // ["HIPAA", "PCI-DSS"]
  cloud_provider?: string;   // "aws", "gcp", "azure"

  // Control (optional)
  artifacts?: string[];      // ["vision", "brd", "architecture"] — specific only
  callback_url?: string;     // Webhook URL for completion notification
  metadata?: Record<string, any>;  // Custom metadata (passed through)

  // Options (optional)
  model_override?: string;   // Override default model
  skip_human_gate?: boolean; // Auto-approve DAG (no human review)
  priority?: "low" | "normal" | "high";  // Queue priority
}

interface TriggerResponse {
  session_id: string;
  status: "queued" | "processing" | "completed" | "failed";
  estimated_completion: string;  // ISO timestamp
  artifacts_url: string;         // URL to check artifact status
  webhook_registered: boolean;
}
```

### 21.5 Webhook System

```typescript
// Webhook payload when session completes
interface WebhookPayload {
  event: "session.completed" | "session.failed" | "artifact.ready";
  session_id: string;
  org_id: string;
  timestamp: string;

  // For session.completed
  artifacts?: Array<{
    type: string;          // "vision", "brd", "architecture"
    status: string;        // "PASS", "FAIL"
    download_url: string;  // Signed URL to download
    format: string;        // "markdown", "pdf", "json"
  }>;

  // For session.failed
  error?: {
    code: string;
    message: string;
    failed_at: string;     // Which agent failed
  };

  // Metadata from trigger request
  metadata?: Record<string, any>;
}

// Webhook registration
// POST /api/v1/webhooks
interface WebhookRegistration {
  url: string;              // Callback URL
  events: string[];         // ["session.completed", "session.failed"]
  secret: string;           // For signature verification
  org_id: string;
}

// Webhook signature verification
// X-Genesis-Signature: sha256=<hmac_sha256(payload, secret)>
```

### 21.6 Rate Limiting

```typescript
const RATE_LIMITS = {
  free: {
    requests_per_minute: 0,      // No API access
    requests_per_day: 0,
  },
  starter: {
    requests_per_minute: 10,
    requests_per_day: 1000,
  },
  growth: {
    requests_per_minute: 60,
    requests_per_day: 10000,
  },
  enterprise: {
    requests_per_minute: 300,
    requests_per_day: -1,        // Unlimited
  },
  "pay-as-you-go": {
    requests_per_minute: 30,
    requests_per_day: -1,        // Unlimited (billed per call)
  },
};
```

### 21.7 API Documentation (OpenAPI/Swagger)

```yaml
openapi: 3.0.0
info:
  title: Genesis API
  version: 1.0.0
  description: |
    Genesis API enables programmatic access to the Genesis AI platform.
    Generate SDLC artifacts from voice, text, or document input.
    Trigger agent pipelines, search knowledge bases, and manage sessions.
  contact:
    name: AICOE Support
    email: support@aicoe.io
    url: https://aicoe.io

servers:
  - url: https://api.genesis.aicoe.io/v1
    description: Production
  - url: https://api-staging.genesis.aicoe.io/v1
    description: Staging

security:
  - bearerAuth: []

paths:
  /sessions/trigger:
    post:
      summary: Trigger artifact generation
      description: |
        The main entry point for external integrations.
        Send text, voice, or document input and receive generated artifacts.
        Supports webhook callbacks for async processing.
      tags: [Sessions]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/TriggerRequest'
      responses:
        '200':
          description: Session created and processing started
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/TriggerResponse'
        '401':
          description: Invalid API key
        '429':
          description: Rate limit exceeded
        '500':
          description: Internal server error

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

---

## 22. Open Source Strategy

Genesis will be **open core** — a powerful open-source foundation with premium enterprise features.

### 22.1 What's Open Source (MIT License)

```
OPEN SOURCE (genesis-core)
├── Core Agent Pipeline
│   ├── Intent Router
│   ├── DAG Planner
│   ├── Agent Execution Engine
│   ├── Contract Verification Engine
│   ├── Dynamic Skill Loader
│   └── Agent Memory System
├── Convex Schema & Functions
│   ├── All database tables
│   ├── All queries, mutations, actions
│   └── Schema migrations
├── Skill System
│   ├── Skill SDK
│   ├── Skill loader
│   ├── All 20 built-in skills
│   ├── Skill template generator
│   └── Autonomous Skill Factory (creator, tester, improver, curator agents)
├── UltraContext
│   ├── 4-layer context system
│   ├── output_key pattern
│   └── Context versioning
├── Knowledge Graph
│   ├── techSignals extraction
│   ├── Compliance rules engine
│   └── Constraint injection
├── Frontend (Next.js)
│   ├── Dashboard
│   ├── Session viewer
│   ├── Artifact viewer
│   ├── DAG visualization
│   └── Contract results UI
├── CLI
│   ├── `genesis init` — Initialize project
│   ├── `genesis deploy` — Deploy to Convex
│   ├── `genesis skill create` — Create new skill
│   └── `genesis agent run` — Run agent locally
└── Documentation
    ├── Getting Started guide
    ├── Architecture docs
    ├── API reference
    └── Skill development guide
```

### 22.2 What's Proprietary (Enterprise License)

```
PROPRIETARY (genesis-enterprise)
├── Multi-Tenant Organization System
│   ├── Organization management
│   ├── Team/role management
│   ├── Company dashboard
│   └── Audit logging
├── Billing & Usage Metering
│   ├── Stripe integration
│   ├── Usage tracking
│   ├── Spending limits
│   └── Invoice generation
├── External API Gateway
│   ├── REST API endpoints
│   ├── Webhook system
│   ├── Rate limiting
│   └── API key management
├── Compliance Mode
│   ├── SOC2 audit logging
│   ├── HIPAA PII detection
│   ├── GDPR data management
│   └── Encryption at rest
├── Advanced RAG
│   ├── Multi-tenant vector search
│   ├── Document chunking pipeline
│   ├── Semantic search UI
│   └── Knowledge base management
├── Custom Branding
│   ├── White-label UI
│   ├── Custom domains
│   └── Custom email templates
├── SSO & Enterprise Auth
│   ├── SAML 2.0
│   ├── OIDC
│   └── SCIM provisioning
├── Advanced Analytics
│   ├── Cost analytics
│   ├── Usage trends
│   ├── Quality metrics
│   └── Team performance
└── Priority Support
    ├── Dedicated account manager
    ├── SLA guarantees
    └── Custom integrations
```

### 22.3 How Companies Self-Host (Open Source)

```bash
# 1. Clone the repo
git clone https://github.com/AI-Centre-of-Excellence/genesis-core.git
cd genesis-core

# 2. Install dependencies
pnpm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local with:
#   - Convex deployment URL
#   - OpenRouter API key
#   - Ultravox API key
#   - Resend API key (for auth emails)

# 4. Deploy Convex backend
npx convex deploy

# 5. Start the app
pnpm run dev

# That's it. Genesis is running on your infrastructure.
```

**Self-hosted users get:**
- Full agent pipeline (20 agents + dynamic routing)
- Contract verification
- Skill system (create, load, verify)
- UltraContext (4-layer memory)
- Knowledge Graph
- Voice intake (Ultravox)
- All open-source features

**They DON'T get (without enterprise license):**
- Multi-tenant organizations
- Billing/usage metering
- External API gateway
- Compliance mode
- Custom branding
- SSO/SAML
- Priority support

### 22.4 Revenue Model

```
REVENUE STREAMS
├── 1. SaaS Subscriptions (Monthly/Annual)
│   ├── Free: $0 (lead generation, community building)
│   ├── Starter: $49/month (small teams)
│   ├── Growth: $199/month (growing companies)
│   └── Enterprise: Custom (large organizations)
│
├── 2. Pay-As-You-Go (Usage-Based)
│   ├── Sessions: $2 each
│   ├── API calls: $0.05 each
│   ├── Storage: $0.50/GB/month
│   └── Premium models: +$0.50/session
│
├── 3. Enterprise Licenses (Annual)
│   ├── Self-hosted enterprise: $10K-50K/year
│   ├── Includes: all proprietary features
│   ├── Includes: priority support + SLA
│   └── Includes: custom integrations
│
├── 4. Skill Library (Included in Plans)
│   ├── All skills built by AICOE agents
│   ├── Included in all plans (free through enterprise)
│   ├── Differentiator: "100+ AI-built skills, continuously improving"
│   └── No revenue share needed (our agents, our IP)
│
├── 5. Professional Services
│   ├── Custom skill development: $5K-20K
│   ├── Custom domain setup: $2K-10K
│   ├── Training & onboarding: $1K-5K
│   └── Integration consulting: $200/hour
│
└── 6. API Usage (Overage)
    ├── Plan limit exceeded: per-unit overage
    └── Premium features: per-use charges
```

### 22.5 Open Source Community Strategy

**Community Building:**
- GitHub Discussions for Q&A
- Discord server for real-time chat
- Monthly community calls
- Contributor recognition program
- "Good first issue" labels for new contributors

**Contributing:**
- Fork → Branch → PR workflow
- CLA (Contributor License Agreement) required
- Code review by AICOE team
- Tests required for all changes
- Documentation required for new features

**Governance:**
- AICOE maintains final decision on core
- Community RFCs for major changes
- Transparent roadmap (public GitHub Projects)
- Regular release cycle (monthly patches, quarterly features)

### 22.6 Competitive Positioning

```
                    OPEN SOURCE              PROPRIETARY
                    ───────────              ───────────
GENESIS             Full agent pipeline      Enterprise features
                    Contract verification    Multi-tenant orgs
                    Skill system             Billing & metering
                    Knowledge Graph          External API
                    UltraContext             Compliance mode
                    Voice intake             Custom branding

vs COMPETITORS:
─────────────
CrewAI              Agent framework only     No enterprise
AutoGen             Research framework       No production
LangChain           Tool orchestration       No agent system
ADK (Google)        Python-only              No quality system
```

**Genesis's Moat:**
1. **Voice-first** — No competitor has voice intake
2. **Contract verification** — Deterministic quality, not probabilistic
3. **Knowledge Graph** — Domain-aware, provider-specific
4. **Flywheel** — Self-improving platform
5. **Autonomous Skill Factory** — 24/7 agents building and improving skills
6. **Open core** — Community builds ecosystem, AICOE monetizes enterprise

---

## 23. Dependency Map

Understanding what blocks what:

```
PHASE 1: DYNAMIC FOUNDATION
├── Intent Router ─────────→ DAG Planner ─────→ Dynamic Skills
│                              ↓                    ↓
├── Convex Agent Component ──→ Contract Engine ─→ Human Gates
│                              ↓
└── DAG Planner ─────────────→ Graph Workflow Engine

PHASE 2: AGENT INTELLIGENCE
├── Agent Memory ──────→ output_key ──────→ UltraContext
│                          ↓                    ↓
├── Delegation ────────→ Inter-Agent ─────→ Agent Dashboard
│
└── RAG System ────────→ Knowledge Base ───→ Semantic Search

PHASE 3: DOMAIN SWARMS
├── Swarm Registry ────→ Dynamic Spawning ─→ Knowledge Graph
│                          ↓                    ↓
├── Marketing Swarm ───→ Domain UI ────────→ Tech Signal Review
│
└── Billing System ────→ Usage Metering ───→ Stripe Integration

PHASE 4: FLYWHEEL + PLATFORM
├── Gap Detection ────→ Demand Ranking ───→ Auto Skill Creation
│                          ↓                    ↓
├── Evaluation ───────→ Memory Consolidation → Skill Marketplace
│
├── External API ─────→ Webhook System ────→ API Documentation
│
└── Open Source ───────→ CLI Tools ─────────→ Community Building
```

### Critical Path (What Must Be Built First)

```
1. Convex Agent Component migration (blocks everything)
2. Intent Router (blocks DAG Planner)
3. DAG Planner (blocks Dynamic Skills, Graph Workflow)
4. Contract Verification (blocks Human Gates, Self-Healing)
5. Agent Memory (blocks RAG, Cross-Session Learning)
6. Organization schema (blocks Billing, API, Admin)
7. API Gateway (blocks External API, Webhooks)
8. Billing (blocks Pay-As-You-Go, Usage Limits)
```

---

## 24. Updated Task Board Summary

| Phase | Focus | Tasks |
|-------|-------|-------|
| Phase 1 | Dynamic Foundation (Agent System) | 40 |
| Phase 2 | Agent Intelligence (Memory + RAG) | 27 |
| Phase 3 | Domain Swarms + Platform (Billing + API) | 35 |
| Phase 4 | Flywheel + Open Source (CLI + Community) | 28 |
| **Total** | | **130** |

---

## 25. Updated Technology Stack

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
RAG:               Convex Vector Search + custom chunking
BILLING:           Stripe (subscriptions + usage-based)
API:               Next.js API Routes (REST, OpenAPI 3.0)
WEBHOOKS:          Custom webhook system with signature verification
CLI:               Commander.js (genesis-cli package)
DEPLOYMENT:        Convex Cloud (managed) or Self-Hosted (open-source)
MONITORING:        Convex dashboard + custom analytics
```

---

## 27. Repository Strategy: Open Core + Private Monorepo

Genesis uses a **single private monorepo** as the source of truth, with an automated build step that publishes the open source version.

### 27.1 Repository Structure

```
AI-Centre-of-Excellence/genesis-core (PRIVATE — Source of Truth)
├── src/
│   ├── core/                    ← OPEN SOURCE (published to public repo)
│   │   ├── agents/              # Agent definitions, execution engine
│   │   ├── contracts/           # Contract verification engine
│   │   ├── skills/              # Skill SDK, loader, factory
│   │   ├── dag/                 # DAG planner, workflow engine
│   │   ├── memory/              # Agent memory system
│   │   ├── context/             # UltraContext (4-layer)
│   │   ├── knowledge/           # Knowledge Graph, techSignals
│   │   ├── rag/                 # RAG indexing and search
│   │   ├── voice/               # Voice pipeline (Ultravox)
│   │   └── lib/                 # Shared utilities
│   │
│   ├── enterprise/              ← PROPRIETARY (never published)
│   │   ├── orgs/                # Organization management
│   │   ├── billing/             # Stripe/LemonSqueezy integration
│   │   ├── api-gateway/         # REST API, webhooks, rate limiting
│   │   ├── compliance/          # SOC2, HIPAA, GDPR audit logging
│   │   ├── analytics/           # Advanced analytics, cost tracking
│   │   ├── sso/                 # SAML, OIDC, SCIM
│   │   └── branding/            # White-label, custom domains
│   │
│   └── shared/                  ← SHARED (used by both, not published)
│       ├── types/               # TypeScript type definitions
│       ├── constants/           # Shared constants
│       └── config/              # Configuration helpers
│
├── app/                         ← OPEN SOURCE (Next.js frontend)
│   ├── (dashboard)/             # Main dashboard pages
│   ├── (session)/               # Session viewer pages
│   ├── (artifact)/              # Artifact viewer pages
│   ├── api/v1/                  ← PROPRIETARY (API routes)
│   └── components/              # UI components
│
├── convex/                      ← OPEN SOURCE (Convex backend)
│   ├── schema.ts                # Database schema
│   ├── agents/                  # Agent actions, queries, mutations
│   ├── contracts/               # Contract verification
│   ├── skills/                  # Skill system
│   ├── workflows/               # Workflow engine
│   ├── rag/                     # RAG functions
│   └── enterprise/              ← PROPRIETARY (org, billing, API)
│
├── cli/                         ← OPEN SOURCE (CLI tool)
│   ├── src/
│   │   ├── commands/            # CLI commands
│   │   └── index.ts             # CLI entry point
│   └── package.json
│
├── scripts/
│   ├── build-oss.sh             # Build open source version
│   ├── publish-oss.sh           # Publish to public repo
│   └── validate-oss.sh          # Validate no proprietary code leaks
│
├── .enterprise-gate             # File that marks enterprise boundary
├── .oss-exclude                 # Files excluded from open source
└── package.json
```

### 27.2 How Open Source Publishing Works

```bash
#!/bin/scripts/build-oss.sh
# Automated build step that creates the open source version

# 1. Clone to temp directory
cp -r genesis-core genesis-core-oss

# 2. Remove enterprise code
rm -rf genesis-core-oss/src/enterprise/
rm -rf genesis-core-oss/convex/enterprise/
rm -rf genesis-core-oss/app/api/v1/

# 3. Replace enterprise imports with stubs
find genesis-core-oss -name "*.ts" -exec sed -i \
  's|from ".*enterprise.*"|from "../stubs/enterprise"|g' {} \;

# 4. Create enterprise stubs (throw "Enterprise feature")
mkdir -p genesis-core-oss/src/stubs/
cat > genesis-core-oss/src/stubs/enterprise.ts << 'EOF'
export function requireEnterprise(feature: string): never {
  throw new Error(
    `${feature} is a Genesis Enterprise feature. ` +
    `Visit https://aicoe.io/genesis to learn more.`
  );
}
EOF

# 5. Update package.json (remove private flag, add license)
cd genesis-core-oss
jq '.private = false | .license = "MIT"' package.json > tmp.json
mv tmp.json package.json

# 6. Add LICENSE file
cp ../LICENSE genesis-core-oss/

# 7. Validate no proprietary code leaked
./scripts/validate-oss.sh

# 8. Push to public repo
cd genesis-core-oss
git init
git remote add origin https://github.com/AI-Centre-of-Excellence/genesis.git
git add -A
git commit -m "Genesis v4.0.0 — Open Source Release"
git push -f origin main
```

### 27.3 Enterprise Gate Pattern

Code that's enterprise-only uses a consistent gate pattern:

```typescript
// src/core/agents/execution.ts (OPEN SOURCE)
import { requireEnterprise } from "../stubs/enterprise";

export async function runAgent(config: AgentConfig): Promise<AgentResult> {
  // Core agent execution — always available
  const result = await executeAgent(config);
  return result;
}

// convex/enterprise/orgs.ts (PROPRIETARY)
import { requireEnterprise } from "../../src/stubs/enterprise";

export const createOrganization = mutation({
  args: { name: v.string(), plan: v.string() },
  handler: async (ctx, args) => {
    requireEnterprise("Organization Management");
  },
});
```

**The stub pattern ensures:**
- Open source code compiles cleanly (no missing imports)
- Enterprise features throw clear error messages
- No proprietary code ever leaks to public repo
- Users can upgrade to enterprise without changing code

### 27.4 What Open Source Users See

```
genesis-core (open source)
├── Full agent pipeline (20 agents + dynamic routing)
├── Intent Router + DAG Planner
├── Contract verification engine
├── Skill system + Autonomous Skill Factory
├── UltraContext (4-layer memory)
├── Knowledge Graph
├── RAG system (single-tenant)
├── Voice intake (Ultravox)
├── Frontend (dashboard, session viewer, artifact viewer)
├── CLI tool
└── Self-hosting guide (5 commands)

genesis-enterprise (proprietary)
├── Everything above, PLUS:
├── Multi-tenant organizations
├── Team management + RBAC
├── Billing + usage metering
├── External API gateway + webhooks
├── Compliance mode (SOC2/HIPAA/GDPR)
├── Multi-tenant RAG (per-org knowledge base)
├── Custom branding + white-label
├── SSO/SAML/OIDC
├── Advanced analytics
└── Priority support + SLA
```

### 27.5 Version Sync Strategy

```
PRIVATE REPO (main)              PUBLIC REPO (main)
─────────────────               ─────────────────
v4.0.0-dev (daily)      →       (not published)
v4.0.0-rc.1 (weekly)    →       (not published)
v4.0.0 (release)        →       v4.0.0 (published)
v4.0.1 (patch)          →       v4.0.1 (published)
v4.1.0-dev (daily)      →       (not published)
```

**Rules:**
- Only stable releases are published to public repo
- Release tags trigger automated OSS build + publish
- Public repo is always behind private repo
- Security patches are published immediately
- Enterprise features are never in public repo

---

## 28. Agent Delegation Architecture: Deep Dive

Agents can spawn sub-agents, which can spawn sub-sub-agents, with full context sharing and interaction.

### 28.1 Delegation Hierarchy

```
ORCHESTRATOR (Root Agent)
├── Worker Agent 1 (Level 1)
│   ├── Sub-Worker 1.1 (Level 2)
│   │   ├── Context: parent context + own task
│   │   ├── Can read: parent state, shared state
│   │   ├── Can write: own state, shared state
│   │   └── Returns: result to Worker 1
│   └── Sub-Worker 1.2 (Level 2)
│       ├── Context: parent context + own task
│       └── Returns: result to Worker 1
│   ├── Merges results from 1.1 and 1.2
│   └── Returns: merged result to Orchestrator
│
├── Worker Agent 2 (Level 1)
│   ├── Sub-Worker 2.1 (Level 2)
│   └── Sub-Worker 2.2 (Level 2)
│   └── Returns: merged result to Orchestrator
│
├── Worker Agent 3 (Level 1) — runs in parallel with 1 and 2
│   └── Returns: result to Orchestrator
│
└── Orchestrator merges all results
    └── Returns: final output
```

### 28.2 Context Inheritance & Sharing

Each spawned agent gets a **context stack** — inherited from parent, plus its own:

```
CONTEXT STACK (for Sub-Worker 1.1)
├── Layer 4: Global Context (vendor KBs, compliance rules)
├── Layer 3: Tenant Context (org preferences, history)
├── Layer 2: Parent Context (Worker 1's task, decisions, state)
├── Layer 1: Own Context (Sub-Worker 1.1's task, skills, memory)
└── Layer 0: Shared State (readable/writable by all siblings)
```

**Context Rules:**
- **Inherited (read-only):** Parent's task, decisions, upstream results
- **Own (read-write):** Own task, own memory, own contract results
- **Shared (read-write):** Shared state dict, accessible by all siblings
- **Global (read-only):** Global context, tenant context

### 28.3 Implementation

```typescript
// convex/agents/delegation.ts

interface DelegationContext {
  // Identity
  delegationId: string;
  parentAgentId: string;
  childAgentId: string;
  depth: number;                    // 1 or 2 (max)
  rootWorkflowId: string;

  // Context inheritance
  inheritedContext: {
    parentTask: string;
    parentDecisions: Record<string, any>;
    upstreamResults: Map<string, any>;
  };

  // Own context
  ownContext: {
    task: string;
    skills: string[];
    memory: AgentMemory[];
    contracts: ContractDefinition[];
  };

  // Shared state (readable/writable by all siblings)
  sharedState: Record<string, any>;

  // Tools available to this depth
  tools: {
    available: string[];            // Tools this agent can use
    canDelegate: boolean;           // Can spawn sub-agents?
    canWriteShared: boolean;        // Can modify shared state?
  };
}

// Orchestrator spawns workers
export const delegateToWorkers = action({
  args: {
    orchestratorId: v.string(),
    workflowId: v.id("workflows"),
    tasks: v.array(v.object({
      agentId: v.string(),
      task: v.string(),
      skills: v.array(v.string()),
      dependencies: v.array(v.string()),  // Other worker IDs this depends on
    })),
    sharedState: v.optional(v.object({})),
  },
  handler: async (ctx, args) => {
    const results = new Map<string, any>();
    const sharedState = args.sharedState ?? {};

    // 1. Build dependency graph
    const dag = buildWorkerDag(args.tasks);

    // 2. Execute workers in dependency order
    for (const batch of dag.batches) {
      // Workers in same batch run in parallel
      const batchResults = await Promise.all(
        batch.map(worker =>
          executeWorker({
            workerId: worker.agentId,
            task: worker.task,
            skills: worker.skills,
            depth: 1,
            parentContext: {
              task: args.orchestratorId,
              decisions: {},
              upstreamResults: results,
            },
            sharedState,
            workflowId: args.workflowId,
          })
        )
      );

      // 3. Collect results
      for (const result of batchResults) {
        results.set(result.workerId, result.output);
      }
    }

    return { results: Object.fromEntries(results), sharedState };
  },
});

// Worker can spawn sub-workers
export const executeWorker = action({
  args: {
    workerId: v.string(),
    task: v.string(),
    skills: v.array(v.string()),
    depth: v.number(),               // 1 or 2
    parentContext: v.object({
      task: v.string(),
      decisions: v.any(),
      upstreamResults: v.any(),
    }),
    sharedState: v.any(),
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    // 1. Create agent with context
    const agent = new Agent(components.agent, {
      name: `Worker-${args.workerId}`,
      instructions: buildInstructions(args),
      tools: {
        ...getToolsForDepth(args.depth),
        // If depth < 2, can delegate further
        delegateToSubWorker: args.depth < 2 ? delegateToSubWorker : undefined,
        // Can read/write shared state
        readSharedState: () => args.sharedState,
        writeSharedState: (key, value) => {
          args.sharedState[key] = value;
        },
        // Can read parent context
        readParentContext: () => args.parentContext,
      },
    });

    // 2. Execute task
    const result = await agent.run(args.task);

    // 3. Run contract verification
    const contractResult = await verifyContract(args.workerId, result);

    // 4. If contract fails, retry with feedback (max 3)
    if (contractResult.status === "FAIL") {
      for (let retry = 0; retry < 3; retry++) {
        const retryResult = await agent.run(
          `${args.task}\n\nPrevious attempt failed:\n${contractResult.failures}\n\nFix these issues.`
        );
        const recheck = await verifyContract(args.workerId, retryResult);
        if (recheck.status === "PASS") {
          return { workerId: args.workerId, output: retryResult, contract: "PASS" };
        }
      }
      // After 3 failures, escalate
      return {
        workerId: args.workerId,
        output: result,
        contract: "FAIL",
        failures: contractResult.failures,
        escalated: true,
      };
    }

    return { workerId: args.workerId, output: result, contract: "PASS" };
  },
});

// Sub-worker spawning (Level 2)
export const delegateToSubWorker = action({
  args: {
    parentWorkerId: v.string(),
    task: v.string(),
    skills: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    // Enforce max depth
    const parentDepth = await getWorkerDepth(args.parentWorkerId);
    if (parentDepth >= 2) {
      throw new Error("Max delegation depth (2) reached. Cannot spawn sub-sub-worker.");
    }

    return executeWorker({
      workerId: `${args.parentWorkerId}-sub-${Date.now()}`,
      task: args.task,
      skills: args.skills,
      depth: parentDepth + 1,
      parentContext: await getParentContext(args.parentWorkerId),
      sharedState: await getSharedState(args.parentWorkerId),
      workflowId: await getWorkflowId(args.parentWorkerId),
    });
  },
});
```

### 28.4 Context Sharing Between Agents

```typescript
// Agents can share context in 3 ways:

// 1. OUTPUT_KEY (Automatic)
// Worker 1 writes: output_key = "architecture_decision"
// Worker 2 reads: "{architecture_decision}" in prompt
// Automatic via Convex session state

// 2. SHARED STATE (Explicit)
// Orchestrator creates shared state dict
// All workers can read/write
// Changes visible to all siblings
await writeSharedState("techStack", {
  frontend: "React",
  backend: "Node.js",
  database: "PostgreSQL",
});
const stack = await readSharedState("techStack");

// 3. DIRECT MESSAGE (Worker-to-Worker)
// Workers can send messages to siblings
await sendMessage({
  from: "worker-1",
  to: "worker-2",
  type: "question",
  content: "What database did you recommend? I need it for the API design.",
});
const reply = await waitForReply("worker-1", "worker-2");
```

### 28.5 Orchestrator Pattern (Real-World Example)

```
USER: "Build me a HIPAA-compliant healthcare app with React frontend"

ORCHESTRATOR receives task
    ↓
Spawns 4 workers in parallel:
    ├── Worker 1: Research (what are current HIPAA requirements?)
    ├── Worker 2: Use Cases (generate use cases for healthcare app)
    ├── Worker 3: Compliance (HIPAA compliance requirements)
    └── Worker 4: Tech Stack (React + what backend for HIPAA?)

Workers 1-4 complete, return results
    ↓
Orchestrator merges results, spawns next batch:
    ├── Worker 5: BRD (uses results from Workers 1-4)
    │   └── Sub-Worker 5.1: HIPAA-specific BRD sections
    │   └── Sub-Worker 5.2: Standard BRD sections
    ├── Worker 6: Architecture (uses results from Workers 1-4)
    │   └── Sub-Worker 6.1: AWS architecture for HIPAA
    │   └── Sub-Worker 6.2: Security architecture
    └── Worker 7: PRD (uses results from Workers 1-4)

Workers 5-7 complete, return results
    ↓
Orchestrator spawns final batch:
    ├── Worker 8: Test Cases (uses BRD from Worker 5)
    ├── Worker 9: BOM (uses Architecture from Worker 6)
    └── Worker 10: Implementation Plan (uses all)

All workers complete
    ↓
Orchestrator merges all results → Final output
    ↓
Contract verification on all artifacts
    ↓
Human gate (if needed)
    ↓
Delivery
```

### 28.6 Delegation Safety Rules

```typescript
const DELEGATION_RULES = {
  maxDepth: 2,                           // Orchestrator → Worker → Sub-Worker
  maxWorkersPerOrchestrator: 10,          // Max 10 parallel workers
  maxSubWorkersPerWorker: 5,              // Max 5 sub-workers per worker
  maxTotalAgents: 50,                     // Max 50 agents per session
  timeout: {
    worker: 120_000,                      // 2 minutes per worker
    subWorker: 60_000,                    // 1 minute per sub-worker
    orchestrator: 600_000,                // 10 minutes total
  },
  tools: {
    orchestrator: ["all"],                // Full tool access
    worker: ["search", "read", "write", "delegate"],  // Can delegate
    subWorker: ["search", "read"],        // Read-only, no delegation
  },
  context: {
    canReadParent: true,                  // Always can read parent context
    canWriteParent: false,                // Cannot modify parent state
    canReadSiblings: true,                // Can read sibling results
    canWriteShared: true,                 // Can modify shared state
    canDelegate: (depth) => depth < 2,    // Only if depth allows
  },
};
```

---

## 29. Additional Suggestions (Final Review)

### 29.1 Agent Warm-Up Pool
Pre-spawn common agents at system startup to reduce cold-start latency:
```
System starts → Pre-warm: Intent Router, Vision Agent, Use Cases Agent
User starts session → Intent Router already warm → instant response
```

### 29.2 Smart Session Resume
If a user closes their browser mid-session:
- Session state preserved in Convex (durable workflow)
- User returns → "Resume your session?" → continues from where they left off
- No work lost, no restart needed

### 29.3 Artifact Comparison
Users can compare artifacts across sessions:
- "How does this BRD compare to the one from last month?"
- Side-by-side diff view
- Highlight what changed, what's similar

### 29.4 Company Knowledge Templates
Companies can create reusable templates:
- "Our BRDs always follow this format"
- "Our architecture docs always include these sections"
- Templates injected as skill templates
- Ensures consistency across all sessions for that company

### 29.5 Smart Defaults from History
Returning users get smart defaults:
- "Last time you used AWS for healthcare. Continue?"
- Pre-fills domain, cloud provider, compliance from past sessions
- Reduces setup time to zero for repeat users

### 29.6 Cost Transparency
Before session starts, show estimated cost:
- "This session will use ~$1.50 of your $49 plan"
- For PAYG: exact cost estimate
- No surprises on the bill

### 29.7 Graceful Degradation
When something fails, don't crash — degrade:
- Primary LLM down → fallback model
- RAG slow → skip RAG, use agent without context
- Contract verifier error → skip verification, flag as "unverified"
- Webhook failed → retry 3x, then queue

### 29.8 Multi-Language Support
Voice intake in multiple languages:
- English, Hindi, Spanish, French, German, Japanese, Chinese
- Auto-detect language from voice
- Artifacts generated in detected language
- User can switch language mid-session

### 29.9 Artifact Export Formats
Export artifacts in multiple formats:
- Markdown (default, in-app)
- PDF (branded, for sharing)
- DOCX (for Word users)
- JSON (for API consumers)
- HTML (for web embedding)
- Confluence (for Atlassian users)

### 29.10 Feedback Loop
Every artifact has a feedback mechanism:
- 👍/👎 quick feedback
- "This section needs more detail" — specific feedback
- Feedback feeds into agent memory
- Improves future sessions automatically

---

## 31. Onboarding Flows — The First Impression

Genesis onboarding follows the proven 14-screen psychological framework from top-converting subscription apps (Mob, Headspace, Noom, Duolingo). The key insight: **let users experience the core value before asking them to commit.**

### 31.1 Individual User Onboarding (10 Screens)

```
SCREEN 1: WELCOME
├── Headline: "Turn your ideas into professional documents in 5 minutes"
├── Subheadline: "AI-powered product discovery — from voice to 20 artifacts"
├── Preview: Animated carousel of generated artifacts (BRD, PRD, Architecture)
├── CTA: "Get Started"
└── Secondary: "Log in" (if returning user)

SCREEN 2: GOAL QUESTION
├── Headline: "What are you building?"
├── Options (single-select):
│   ├── 🖥️ Software application
│   ├── 📈 Marketing campaign
│   ├── ⚖️ Legal/compliance review
│   ├── 🔬 Research analysis
│   ├── 🏥 Healthcare product
│   ├── 💰 Fintech platform
│   └── 🛒 E-commerce store
├── Each option has emoji + short label
└── Selection reveals "Continue" button

SCREEN 3: PAIN POINTS
├── Headline: "What's slowing you down?"
├── Options (multi-select):
│   ├── ⏰ Writing docs takes weeks
│   ├── 🔍 No quality standards for outputs
│   ├── 👥 Team alignment is difficult
│   ├── 📋 Compliance requirements are complex
│   ├── 🔄 Same work repeated across projects
│   ├── 🧠 Knowledge gets lost between projects
│   └── 💸 Documentation is expensive
└── "Continue" always visible

SCREEN 4: SOCIAL PROOF
├── Headline: "Teams using Genesis produce 10x faster"
├── 3 testimonial cards:
│   ├── "Saved 3 weeks of documentation in 5 minutes" — CTO, SaaS startup
│   ├── "Our BRDs finally have consistent quality" — Product Manager
│   └── "HIPAA compliance docs generated automatically" — Healthcare founder
└── Tags match goal selections from Screen 2

SCREEN 5: PERSONALISED SOLUTION
├── Headline: "Here's how Genesis solves your problems"
├── List of 3-4 items:
│   ├── Pain: "Writing docs takes weeks" → Solution: "5 minutes, 20 documents"
│   ├── Pain: "No quality standards" → Solution: "Deterministic verification on every output"
│   ├── Pain: "Team alignment" → Solution: "Shared artifacts everyone can review"
│   └── Pain: "Compliance complexity" → Solution: "Auto-applied compliance rules"
└── Each with icon + stat

SCREEN 6: PREFERENCES
├── Headline: "Customize your experience"
├── Cloud provider: AWS / GCP / Azure / Oracle / Multi-cloud / Not sure
├── Compliance needs: HIPAA / PCI-DSS / GDPR / SOC2 / None
├── Team size: Just me / 2-5 / 6-20 / 20+
└── These feed into: skill loading, domain detection, plan recommendation

SCREEN 7: PROCESSING MOMENT
├── Animation: Pulsing Genesis logo
├── Text: "Setting up your workspace..."
├── Duration: 2-3 seconds (even if instant)
└── Auto-advances to demo

SCREEN 8: LIVE DEMO (THE MOST IMPORTANT SCREEN)
├── Headline: "Try it now — describe your product in 2 minutes"
├── Input: Voice button OR text area
├── Prompt: "Tell us about your product. What does it do? Who is it for?"
├── Agent Pipeline runs (abbreviated — 5 key agents, not all 20)
│   ├── Intent Router → detects domain
│   ├── Vision & Strategy → generates vision doc
│   ├── Use Cases → generates use cases
│   ├── BRD → generates business requirements
│   └── Architecture → generates tech architecture
├── Real-time streaming: artifacts appear as they're generated
└── Duration: 2-3 minutes

SCREEN 9: VALUE DELIVERY
├── Headline: "Here's what Genesis created for you"
├── Shows: 4-5 generated artifacts with previews
├── Each artifact: title + first 200 chars + quality score
├── Share button: "Share these artifacts"
├── Download button: "Download as PDF"
└── CTA: "Create a free account to save your work"

SCREEN 10: ACCOUNT + PLAN
├── Headline: "Save your work and unlock full potential"
├── Account creation: Magic link (email) / Google / GitHub
├── Plan selection:
│   ├── Free: 5 sessions/month — "Try Genesis risk-free"
│   ├── Starter: $49/month — "For small teams" (highlighted)
│   ├── Growth: $199/month — "For growing companies"
│   └── Pay-as-you-go: $2/session — "Only pay for what you use"
├── "Start with Free" CTA
└── "Restore purchases" link
```

### 31.2 Company/Team Onboarding (12 Screens)

```
SCREENS 1-6: Same as individual (Welcome → Pain Points → Solution)

SCREEN 7: COMPANY SETUP
├── Headline: "Set up your team"
├── Fields:
│   ├── Company name
│   ├── Company domain (e.g., acme.com)
│   ├── Your role: CTO / Product Manager / Developer / Designer / Other
│   └── Team size: 2-5 / 6-20 / 21-50 / 50+
└── CTA: "Create your team workspace"

SCREEN 8: TEAM INVITATION
├── Headline: "Invite your team"
├── Email input (comma-separated)
├── Roles to assign:
│   ├── Admin — Full access
│   ├── Editor — Create sessions, edit artifacts
│   └── Viewer — Read-only access
├── Preview: "3 invitations will be sent"
└── CTA: "Send invitations" or "Skip for now"

SCREEN 9: COMPANY PREFERENCES
├── Headline: "Configure your team defaults"
├── Default cloud provider (for all sessions)
├── Compliance requirements (for all sessions)
├── Default domain (for all sessions)
├── Branding: Company logo upload (optional)
└── These become: company-wide defaults for all sessions

SCREEN 10: PROCESSING MOMENT
├── "Creating your team workspace..."
├── "Setting up Knowledge Base..."
├── "Configuring agents for your domain..."
└── Duration: 3-5 seconds

SCREEN 11: COMPANY DEMO
├── Same as individual demo BUT:
├── Shows team features: "Your team can review and comment on artifacts"
├── Shows Knowledge Base: "Your past documents are searchable"
├── Shows dashboard: "Track usage across your team"
└── CTA: "Start your first project"

SCREEN 12: PLAN SELECTION (TEAM)
├── Headline: "Choose your team plan"
├── Plans:
│   ├── Free: 5 sessions/month, 1 user
│   ├── Starter: $49/month, 5 users, 50 sessions
│   ├── Growth: $199/month, 20 users, 200 sessions
│   └── Enterprise: Custom, unlimited
├── "Start with Free" or "Start 14-day trial"
└── Annual discount: "Save 20% with annual billing"
```

### 31.3 Post-Onboarding: First Session Experience

After onboarding, the user lands in the **Workspace**:

```
WORKSPACE (Post-Onboarding)
├── Left Sidebar:
│   ├── New Session (voice/text/document)
│   ├── Recent Sessions
│   ├── Knowledge Base
│   └── Settings
│
├── Main Area:
│   ├── Welcome card: "Ready for your first session?"
│   ├── Quick start: "Describe your product" (voice/text)
│   └── Recent artifacts (if demo artifacts exist)
│
├── Right Sidebar:
│   ├── Usage: "3 of 5 sessions used this month"
│   ├── Quality score: "Average: 87/100"
│   └── Quick tips
│
└── Bottom Bar:
    ├── "Need help?" link
    └── Version info
```

### 31.4 Session Flow: Voice → Artifacts

```
USER CLICKS "NEW SESSION"
    ↓
INPUT SELECTION
├── 🎤 Voice: "Describe your product" (Ultravox)
├── ⌨️ Text: "Write your product description"
└── 📄 Document: "Upload a requirements document"
    ↓
VOICE SESSION (if voice selected)
├── Ultravox LLM engages in conversation
├── 5-phase dialogue:
│   1. Product overview: "Tell me about your product"
│   2. Target audience: "Who is this for?"
│   3. Key features: "What are the main features?"
│   4. Technical requirements: "Any specific tech requirements?"
│   5. Compliance: "Any compliance needs? HIPAA? GDPR?"
├── Live transcript shown in real-time
├── Progress indicator: "Phase 3 of 5"
└── Call ends → "Generating your artifacts..."
    ↓
ARTIFACT GENERATION
├── Processing screen with real-time progress:
│   ├── ✅ Intent Router: "Detected: Healthcare + HIPAA"
│   ├── ⏳ Vision & Strategy: "Generating..."
│   ├── ◻️ Use Cases: "Waiting..."
│   ├── ◻️ BRD: "Waiting..."
│   └── ... (all agents shown)
├── Artifacts stream in real-time as generated
└── Each artifact shows: quality score (PASS/FAIL)
    ↓
ARTIFACT VIEWER
├── Left: Document list (20 artifacts, grouped by category)
├── Center: Selected artifact (rendered markdown)
├── Right: Contract results (PASS/FAIL per requirement)
├── Actions:
│   ├── Download (PDF, DOCX, JSON, Markdown)
│   ├── Share (link or email)
│   ├── Edit (inline editing)
│   ├── Comment (team feedback)
│   └── Regenerate (re-run specific agent)
└── Bottom: "Start new session" or "Return to dashboard"
```

---

## 32. User Journey Map — Complete Flow

### 32.1 First-Time User Journey

```
DISCOVERY
├── Lands on genesis.aicoe.io
├── Sees: "5 minutes → 20 professional documents"
├── Clicks: "Try it free"
    ↓
ONBOARDING (Screens 1-10)
├── Goal question → Pain points → Solution → Preferences
├── LIVE DEMO: Describes product → Gets 4-5 artifacts in 2-3 min
├── "This is amazing" moment → Creates account
└── Selects plan (usually Free to start)
    ↓
FIRST SESSION (Post-Onboarding)
├── Workspace loads with demo artifacts already saved
├── Prompted: "Start your first full session?"
├── Voice session: 5-minute conversation
├── 20 artifacts generated with quality scores
├── Downloads PDF → Shares with team
    ↓
SECOND SESSION (Days Later)
├── Returns to workspace
├── Sees: "Welcome back! Start new session?"
├── Smart defaults: "Last time you used AWS + HIPAA. Continue?"
├── New session → artifacts → downloads
    ↓
TEAM INVITATION (Week 2)
├── Loves it → Invites team
├── Team members get magic link email
├── Company workspace created
├── Knowledge Base starts accumulating
    ↓
UPGRADE (Month 2)
├── Free tier limit hit: "5 of 5 sessions used"
├── Prompted: "Upgrade to Starter for 50 sessions"
├── Upgrades → continues working
    ↓
ADVANCED USAGE (Month 3+)
├── Uses API to trigger sessions from CI/CD
├── Uses Knowledge Base to search past artifacts
├── Creates company templates
├── Uses compliance mode for regulated projects
└── Becomes power user
```

### 32.2 Returning User Journey

```
RETURNS TO GENESIS
├── Magic link login (email → link → logged in)
├── Dashboard shows:
│   ├── Recent sessions
│   ├── Usage this month
│   ├── Quality trends
│   └── Team activity (if company)
    ↓
STARTS NEW SESSION
├── Smart defaults from history
├── Voice/text/document input
├── Artifacts generated
├── Downloads/shares
    ↓
SEARCHES KNOWLEDGE BASE
├── "Find me the BRD for the healthcare app"
├── Results: past artifacts ranked by relevance
├── Opens artifact → reviews → references in new session
```

---

## 33. Production Deployment Architecture

### 33.1 Infrastructure

```
┌─────────────────────────────────────────────────────────────┐
│  USERS                                                      │
│  ├── Web browser (genesis.aicoe.io)                         │
│  ├── CLI (npm/homebrew)                                     │
│  ├── API (REST endpoints)                                   │
│  └── Claude CLI (ACP)                                       │
├─────────────────────────────────────────────────────────────┤
│  CDN + EDGE                                                 │
│  ├── Cloudflare (DNS, DDoS protection, edge caching)        │
│  ├── Static assets (images, CSS, JS)                        │
│  └── Custom domain: genesis.aicoe.io                        │
├─────────────────────────────────────────────────────────────┤
│  FRONTEND                                                   │
│  ├── Next.js 14 (App Router)                                │
│  ├── Hosted on Vercel (or self-hosted)                      │
│  ├── SSR + ISR for fast page loads                          │
│  └── Convex reactive subscriptions for real-time UI         │
├─────────────────────────────────────────────────────────────┤
│  BACKEND                                                    │
│  ├── Convex Cloud (serverless functions)                    │
│  ├── Region: eu-west-1 (default)                            │
│  ├── Functions: 170+ (queries, mutations, actions)          │
│  ├── Database: Convex built-in (reactive)                   │
│  ├── Vector search: Convex built-in                         │
│  ├── File storage: Convex built-in                          │
│  └── Cron: Convex built-in                                  │
├─────────────────────────────────────────────────────────────┤
│  EXTERNAL SERVICES                                          │
│  ├── Ultravox (voice AI — Llama 3.3 70B)                    │
│  ├── OpenRouter (LLM routing — multi-model)                 │
│  ├── Resend (transactional emails)                          │
│  ├── Stripe/LemonSqueezy (billing)                          │
│  └── GitHub (source control, CI/CD)                         │
└─────────────────────────────────────────────────────────────┘
```

### 33.2 Environments

```
DEVELOPMENT
├── Local: pnpm run dev (Next.js on localhost:3012)
├── Convex: npx convex dev (auto-deploys on save)
├── Env: .env.local (Convex URL, API keys)
└── Used by: Rohith, Sunil (local development)

STAGING
├── URL: staging.genesis.aicoe.io
├── Convex: dev:staging-xxx (separate deployment)
├── Env: Vercel environment variables
├── Used by: Testing before production
└── Auto-deploys: On merge to `develop` branch

PRODUCTION
├── URL: genesis.aicoe.io
├── Convex: prod:clean-bee-428 (or new prod deployment)
├── Env: Vercel environment variables (encrypted)
├── Used by: All users
└── Deploys: Manual trigger or on merge to `main`
```

---

## 34. Error Handling Strategy

### 34.1 Error Categories & Responses

| Error | Category | Response |
|-------|----------|----------|
| LLM API timeout | Transient | Retry 3x with exponential backoff → fallback model |
| LLM API 429 (rate limit) | Transient | Wait 30s → retry → fallback model |
| LLM API 500 | Transient | Retry 2x → fallback model → flag artifact as "unverified" |
| Contract verification fails | Expected | Retry with feedback (max 3) → human gate |
| Agent execution timeout | Transient | Kill agent → skip artifact → continue pipeline |
| Convex function error | Transient | Retry 2x → log error → skip step → continue |
| Voice call drops | Expected | Save transcript → continue with partial input |
| RAG search timeout | Transient | Skip RAG → use agent without context |
| Webhook delivery fails | Transient | Retry 3x with exponential backoff → queue for manual |
| Billing error | Critical | Alert admin → pause org → email billing team |
| Auth token expired | Expected | Auto-refresh token → retry request |
| Database connection lost | Transient | Convex handles automatically (built-in retry) |

### 34.2 Fallback Chain

```
PRIMARY ACTION
    ↓ (fails)
RETRY 1 (immediate)
    ↓ (fails)
RETRY 2 (5 second delay)
    ↓ (fails)
FALLBACK (alternative approach)
    ↓ (fails)
GRACEFUL DEGRADE (skip non-critical)
    ↓ (fails)
HUMAN ESCALATION (alert + context)
```

### 34.3 Error Messages to Users

```typescript
const USER_ERROR_MESSAGES = {
  "session.timeout": {
    title: "Session took too long",
    message: "We're having trouble generating your artifacts. Your progress is saved — you can resume anytime.",
    action: "Resume Session",
  },
  "agent.failed": {
    title: "One artifact couldn't be generated",
    message: "The {agentName} encountered an issue. Other artifacts are ready. You can retry this one.",
    action: "Retry {agentName}",
  },
  "contract.failed": {
    title: "Quality check didn't pass",
    message: "We couldn't verify the quality of {artifactName}. We've flagged it for your review.",
    action: "Review Artifact",
  },
  "billing.exceeded": {
    title: "Usage limit reached",
    message: "You've used {count} of {limit} sessions this month. Upgrade for more.",
    action: "View Plans",
  },
  "network.offline": {
    title: "You're offline",
    message: "Your work is saved locally. We'll sync when you're back online.",
    action: null,
  },
};
```

---

## 35. Monitoring & Alerting

### 35.1 What We Monitor

```
SYSTEM HEALTH
├── Convex function latency (p50, p95, p99)
├── Convex function error rate
├── Database read/write throughput
├── Vector search latency
└── File storage usage

AGENT PERFORMANCE
├── Agent execution time (per agent)
├── Contract pass rate (per agent)
├── Retry count (per agent)
├── Delegation depth reached
└── Model latency (per LLM provider)

BUSINESS METRICS
├── Active users (daily, weekly, monthly)
├── Sessions started/completed
├── Artifacts generated
├── Conversion rate (onboarding → first session)
├── Upgrade rate (free → paid)
├── Churn rate
└── Revenue (MRR, ARR)

USER EXPERIENCE
├── Page load time (LCP, FID, CLS)
├── Time to first artifact
├── Voice call connection time
├── Search result relevance
└── Error rate per user
```

### 35.2 Alert Thresholds

```
CRITICAL (Page immediately)
├── Convex functions > 5% error rate for 5 minutes
├── Billing system down
├── Auth system down
├── Data loss detected
└── Security breach detected

WARNING (Notify team)
├── Convex functions > 2% error rate for 10 minutes
├── Agent pass rate < 80% for 1 hour
├── LLM provider timeout rate > 10%
├── Storage > 80% capacity
└── Cost per workflow > $15

INFO (Log for review)
├── New user signup
├── Plan upgrade/downgrade
├── Agent created a new skill
├── Gap detected
└── Webhook delivery failure
```

### 35.3 Monitoring Stack

```
MONITORING TOOLS
├── Convex Dashboard — function metrics, database stats
├── Vercel Analytics — frontend performance, Web Vitals
├── Stripe Dashboard — billing, revenue, churn
├── Custom Analytics — business metrics (Convex queries)
├── Sentry — error tracking, stack traces
├── Uptime Robot — endpoint monitoring, availability
└── Slack/Email — alert notifications
```

---

## 36. GitHub Repository & Access Strategy

### 36.1 Repository Layout

```
AI-Centre-of-Excellence (GitHub Organization)
├── genesis-core (PRIVATE) ← Main development repo
│   ├── Team access:
│   │   ├── Rohith (rohithbollineni-aicoe) — Admin
│   │   ├── Sunil (sunilaicoe) — Write
│   │   ├── Srinivas — Admin (org owner)
│   │   └── Ashish (aashish477) — Write
│   ├── Branch protection on main
│   ├── CI/CD via GitHub Actions
│   └── Contains ALL code (open source + enterprise)
│
├── genesis (PUBLIC) ← Open source version
│   ├── Auto-published from genesis-core on release
│   ├── No enterprise code
│   ├── Community contributions via PR
│   └── MIT License
│
├── genesis-docs (PUBLIC) ← Documentation site
│   ├── User guides
│   ├── API reference
│   ├── Self-hosting guide
│   ├── Skill development guide
│   └── Built with Docusaurus/Next.js
│
└── genesis-enterprise (PRIVATE) ← Enterprise-only assets
    ├── Enterprise onboarding materials
    ├── Custom deployment scripts
    ├── Compliance documentation
    └── SLA templates
```

### 36.2 Access Matrix

```
                    genesis-core    genesis (OSS)   genesis-docs    genesis-enterprise
                    (PRIVATE)       (PUBLIC)        (PUBLIC)        (PRIVATE)
────────────────────────────────────────────────────────────────────────────────────
Rohith              Admin           Admin           Admin           Admin
Sunil               Write           Write           Write           Read
Srinivas            Admin           Admin           Admin           Admin
Ashish              Write           Write           Write           Read
Community           —               Read+PR         Read+PR         —
Public              —               Read            Read            —
```

### 36.3 Branch Strategy

```
genesis-core (PRIVATE)
├── main ← Stable, always deployable
│   ├── Protected: PR required, 1 approval
│   └── Auto-deploys to staging on merge
├── develop ← Integration branch
│   ├── Feature branches merge here first
│   └── Auto-deploys to staging
├── feature/* ← Feature branches
│   ├── feature/intent-router
│   ├── feature/contract-verification
│   └── feature/billing-integration
├── fix/* ← Bug fix branches
└── release/* ← Release preparation
    └── When ready → merge to main + tag → triggers OSS publish
```

### 36.4 Open Source Publishing Workflow

```
1. Developer merges feature to develop
2. QA tests on staging
3. Release branch created: release/v4.1.0
4. Final testing on release branch
5. Merge release to main
6. Tag: v4.1.0
7. GitHub Action triggers:
   a. Run build-oss.sh (strips enterprise code)
   b. Validate no proprietary leaks
   c. Push to genesis (public repo)
   d. Publish npm packages (@genesis/core, @genesis/cli)
   e. Create GitHub Release with changelog
8. Update genesis-docs with new features
```

### 36.5 Self-Hosting Documentation

Open source users need clear documentation:

```
SELF-HOSTING GUIDE (genesis-docs)
├── Prerequisites
│   ├── Node.js 18+
│   ├── pnpm
│   ├── Convex account (free tier works)
│   ├── Ultravox API key
│   ├── OpenRouter API key
│   └── Resend API key (for magic link auth)
│
├── Quick Start (5 commands)
│   ├── git clone https://github.com/AI-Centre-of-Excellence/genesis.git
│   ├── cd genesis && pnpm install
│   ├── cp .env.example .env.local
│   ├── npx convex deploy
│   └── pnpm run dev
│
├── Configuration
│   ├── Environment variables reference
│   ├── Convex deployment setup
│   ├── LLM provider configuration
│   ├── Voice pipeline setup (Ultravox)
│   ├── Email configuration (Resend)
│   └── Custom domain setup
│
├── Customization
│   ├── Adding custom skills
│   ├── Modifying agent prompts
│   ├── Adding new domains
│   ├── Custom contract definitions
│   └── Theme/branding customization
│
├── Operations
│   ├── Backup and restore
│   ├── Monitoring setup
│   ├── Scaling considerations
│   ├── Cost estimation
│   └── Security hardening
│
└── Troubleshooting
    ├── Common errors and fixes
    ├── Convex deployment issues
    ├── LLM provider issues
    ├── Voice pipeline issues
    └── Community support (GitHub Discussions)
```

---

## 37. Updated Open Questions (Final)

1. ~~**Multi-tenant isolation**~~: Solved ✅
2. ~~**Open source scope**~~: Solved ✅
3. **Stripe vs LemonSqueezy**: Discuss with Srinivas — LemonSqueezy handles global tax better
4. ~~**API versioning**~~: Solved — v1 from day one ✅
5. ~~**Free tier limits**~~: Solved — 5 sessions/month ✅
6. **Enterprise pricing**: $10K-50K/year — need market research
7. ~~**Skill marketplace**~~: Solved — Agent-driven only ✅
8. ~~**CLI distribution**~~: Solved — npm + Homebrew ✅
9. **Claude CLI integration**: ACP protocol details — need to research
10. ~~**Agent delegation depth**~~: Solved — max 2 levels ✅

---

*This document is the single source of truth for Genesis V4 architecture.*
*All other documents (v2 plan, v4 roadmap, vision.md) are superseded by this.*
*Last updated: 29 April 2026*

