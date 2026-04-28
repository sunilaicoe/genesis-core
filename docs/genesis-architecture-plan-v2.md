# Genesis Platform Architecture — The Perfect Plan v2.0

**To:** Srinivas Karri (AICoE) + Rohith Bollineni (CTO)
**Date:** 26 April 2026
**Version:** 2.0
**Status:** Draft for Discussion — Updated with ADK v2 Analysis + Convex Agent Platform

---

## 1. Executive Summary

Genesis today is a 16-agent pipeline that turns a 5-minute voice conversation into 20 structured artefacts. It works. It's impressive. But it's a **product**, not a **platform**.

This document proposes the architecture that turns Genesis into a world-class autonomous agent platform — one that learns from every session, verifies its own work, and gets smarter over time. The architecture combines **five** proven ideas:

1. **Convex Reactive Backend + Agent Platform** — real-time, serverless, with built-in agent/workflow components
2. **UltraContext** — shared context between agents, sessions, and users
3. **Contract-Gated Quality Protocol** — deterministic verification of every artefact
4. **Graph-Based Workflow Engine** — inspired by Google ADK v2's Workflow(BaseNode) model
5. **Hermes-Style Agent Runtime** — autonomous agents with skills, memory, and delegation

**The headline:** Genesis becomes an autonomous agent platform where each agent has skills, memory, and quality contracts — running on graph-based workflows with deterministic verification — and the platform learns from every session.

**Why v2.0 now?** Two major developments in the last 5 days force an architecture upgrade:
- **Google ADK v2.0 Beta** (released Apr 21) introduced graph-based workflow orchestration, loop agents, and session state patterns that validate and extend our direction
- **Convex Agent Platform** (now stable) provides built-in agent components, durable workflows, and thread management — we should leverage these instead of building from scratch

---

## 2. What We Have Today

### 2.1 Convex Backend (Built)
- 33 tables covering users, workflows, messages, documents, versions
- Reactive database with real-time sync
- Serverless functions (queries, mutations, actions)
- Built-in auth, file storage, vector search, cron

### 2.2 Agent System (Built)
- 16 agents in 5 parallel stages
- Skill-based prompts (15+ AICOE skills with SKILL.md, templates, references)
- Dependency graph (agents depend on upstream outputs)
- Parallel batch execution (~40-50% speed gain)

### 2.3 Skills System (Built)
- Each agent has a skill folder: `convex/skills/aicoe-{name}/`
- Skills contain: SKILL.md, template.md, references/, examples/
- Skill loader maps agents to skills and loads prompts
- Versioned, reusable, editable

### 2.4 What's Missing
- **No agent memory** — agents forget everything between sessions
- **No quality verification** — no way to know if an artefact is correct
- **No delegation** — agents can't spawn subagents for parallel work
- **No learning** — the platform doesn't get smarter from usage
- **No traceability** — can't trace a requirement to its source
- **No human gates** — pipeline runs to completion even if quality is poor
- **No graph-based orchestration** — linear pipeline can't handle dynamic routing
- **No durable workflows** — if server crashes mid-pipeline, we restart from scratch

---

## 3. Industry Context: What Google ADK v2.0 Tells Us

### 3.1 What is ADK v2?

Google's Agent Development Kit (ADK) v2.0 Beta was released on April 21, 2026 — 5 days ago. It's an open-source agent framework (Apache 2.0, 19.3K GitHub stars) available in Python, TypeScript, Go, and Java.

### 3.2 Key ADK v2 Features (Relevant to Genesis)

**A) Graph-Based Workflow Orchestration (NEW)**
- `Workflow(BaseNode)` — full directed acyclic graph (DAG) orchestrator
- `NodeRunner` — per-node execution isolation
- `DefaultNodeScheduler` — standalone node resume via `ctx.run_node()`
- Partial resume for nested workflows
- State/artifact delta bundling onto yielded events

**B) Three Workflow Agent Types**
- `SequentialAgent` — executes sub-agents in order
- `ParallelAgent` — executes sub-agents concurrently
- `LoopAgent` — iterates with termination conditions (max_iterations + escalate)

**C) Shared Session State (`session.state`)**
- Every agent reads/writes to a shared dictionary
- `output_key` automatically saves agent output to state
- Subsequent agents reference it via `{variable_name}` in prompts
- State changes tracked with delta bundling

**D) Human-in-the-Loop (HITL)**
- Resume via event reconstruction
- Lazy scan deduplication and resume for dynamic nodes
- Flushing state/artifact deltas onto yielded events

**E) Evaluation Framework**
- Trajectory evaluation (actual steps vs expected steps)
- Test files + eval sets
- User simulation + environment simulation
- Custom metrics + rubric-based evaluation

