# Genesis V4 — Task Board

**Vision:** Dynamic Autonomous Agent Platform (NOT static pipeline improvement)
**Architecture:** See `docs/GENESIS_ARCHITECTURE.md` (single source of truth)
**Repo:** [AI-Centre-of-Excellence/genesis-core](https://github.com/AI-Centre-of-Excellence/genesis-core)
**Convex:** `dev:clean-bee-428` — [Dashboard](https://dashboard.convex.dev/d/clean-bee-428)

---

## How We Work

- **Main branch** = stable, always deployable
- **Feature branches** = `feature/<description>` (e.g., `feature/intent-router`)
- **Pull requests** = all code goes through PR, Rohith reviews architecture, Sunil reviews UI/UX
- **Daily updates** = email updates to each other on progress
- **Weekly update to Srinivas** = milestone summary every Friday
- **Architecture doc** = `docs/GENESIS_ARCHITECTURE.md` is the single source of truth

---

## What We're Building (Not What We Had)

**V3 (Current — Static):**
```
Voice → 20 fixed agents (always same 20) → 20 fixed documents → Done
Same pipeline for healthcare, fintech, software. No memory. No learning.
```

**V4 (Target — Dynamic):**
```
Voice → Intent Router (what domain? what needs?)
  → DAG Planner (which agents? what skills? what order?)
    → Dynamic Agent Swarm (spawned by need, with memory + skills + contracts)
      → Contract Verification → FAIL → retry → PASS → next agent
      → Gap detected → log → auto-create skill
      → Human gate → approve/modify
      → Durable workflow → crash → resume
    → Domain-specific, quality-verified, traceable artifacts
  → Flywheel: session makes platform smarter
```

---

## Phase 1: Dynamic Foundation (Weeks 1-4)

**Goal:** Replace static pipeline with dynamic agent system. Intent Router + DAG Planner + Dynamic Skills + Contract Verification.

### 1.1 Intent Router

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-001 | Build Intent Router agent (domain classification) | Rohith | ☐ |
| V4-002 | Domain detection: software, healthcare, fintech, marketing, legal, research | Rohith | ☐ |
| V4-003 | Confidence scoring (0-1) with fallback to generic swarm | Rohith | ☐ |
| V4-004 | Entity extraction: productName, targetAudience, compliance, cloudProvider | Rohith | ☐ |
| V4-005 | Domain correction UI (user can override detected domain) | Sunil | ☐ |

### 1.2 DAG Planner

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-006 | DAG Planner agent (compose workflow from intent + available agents) | Rohith | ☐ |
| V4-007 | Dynamic agent selection per domain (software=20 agents, marketing=7, etc.) | Rohith | ☐ |
| V4-008 | Gap detection (skills needed but not available) | Rohith | ☐ |
| V4-009 | DAG Review UI (user approves/modifies DAG before execution) | Sunil | ☐ |
| V4-010 | DAG rationale explanation (why these agents, this order) | Rohith | ☐ |

### 1.3 Dynamic Skill System

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-011 | Dynamic Skill Loader (load skills at runtime by domain + intent) | Rohith | ☐ |
| V4-012 | Skill Registry (database of all available skills with metadata) | Rohith | ☐ |
| V4-013 | Compliance skill loading (HIPAA, PCI-DSS, GDPR based on detected compliance) | Rohith | ☐ |
| V4-014 | Tenant-specific skill loading (user preferences → relevant skills) | Rohith | ☐ |
| V4-015 | Skill dependency resolution (skill A requires skill B) | Rohith | ☐ |
| V4-016 | Skill version management (old sessions use old version, new use new) | Rohith | ☐ |

### 1.4 Contract Verification Engine

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-017 | Requirement Extractor (extract REQ-IDs from problem statement) | Rohith | ☐ |
| V4-018 | Contract Definition format (YAML: must_address, structure, cross_references) | Rohith | ☐ |
| V4-019 | Contract Verifier (deterministic PASS/FAIL, no LLM) | Rohith | ☐ |
| V4-020 | Contract definitions for all 20 agents | Rohith | ☐ |
| V4-021 | Contract retry loop (max 3 → human gate) | Rohith | ☐ |
| V4-022 | Self-healing contracts (search agentMemories for past fixes) | Rohith | ☐ |
| V4-023 | Contract results UI (PASS/FAIL dashboard per artifact) | Sunil | ☐ |

### 1.5 Convex Agent Component Migration

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-024 | Migrate Vision & Strategy agent to Convex Agent Component | Sunil | ☐ |
| V4-025 | Migrate Use Cases agent | Sunil | ☐ |
| V4-026 | Migrate User Personas agent | Sunil | ☐ |
| V4-027 | Migrate BRD agent | Sunil | ☐ |
| V4-028 | Migrate PRD agent | Sunil | ☐ |
| V4-029 | Migrate remaining 15 agents | Sunil | ☐ |
| V4-030 | Agent definition pattern (name, model, instructions, tools) | Sunil | ☐ |

### 1.6 Human Gates

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-031 | DAG Approval Gate (before execution) | Sunil | ☐ |
| V4-032 | Contract Escalation Gate (after 3 failures) | Sunil | ☐ |
| V4-033 | Mid-Execution Checkpoint (at phase transitions) | Sunil | ☐ |
| V4-034 | Human Gate UI (review failures, provide guidance, skip/accept) | Sunil | ☐ |

### 1.7 Graph Workflow Engine

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-035 | Convex Workflow Component setup (@convex-dev/workflow) | Rohith | ☐ |
| V4-036 | DAG executor (walk DAG, run agents, verify contracts) | Rohith | ☐ |
| V4-037 | Partial resume (resume from failed node, not restart) | Rohith | ☐ |
| V4-038 | Parallel execution with dependency resolution | Rohith | ☐ |
| V4-039 | Conditional routing (domain-specific agent paths) | Rohith | ☐ |
| V4-040 | Workflow visualization UI (graph view of agent pipeline) | Sunil | ☐ |

**Phase 1 Deliverables:**
- Intent Router classifies domain from voice/text input
- DAG Planner composes dynamic workflow per domain
- Skills load dynamically based on domain + compliance + preferences
- Every agent output verified by contracts (PASS/FAIL, deterministic)
- Failed outputs retry with feedback (max 3 → human gate)
- DAG review UI for human approval before execution
- Workflow survives crashes, resumes from failures

---

## Phase 2: Agent Intelligence (Weeks 5-8)

**Goal:** Agents that remember, communicate, delegate, and learn.

### 2.1 Agent Memory System

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-041 | Agent Memory schema (session/pattern/feedback/contract-failure types) | Rohith | ☐ |
| V4-042 | Memory storage per agent per tenant | Rohith | ☐ |
| V4-043 | Memory search (keyword + semantic via Convex vector search) | Rohith | ☐ |
| V4-044 | Memory injection into agent prompts | Rohith | ☐ |
| V4-045 | Memory retention policy (90 days sessions, indefinite patterns) | Rohith | ☐ |
| V4-046 | PII detection before memory save | Rohith | ☐ |

### 2.2 output_key Pattern

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-047 | output_key declaration per agent | Rohith | ☐ |
| V4-048 | Auto-save agent output to session state | Rohith | ☐ |
| V4-049 | Variable reference in downstream agent prompts ({variable_name}) | Rohith | ☐ |
| V4-050 | State change tracking with delta bundling | Rohith | ☐ |

### 2.3 Agent Delegation

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-051 | Delegation framework (spawn sub-agents via Convex actions) | Rohith | ☐ |
| V4-052 | Max 2 levels deep (agent → subagent → sub-subagent) | Rohith | ☐ |
| V4-053 | Tool restriction for sub-agents (limited toolset) | Rohith | ☐ |
| V4-054 | Delegation result aggregation | Rohith | ☐ |

### 2.4 Inter-Agent Communication

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-055 | Upstream output validation protocol | Rohith | ☐ |
| V4-056 | Agent-to-agent feedback (reject + request regeneration) | Rohith | ☐ |
| V4-057 | Quality scoring of upstream output | Rohith | ☐ |
| V4-058 | Clarification requests (agent asks upstream for more detail) | Rohith | ☐ |

### 2.5 UltraContext 4-Layer

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-059 | Session Context (transcript, artifacts, state dict, decisions) | Rohith | ☐ |
| V4-060 | Tenant Context (preferences, history, branding, integrations) | Rohith | ☐ |
| V4-061 | Agent Context (skills, memory, contracts, tools) | Rohith | ☐ |
| V4-062 | Global Context (vendor catalogues, regulatory KBs, domain knowledge) | Rohith | ☐ |
| V4-063 | Context-aware agent execution (agents get full 4-layer context) | Rohith | ☐ |

### 2.6 UI & Dashboards

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-064 | Agent execution dashboard (status, timing, memory hits, contracts) | Sunil | ☐ |
| V4-065 | Memory visualization (what agents remember, per agent) | Sunil | ☐ |
| V4-066 | Agent trace viewer (full execution trace per agent) | Sunil | ☐ |
| V4-067 | Delegation tree view (parent → child agent hierarchy) | Sunil | ☐ |

**Phase 2 Deliverables:**
- Agents remember across sessions (memory search + injection)
- Agents communicate (validate upstream, request fixes)
- Agents delegate (spawn sub-agents for parallel work)
- UltraContext provides full context at every layer
- Dashboard shows agent behavior, memory, traces

---

## Phase 3: Domain Swarms + Knowledge Graph (Weeks 9-12)

**Goal:** Domain-specific agent swarms, not one-size-fits-all.

### 3.1 Swarm Registry

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-068 | Swarm Registry schema (swarms table in Convex) | Rohith | ☐ |
| V4-069 | Migrate 20 agents into Software Swarm config | Rohith | ☐ |
| V4-070 | YAML-based swarm definitions | Rohith | ☐ |
| V4-071 | Swarm configuration UI (browse, select, customize) | Sunil | ☐ |

### 3.2 Dynamic Agent Spawning

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-072 | Intent Router → Swarm selection logic | Rohith | ☐ |
| V4-073 | Dynamic agent instantiation from swarm config | Rohith | ☐ |
| V4-074 | Domain-specific agent injection (HIPAA agent for healthcare, PCI-DSS for fintech) | Rohith | ☐ |
| V4-075 | Agent parameterization (agents configured per domain) | Rohith | ☐ |

### 3.3 Knowledge Graph

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-076 | techSignals extraction (cloud provider, compliance, scale, integrations) | Rohith | ☐ |
| V4-077 | techSignals Convex table + UltraContext versioning | Rohith | ☐ |
| V4-078 | complianceRules Convex table (queryable by compliance × provider) | Rohith | ☐ |
| V4-079 | Constraint block injection into downstream agent prompts | Rohith | ☐ |
| V4-080 | Cloud service catalog (BOM-ready provider mappings) | Rohith | ☐ |
| V4-081 | Tech Signal Review UI (confirm/correct detected setup) | Sunil | ☐ |
| V4-082 | Stack preview UI (validate mapped stack before generation) | Sunil | ☐ |

### 3.4 Marketing Swarm (First Non-Software Domain)

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-083 | Market Research Agent (tools: web-search, competitor-analysis) | Rohith | ☐ |
| V4-084 | Audience Analysis Agent | Rohith | ☐ |
| V4-085 | Brand Strategy Agent | Rohith | ☐ |
| V4-086 | Content Strategy Agent | Rohith | ☐ |
| V4-087 | Campaign Planning Agent | Rohith | ☐ |
| V4-088 | Creative Generation Agent | Rohith | ☐ |
| V4-089 | Analytics & KPIs Agent | Rohith | ☐ |
| V4-090 | Marketing swarm skills + contracts | Rohith | ☐ |
| V4-091 | Marketing swarm UI (domain-specific artifact viewer) | Sunil | ☐ |

### 3.5 Domain-Specific UI

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-092 | Swarm visualization (see which agents are running for this domain) | Sunil | ☐ |
| V4-093 | Domain selector UI (user can pick domain or trust auto-detection) | Sunil | ☐ |
| V4-094 | Domain-specific artifact rendering (different layouts per domain) | Sunil | ☐ |

**Phase 3 Deliverables:**
- Swarm Registry with Software + Marketing swarms
- Intent Router dynamically selects and spawns domain-specific agents
- Knowledge Graph extracts tech signals and injects constraints
- Compliance rules queryable at runtime
- Tech Signal Review UI for user confirmation

---

## Phase 4: Flywheel + Self-Improvement (Weeks 13-16)

**Goal:** Platform gets smarter from every session.

### 4.1 Gap Detection Engine

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-095 | Gap detection during DAG planning (skills needed but not available) | Rohith | ☐ |
| V4-096 | Gap detection during execution (agent needs capability it doesn't have) | Rohith | ☐ |
| V4-097 | Gap logging to gapList Convex table | Rohith | ☐ |
| V4-098 | Gap categorization (skill, tool, knowledge, integration) | Rohith | ☐ |

### 4.2 Demand Ranking

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-099 | Demand score calculation (hit-count × priority) | Rohith | ☐ |
| V4-100 | Demand threshold for auto-creation (configurable) | Rohith | ☐ |
| V4-101 | Demand analytics (which gaps are most common) | Rohith | ☐ |

### 4.3 Auto Skill Creation

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-102 | Skill generation from gap (SKILL.md + template + contracts + refs) | Rohith | ☐ |
| V4-103 | Skill validation (generated skill must pass quality checks) | Rohith | ☐ |
| V4-104 | Skill registration (auto-add to skill registry) | Rohith | ☐ |
| V4-105 | Skill versioning (auto-created skills get version numbers) | Rohith | ☐ |

### 4.4 Memory Consolidation

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-106 | Nightly batch memory consolidation (Srinivas's requirement) | Rohith | ☐ |
| V4-107 | Pattern extraction from session memories | Rohith | ☐ |
| V4-108 | Confidence scoring for memories | Rohith | ☐ |
| V4-109 | Memory decay (old unused memories lose weight) | Rohith | ☐ |

### 4.5 Evaluation Framework

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-110 | Trajectory evaluation (did agents take right steps?) | Rohith | ☐ |
| V4-111 | Contract pass rate tracking per agent | Rohith | ☐ |
| V4-112 | Quality score per workflow | Rohith | ☐ |
| V4-113 | Cost tracking per agent per workflow | Rohith | ☐ |

### 4.6 UI & Dashboards

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-114 | Gap List UI (view, prioritize, manage gaps) | Sunil | ☐ |
| V4-115 | Skill Marketplace UI (browse, install, rate, version skills) | Sunil | ☐ |
| V4-116 | Evaluation Dashboard (quality metrics over time) | Sunil | ☐ |
| V4-117 | Cost Analytics Dashboard (by domain, provider, model) | Sunil | ☐ |
| V4-118 | Agent Performance Dashboard (duration, success rate, tokens) | Sunil | ☐ |

**Phase 4 Deliverables:**
- Gap detection identifies missing capabilities automatically
- High-demand gaps trigger auto skill creation
- Nightly memory consolidation improves agent performance
- Evaluation framework tracks quality metrics
- Skill marketplace for browsing and managing skills

---

## Shared / Cross-Cutting Tasks

| ID | Task | Owner | Status |
|----|------|-------|--------|
| V4-119 | Testing framework (Vitest + Convex test helpers) | Shared | ☐ |
| V4-120 | CI/CD pipeline updates (GitHub Actions for V4) | Shared | ☐ |
| V4-121 | Environment variables update (new API keys, feature flags) | Shared | ☐ |
| V4-122 | Database migration (new tables: swarms, techSignals, complianceRules, etc.) | Shared | ☐ |
| V4-123 | Feature flags for gradual rollout | Shared | ☐ |
| V4-124 | Backward compatibility (no breaking changes to existing API) | Shared | ☐ |
| V4-125 | API documentation | Shared | ☐ |
| V4-126 | Performance targets: pipeline <5min, cost <$10, uptime 99.9% | Shared | ☐ |

---

## Performance Targets

| Metric | Current (V3) | Target (V4) |
|--------|-------------|-------------|
| Pipeline | 5.5 min (20 agents, fixed) | 3-5 min (dynamic, parallel) |
| Sandbox Startup | 2-5s (WebContainers) | 0s (keep WebContainers for now) |
| Cost per Workflow | Unknown | <$10 |
| Supported Domains | 1 (software) | 5+ (software, healthcare, fintech, marketing, legal, research) |
| Agent Memory | None | Per-agent, per-tenant, persistent |
| Quality Verification | None | Deterministic PASS/FAIL on every output |
| Learning | None | Flywheel (gap → skill → better) |
| Uptime | — | 99.9% (circuit breakers + durability) |

---

## Quick Stats

| Category | Count |
|----------|-------|
| Phase 1: Dynamic Foundation | 40 tasks |
| Phase 2: Agent Intelligence | 27 tasks |
| Phase 3: Domain Swarms + KG | 27 tasks |
| Phase 4: Flywheel + Self-Improvement | 24 tasks |
| Shared / Cross-Cutting | 8 tasks |
| **Total** | **126 tasks** |

---

## Architecture References

- **Single Source of Truth**: `docs/GENESIS_ARCHITECTURE.md`
- **ADR-001**: Contract-Gated Quality Protocol (Accepted)
- **ADR-002**: Graph-Based Workflow Engine (Accepted)
- **ADR-003**: Flywheel Learning System (Accepted)
- **Knowledge Graph Plan**: `docs/roadmap/knowledge-graph-architecture-plan.md`
- **V2 Architecture (historical)**: `docs/genesis-architecture-plan-v2.md`
- **V4 Roadmap (historical)**: `docs/roadmap/v4-todo.md`

> **Note:** The V2 architecture plan and V4 roadmap are historical documents. `GENESIS_ARCHITECTURE.md` is the current single source of truth. The V4 roadmap's 168 requirements have been consolidated into 126 tasks aligned with the dynamic agent architecture.

---

## Key Technical Decisions

1. **Convex Agent Component** as base layer (not raw function calls)
2. **Convex Workflow Component** for durable DAG execution (not custom scheduler)
3. **ADK v2 patterns** adopted (graph workflow, loop agent, session.state) — NOT the framework
4. **Deterministic contracts** over probabilistic LLM scoring
5. **Dynamic skill loading** over hardcoded skill-to-agent mapping
6. **UltraContext 4-layer** for context management (session/tenant/agent/global)
7. **Max 2 delegation levels** to prevent infinite recursion
8. **Multi-model routing** (fast models for simple tasks, powerful for complex)
9. **Feature flags** for gradual rollout of each capability
10. **Backward compatibility** — existing V3 API continues to work

---

## Communication

- **Daily**: Email updates on what we completed / blockers
- **Weekly**: Friday summary to Srinivas (hi@aicoe.io)
- **Code**: GitHub PRs with descriptions
- **Architecture**: All decisions documented in GENESIS_ARCHITECTURE.md + ADRs
- **Urgent**: Direct message

---

*Last updated: 29 April 2026*
*Architecture doc: `docs/GENESIS_ARCHITECTURE.md`*
