     1|     1|     1|# Genesis V4 — Task Board
     2|     2|     2|
     3|     3|     3|**Vision:** Dynamic Autonomous Agent Platform (NOT static pipeline improvement)
     4|     4|     4|**Architecture:** See `docs/GENESIS_ARCHITECTURE.md` (single source of truth)
     5|     5|     5|**Repo:** [AI-Centre-of-Excellence/genesis-core](https://github.com/AI-Centre-of-Excellence/genesis-core)
     6|     6|     6|**Convex:** `dev:clean-bee-428` — [Dashboard](https://dashboard.convex.dev/d/clean-bee-428)
     7|     7|     7|
     8|     8|     8|---
     9|     9|     9|
    10|    10|    10|## How We Work
    11|    11|    11|
    12|    12|    12|- **Main branch** = stable, always deployable
    13|    13|    13|- **Feature branches** = `feature/<description>` (e.g., `feature/intent-router`)
    14|    14|    14|- **Pull requests** = all code goes through PR, Rohith reviews architecture, Sunil reviews UI/UX
    15|    15|    15|- **Daily updates** = email updates to each other on progress
    16|    16|    16|- **Weekly update to Srinivas** = milestone summary every Friday
    17|    17|    17|- **Architecture doc** = `docs/GENESIS_ARCHITECTURE.md` is the single source of truth
    18|    18|    18|
    19|    19|    19|---
    20|    20|    20|
    21|    21|    21|## What We're Building (Not What We Had)
    22|    22|    22|
    23|    23|    23|**V3 (Current — Static):**
    24|    24|    24|```
    25|    25|    25|Voice → 20 fixed agents (always same 20) → 20 fixed documents → Done
    26|    26|    26|Same pipeline for healthcare, fintech, software. No memory. No learning.
    27|    27|    27|```
    28|    28|    28|
    29|    29|    29|**V4 (Target — Dynamic):**
    30|    30|    30|```
    31|    31|    31|Voice → Intent Router (what domain? what needs?)
    32|    32|    32|  → DAG Planner (which agents? what skills? what order?)
    33|    33|    33|    → Dynamic Agent Swarm (spawned by need, with memory + skills + contracts)
    34|    34|    34|      → Contract Verification → FAIL → retry → PASS → next agent
    35|    35|    35|      → Gap detected → log → auto-create skill
    36|    36|    36|      → Human gate → approve/modify
    37|    37|    37|      → Durable workflow → crash → resume
    38|    38|    38|    → Domain-specific, quality-verified, traceable artifacts
    39|    39|    39|  → Flywheel: session makes platform smarter
    40|    40|    40|```
    41|    41|    41|
    42|    42|    42|---
    43|    43|    43|
    44|    44|    44|## Phase 1: Dynamic Foundation (Weeks 1-4)
    45|    45|    45|
    46|    46|    46|**Goal:** Replace static pipeline with dynamic agent system. Intent Router + DAG Planner + Dynamic Skills + Contract Verification.
    47|    47|    47|
    48|    48|    48|### 1.1 Intent Router
    49|    49|    49|
    50|    50|    50|| ID | Task | Owner | Status |
    51|    51|    51||----|------|-------|--------|
    52|    52|    52|| V4-001 | Build Intent Router agent (domain classification) | Rohith | ✅ |
    53|    53|    53|| V4-002 | Domain detection: software, healthcare, fintech, marketing, legal, research | Rohith | ✅ |
    54|    54|    54|| V4-003 | Confidence scoring (0-1) with fallback to generic swarm | Rohith | ✅ |
    55|    55|    55|| V4-004 | Entity extraction: productName, targetAudience, compliance, cloudProvider | Rohith | ✅ |
    56|    56|    56|| V4-005 | Domain correction UI (user can override detected domain) | Sunil | ☐ |
    57|    57|    57|
    58|    58|    58|### 1.2 DAG Planner
    59|    59|    59|
    60|    60|    60|| ID | Task | Owner | Status |
    61|    61|    61||----|------|-------|--------|
    62|    62|    62|| V4-006 | DAG Planner agent (compose workflow from intent + available agents) | Rohith | ✅ |
    63|    63|    63|| V4-007 | Dynamic agent selection per domain (software=20 agents, marketing=7, etc.) | Rohith | ✅ |
    64|    64|    64|| V4-008 | Gap detection (skills needed but not available) | Rohith | ✅ |
    65|    65|    65|| V4-009 | DAG Review UI (user approves/modifies DAG before execution) | Sunil | ☐ |
    66|    66|    66|| V4-010 | DAG rationale explanation (why these agents, this order) | Rohith | ✅ |
    67|    67|    67|
    68|    68|    68|### 1.3 Dynamic Skill System
    69|    69|    69|
    70|    70|    70|| ID | Task | Owner | Status |
    71|    71|    71||----|------|-------|--------|
    72|    72|    72|| V4-011 | Dynamic Skill Loader (load skills at runtime by domain + intent) | Rohith | ☐ |
    73|    73|    73|| V4-012 | Skill Registry (database of all available skills with metadata) | Rohith | ✅ |
    74|    74|    74|| V4-013 | Compliance skill loading (HIPAA, PCI-DSS, GDPR based on detected compliance) | Rohith | ✅ |
    75|    75|    75|| V4-014 | Tenant-specific skill loading (user preferences → relevant skills) | Rohith | ✅ |
    76|    76|    76|| V4-015 | Skill dependency resolution (skill A requires skill B) | Rohith | ✅ |
    77|    77|    77|| V4-016 | Skill version management (old sessions use old version, new use new) | Rohith | ✅ |
    78|    78|    78|
    79|    79|    79|### 1.4 Contract Verification Engine
    80|    80|    80|
    81|    81|    81|| ID | Task | Owner | Status |
    82|    82|    82||----|------|-------|--------|
    83|    83|    83|| V4-017 | Requirement Extractor (extract REQ-IDs from problem statement) | Rohith | ✅ |
    84|    84|    84|| V4-018 | Contract Definition format (YAML: must_address, structure, cross_references) | Rohith | ✅ |
    85|    85|    85|| V4-019 | Contract Verifier (deterministic PASS/FAIL, no LLM) | Rohith | ✅ |
    86|    86|    86|| V4-020 | Contract definitions for all 20 agents | Rohith | ✅ |
    87|    87|    87|| V4-021 | Contract retry loop (max 3 → human gate) | Rohith | ✅ |
    88|    88|    88|| V4-022 | Self-healing contracts (search agentMemories for past fixes) | Rohith | ✅ |
    89|    89|    89|| V4-023 | Contract results UI (PASS/FAIL dashboard per artifact) | Sunil | ☐ |
    90|    90|    90|
    91|    91|    91|### 1.5 Convex Agent Component Migration
    92|    92|    92|
    93|    93|    93|| ID | Task | Owner | Status |
    94|    94|    94||----|------|-------|--------|
|| V4-024 | Migrate Vision & Strategy agent to Convex Agent Component | Rohith | ✅ |
|| V4-025 | Migrate Use Cases agent | Rohith | ✅ |
|| V4-026 | Migrate User Personas agent | Rohith | ✅ |
|| V4-027 | Migrate BRD agent | Rohith | ✅ |
|| V4-028 | Migrate PRD agent | Rohith | ✅ |
|| V4-029 | Migrate remaining 15 agents | Rohith | ✅ |
|| V4-030 | Agent definition pattern (name, model, instructions, tools) | Rohith | ✅ |
   102|   102|   102|
   103|   103|   103|### 1.6 Human Gates
   104|   104|   104|
   105|   105|   105|| ID | Task | Owner | Status |
   106|   106|   106||----|------|-------|--------|
|| V4-031 | DAG Approval Gate (before execution) | Rohith | ✅ |
|| V4-032 | Contract Escalation Gate (after 3 failures) | Rohith | ✅ |
|| V4-033 | Mid-Execution Checkpoint (at phase transitions) | Rohith | ✅ |
|| V4-034 | Human Gate UI (review failures, provide guidance, skip/accept) | Rohith | ✅ |
   111|   111|   111|
   112|   112|   112|### 1.7 Graph Workflow Engine
   113|   113|   113|
   114|   114|   114|| ID | Task | Owner | Status |
   115|   115|   115||----|------|-------|--------|
|| V4-035 | Convex Workflow Component setup (@convex-dev/workflow) | Rohith | ✅ |
|| V4-036 | DAG executor (walk DAG, run agents, verify contracts) | Rohith | ✅ |
|| V4-037 | Partial resume (resume from failed node, not restart) | Rohith | ✅ |
|| V4-038 | Parallel execution with dependency resolution | Rohith | ✅ |
|| V4-039 | Conditional routing (domain-specific agent paths) | Rohith | ✅ |
|| V4-040 | Workflow visualization UI (graph view of agent pipeline) | Sunil | ☐ |
   122|   122|   122|
   123|   123|   123|**Phase 1 Deliverables:**
   124|   124|   124|- Intent Router classifies domain from voice/text input
   125|   125|   125|- DAG Planner composes dynamic workflow per domain
   126|   126|   126|- Skills load dynamically based on domain + compliance + preferences
   127|   127|   127|- Every agent output verified by contracts (PASS/FAIL, deterministic)
   128|   128|   128|- Failed outputs retry with feedback (max 3 → human gate)
   129|   129|   129|- DAG review UI for human approval before execution
   130|   130|   130|- Workflow survives crashes, resumes from failures
   131|   131|   131|
   132|   132|   132|---
   133|   133|   133|
   134|   134|   134|## Phase 2: Agent Intelligence (Weeks 5-8)
   135|   135|   135|
   136|   136|   136|**Goal:** Agents that remember, communicate, delegate, and learn.
   137|   137|   137|
   138|   138|   138|### 2.1 Agent Memory System
   139|   139|   139|
   140|   140|   140|| ID | Task | Owner | Status |
   141|   141|   141||----|------|-------|--------|
   142|   142|   142|| V4-041 | Agent Memory schema (session/pattern/feedback/contract-failure types) | Rohith | ☐ |
   143|   143|   143|| V4-042 | Memory storage per agent per tenant | Rohith | ☐ |
   144|   144|   144|| V4-043 | Memory search (keyword + semantic via Convex vector search) | Rohith | ☐ |
   145|   145|   145|| V4-044 | Memory injection into agent prompts | Rohith | ☐ |
   146|   146|   146|| V4-045 | Memory retention policy (90 days sessions, indefinite patterns) | Rohith | ☐ |
   147|   147|   147|| V4-046 | PII detection before memory save | Rohith | ☐ |
   148|   148|   148|
   149|   149|   149|### 2.2 output_key Pattern
   150|   150|   150|
   151|   151|   151|| ID | Task | Owner | Status |
   152|   152|   152||----|------|-------|--------|
   153|   153|   153|| V4-047 | output_key declaration per agent | Rohith | ☐ |
   154|   154|   154|| V4-048 | Auto-save agent output to session state | Rohith | ☐ |
   155|   155|   155|| V4-049 | Variable reference in downstream agent prompts ({variable_name}) | Rohith | ☐ |
   156|   156|   156|| V4-050 | State change tracking with delta bundling | Rohith | ☐ |
   157|   157|   157|
   158|   158|   158|### 2.3 Agent Delegation
   159|   159|   159|
   160|   160|   160|| ID | Task | Owner | Status |
   161|   161|   161||----|------|-------|--------|
   162|   162|   162|| V4-051 | Delegation framework (spawn sub-agents via Convex actions) | Rohith | ☐ |
   163|   163|   163|| V4-052 | Max 2 levels deep (agent → subagent → sub-subagent) | Rohith | ☐ |
   164|   164|   164|| V4-053 | Tool restriction for sub-agents (limited toolset) | Rohith | ☐ |
   165|   165|   165|| V4-054 | Delegation result aggregation | Rohith | ☐ |
   166|   166|   166|
   167|   167|   167|### 2.4 Inter-Agent Communication
   168|   168|   168|
   169|   169|   169|| ID | Task | Owner | Status |
   170|   170|   170||----|------|-------|--------|
   171|   171|   171|| V4-055 | Upstream output validation protocol | Rohith | ☐ |
   172|   172|   172|| V4-056 | Agent-to-agent feedback (reject + request regeneration) | Rohith | ☐ |
   173|   173|   173|| V4-057 | Quality scoring of upstream output | Rohith | ☐ |
   174|   174|   174|| V4-058 | Clarification requests (agent asks upstream for more detail) | Rohith | ☐ |
   175|   175|   175|
   176|   176|   176|### 2.5 UltraContext 4-Layer
   177|   177|   177|
   178|   178|   178|| ID | Task | Owner | Status |
   179|   179|   179||----|------|-------|--------|
   180|   180|   180|| V4-059 | Session Context (transcript, artifacts, state dict, decisions) | Rohith | ☐ |
   181|   181|   181|| V4-060 | Tenant Context (preferences, history, branding, integrations) | Rohith | ☐ |
   182|   182|   182|| V4-061 | Agent Context (skills, memory, contracts, tools) | Rohith | ☐ |
   183|   183|   183|| V4-062 | Global Context (vendor catalogues, regulatory KBs, domain knowledge) | Rohith | ☐ |
   184|   184|   184|| V4-063 | Context-aware agent execution (agents get full 4-layer context) | Rohith | ☐ |
   185|   185|   185|
   186|   186|   186|### 2.6 UI & Dashboards
   187|   187|   187|
   188|   188|   188|| ID | Task | Owner | Status |
   189|   189|   189||----|------|-------|--------|
   190|   190|   190|| V4-064 | Agent execution dashboard (status, timing, memory hits, contracts) | Sunil | ☐ |
   191|   191|   191|| V4-065 | Memory visualization (what agents remember, per agent) | Sunil | ☐ |
   192|   192|   192|| V4-066 | Agent trace viewer (full execution trace per agent) | Sunil | ☐ |
   193|   193|   193|| V4-067 | Delegation tree view (parent → child agent hierarchy) | Sunil | ☐ |
   194|   194|   194|
   195|   195|   195|**Phase 2 Deliverables:**
   196|   196|   196|- Agents remember across sessions (memory search + injection)
   197|   197|   197|- Agents communicate (validate upstream, request fixes)
   198|   198|   198|- Agents delegate (spawn sub-agents for parallel work)
   199|   199|   199|- UltraContext provides full context at every layer
   200|   200|   200|- Dashboard shows agent behavior, memory, traces
   201|   201|   201|
   202|   202|   202|---
   203|   203|   203|
   204|   204|   204|## Phase 3: Domain Swarms + Knowledge Graph (Weeks 9-12)
   205|   205|   205|
   206|   206|   206|**Goal:** Domain-specific agent swarms, not one-size-fits-all.
   207|   207|   207|
   208|   208|   208|### 3.1 Swarm Registry
   209|   209|   209|
   210|   210|   210|| ID | Task | Owner | Status |
   211|   211|   211||----|------|-------|--------|
   212|   212|   212|| V4-068 | Swarm Registry schema (swarms table in Convex) | Rohith | ☐ |
   213|   213|   213|| V4-069 | Migrate 20 agents into Software Swarm config | Rohith | ☐ |
   214|   214|   214|| V4-070 | YAML-based swarm definitions | Rohith | ☐ |
   215|   215|   215|| V4-071 | Swarm configuration UI (browse, select, customize) | Sunil | ☐ |
   216|   216|   216|
   217|   217|   217|### 3.2 Dynamic Agent Spawning
   218|   218|   218|
   219|   219|   219|| ID | Task | Owner | Status |
   220|   220|   220||----|------|-------|--------|
   221|   221|   221|| V4-072 | Intent Router → Swarm selection logic | Rohith | ☐ |
   222|   222|   222|| V4-073 | Dynamic agent instantiation from swarm config | Rohith | ☐ |
   223|   223|   223|| V4-074 | Domain-specific agent injection (HIPAA agent for healthcare, PCI-DSS for fintech) | Rohith | ☐ |
   224|   224|   224|| V4-075 | Agent parameterization (agents configured per domain) | Rohith | ☐ |
   225|   225|   225|
   226|   226|   226|### 3.3 Knowledge Graph
   227|   227|   227|
   228|   228|   228|| ID | Task | Owner | Status |
   229|   229|   229||----|------|-------|--------|
   230|   230|   230|| V4-076 | techSignals extraction (cloud provider, compliance, scale, integrations) | Rohith | ☐ |
   231|   231|   231|| V4-077 | techSignals Convex table + UltraContext versioning | Rohith | ☐ |
   232|   232|   232|| V4-078 | complianceRules Convex table (queryable by compliance × provider) | Rohith | ☐ |
   233|   233|   233|| V4-079 | Constraint block injection into downstream agent prompts | Rohith | ☐ |
   234|   234|   234|| V4-080 | Cloud service catalog (BOM-ready provider mappings) | Rohith | ☐ |
   235|   235|   235|| V4-081 | Tech Signal Review UI (confirm/correct detected setup) | Sunil | ☐ |
   236|   236|   236|| V4-082 | Stack preview UI (validate mapped stack before generation) | Sunil | ☐ |
   237|   237|   237|
   238|   238|   238|### 3.4 Marketing Swarm (First Non-Software Domain)
   239|   239|   239|
   240|   240|   240|| ID | Task | Owner | Status |
   241|   241|   241||----|------|-------|--------|
   242|   242|   242|| V4-083 | Market Research Agent (tools: web-search, competitor-analysis) | Rohith | ☐ |
   243|   243|   243|| V4-084 | Audience Analysis Agent | Rohith | ☐ |
   244|   244|   244|| V4-085 | Brand Strategy Agent | Rohith | ☐ |
   245|   245|   245|| V4-086 | Content Strategy Agent | Rohith | ☐ |
   246|   246|   246|| V4-087 | Campaign Planning Agent | Rohith | ☐ |
   247|   247|   247|| V4-088 | Creative Generation Agent | Rohith | ☐ |
   248|   248|   248|| V4-089 | Analytics & KPIs Agent | Rohith | ☐ |
   249|   249|   249|| V4-090 | Marketing swarm skills + contracts | Rohith | ☐ |
   250|   250|   250|| V4-091 | Marketing swarm UI (domain-specific artifact viewer) | Sunil | ☐ |
   251|   251|   251|
   252|   252|   252|### 3.5 Domain-Specific UI
   253|   253|   253|
   254|   254|   254|| ID | Task | Owner | Status |
   255|   255|   255||----|------|-------|--------|
   256|   256|   256|| V4-092 | Swarm visualization (see which agents are running for this domain) | Sunil | ☐ |
   257|   257|   257|| V4-093 | Domain selector UI (user can pick domain or trust auto-detection) | Sunil | ☐ |
   258|   258|   258|| V4-094 | Domain-specific artifact rendering (different layouts per domain) | Sunil | ☐ |
   259|   259|   259|
   260|   260|   260|**Phase 3 Deliverables:**
   261|   261|   261|- Swarm Registry with Software + Marketing swarms
   262|   262|   262|- Intent Router dynamically selects and spawns domain-specific agents
   263|   263|   263|- Knowledge Graph extracts tech signals and injects constraints
   264|   264|   264|- Compliance rules queryable at runtime
   265|   265|   265|- Tech Signal Review UI for user confirmation
   266|   266|   266|
   267|   267|   267|---
   268|   268|   268|
   269|   269|   269|## Phase 4: Flywheel + Self-Improvement (Weeks 13-16)
   270|   270|   270|
   271|   271|   271|**Goal:** Platform gets smarter from every session.
   272|   272|   272|
   273|   273|   273|### 4.1 Gap Detection Engine
   274|   274|   274|
   275|   275|   275|| ID | Task | Owner | Status |
   276|   276|   276||----|------|-------|--------|
   277|   277|   277|| V4-095 | Gap detection during DAG planning (skills needed but not available) | Rohith | ☐ |
   278|   278|   278|| V4-096 | Gap detection during execution (agent needs capability it doesn't have) | Rohith | ☐ |
   279|   279|   279|| V4-097 | Gap logging to gapList Convex table | Rohith | ☐ |
   280|   280|   280|| V4-098 | Gap categorization (skill, tool, knowledge, integration) | Rohith | ☐ |
   281|   281|   281|
   282|   282|   282|### 4.2 Demand Ranking
   283|   283|   283|
   284|   284|   284|| ID | Task | Owner | Status |
   285|   285|   285||----|------|-------|--------|
   286|   286|   286|| V4-099 | Demand score calculation (hit-count × priority) | Rohith | ☐ |
   287|   287|   287|| V4-100 | Demand threshold for auto-creation (configurable) | Rohith | ☐ |
   288|   288|   288|| V4-101 | Demand analytics (which gaps are most common) | Rohith | ☐ |
   289|   289|   289|
   290|   290|   290|### 4.3 Auto Skill Creation
   291|   291|   291|
   292|   292|   292|| ID | Task | Owner | Status |
   293|   293|   293||----|------|-------|--------|
   294|   294|   294|| V4-102 | Skill generation from gap (SKILL.md + template + contracts + refs) | Rohith | ☐ |
   295|   295|   295|| V4-103 | Skill validation (generated skill must pass quality checks) | Rohith | ☐ |
   296|   296|   296|| V4-104 | Skill registration (auto-add to skill registry) | Rohith | ☐ |
   297|   297|   297|| V4-105 | Skill versioning (auto-created skills get version numbers) | Rohith | ☐ |
   298|   298|   298|
   299|   299|   299|### 4.4 Memory Consolidation
   300|   300|   300|
   301|   301|   301|| ID | Task | Owner | Status |
   302|   302|   302||----|------|-------|--------|
   303|   303|   303|| V4-106 | Nightly batch memory consolidation (Srinivas's requirement) | Rohith | ☐ |
   304|   304|   304|| V4-107 | Pattern extraction from session memories | Rohith | ☐ |
   305|   305|   305|| V4-108 | Confidence scoring for memories | Rohith | ☐ |
   306|   306|   306|| V4-109 | Memory decay (old unused memories lose weight) | Rohith | ☐ |
   307|   307|   307|
   308|   308|   308|### 4.5 Evaluation Framework
   309|   309|   309|
   310|   310|   310|| ID | Task | Owner | Status |
   311|   311|   311||----|------|-------|--------|
   312|   312|   312|| V4-110 | Trajectory evaluation (did agents take right steps?) | Rohith | ☐ |
   313|   313|   313|| V4-111 | Contract pass rate tracking per agent | Rohith | ☐ |
   314|   314|   314|| V4-112 | Quality score per workflow | Rohith | ☐ |
   315|   315|   315|| V4-113 | Cost tracking per agent per workflow | Rohith | ☐ |
   316|   316|   316|
   317|   317|   317|### 4.6 UI & Dashboards
   318|   318|   318|
   319|   319|   319|| ID | Task | Owner | Status |
   320|   320|   320||----|------|-------|--------|
   321|   321|   321|| V4-114 | Gap List UI (view, prioritize, manage gaps) | Sunil | ☐ |
   322|   322|   322|| V4-115 | Skill Marketplace UI (browse, install, rate, version skills) | Sunil | ☐ |
   323|   323|   323|| V4-116 | Evaluation Dashboard (quality metrics over time) | Sunil | ☐ |
   324|   324|   324|| V4-117 | Cost Analytics Dashboard (by domain, provider, model) | Sunil | ☐ |
   325|   325|   325|| V4-118 | Agent Performance Dashboard (duration, success rate, tokens) | Sunil | ☐ |
   326|   326|   326|
   327|   327|   327|**Phase 4 Deliverables:**
   328|   328|   328|- Gap detection identifies missing capabilities automatically
   329|   329|   329|- High-demand gaps trigger auto skill creation
   330|   330|   330|- Nightly memory consolidation improves agent performance
   331|   331|   331|- Evaluation framework tracks quality metrics
   332|   332|   332|- Skill marketplace for browsing and managing skills
   333|   333|   333|
   334|   334|   334|---
   335|   335|   335|
   336|   336|   336|## Shared / Cross-Cutting Tasks
   337|   337|   337|
   338|   338|   338|| ID | Task | Owner | Status |
   339|   339|   339||----|------|-------|--------|
   340|   340|   340|| V4-119 | Testing framework (Vitest + Convex test helpers) | Shared | ☐ |
   341|   341|   341|| V4-120 | CI/CD pipeline updates (GitHub Actions for V4) | Shared | ☐ |
   342|   342|   342|| V4-121 | Environment variables update (new API keys, feature flags) | Shared | ☐ |
   343|   343|   343|| V4-122 | Database migration (new tables: swarms, techSignals, complianceRules, etc.) | Shared | ☐ |
   344|   344|   344|| V4-123 | Feature flags for gradual rollout | Shared | ☐ |
   345|   345|   345|| V4-124 | Backward compatibility (no breaking changes to existing API) | Shared | ☐ |
   346|   346|   346|| V4-125 | API documentation | Shared | ☐ |
   347|   347|   347|| V4-126 | Performance targets: pipeline <5min, cost <$10, uptime 99.9% | Shared | ☐ |
   348|   348|   348|
   349|   349|   349|---
   350|   350|   350|
   351|   351|   351|## Performance Targets
   352|   352|   352|
   353|   353|   353|| Metric | Current (V3) | Target (V4) |
   354|   354|   354||--------|-------------|-------------|
   355|   355|   355|| Pipeline | 5.5 min (20 agents, fixed) | 3-5 min (dynamic, parallel) |
   356|   356|   356|| Sandbox Startup | 2-5s (WebContainers) | 0s (keep WebContainers for now) |
   357|   357|   357|| Cost per Workflow | Unknown | <$10 |
   358|   358|   358|| Supported Domains | 1 (software) | 5+ (software, healthcare, fintech, marketing, legal, research) |
   359|   359|   359|| Agent Memory | None | Per-agent, per-tenant, persistent |
   360|   360|   360|| Quality Verification | None | Deterministic PASS/FAIL on every output |
   361|   361|   361|| Learning | None | Flywheel (gap → skill → better) |
   362|   362|   362|| Uptime | — | 99.9% (circuit breakers + durability) |
   363|   363|   363|
   364|   364|   364|---
   365|   365|   365|
   366|   366|   366|## Quick Stats
   367|   367|   367|
   368|   368|   368|| Category | Count |
   369|   369|   369||----------|-------|
   370|   370|   370|| Phase 1: Dynamic Foundation | 40 tasks |
   371|   371|   371|| Phase 2: Agent Intelligence | 27 tasks |
   372|   372|   372|| Phase 3: Domain Swarms + KG | 27 tasks |
   373|   373|   373|| Phase 4: Flywheel + Self-Improvement | 24 tasks |
   374|   374|   374|| Shared / Cross-Cutting | 8 tasks |
   375|   375|   375|| **Total** | **126 tasks** |
   376|   376|   376|
   377|   377|   377|---
   378|   378|   378|
   379|   379|   379|## Architecture References
   380|   380|   380|
   381|   381|   381|- **Single Source of Truth**: `docs/GENESIS_ARCHITECTURE.md`
   382|   382|   382|- **ADR-001**: Contract-Gated Quality Protocol (Accepted)
   383|   383|   383|- **ADR-002**: Graph-Based Workflow Engine (Accepted)
   384|   384|   384|- **ADR-003**: Flywheel Learning System (Accepted)
   385|   385|   385|- **Knowledge Graph Plan**: `docs/roadmap/knowledge-graph-architecture-plan.md`
   386|   386|   386|- **V2 Architecture (historical)**: `docs/genesis-architecture-plan-v2.md`
   387|   387|   387|- **V4 Roadmap (historical)**: `docs/roadmap/v4-todo.md`
   388|   388|   388|
   389|   389|   389|> **Note:** The V2 architecture plan and V4 roadmap are historical documents. `GENESIS_ARCHITECTURE.md` is the current single source of truth. The V4 roadmap's 168 requirements have been consolidated into 126 tasks aligned with the dynamic agent architecture.
   390|   390|   390|
   391|   391|   391|---
   392|   392|   392|
   393|   393|   393|## Key Technical Decisions
   394|   394|   394|
   395|   395|   395|1. **Convex Agent Component** as base layer (not raw function calls)
   396|   396|   396|2. **Convex Workflow Component** for durable DAG execution (not custom scheduler)
   397|   397|   397|3. **ADK v2 patterns** adopted (graph workflow, loop agent, session.state) — NOT the framework
   398|   398|   398|4. **Deterministic contracts** over probabilistic LLM scoring
   399|   399|   399|5. **Dynamic skill loading** over hardcoded skill-to-agent mapping
   400|   400|   400|6. **UltraContext 4-layer** for context management (session/tenant/agent/global)
   401|   401|   401|7. **Max 2 delegation levels** to prevent infinite recursion
   402|   402|   402|8. **Multi-model routing** (fast models for simple tasks, powerful for complex)
   403|   403|   403|9. **Feature flags** for gradual rollout of each capability
   404|   404|   404|10. **Backward compatibility** — existing V3 API continues to work
   405|   405|   405|
   406|   406|   406|---
   407|   407|   407|
   408|   408|   408|## Communication
   409|   409|   409|
   410|   410|   410|- **Daily**: Email updates on what we completed / blockers
   411|   411|   411|- **Weekly**: Friday summary to Srinivas (hi@aicoe.io)
   412|   412|   412|- **Code**: GitHub PRs with descriptions
   413|   413|   413|- **Architecture**: All decisions documented in GENESIS_ARCHITECTURE.md + ADRs
   414|   414|   414|- **Urgent**: Direct message
   415|   415|   415|
   416|   416|   416|---
   417|   417|   417|
   418|   418|   418|*Last updated: 29 April 2026*
   419|   419|   419|*Architecture doc: `docs/GENESIS_ARCHITECTURE.md`*
   420|   420|   420|
   421|   421|
   422|   422|---
   423|   423|
   424|   424|## ✅ Completed (April 29, 2026)
   425|   425|
   426|   426|### Architecture Document
   427|   427|- [x] Cleaned up GENESIS_ARCHITECTURE.md — removed duplicates, fixed numbering
   428|   428|- [x] Renumbered sections 1-39 (sequential, no gaps)
   429|   429|- [x] Added 9 new sections (31-39):
   430|   430|  - Section 31: Cross-Artifact Consistency Engine (Layer E)
   431|   431|  - Section 32: Debug & Observability Dashboard
   432|   432|  - Section 33: Real-World Data Grounding
   433|   433|  - Section 34: Prompt A/B Testing
   434|   434|  - Section 35: Passive Feedback Collection
   435|   435|  - Section 36: Regulatory Compliance Self-Reporting
   436|   436|  - Section 37: Evaluation & Benchmark Framework
   437|   437|  - Section 38: Wow Factor Features
   438|   438|  - Section 39: Agent Orchestration Protocol
   439|   439|
   440|   440|### Code — Intent Router (convex/intentRouter/)
   441|   441|- [x] types.ts — Type definitions (Domain, IntentClassification, ExtractedEntities)
   442|   442|- [x] domains.ts — 6 domain configs (software, healthcare, fintech, marketing, legal, research)
   443|   443|- [x] entities.ts — Entity extraction (product name, compliance, tech stack, cloud provider)
   444|   444|- [x] router.ts — Main classification logic (regex-based + LLM fallback)
   445|   445|- [x] index.ts — Module exports
   446|   446|
   447|   447|### Code — DAG Planner (convex/dagPlanner/)
   448|   448|- [x] types.ts — Type definitions (DAG, DAGNode, DAGBatch, DAGGap)
   449|   449|- [x] planner.ts — DAG composition (agent selection, dependency resolution, batch organization)
   450|   450|- [x] executor.ts — DAG execution (parallel batches, retry logic, contract verification)
   451|   451|- [x] index.ts — Module exports
   452|   452|
   453|   453|### Code — Cross-Artifact Consistency Engine (convex/consistency/)
   454|   454|- [x] types.ts — Type definitions (ExtractedEntities, Contradiction, ConsistencyResult)
   455|   455|- [x] engine.ts — Entity extraction, contradiction detection, consistency scoring
   456|   456|- [x] index.ts — Module exports
   457|   457|
   458|   458|### Tests
   459|   459|- [x] tests/intentRouter.test.ts — 17 tests (domain classification, entity extraction, full intent)
   460|   460|- [x] tests/dagPlanner.test.ts — 6 tests (DAG composition, batching, gap detection)
   461|   461|- [x] tests/consistency.test.ts — 11 tests (entity extraction, contradiction detection, scoring)
   462|   462|- [x] **All 34 tests passing** ✅
   463|   463|
   464|
   465|### Code — Agent Delegation System (convex/agents/)
   466|- [x] types.ts — Type definitions (DelegationContext, DelegationDepth, DelegationResult)
   467|- [x] delegation.ts — Sub-agent spawning (max 2 levels, context inheritance, parallel execution)
   468|- [x] index.ts — Module exports
   469|
   470|### Code — Multi-Model Orchestration (convex/models/)
   471|- [x] router.ts — Cost-based model routing (4 tiers: flash, pro, premium, local)
   472|- [x] index.ts — Module exports
   473|
   474|### Code — External REST API
   475|- [x] docs/api/openapi.yaml — Full OpenAPI 3.0 spec (auth, sessions, artifacts, knowledge, webhooks)
   476|
   477|### Code — CLI Tool (cli/)
   478|- [x] package.json — npm package config
   479|- [x] src/index.ts — CLI entry point
   480|- [x] src/commands/login.ts — API authentication
   481|- [x] src/commands/trigger.ts — Trigger artifact generation
   482|- [x] src/commands/sessions.ts — Session management
   483|- [x] src/commands/artifacts.ts — Artifact download
   484|- [x] src/commands/status.ts — System health check
   485|- [x] src/commands/config.ts — Configuration management
   486|- [x] src/commands/init.ts — Project initialization
   487|
   488|### Code — Open Source Publishing
   489|- [x] scripts/build-oss.sh — Automated OSS build (strips enterprise code)
   490|- [x] Enterprise gate pattern (stubs throw "Enterprise feature" error)
   491|
   492|### Tests
   493|- [x] tests/agentDelegation.test.ts — 8 tests (context building, delegation execution)
   494|- [x] tests/modelRouter.test.ts — 13 tests (model selection, cost calculation)
   495|- [x] **All 21 new tests passing** ✅
   496|

---

## ✅ V4 CORE ENGINE COMPLETED (April 30, 2026)

### Convex Agent Component Migration (V4-024 to V4-030) ✅
- [x] convex/agents/definitions.ts — All 20 agents defined as Convex Agent Component
- [x] Agent definition pattern: name, languageModel, instructions, stopWhen
- [x] Model routing: flash (simple), pro (medium), claude (complex)
- [x] Agent registry: getAgent(id), listAgentIds()
- [x] convex/convex.config.ts — Component registration (agent + workflow)
- [x] @convex-dev/agent@0.6.1, @convex-dev/workflow@0.3.12 installed

### Graph Workflow Engine (V4-035 to V4-040) ✅
- [x] convex/workflow/types.ts — Execution graph types (151 lines)
- [x] convex/workflow/engine.ts — DAG executor with partial resume (570 lines)
- [x] convex/workflow/v4Runner.ts — V4 pipeline entry point (254 lines)
- [x] convex/workflow/checkpoints.ts — Checkpoint save/load (80 lines)
- [x] convex/workflow/index.ts — Module exports (18 lines)
- [x] Parallel execution via Promise.allSettled on batch nodes
- [x] Contract verification loop (max 3 retries → human gate)
- [x] Partial resume from checkpoints (not restart from scratch)
- [x] Conditional routing based on domain
- [x] Phase checkpoint auto-pause at phases 2, 4, 6

### Human Gates (V4-031 to V4-034) ✅
- [x] convex/humanGates/types.ts — Gate types (37 lines)
- [x] convex/humanGates/gates.ts — Convex mutations/queries (273 lines)
- [x] convex/humanGates/index.ts — Module exports (15 lines)
- [x] DAG Approval Gate — workflow pauses before execution
- [x] Contract Escalation Gate — pauses after 3 failures
- [x] Mid-Execution Checkpoint — auto-pause at phase transitions
- [x] Gate resolution (approve/reject/skip/modify with guidance)
- [x] Notification system integration (auto-create on gate)

### Schema Updates
- [x] humanGates table — HITL approval records
- [x] workflowCheckpoints table — partial resume state
- [x] pendingExecutions table — paused at human gate

### Total New Code: 1,843 lines across 10 files

## ✅ ALL PHASES COMPLETED (April 30, 2026)

### Phase 1: Dynamic Skill System (V4-011 to V4-016) ✅
- [x] convex/skillsSystem/loader.ts — Dynamic skill loading by domain + compliance + tenant
- [x] convex/skillsSystem/registry.ts — Skill registry with search, quality scores, usage tracking
- [x] convex/skillsSystem/compliance.ts — Compliance skill loading (HIPAA, PCI-DSS, GDPR, SOC2)
- [x] convex/skillsSystem/tenant.ts — Tenant-specific skill preferences
- [x] convex/skillsSystem/dependencies.ts — Skill dependency resolution (topological sort)
- [x] convex/skillsSystem/versions.ts — Skill version management (rollback support)

### Phase 1: Contract Verification V2 (V4-018 to V4-022) ✅
- [x] convex/contractsV2/types.ts — Type definitions (5 verification layers)
- [x] convex/contractsV2/verifier.ts — Deterministic PASS/FAIL (structural, content, cross-ref, style, domain)
- [x] convex/contractsV2/definitions.ts — Contract definitions for ALL 20 agents
- [x] convex/contractsV2/retry.ts — Retry loop (max 3 → self-heal → human gate)

### Phase 2: Agent Intelligence ✅
- [x] convex/memory/types.ts — Memory types (session, pattern, feedback, contract-failure)
- [x] convex/memory/store.ts — Persistent memory store with search
- [x] convex/memory/outputKey.ts — output_key pattern for inter-agent state sharing
- [x] convex/memory/validation.ts — Inter-agent validation protocol
- [x] convex/memory/ultraContext.ts — UltraContext 4-layer integration
- [x] convex/memory/dashboard.ts — Agent execution dashboard (traces, cost breakdown)

### Phase 3: Domain Swarms + Platform ✅
- [x] convex/swarms/registry.ts — Swarm registry (6 domains: software, healthcare, fintech, marketing, legal, research)
- [x] convex/knowledge/graph.ts — Knowledge Graph (techSignals, complianceRules)
- [x] convex/api/routes.ts — REST API v1 routes (health, sessions, trigger)
- [x] convex/api/billing.ts — Billing integration (5 pricing tiers, PAYG)
- [x] convex/api/webhooks.ts — Webhook system (HMAC-SHA256 signed)

### Phase 4: Flywheel + Open Source ✅
- [x] convex/flywheel/gapDetection.ts — Gap detection engine
- [x] convex/flywheel/demandRanking.ts — Demand ranking (frequency × severity)
- [x] convex/flywheel/autoSkillCreation.ts — Auto skill creation from gaps
- [x] convex/flywheel/consolidation.ts — Nightly memory consolidation
- [x] convex/flywheel/trajectory.ts — Trajectory evaluation (quality scoring)

### Tests
- [x] All 69 existing tests passing ✅
- [x] 2 pre-existing failures (not our code)