**F) Custom Agents**
- Inherit from `BaseAgent`, implement `_run_async_impl()`
- Conditional logic, dynamic agent selection, external integrations
- Full control over orchestration flow

### 3.3 How ADK Maps to Genesis

```
ADK CONCEPT                    → GENESIS EQUIVALENT
───────────────────────────────────────────────────────
SequentialAgent                → Our pipeline (dependency order)
ParallelAgent                  → Our parallel batch execution
LoopAgent                      → NEW: Contract verification retry loop
Workflow(BaseNode)             → Our Planning Zone DAG (but ADK's is mature)
NodeRunner                     → Our Execution Zone runner (but ADK isolates per-node)
session.state                  → Our UltraContext (shared context)
output_key                     → Our agent output passing (but ADK does it cleaner)
Custom agents                  → Our contract verifier, traceability builder
HITL resume                    → Our Human Gates (but ADK has event reconstruction)
Trajectory evaluation          → Our Contract Verification (complementary)
Agent hierarchy (sub_agents)   → Our agent dependency graph
```

### 3.4 What ADK Does NOT Have (Our Competitive Advantages)

ADK v2 does NOT have:

1. **Deterministic Contract Verification** — ADK evaluates trajectories (did agent take right steps?), but does NOT verify output quality (does artefact meet spec?). Our Contract-Gated protocol is MORE rigorous.

2. **Requirement Traceability** — ADK tracks tool usage trajectories, but does NOT map REQ-ID → Artefact → Test. Our traceability graph is unique.

3. **Flywheel / Gap Detection** — ADK has no concept of "the platform got smarter". No gap detection, no skill creation from failures. Our flywheel is novel.

4. **Domain-Specific Knowledge Architecture** — ADK is model-agnostic but domain-agnostic. No vendor catalogues, regulatory KBs, compliance frameworks.

5. **Voice-First Intake** — ADK is text-first. Genesis's "5-minute voice → 20 artefacts" is unique.

### 3.5 Strategic Positioning

ADK v2 **validates** our architecture direction. They have workflow agents → we have Two-Zone doctrine. They have session.state → we have UltraContext. They have trajectory eval → we have Contract Verification. They have agent hierarchy → we have dependency graph.

But we go **deeper**: Contracts are deterministic (theirs are probabilistic). Traceability is requirement-level (theirs is step-level). Flywheel is self-improving (theirs is static). Voice-first is unique (theirs is text-only).

**We should learn from ADK's orchestration patterns, but our Quality Protocol and Flywheel are our moat.**

---

## 4. Convex + ADK: Can They Work Together?

### 4.1 Convex Language Support

Convex supports multiple languages for **different purposes**:

```
SERVER-SIDE (runs on Convex servers):
  ✅ TypeScript/JavaScript — Full support (queries, mutations, actions, components)
  ❌ Python — NOT supported server-side
  ❌ Go, Rust, Java — NOT supported server-side

CLIENT-SIDE (calls Convex from external code):
  ✅ TypeScript/JavaScript — Full client library
  ✅ Python — convex PyPI package (v0.7.0, client-side only)
  ✅ Swift — iOS client library
  ✅ Kotlin — Android client library
  ✅ Rust — Client library
  ✅ OpenAPI — REST API access from any language
```

**Key insight:** Convex server functions MUST be TypeScript. The Python client can only CALL Convex functions, not define them.

### 4.2 Can ADK TypeScript Work with Convex?

**YES — and this is the optimal path.**

ADK TypeScript 1.0 was released alongside ADK Python 2.0. Since Convex server functions are TypeScript, we can:

1. Use ADK TypeScript agents **inside Convex actions**
2. Use Convex's built-in Agent Component as the base layer
3. Add our Contract Verification on top as custom Convex actions
4. Use Convex's Workflow Component for durable multi-step orchestration

### 4.3 Convex's Built-in Agent Platform (BETTER than raw ADK)

Convex already has a powerful agent system built in:

```
CONVEX AGENT COMPONENT:
├── Agent definitions (name, model, instructions, tools)
├── Thread management (persisted, shared, multi-user)
├── Message history (automatic, with hybrid vector/text search)
├── Streaming (real-time response streaming)
├── Tool calls (function calling with approval workflow)
├── RAG Component (prompt augmentation from knowledge base)
├── Workflow Component (durable multi-step operations)
├── Workpool (concurrent worker management with limits)
├── Human Agents (human-in-the-loop approval)
├── Rate Limiting (per-user, per-team)
├── Usage Tracking (billing-ready)
└── Debugging (agent playground, inspection)
```

**Convex's Workflow Component** is exactly what we need:
- Durable execution of long-running functions
- Retries with configurable settings
- Survives server restarts
- Each step is idempotent (can resume from where it left off)
- Arguments and return values stored as workflow state
- Can run for hours/days

