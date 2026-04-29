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

## 14. Suggestions for World-Class Quality

These are additional capabilities that would make Genesis truly exceptional:

### 14.1 Self-Healing Contracts
When a contract fails 3 times, instead of just escalating to human:
1. Search `agentMemories` for similar past failures
2. Extract the fix that worked before
3. Apply the fix automatically
4. If still fails → escalate to human

### 14.2 Semantic Artifact Search
Convex has built-in vector search. Use it to:
- Search across all past artifacts for similar products
- Find relevant patterns from past sessions
- Provide "similar projects" context to agents

### 14.3 Real-Time Collaboration
Convex reactive subscriptions enable:
- Multiple users viewing the same workflow in real-time
- Collaborative DAG editing
- Shared artifact review

### 14.4 Plugin Architecture
Allow third-party developers to build Genesis skills:
- Skill SDK with TypeScript types
- Skill marketplace (browse, install, rate, version)
- Revenue sharing with skill creators

### 14.5 Compliance Mode
For enterprise customers:
- SOC2/HIPAA/GDPR audit logging
- Data residency requirements
- PII detection before memory save
- Encryption at rest and in transit

### 14.6 Voice Persona Adaptation
Different voice personalities per domain:
- Healthcare: professional, empathetic
- Fintech: precise, data-driven
- Marketing: creative, energetic
- Legal: formal, thorough

### 14.7 Auto-Evaluation Pipeline
After every session:
1. Run trajectory evaluation (did agents take right steps?)
2. Run contract verification on all outputs
3. Calculate quality score
4. Update agent memory with learnings
5. Log gaps for flywheel

### 14.8 Cross-Session Learning
Agents learn across sessions (not just within):
- "In past healthcare sessions, users always want HIPAA compliance"
- "Fintech users prefer PostgreSQL over MongoDB"
- "Marketing users need competitive analysis before strategy"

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