### 4.4 The Optimal Architecture Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                    GENESIS PLATFORM v2.0                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  LAYER 1: AGENT RUNTIME (Convex Agent Component + Custom)        │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Each Agent Has:                                           │  │
│  │  ├── Convex Agent    (thread, messages, streaming)         │  │
│  │  ├── Skills/         (versioned, reusable procedures)      │  │
│  │  ├── Memory/         (persistent, searchable, per-tenant)  │  │
│  │  ├── Tools/          (configurable access + MCP)           │  │
│  │  ├── Contracts/      (quality verification rules)          │  │
│  │  └── Delegation/     (spawn subagents via Convex actions)  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                          ↓                                       │
│  LAYER 2: QUALITY PROTOCOL (Contract-Gated)                      │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  For Every Agent Output:                                   │  │
│  │  ├── Requirement Extractor  (structured REQ-IDs)           │  │
│  │  ├── Contract Verification  (PASS/FAIL checks)             │  │
│  │  ├── Test-as-Ground-Truth   (tests from requirements)      │  │
│  │  └── Traceability Graph     (REQ → artefact → test)        │  │
│  │                                                              │  │
│  │  Loop Pattern (from ADK v2 LoopAgent):                     │  │
│  │  Agent → Contract → FAIL → Agent → Contract → PASS/FAIL    │  │
│  │  Max 3 iterations, then escalate to Human Gate              │  │
│  └───────────────────────────────────────────────────────────┘  │
│                          ↓                                       │
│  LAYER 3: CONTEXT & ORCHESTRATION                                │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  UltraContext (Convex reactive DB + session.state pattern) │  │
│  │  ├── Session context (transcript, artefacts, decisions)    │  │
│  │  ├── Tenant context (preferences, compliance, stack)       │  │
│  │  ├── Agent context (skills, memory, contracts)             │  │
│  │  └── Global context (vendor catalogues, regulatory KBs)    │  │
│  │                                                              │  │
│  │  Graph Workflow Engine (from ADK v2 Workflow + Convex):    │  │
│  │  ├── Planning Zone (LLM-free, composes DAG)                │  │
│  │  ├── Execution Zone (Convex Workflow Component, durable)   │  │
│  │  ├── NodeRunner (per-node isolation, partial resume)       │  │
│  │  └── Human Gates (Convex Human Agent approval)             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                          ↓                                       │
│  LAYER 4: FLYWHEEL & LEARNING                                    │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Gap List → Skill Creation → Agent Learning                │  │
│  │  Contract Failures → Targeted Fixes → Better Skills        │  │
│  │  User Feedback → Memory Updates → Better Next Session      │  │
│  │  Every session makes the platform smarter                  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. The Graph-Based Workflow Engine (NEW — Inspired by ADK v2)

### 5.1 Why Graph, Not Linear

Our current pipeline runs agents in a flat sequence with parallel batches. This works for the current 16-agent setup, but breaks down when:

- **Dynamic routing**: "If domain=quantum, add quantum-specific agents"
- **Conditional branching**: "If compliance=HIPAA, add healthcare agents"
- **Partial resume**: "Agent 15 failed, resume from agent 15, not restart"
- **Loop refinement**: "Contract failed, regenerate and re-check"
- **Nested workflows**: "Architecture agent spawns research subagent"

ADK v2 solved this with `Workflow(BaseNode)` — a full DAG orchestrator. We should adopt the same pattern.

### 5.2 The DAG Model

```
Planning Zone outputs a DAG:

  Problem Statement
        ↓
  [Intent Router] → domain=quantum?
        ↓                    ↓
  [Use Cases]         [Quantum Use Cases]
        ↓                    ↓
  [Requirements] ←───────────┘
        ↓
  [Architecture] ──→ [Research Subagent] (parallel)
        ↓                    ↓
  [Design] ←─────────────────┘
        ↓
  [Code] → [Contract Check] → FAIL → [Code] (loop, max 3)
        ↓                               ↓
  [Tests] → [Contract Check] → FAIL → [Tests] (loop, max 3)
        ↓
  [BOM] → [Contract Check] → PASS
        ↓
  [Human Gate] → Approve → [Delivery]
```

### 5.3 Implementation with Convex Workflow Component

```typescript
// convex/workflows/genesisPipeline.ts

import { WorkflowManager } from "@convex-dev/workflow";
import { components } from "../_generated/api";

const workflow = new WorkflowManager(components.workflow);

export const genesisPipeline = workflow.define({
  args: {
    transcript: v.string(),
    tenantId: v.id("users"),
    domain: v.string(),
  },
  handler: async (step, { transcript, tenantId, domain }) => {
    // Step 1: Intent Router (deterministic, no LLM)
    const intent = await step.runMutation(
      "agents/intentRouter:classify",
      { transcript }
    );

    // Step 2: Planning Zone (LLM composes DAG)
    const planDag = await step.runAction(
      "agents/planner:composeDag",
      { intent, domain, tenantId }
    );

    // Step 3: Execute DAG nodes (sequential + parallel)
    for (const node of planDag.nodes) {
      if (node.type === "parallel") {
        // Run parallel agents concurrently
        await Promise.all(
          node.agents.map(agentId =>
            step.runAction("agents/executor:runAgent", {
              agentId, workflowId: step.workflowId
            })
          )
        );
      } else {
        // Run sequential agent
        await step.runAction("agents/executor:runAgent", {
          agentId: node.agentId,
          workflowId: step.workflowId
        });
      }

      // Step 4: Contract verification (loop pattern)
      const contractResult = await step.runAction(
        "contracts/verifier:verify",
        { agentId: node.agentId, workflowId: step.workflowId }
      );

      if (contractResult.status === "FAIL") {
        // Retry loop (max 3 iterations)
        for (let retry = 0; retry < 3; retry++) {
          await step.runAction("agents/executor:runAgent", {
            agentId: node.agentId,
            workflowId: step.workflowId,
            contractFeedback: contractResult.failures
          });
          const recheck = await step.runAction(
            "contracts/verifier:verify",
            { agentId: node.agentId, workflowId: step.workflowId }
          );
          if (recheck.status === "PASS") break;
        }
      }
    }

    // Step 5: Human Gate
    await step.runAction("gates/human:requestApproval", {
      workflowId: step.workflowId
    });

    return { status: "completed", workflowId: step.workflowId };
  },
});
```

### 5.4 Benefits Over Current Pipeline

| Feature | Current Pipeline | Graph Workflow (New) |
|---------|-----------------|---------------------|
| Execution | Linear + parallel batches | Full DAG with dynamic routing |
| Resume | Restart from scratch | Resume from failed node |
| Retry | None | Loop with max iterations |
| Durability | Lost on crash | Survives server restarts |
| Conditional | Hardcoded | Dynamic based on domain/intent |
| Subagents | Not supported | Nested workflows |
| Audit | Manual logging | Automatic step recording |

---

## 6. Layer 1: Agent Runtime (Convex Agent + Hermes-Style)

### 6.1 Agent Structure

Each Genesis agent combines Convex's Agent Component with our skill system:

```typescript
// convex/agents/brdAgent.ts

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
  },
});
```

### 6.2 Agent Memory System

Per-agent, per-tenant memory stored in Convex:

```typescript
// convex/schema.ts — new table
agentMemories: defineTable({
  agentId: v.string(),
  tenantId: v.id("users"),
  memoryType: v.union(
    v.literal("session"),          // Learnings from a session
    v.literal("pattern"),          // Domain patterns discovered
    v.literal("feedback"),         // User corrections
    v.literal("contract-failure")  // Quality check failures
  ),
  content: v.string(),
  domain: v.optional(v.string()),
  confidence: v.number(),          // 0.0-1.0
  accessCount: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_agent", ["agentId"])
  .index("by_tenant", ["tenantId"])
  .index("by_agent_tenant", ["agentId", "tenantId"])
  .index("by_domain", ["domain"])
```

### 6.3 MCP Tool Integration

Every agent can access external tools via MCP (Model Context Protocol):

```typescript
// convex/agents/tools/mcpTools.ts
import { McpToolset } from "@convex-dev/agents";

const mcpTools = new McpToolset({
  servers: {
    "vendor-catalogue": { url: "https://mcp.aicoe.io/vendor" },
    "regulatory-kb": { url: "https://mcp.aicoe.io/compliance" },
    "github": { url: "https://mcp.github.com" },
  },
});
```

---

## 7. Layer 2: Quality Protocol (Contract-Gated)

### 7.1 The Contract Verification Pipeline

Every agent output goes through four verification layers:

```
Agent Output
      ↓
┌─────────────────────────────────────────┐
│ LAYER A: Requirement Extraction          │
│ Extract structured REQ-IDs from input    │
│ (problem statement, upstream artefacts)  │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│ LAYER B: Contract Verification           │
│ Check output against quality rules:      │
│ - Structural checks (schema compliance)  │
│ - Content checks (all REQ-IDs addressed) │
│ - Cross-reference checks (matches input) │
│ - Style checks (follows template)        │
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
│ Map REQ-ID → Artefact Section → Source   │
│ Full audit trail for compliance          │
└─────────────────────────────────────────┘
      ↓
  Loop Pattern (from ADK v2 LoopAgent):
  If FAIL → Agent regenerates with feedback
  Max 3 iterations → escalate to Human Gate
      ↓
  Next Agent (if all PASS)
```

### 7.2 The Loop Pattern (NEW — from ADK v2)

ADK's `LoopAgent` provides a clean pattern for iterative refinement:

```
LoopAgent(max_iterations=3):
  1. Agent generates artefact
  2. Contract Verifier checks it
  3. If PASS → set escalate=True, exit loop
  4. If FAIL → pass failures to agent, continue loop
  5. If max_iterations reached → escalate to Human Gate
```

This is the "auto-fix" feature: the agent sees exactly what failed and can fix it. Much better than our original "stop and show failures" approach.

### 7.3 Contract Definitions

```yaml
# convex/skills/aicoe-brd/contracts/requirements.yaml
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

---

## 8. Layer 3: Context & Orchestration

### 8.1 UltraContext (Convex + session.state Pattern)

UltraContext combines Convex's reactive database with ADK's `session.state` pattern:

```typescript
// Each agent declares what state keys it writes (output_key)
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

**UltraContext Layers:**
```
SESSION CONTEXT (per workflow run)
├── Transcript (voice intake)
├── Artefacts (all generated documents)
├── State dict (agent outputs via output_key)
├── Decisions (user choices and overrides)
└── Feedback (user corrections and approvals)

TENANT CONTEXT (per customer)
├── Preferences (tech stack, compliance, budget)
├── History (past sessions, past artefacts)
├── Branding (company name, logo, style)
└── Integrations (connected services, APIs)

AGENT CONTEXT (per agent)
├── Skills (loaded from convex/skills/)
├── Memory (loaded from agentMemories table)
├── Contracts (loaded from contracts/)
└── Tools (configured per agent + MCP)

GLOBAL CONTEXT (shared)
├── Vendor Catalogues (AWS, Azure, GCP, SaaS)
├── Regulatory KBs (GDPR, HIPAA, SOC2, ISO 27001)
├── Domain Knowledge (industry-specific patterns)
└── Platform State (agent registry, skill versions)
```

### 8.2 Two-Zone Orchestration (Graph-Based)

**Planning Zone (LLM-free, read-only):**
```
Input: Transcript + Tenant Context + Agent Skills + Memory
  ↓
LLM reads manifests + ontology + entity state
  ↓
Composes candidate DAG (which agents to run, in what order)
  ↓
Surfaces gaps (skills it needed but didn't have)
  ↓
Hash-commits plan (plan-abc123)
  ↓
Output: Plan DAG + Gap List + Rationale
```

**Execution Zone (Convex Workflow Component, durable):**
```
Input: Approved Plan DAG
  ↓
Convex Workflow walks the DAG
  ↓
For each node:
  1. Load agent context (skills, memory, contracts)
  2. Run agent via Convex Agent Component
  3. Run contract verification (loop pattern, max 3)
  4. If FAIL after 3 retries → Human Gate (Convex Human Agent)
  5. If PASS → save artefact, update memory, emit event
  6. Real-time UI update via Convex reactive subscriptions
  ↓
Immutable audit log (every step recorded by Workflow Component)
  ↓
Output: All artefacts + Traceability Graph + Audit Log
```

### 8.3 Convex Real-Time Architecture

```typescript
// Real-time workflow progress
export const getWorkflowProgress = query({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId);
    const documents = await ctx.db
      .query("documents")
      .withIndex("by_workflow", q => q.eq("workflowId", args.workflowId))
      .collect();

    return {
      status: workflow.status,
      progress: workflow.progress,
      completedAgents: documents.map(d => d.agentId),
      currentAgent: workflow.currentStep,
      artefacts: documents.map(d => ({
        type: d.docType,
        status: d.status,
        contractResult: d.contractVerification
      }))
    };
  }
});

// React hook for real-time updates
function useWorkflowProgress(workflowId: string) {
  return useQuery(api.workflows.getWorkflowProgress, { workflowId });
  // Convex automatically re-renders when data changes
}
```

---

## 9. Layer 4: Flywheel & Learning

### 9.1 The Gap-Backlog Flywheel

Every session produces gaps — things the platform needed but didn't have:

```
Session Run
    ↓
Gap List (automatically generated)
    ↓
Demand Ranking (hit-count × priority)
    ↓
New Capability Created (skill, KB, or tool)
    ↓
Agent Registry Updated
    ↓
Better Next Session
```

### 9.2 Skill Creation Engine

When a gap is identified, it can become a new skill:

```typescript
export async function createSkillFromGap(gap: Gap): Promise<Skill> {
  const skill = await generateSkill({
    name: gap.proposedCapability,
    description: gap.description,
    domain: gap.domain,
    references: gap.suggestedReferences
  });

  const skillPath = `convex/skills/${skill.name}/`;
  await createFolder(skillPath, {
    "SKILL.md": skill.instructions,
    "template.md": skill.outputTemplate,
    "contracts/requirements.yaml": skill.qualityContracts,
    "references/": skill.referenceMaterials
  });

  await registerSkill(skill);
  return skill;
}
```

### 9.3 Agent Memory Updates

Every session updates agent memory:

```typescript
export async function updateAgentMemory(
  agentId: string,
  session: Session
): Promise<void> {
  // Save session learnings
  await saveMemory({
    agentId,
    memoryType: "session",
    content: {
      domain: session.domain,
      whatWorked: session.successfulPatterns,
      whatFailed: session.failedPatterns,
      newPatterns: session.discoveredPatterns
    }
  });

  // Save contract failures
  for (const failure of session.contractFailures) {
    await saveMemory({
      agentId,
      memoryType: "contract-failure",
      content: {
        reqId: failure.reqId,
        expected: failure.expected,
        actual: failure.actual,
        fix: failure.suggestedFix
      }
    });
  }
}
```

---

## 10. Implementation Roadmap (Updated — 16 Weeks)

### Phase 1: Convex Agent Platform + Contract Verification (Weeks 1-4)
**Goal:** Migrate to Convex Agent Component, add contract verification

- [ ] Migrate existing agents to Convex Agent Component
- [ ] Add `agentMemories` table to Convex schema
- [ ] Implement requirement extractor (from problem statement)
- [ ] Implement contract verification engine
- [ ] Add loop pattern for contract retry (max 3 iterations)
- [ ] Add human gates via Convex Human Agent
- [ ] Show contract results in workspace UI

**Deliverable:** Every agent output is verified. Pipeline auto-fixes failures. Human gates on persistent failures.

### Phase 2: Graph Workflow Engine (Weeks 5-8)
**Goal:** Replace flat pipeline with DAG-based orchestration

- [ ] Implement DAG planner (Planning Zone)
- [ ] Implement Convex Workflow-based executor (Execution Zone)
- [ ] Add NodeRunner for per-node isolation
- [ ] Add partial resume (resume from failed node)
- [ ] Add conditional routing (domain-specific agents)
- [ ] Add nested workflows (subagent spawning)
- [ ] Show DAG visualization in workspace UI

**Deliverable:** Dynamic agent routing. Resume from failures. Domain-specific agent selection.

### Phase 3: UltraContext + Agent Memory (Weeks 9-12)
**Goal:** Shared context between agents, sessions, and users

- [ ] Implement session.state pattern (output_key per agent)
- [ ] Implement tenant context (preferences, history, brand)
- [ ] Implement agent context (skills, memory, contracts)
- [ ] Implement global context (vendor catalogues, regulatory KBs)
- [ ] Add memory search (keyword + semantic via Convex vector search)
- [ ] Add context-aware agent execution

**Deliverable:** Agents have full context about the project, tenant, and domain. Agents learn from every session.

### Phase 4: Flywheel & Evaluation (Weeks 13-16)
**Goal:** Platform gets smarter from every session

- [ ] Implement gap detection (skills needed but not available)
- [ ] Implement skill creation engine (gap → new skill)
- [ ] Implement demand ranking (hit-count × priority)
- [ ] Add trajectory evaluation (from ADK v2 pattern)
- [ ] Add evaluation metrics dashboard
- [ ] Add gap list to workspace UI
- [ ] Add skill marketplace (browse, install, share skills)

**Deliverable:** Every session produces new capabilities. Platform quality improves over time.

---

## 11. Technical Architecture (Convex)

### 11.1 New Convex Tables

```typescript
// Agent Memory
agentMemories: defineTable({
  agentId: v.string(),
  tenantId: v.id("users"),
  memoryType: v.union(
    v.literal("session"),
    v.literal("pattern"),
    v.literal("feedback"),
    v.literal("contract-failure")
  ),
  content: v.string(),
  domain: v.optional(v.string()),
  confidence: v.number(),
  accessCount: v.number(),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_agent", ["agentId"])
  .index("by_tenant", ["tenantId"])
  .index("by_agent_tenant", ["agentId", "tenantId"])

// Contract Verification Results
contractVerifications: defineTable({
  workflowId: v.id("workflows"),
  agentId: v.string(),
  documentId: v.id("documents"),
  status: v.union(v.literal("PASS"), v.literal("FAIL")),
  retryCount: v.number(),
  checks: v.array(v.object({
    reqId: v.string(),
    checkName: v.string(),
    expected: v.string(),
    actual: v.string(),
    status: v.union(v.literal("PASS"), v.literal("FAIL")),
    detail: v.string(),
  })),
  traceability: v.array(v.object({
    reqId: v.string(),
    artefactSection: v.string(),
    sourceAgent: v.string(),
    status: v.string(),
  })),
  createdAt: v.number(),
})
  .index("by_workflow", ["workflowId"])
  .index("by_agent", ["agentId"])

// Gap List (Flywheel)
gapList: defineTable({
  gapId: v.string(),
  description: v.string(),
  proposedCapability: v.string(),
  domain: v.string(),
  fitsRelease: v.string(),
  hitCount: v.number(),
  priority: v.number(),
  demandScore: v.number(),
  status: v.union(
    v.literal("open"),
    v.literal("in-progress"),
    v.literal("implemented"),
    v.literal("deferred")
  ),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_domain", ["domain"])
  .index("by_status", ["status"])
  .index("by_demand", ["demandScore"])

// Workflow DAG Nodes
workflowDagNodes: defineTable({
  workflowId: v.id("workflows"),
  nodeId: v.string(),
  agentId: v.string(),
  nodeType: v.union(
    v.literal("sequential"),
    v.literal("parallel"),
    v.literal("conditional"),
    v.literal("loop")
  ),
  dependencies: v.array(v.string()),
  status: v.union(
    v.literal("pending"),
    v.literal("running"),
    v.literal("completed"),
    v.literal("failed"),
    v.literal("retrying")
  ),
  retryCount: v.number(),
  maxRetries: v.number(),
  outputKey: v.string(),
  contractResult: v.optional(v.string()),
  createdAt: v.number(),
  completedAt: v.optional(v.number()),
})
  .index("by_workflow", ["workflowId"])
  .index("by_agent", ["agentId"])
  .index("by_status", ["status"])
```

### 11.2 New Convex Functions

```typescript
// Agent Runtime (using Convex Agent Component)
convex/agents/agentDefs.ts
  - brdAgent, architectureAgent, designAgent, etc.
  - Each with tools, instructions, output_key

// Contract Verification
convex/contracts/verification.ts
  - verifyContract(agentId, output, context) → ContractResult
  - loadContract(agentId) → ContractDefinition
  - extractRequirements(context) → Requirement[]
  - buildTraceability(checks, reqs) → TraceabilityGraph

// Graph Workflow
convex/workflows/genesisPipeline.ts
  - genesisPipeline (Workflow definition)
  - planDag(tenantId, transcript, domain) → PlanDag
  - executeNode(nodeId, workflowId) → NodeResult
  - resumeFromNode(nodeId, workflowId) → void

// Agent Memory
convex/agents/memory.ts
  - loadMemory(agentId, tenantId, domain) → Memory[]
  - saveMemory(agentId, tenantId, memory) → void
  - searchMemory(query, filters) → Memory[]

// Gap Detection & Skill Creation
convex/flywheel/gaps.ts
  - detectGaps(session) → Gap[]
  - rankGaps(gaps) → RankedGap[]
  - createSkillFromGap(gap) → Skill
```

---

## 12. What Makes This World-Class (AI-Ready, Future-Proof)

### 12.1 AI-Ready Architecture

Our architecture is designed for the AI landscape of 2026-2028:

| Capability | Our Architecture | Industry Standard |
|-----------|-----------------|-------------------|
| Agent Orchestration | Graph DAG + Convex Workflow | Linear pipelines |
| Quality Verification | Deterministic contracts | Probabilistic eval |
| Memory | Per-agent, per-tenant, persistent | Stateless |
| Context | UltraContext (4 layers) | Simple prompt stuffing |
| Durability | Convex Workflow (survives crashes) | Lost on failure |
| Real-time | Convex reactive subscriptions | Polling |
| Learning | Flywheel (gap → skill → better) | Static |
| Multi-model | Model-agnostic (any LLM) | Vendor locked |
| Multi-language | TypeScript server + Python/Rust/Swift clients | Single language |
| Compliance | Built-in traceability + audit log | Afterthought |

### 12.2 Future-Proof for 2 Years (2026-2028)

**Q2 2026 (Now):**
- Convex Agent Platform + Contract Verification
- Graph workflow engine
- ADK v2 patterns adopted

**Q3 2026:**
- UltraContext + Agent Memory
- MCP tool integration
- Multi-model support (Gemini, Claude, GPT, local)

**Q4 2026:**
- Flywheel + Gap Detection
- Skill marketplace
- Trajectory evaluation

**Q1 2027:**
- Multi-tenant production deployment
- Enterprise compliance (21 CFR Part 11, SOC2)
- Voice-first intake optimization

**Q2 2027:**
- Self-hosting option (Convex open-source)
- Custom model fine-tuning from agent memory
- Industry verticals (quantum, healthcare, fintech)

**H2 2027:**
- Full autonomous mode (Level 4)
- Cross-session learning (agents remember across tenants)
- Platform-as-a-service (external developers build on Genesis)

### 12.3 Why This Stack Is Optimal

```
CONVEX gives us:
  ✅ Reactive database (real-time UI updates)
  ✅ Agent Component (threads, messages, streaming, tools)
  ✅ Workflow Component (durable, retryable, resumable)
  ✅ Vector search (semantic memory search)
  ✅ Auth + File Storage + Cron (no external services needed)
  ✅ Open-source (self-hosting option for enterprise)
  ✅ Multi-language clients (Python, Swift, Kotlin, Rust)

ADK v2 patterns give us:
  ✅ Graph workflow model (Workflow BaseNode)
  ✅ Loop agent pattern (contract retry)
  ✅ Session state pattern (output_key)
  ✅ Evaluation framework (trajectory + rubric)

Our innovations give us:
  ✅ Contract-Gated Quality Protocol (deterministic, not probabilistic)
  ✅ Requirement Traceability (REQ-ID → artefact → test)
  ✅ Flywheel (gap → skill → better next session)
  ✅ Voice-first intake (5 min → 20 artefacts)
  ✅ Two-Zone doctrine (Planning = LLM, Execution = deterministic)
```

---

## 13. The Open Questions

1. **Contract verification engine ownership?** This is the most critical new component. Rohith owns this (R3 Workflow Intelligence + GEN5-016).

2. **How many retries before human gate?** Proposal: 3 retries, then escalate. Can be tuned per agent.

3. **Memory retention policy?** Proposal: 90 days for session memories, indefinite for patterns and feedback.

4. **Skill versioning?** When a skill is updated, old sessions use the old version. New sessions use the new version.

5. **Delegation boundary?** Max 2 levels of nesting (agent → subagent → sub-subagent). Prevents infinite recursion.

6. **Sensitive data in memory?** Compliance requirements may restrict what can be stored. Proposal: PII detection before memory save.

7. **ADK adoption scope?** Proposal: Adopt patterns (graph workflow, loop, session.state), NOT the framework itself. We build on Convex, not ADK.

---

## 14. Recommendation

I recommend we:

1. **Approve** the five-layer architecture (Agent Runtime, Quality Protocol, Context & Orchestration, Flywheel & Learning, Graph Workflow)

2. **Adopt** Convex Agent Component + Workflow Component as our base layer (instead of building from scratch)

3. **Adopt** ADK v2 patterns (graph workflow, loop agent, session.state) as design inspiration

4. **Build** our Contract-Gated Quality Protocol on top (our competitive moat)

5. **Start** with Phase 1 (Convex Agent + Contract Verification) — highest impact, lowest risk

6. **Iterate** through Phases 2-4 over 16 weeks

**The headline:** Genesis becomes an autonomous agent platform on Convex, with graph-based workflows, deterministic contract verification, and a self-improving flywheel — all inspired by industry best practices (ADK v2) but going deeper on quality and learning.

---

## Appendix A: Technology Stack Summary

```
BACKEND:           Convex (TypeScript, reactive, serverless)
AGENT FRAMEWORK:   Convex Agent Component (@convex-dev/agents)
WORKFLOW ENGINE:   Convex Workflow Component (@convex-dev/workflow)
DATABASE:          Convex (built-in, reactive, with vector search)
AUTH:              Convex Auth (built-in)
FILE STORAGE:      Convex File Storage (built-in)
REAL-TIME:         Convex Reactive Subscriptions (built-in)
TOOLS:             MCP (Model Context Protocol) + Custom
MODELS:            OpenAI, Anthropic, Google, Ollama (via AI SDK)
CLIENT LIBRARIES:  TypeScript, Python, Swift, Kotlin, Rust
QUALITY:           Contract-Gated Verification (custom)
LEARNING:          Flywheel + Gap Detection (custom)
VOICE:             Ultravox + Llama 3.3 70B (existing)
DEPLOYMENT:        Convex Cloud (managed) or Self-Hosted (open-source)
```

## Appendix B: References

1. Google ADK v2.0 Beta — https://adk.dev (Apache 2.0, 19.3K stars)
2. Convex Agent Platform — https://docs.convex.dev/agents
3. Convex Workflow Component — https://docs.convex.dev/agents/workflows
4. ADK Python GitHub — https://github.com/google/adk-python
5. Convex Python Client — https://pypi.org/project/convex/
6. MCP Protocol — https://modelcontextprotocol.io
7. AttnRes Paper — arXiv:2603.15031 (Kimi, March 2026)
8. Genesis v0.8 Decks — deck-01-roadmap, deck-02-concepts, deck-03-worked-example
9. Contract-Gated Demo — https://github.com/rohithbollineni-aicoe/contract-gated-genesis

---

*Document prepared by Rohith Bollineni, CTO — AICOE*
*26 April 2026*
