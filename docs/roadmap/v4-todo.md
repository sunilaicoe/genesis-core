# Genesis V4 — Outstanding Work Items

> Extracted from `vision.md` on 2 March 2026.
> These are all the **incomplete** items from the Genesis V4 roadmap.
> The V3 foundation (20-agent pipeline, Ultravox, UltraContext, Convex, WebContainers, auth, dashboard) is complete and in production.
>
> **Every requirement has a unique ID (GEN4-XXX) for traceability.**

---

## Requirements Index

| ID | Phase | Category | Requirement | Status |
|----|-------|----------|-------------|--------|
| OB-001 | Pre | Onboarding | Add onboarding fields to users table | ☐ |
| OB-002 | Pre | Onboarding | Onboarding status query — getOnboardingStatus | ☐ |
| OB-003 | Pre | Onboarding | Mark onboarding complete mutation — completeOnboarding | ☐ |
| OB-004 | Pre | Onboarding | Onboarding route gate — redirect if not onboarded | ☐ |
| OB-005 | Pre | Onboarding | Onboarding page — stepper wrapper and progress dots | ☐ |
| OB-006 | Pre | Onboarding | Screen 1 — Welcome | ☐ |
| OB-007 | Pre | Onboarding | Screen 2 — The Big Idea | ☐ |
| OB-008 | Pre | Onboarding | Screen 3 — Two Modes | ☐ |
| OB-009 | Pre | Onboarding | Screen 4 — Tips for a Great Session | ☐ |
| OB-010 | Pre | Onboarding | Screen 5 — You're All Set | ☐ |
| OB-011 | Pre | Onboarding | E2E: Full onboarding flow | ☐ |
| OB-012 | Pre | Onboarding | E2E: Existing users not affected | ☐ |
| GEN4-128 | Pre | Menu System | Add `notifications` table | ☐ |
| GEN4-129 | Pre | Menu System | Add `userPreferences` table | ☐ |
| GEN4-130 | Pre | Menu System | Notifications CRUD mutations & queries | ☐ |
| GEN4-131 | Pre | Menu System | User preferences CRUD mutations & queries | ☐ |
| GEN4-132 | Pre | Menu System | Auto-create notifications on pipeline events | ☐ |
| GEN4-133 | Pre | Menu System | User workflow history query (listByUser) | ☐ |
| GEN4-134 | Pre | Menu System | Redesign header — slim top bar with menu icons | ☐ |
| GEN4-135 | Pre | Menu System | NotificationBell component (badge + dropdown) | ☐ |
| GEN4-136 | Pre | Menu System | UserMenu component (avatar + dropdown) | ☐ |
| GEN4-137 | Pre | Menu System | PreferencesModal component | ☐ |
| GEN4-138 | Pre | Menu System | WorkflowLauncher — 3 input cards redesign | ☐ |
| GEN4-139 | Pre | Menu System | RecentWorkflows component | ☐ |
| GEN4-140 | Pre | Menu System | Default preferences seed for existing users | ☐ |
| GEN4-141 | Pre | Menu System | E2E: Full menu navigation flow | ☐ |
| GEN4-142 | Pre | Menu System | E2E: Notification creation and display | ☐ |
| GEN4-143 | — | Knowledge Graph | Must-have — typed `techSignals` model with evidence, confidence, and status | ☐ |
| GEN4-144 | — | Knowledge Graph | Must-have — workflow/provider capture + KG context lineage | ☐ |
| GEN4-145 | — | Knowledge Graph | Must-have — `extractTechSignals` step before agent-09 | ☐ |
| GEN4-146 | — | Knowledge Graph | Must-have — `complianceRules` query layer + compact prompt formatter | ☐ |
| GEN4-147 | — | Knowledge Graph | Must-have — shared KG constraint block for agents 09–13 and 19 | ☐ |
| GEN4-148 | — | Knowledge Graph | Must-have — Tech Signal Review flow with overrides and open questions | ☐ |
| GEN4-149 | — | Knowledge Graph | Nice-to-have — domain/scale enrichment + downstream impact mapping | ☐ |
| GEN4-150 | — | Knowledge Graph | Nice-to-have — cloud service catalog for BOM-ready provider mappings | ☐ |
| GEN4-151 | — | Knowledge Graph | Nice-to-have — resolved stack preview + review UI polish | ☐ |
| GEN4-152 | — | Knowledge Graph | Nice-to-have — correction analytics + importance scoring | ☐ |
| GEN4-153 | — | Knowledge Graph | Future — cross-document consistency checks across artifacts | ☐ |
| GEN4-154 | — | Knowledge Graph | Future — pattern learning across projects from confirmed corrections | ☐ |
| GEN4-155 | — | Knowledge Graph | Future — admin-editable advanced KG rules + recommendation tuning | ☐ |
| GEN4-156 | — | Knowledge Graph | Future — multi-domain KG expansion beyond software-first | ☐ |
| GEN4-001 | 1 | Intent Router | Domain classification system | ☐ |
| GEN4-002 | 1 | Intent Router | Domain detection prompting (6 domains) | ☐ |
| GEN4-003 | 1 | Intent Router | Confidence scoring | ☐ |
| GEN4-004 | 1 | Intent Router | Fallback to generic swarm | ☐ |
| GEN4-005 | 1 | Intent Router | Domain correction UI (user override) | ☐ |
| GEN4-006 | 1 | Swarm Registry | Database schema for swarm configs | ☐ |
| GEN4-007 | 1 | Swarm Registry | Migrate 20 agents into Software Swarm | ☐ |
| GEN4-008 | 1 | Swarm Registry | Swarm configuration UI | ☐ |
| GEN4-009 | 1 | Swarm Registry | YAML-based swarm definitions | ☐ |
| GEN4-010 | 1 | Marketing Swarm | Market Research Agent | ☐ |
| GEN4-011 | 1 | Marketing Swarm | Audience Analysis Agent | ☐ |
| GEN4-012 | 1 | Marketing Swarm | Brand Strategy Agent | ☐ |
| GEN4-013 | 1 | Marketing Swarm | Content Strategy Agent | ☐ |
| GEN4-014 | 1 | Marketing Swarm | Campaign Planning Agent | ☐ |
| GEN4-015 | 1 | Marketing Swarm | Creative Generation Agent | ☐ |
| GEN4-016 | 1 | Marketing Swarm | Analytics & KPIs Agent | ☐ |
| GEN4-017 | 2 | almostnode | Install almostnode npm package | ☐ |
| GEN4-018 | 2 | almostnode | Service worker configuration | ☐ |
| GEN4-019 | 2 | almostnode | Cross-origin sandbox security | ☐ |
| GEN4-020 | 2 | almostnode | AlmostNodeProvider React context | ☐ |
| GEN4-021 | 2 | Sandbox Migration | Replace WebContainer with almostnode | ☐ |
| GEN4-022 | 2 | Sandbox Migration | Mockup preview (0-delay) | ☐ |
| GEN4-023 | 2 | Sandbox Migration | Code execution in browser | ☐ |
| GEN4-024 | 2 | Sandbox Migration | HMR support | ☐ |
| GEN4-025 | 2 | Performance | Lazy loading of almostnode runtime | ☐ |
| GEN4-026 | 2 | Performance | Package caching | ☐ |
| GEN4-027 | 2 | Performance | Bundle optimization (~250KB target) | ☐ |
| GEN4-028 | 2 | Hybrid Sandbox | almostnode for lightweight preview | ☐ |
| GEN4-029 | 2 | Hybrid Sandbox | Docker sandbox for heavy tasks | ☐ |
| GEN4-030 | 2 | Hybrid Sandbox | Routing logic for sandbox selection | ☐ |
| GEN4-031 | 3 | Tool Registry | Tool definition schema (Convex) | ☐ |
| GEN4-032 | 3 | Tool Registry | Tool discovery system | ☐ |
| GEN4-033 | 3 | Tool Registry | Tool permission management | ☐ |
| GEN4-034 | 3 | Tool Registry | Approval gates for dangerous tools | ☐ |
| GEN4-035 | 3 | Web Tools | Web search integration (Tavily/Serper) | ☐ |
| GEN4-036 | 3 | Web Tools | Browser automation (Playwright-style) | ☐ |
| GEN4-037 | 3 | Web Tools | Web data extraction (Firecrawl) | ☐ |
| GEN4-038 | 3 | API Tools | External API integration framework | ☐ |
| GEN4-039 | 3 | API Tools | Authentication handling (OAuth, API keys) | ☐ |
| GEN4-040 | 3 | API Tools | Rate limiting per tool | ☐ |
| GEN4-041 | 3 | Code Tools | Code generation tool | ☐ |
| GEN4-042 | 3 | Code Tools | Code execution tool (almostnode) | ☐ |
| GEN4-043 | 3 | Legal Tools | Legal database search (Westlaw/LexisNexis) | ☐ |
| GEN4-044 | 3 | Legal Tools | Clause analysis tool | ☐ |
| GEN4-045 | 3 | Data Tools | Dataset analysis tool | ☐ |
| GEN4-046 | 3 | Data Tools | Insight generation tool | ☐ |
| GEN4-047 | 3 | Data Tools | Visualization generation tool | ☐ |
| GEN4-048 | 4 | Execution Engine | Decision-making logic (LLM-driven) | ☐ |
| GEN4-049 | 4 | Execution Engine | Action planning | ☐ |
| GEN4-050 | 4 | Execution Engine | Execution context management | ☐ |
| GEN4-051 | 4 | Execution Engine | Max step limit (infinite loop prevention) | ☐ |
| GEN4-052 | 4 | Orchestration | Parallel execution with dependency mgmt | ☐ |
| GEN4-053 | 4 | Orchestration | Conflict resolution between agents | ☐ |
| GEN4-054 | 4 | Orchestration | Dynamic agent spawning | ☐ |
| GEN4-055 | 4 | Memory | Short-term context (per-session) | ☐ |
| GEN4-056 | 4 | Memory | Long-term memory (cross-session) | ☐ |
| GEN4-057 | 4 | Memory | Knowledge retrieval for agents | ☐ |
| GEN4-058 | 4 | Monitoring | Agent decision logs | ☐ |
| GEN4-059 | 4 | Monitoring | Execution traces | ☐ |
| GEN4-060 | 4 | Monitoring | Performance metrics dashboard | ☐ |
| GEN4-061 | 4 | Mid-Execution | Pause/resume workflow | ☐ |
| GEN4-062 | 4 | Mid-Execution | Skip current agent | ☐ |
| GEN4-063 | 4 | Mid-Execution | Add context mid-execution | ☐ |
| GEN4-064 | 4 | Mid-Execution | Human checkpoints (auto-pause) | ☐ |
| GEN4-065 | 5 | Legal Swarm | Intake Agent | ☐ |
| GEN4-066 | 5 | Legal Swarm | Legal Research Agent | ☐ |
| GEN4-067 | 5 | Legal Swarm | Document Analysis Agent | ☐ |
| GEN4-068 | 5 | Legal Swarm | Compliance Check Agent | ☐ |
| GEN4-069 | 5 | Legal Swarm | Contract Drafting Agent | ☐ |
| GEN4-070 | 5 | Legal Swarm | Risk Assessment Agent | ☐ |
| GEN4-071 | 5 | Legal Swarm | Recommendation Agent | ☐ |
| GEN4-072 | 5 | Research Swarm | Query Planning Agent | ☐ |
| GEN4-073 | 5 | Research Swarm | Search Agent | ☐ |
| GEN4-074 | 5 | Research Swarm | Analysis Agent | ☐ |
| GEN4-075 | 5 | Research Swarm | Synthesis Agent | ☐ |
| GEN4-076 | 5 | Research Swarm | Report Writing Agent | ☐ |
| GEN4-077 | 5 | Research Swarm | Citation Agent | ☐ |
| GEN4-078 | 5 | Finance Swarm | Financial analysis agents | ☐ |
| GEN4-079 | 5 | Finance Swarm | Forecasting agents | ☐ |
| GEN4-080 | 5 | Finance Swarm | Risk assessment agents | ☐ |
| GEN4-081 | 5 | Swarm Builder | Visual swarm designer UI | ☐ |
| GEN4-082 | 5 | Swarm Builder | Agent template library | ☐ |
| GEN4-083 | 5 | Swarm Builder | Custom tool integration | ☐ |
| GEN4-084 | 5 | Swarm Builder | Drag-and-drop dependency management | ☐ |
| GEN4-085 | 6 | Resilience | Tool timeout configuration (per-tool) | ☐ |
| GEN4-086 | 6 | Resilience | Retry logic with exponential backoff | ☐ |
| GEN4-087 | 6 | Resilience | Circuit breaker pattern (per-tool) | ☐ |
| GEN4-088 | 6 | Resilience | LLM provider fallbacks | ☐ |
| GEN4-089 | 6 | Resilience | Execution state persistence & recovery | ☐ |
| GEN4-090 | 6 | Cost | Cost tracking per agent/workflow | ☐ |
| GEN4-091 | 6 | Cost | Budget limits per workflow | ☐ |
| GEN4-092 | 6 | Cost | Model selection by task complexity | ☐ |
| GEN4-093 | 6 | Cost | Cost analytics dashboard | ☐ |
| GEN4-094 | 6 | Scalability | Redis clustering for coordination | ☐ |
| GEN4-095 | 6 | Scalability | Worker scaling | ☐ |
| GEN4-096 | 6 | Scalability | Database optimization | ☐ |
| GEN4-097 | 6 | Security | Sandboxed execution for all tools | ☐ |
| GEN4-098 | 6 | Security | API key management & rotation | ☐ |
| GEN4-099 | 6 | Security | Audit logging | ☐ |
| GEN4-100 | 6 | QA | Tool output validation (per-tool) | ☐ |
| GEN4-101 | 6 | QA | Cross-agent consistency checks | ☐ |
| GEN4-102 | 6 | QA | Feedback collection per artifact | ☐ |
| GEN4-103 | 6 | Multi-Session | Session history & workflow linking | ☐ |
| GEN4-104 | 6 | Multi-Session | Follow-up request processing | ☐ |
| GEN4-105 | 6 | Multi-Session | Context window management | ☐ |
| GEN4-106 | 6 | Testing | Unit tests (intent router, queue, deps) | ☐ |
| GEN4-107 | 6 | Testing | Integration tests (swarm execution) | ☐ |
| GEN4-108 | 6 | Testing | E2E tests (voice-to-artifacts) | ☐ |
| GEN4-109 | 6 | Analytics | Domain usage metrics dashboard | ☐ |
| GEN4-110 | 6 | Analytics | Agent performance stats | ☐ |
| GEN4-111 | 6 | Analytics | Cost analytics (domain/provider/model) | ☐ |
| GEN4-112 | 6 | Docs | API documentation | ☐ |
| GEN4-113 | 6 | Docs | User guides | ☐ |
| GEN4-114 | 6 | Docs | Developer tutorials | ☐ |
| GEN4-115 | — | DB Schema | New tables for V4 (12 tables) | ☐ |
| GEN4-116 | — | Env Config | New environment variables | ☐ |
| GEN4-117 | — | Migration | Tag existing workflows as software | ☐ |
| GEN4-118 | — | Migration | Migrate agent configs to Swarm format | ☐ |
| GEN4-119 | — | Migration | Feature flags for gradual rollout | ☐ |
| GEN4-120 | — | Migration | Backward compatibility (no breaking changes) | ☐ |
| GEN4-121 | — | Performance | Sandbox startup: 0s (from 2-5s) | ☐ |
| GEN4-122 | — | Performance | Pipeline: 3-5 min (from 5.5 min) | ☐ |
| GEN4-123 | — | Performance | Tool execution: <5s latency | ☐ |
| GEN4-124 | — | Performance | Bundle size: ~500KB (from ~2MB) | ☐ |
| GEN4-125 | — | Performance | Support 5+ domains | ☐ |
| GEN4-126 | — | Performance | 99.9% uptime | ☐ |
| GEN4-127 | — | Performance | <$10 avg cost per workflow | ☐ |

**Total: 168 uniquely numbered requirements**

---

## Pre-Phase: User Onboarding (Immediate)
**Goal**: 5-screen mandatory onboarding for first-time users

> **Convex batch**: `3-4-onboarding` — seed with `node scripts/seed-onboarding.mjs`
> **View live**: `/roadmap?batch=3-4-onboarding`

**Tone**: Informal but corporate-appropriate. No jargon, no fluff. Friendly and concise.

### Schema
- [ ] **OB-001**: Add `hasCompletedOnboarding` (optional boolean) and `onboardingCompletedAt` (optional number) to users table

### Backend
- [ ] **OB-002**: Onboarding status query — `getOnboardingStatus({ userId })` → `{ hasCompleted, completedAt? }`
- [ ] **OB-003**: Mark onboarding complete mutation — `completeOnboarding({ userId })` → sets fields, idempotent

### Frontend
- [ ] **OB-004**: Onboarding route gate — redirect to `/onboarding` if `hasCompletedOnboarding !== true`, exclude `/login`, `/api`, `/onboarding`
- [ ] **OB-005**: Onboarding page — stepper wrapper, 5 progress dots, Framer Motion slide transitions, no skip/back
- [ ] **OB-006**: Screen 1 — **Welcome** — "Welcome to Genesis, {name}!" + "Show Me" CTA
- [ ] **OB-007**: Screen 2 — **The Big Idea** — 3-panel visual (You Talk → AI Listens → Docs Ready), one paragraph
- [ ] **OB-008**: Screen 3 — **Two Modes** — Split-panel: Focus Mode (conversation) / Workspace Mode (artifacts)
- [ ] **OB-009**: Screen 4 — **Tips for a Great Session** — 4 tip cards with icons + pro tip
- [ ] **OB-010**: Screen 5 — **You're All Set** — Checkmark animation + "Start My First Project" → calls mutation → redirects to `/landing`

### QA
- [ ] **OB-011**: E2E: Full onboarding flow — new user first login through all 5 screens to `/landing`
- [ ] **OB-012**: E2E: Existing users not affected — migration script sets `hasCompletedOnboarding = true` for pre-existing users

**Deliverables:**
- 5-screen sequential onboarding (no skip, no back)
- Onboarding tracked on user profile (`hasCompletedOnboarding`)
- Existing users grandfathered in (migration script)
- 12 requirements, 38 test cases

---

## Pre-Phase: UX Foundation (Immediate)
**Goal**: User menu system, preferences, and notifications — Option C hybrid layout

> **Convex batch**: `3-3-menu-system` — seed with `node scripts/seed-menu-system.mjs`
> **View live**: `/roadmap?batch=3-3-menu-system`

### Schema
- [ ] **GEN4-128 / MS-001**: Add `notifications` table (type, title, message, workflowId, read, indexes)
- [ ] **GEN4-129 / MS-002**: Add `userPreferences` table (language, voice, domain, autoGenerate, emailNotifications, preferredInputMode)

### Backend
- [ ] **GEN4-130 / MS-003**: Notifications CRUD (listForUser, countUnread, create, markRead, markAllRead, deleteOld)
- [ ] **GEN4-131 / MS-004**: User preferences CRUD (get, getOrDefault, upsert, reset)
- [ ] **GEN4-132 / MS-005**: Auto-create notifications on pipeline events (complete, error, shared)
- [ ] **GEN4-133 / MS-006**: User workflow history query (listByUser with artifactCount, duration, inputType)

### Frontend
- [ ] **GEN4-134 / MS-007**: Redesign header — slim top bar: [Logo] — [Progress] — [🔔] — [⚙️] — [👤]
- [ ] **GEN4-135 / MS-008**: NotificationBell component (bell icon, badge count, dropdown panel, real-time via Convex)
- [ ] **GEN4-136 / MS-009**: UserMenu component (avatar + dropdown: My Workflows, Preferences, Admin links, Sign Out)
- [ ] **GEN4-137 / MS-010**: PreferencesModal component (language, voice, domain, auto-generate, email notifications)
- [ ] **GEN4-138 / MS-011**: WorkflowLauncher — 3 input cards redesign (Voice / Document / Text) with preferred mode highlight
- [ ] **GEN4-139 / MS-012**: RecentWorkflows component (past sessions list with status, resume, retry)

### Seed Data
- [ ] **GEN4-140 / MS-013**: Default preferences seed for existing users

### QA
- [ ] **GEN4-141 / MS-014**: E2E: Full menu navigation flow (header → menus → preferences → launcher)
- [ ] **GEN4-142 / MS-015**: E2E: Notification creation and display (pipeline events → bell → navigate)

**Deliverables:**
- Slim header with notification bell, settings gear, user avatar
- Notification system (auto-created on pipeline complete/error)
- User preferences (language, voice, domain, notification prefs)
- Home page with workflow launcher cards + recent workflows
- 15 requirements, 62 test cases

---

## Phase 1: Foundation (Weeks 1-3)
**Goal**: Intent Router + Domain Configuration

### 1.1 Intent Router Agent
- [ ] **GEN4-001**: Create domain classification system
- [ ] **GEN4-002**: Train/prompt for domain detection (software, marketing, legal, research, healthcare, finance)
- [ ] **GEN4-003**: Confidence scoring
- [ ] **GEN4-004**: Fallback to generic swarm
- [ ] **GEN4-005**: Domain correction UI (user can override detected domain)

```typescript
// Target: convex/agents/intentRouter.ts
// Classifies user input → { domain, problemType, confidence, recommendedSwarm }
```

### 1.2 Swarm Registry
- [ ] **GEN4-006**: Database schema for swarm configs (`swarms` table)
- [ ] **GEN4-007**: Migrate current 20 agents into a "Software Swarm" config
- [ ] **GEN4-008**: Swarm configuration UI
- [ ] **GEN4-009**: YAML-based swarm definitions

### 1.3 Basic Marketing Swarm (5-7 agents)
- [ ] **GEN4-010**: Market Research Agent (tools: web-search, competitor-analysis)
- [ ] **GEN4-011**: Audience Analysis Agent (tools: data-analysis, web-search)
- [ ] **GEN4-012**: Brand Strategy Agent
- [ ] **GEN4-013**: Content Strategy Agent
- [ ] **GEN4-014**: Campaign Planning Agent
- [ ] **GEN4-015**: Creative Generation Agent
- [ ] **GEN4-016**: Analytics & KPIs Agent

**Deliverables:**
- Intent classification working (GEN4-001 → GEN4-005)
- Software Swarm migrated (GEN4-006, GEN4-007)
- Basic Marketing Swarm functional (GEN4-010 → GEN4-016)
- Domain selection UI (GEN4-005, GEN4-008)

---

## Phase 2: almostnode Integration (Weeks 3-5)
**Goal**: Replace WebContainers with almostnode for instant preview

### 2.1 almostnode Setup
- [ ] **GEN4-017**: Install almostnode npm package
- [ ] **GEN4-018**: Service worker configuration
- [ ] **GEN4-019**: Cross-origin sandbox security setup
- [ ] **GEN4-020**: `AlmostNodeProvider` React context

### 2.2 Sandbox Migration
- [ ] **GEN4-021**: Replace `lib/webcontainer.ts` with almostnode equivalent
- [ ] **GEN4-022**: Mockup preview integration (0-delay)
- [ ] **GEN4-023**: Code execution in browser
- [ ] **GEN4-024**: HMR support

### 2.3 Performance Optimization
- [ ] **GEN4-025**: Lazy loading of almostnode runtime
- [ ] **GEN4-026**: Package caching
- [ ] **GEN4-027**: Bundle optimization (~250KB target vs current ~2MB WebContainers)

### 2.4 Hybrid Sandbox Strategy
- [ ] **GEN4-028**: almostnode for lightweight preview (mockups, code preview)
- [ ] **GEN4-029**: Docker sandbox for heavy tasks (native modules, secure isolation)
- [ ] **GEN4-030**: Routing logic to pick the right sandbox per task

**Deliverables:**
- almostnode sandbox working (GEN4-017 → GEN4-020)
- 0-delay mockup preview (GEN4-022)
- Code execution in browser (GEN4-023)
- WebContainers deprecated (GEN4-021)

---

## Phase 3: Tool System (Weeks 5-8)
**Goal**: Agent Tools + Browser Automation

### 3.1 Tool Registry
- [ ] **GEN4-031**: Tool definition schema (`tools` table in Convex)
- [ ] **GEN4-032**: Tool discovery system
- [ ] **GEN4-033**: Tool permission management
- [ ] **GEN4-034**: Approval gates for dangerous tools (browser-automation, api-integration, code-execution)

### 3.2 Web Tools
- [ ] **GEN4-035**: Web search integration (Tavily / Serper)
- [ ] **GEN4-036**: Browser automation (Playwright-style)
- [ ] **GEN4-037**: Web data extraction (Firecrawl)

### 3.3 API Tools
- [ ] **GEN4-038**: External API integration framework
- [ ] **GEN4-039**: Authentication handling (OAuth, API keys)
- [ ] **GEN4-040**: Rate limiting per tool

### 3.4 Code Tools
- [ ] **GEN4-041**: Code generation tool
- [ ] **GEN4-042**: Code execution tool (almostnode sandbox)

### 3.5 Legal Tools (if Legal Swarm ready)
- [ ] **GEN4-043**: Legal database search (Westlaw / LexisNexis)
- [ ] **GEN4-044**: Clause analysis tool

### 3.6 Data Analysis Tools
- [ ] **GEN4-045**: Dataset analysis tool
- [ ] **GEN4-046**: Insight generation tool
- [ ] **GEN4-047**: Visualization generation tool

**Deliverables:**
- Tool registry functional (GEN4-031 → GEN4-034)
- Web search working (GEN4-035)
- Browser automation demo (GEN4-036)
- API integrations ready (GEN4-038 → GEN4-040)

---

## Phase 4: Autonomous Execution (Weeks 8-12)
**Goal**: Replace Linear Pipeline with Autonomous Loop

### 4.1 Execution Engine
- [ ] **GEN4-048**: Decision-making logic (LLM decides next agent/tool)
- [ ] **GEN4-049**: Action planning
- [ ] **GEN4-050**: Execution context management
- [ ] **GEN4-051**: Max step limit (prevent infinite loops)

```typescript
// Target: convex/autonomous/executionEngine.ts
// Autonomous loop: decide → execute → update context → repeat until done
```

### 4.2 Agent Orchestration
- [ ] **GEN4-052**: Parallel execution with dependency management
- [ ] **GEN4-053**: Conflict resolution between agents
- [ ] **GEN4-054**: Dynamic agent spawning based on needs

### 4.3 Memory System
- [ ] **GEN4-055**: Short-term context (per-session)
- [ ] **GEN4-056**: Long-term memory (cross-session knowledge)
- [ ] **GEN4-057**: Knowledge retrieval for agents

### 4.4 Monitoring & Observability
- [ ] **GEN4-058**: Agent decision logs
- [ ] **GEN4-059**: Execution traces
- [ ] **GEN4-060**: Performance metrics dashboard

### 4.5 Mid-Execution Controls
- [ ] **GEN4-061**: Pause/resume workflow
- [ ] **GEN4-062**: Skip current agent
- [ ] **GEN4-063**: Add context mid-execution
- [ ] **GEN4-064**: Human checkpoints (auto-pause at key phases)

**Deliverables:**
- Autonomous loop functional (GEN4-048 → GEN4-051)
- Agents decide next actions (GEN4-048)
- Parallel execution working (GEN4-052)
- Monitoring dashboard (GEN4-058 → GEN4-060)

---

## Phase 5: Advanced Swarms (Weeks 12-16)
**Goal**: Legal, Research, Finance Swarms + Custom Builder

### 5.1 Legal Swarm (7 agents)
- [ ] **GEN4-065**: Intake Agent
- [ ] **GEN4-066**: Legal Research Agent (tools: legal-research, web-search)
- [ ] **GEN4-067**: Document Analysis Agent (tools: clause-analysis)
- [ ] **GEN4-068**: Compliance Check Agent (tools: compliance-database)
- [ ] **GEN4-069**: Contract Drafting Agent
- [ ] **GEN4-070**: Risk Assessment Agent
- [ ] **GEN4-071**: Recommendation Agent

### 5.2 Research Swarm (6 agents)
- [ ] **GEN4-072**: Query Planning Agent
- [ ] **GEN4-073**: Search Agent (tools: web-search, academic-search)
- [ ] **GEN4-074**: Analysis Agent (tools: data-analysis)
- [ ] **GEN4-075**: Synthesis Agent
- [ ] **GEN4-076**: Report Writing Agent
- [ ] **GEN4-077**: Citation Agent

### 5.3 Finance Swarm
- [ ] **GEN4-078**: Financial analysis agents
- [ ] **GEN4-079**: Forecasting agents
- [ ] **GEN4-080**: Risk assessment agents

### 5.4 Custom Swarm Builder
- [ ] **GEN4-081**: Visual swarm designer UI
- [ ] **GEN4-082**: Agent template library
- [ ] **GEN4-083**: Custom tool integration
- [ ] **GEN4-084**: Drag-and-drop dependency management

**Deliverables:**
- Legal Swarm production-ready (GEN4-065 → GEN4-071)
- Research Swarm functional (GEN4-072 → GEN4-077)
- Finance Swarm beta (GEN4-078 → GEN4-080)
- Swarm builder UI (GEN4-081 → GEN4-084)

---

## Phase 6: Production Hardening (Weeks 16-20)
**Goal**: Enterprise-ready platform

### 6.1 Error Handling & Resilience
- [ ] **GEN4-085**: Tool timeout configuration (per-tool)
- [ ] **GEN4-086**: Retry logic with exponential backoff
- [ ] **GEN4-087**: Circuit breaker pattern (per-tool breakers)
- [ ] **GEN4-088**: LLM provider fallbacks (OpenRouter → Anthropic → OpenAI)
- [ ] **GEN4-089**: Execution state persistence & checkpoint recovery

### 6.2 Cost Management
- [ ] **GEN4-090**: Cost tracking per agent/workflow (`costTracking` table)
- [ ] **GEN4-091**: Budget limits per workflow (trial: $2, default: $10, enterprise: $50)
- [ ] **GEN4-092**: Cost optimization — model selection by task complexity
- [ ] **GEN4-093**: Cost analytics dashboard (by domain, provider, model)

### 6.3 Scalability
- [ ] **GEN4-094**: Redis clustering for autonomous execution coordination
- [ ] **GEN4-095**: Worker scaling
- [ ] **GEN4-096**: Database optimization

### 6.4 Security
- [ ] **GEN4-097**: Sandboxed execution for all tools
- [ ] **GEN4-098**: API key management & rotation
- [ ] **GEN4-099**: Audit logging

### 6.5 Quality Assurance
- [ ] **GEN4-100**: Tool output validation (per-tool validators)
- [ ] **GEN4-101**: Cross-agent consistency checks (product name, feature alignment)
- [ ] **GEN4-102**: Feedback collection per artifact (1-5 rating)

### 6.6 Multi-Session Context
- [ ] **GEN4-103**: Session history & workflow linking (follow-up, continuation, derived)
- [ ] **GEN4-104**: Follow-up request processing (reuse artifacts or generate new)
- [ ] **GEN4-105**: Context window management (compression for long sessions)

### 6.7 Testing Suite
- [ ] **GEN4-106**: Unit tests (intent router, queue processing, dependency order)
- [ ] **GEN4-107**: Integration tests (full swarm execution, artifact generation)
- [ ] **GEN4-108**: E2E tests (voice-to-artifacts flow)

### 6.8 Analytics & Monitoring
- [ ] **GEN4-109**: Domain usage metrics dashboard
- [ ] **GEN4-110**: Agent performance stats (avg duration, success rate, tokens)
- [ ] **GEN4-111**: Cost analytics (by domain, provider, model)

### 6.9 Documentation
- [ ] **GEN4-112**: API documentation
- [ ] **GEN4-113**: User guides
- [ ] **GEN4-114**: Developer tutorials

**Deliverables:**
- Security audit passed (GEN4-097 → GEN4-099)
- Load testing complete (GEN4-094 → GEN4-096)
- Documentation published (GEN4-112 → GEN4-114)
- Enterprise features ready

---

## Cross-Cutting Requirements

### Database Schema (GEN4-115)
All new tables needed for V4 (none exist yet):

| Table | Purpose | Related Reqs |
|-------|---------|-------------|
| `domains` | Domain definitions | GEN4-001, GEN4-006 |
| `swarms` | Swarm configurations per domain | GEN4-006, GEN4-007 |
| `tools` | Tool registry | GEN4-031 |
| `executionPlans` | Autonomous execution plans | GEN4-048, GEN4-049 |
| `toolExecutions` | Tool execution logs | GEN4-058 |
| `checkpoints` | Execution state persistence | GEN4-089 |
| `toolApprovals` | Approval gates for dangerous tools | GEN4-034 |
| `workflowLinks` | Cross-session workflow linking | GEN4-103 |
| `domainAnalytics` | Domain usage tracking | GEN4-109 |
| `agentPerformance` | Agent performance metrics | GEN4-110 |
| `costTracking` | Per-agent cost tracking | GEN4-090 |
| `artifactFeedback` | User feedback on artifacts | GEN4-102 |

### Environment Variables (GEN4-116)
New env vars needed (beyond current V3 setup):

```bash
# Tools APIs
TAVILY_API_KEY=           # Web search (GEN4-035)
SERP_API_KEY=             # Search (GEN4-035)
FIRECRAWL_API_KEY=        # Web scraping (GEN4-037)

# Legal (Optional)
WESTLAW_API_KEY=          # (GEN4-043)
LEXISNEXIS_API_KEY=       # (GEN4-043)

# LLM Fallbacks
ANTHROPIC_API_KEY=        # (GEN4-088)
OPENAI_API_KEY=           # (GEN4-088)

# Redis (autonomous execution)
REDIS_URL=redis://localhost:6379  # (GEN4-094)

# Docker (server-side sandboxes)
DOCKER_REGISTRY=          # (GEN4-029)
SANDBOX_IMAGE=genesis-sandbox:latest  # (GEN4-029)

# almostnode
NEXT_PUBLIC_ALMOSTNODE_SANDBOX_URL=  # (GEN4-019)

# Feature Flags (GEN4-119)
ENABLE_INTENT_ROUTER=false
ENABLE_ALMOSTNODE=false
ENABLE_TOOLS=false
ENABLE_WEB_SEARCH=false
ENABLE_BROWSER=false
ENABLE_AUTONOMOUS=false
ENABLE_MARKETING=false
ENABLE_LEGAL=false
ENABLE_RESEARCH=false
```

### Migration (GEN4-117 → GEN4-120)
- [ ] **GEN4-117**: Tag existing workflows as `domain: 'software'`
- [ ] **GEN4-118**: Migrate agent configs to Software Swarm format
- [ ] **GEN4-119**: Feature flags for gradual rollout (each phase behind a flag)
- [ ] **GEN4-120**: Backward compatibility (no breaking changes to existing API)

---

## Knowledge Graph Backlog (Priority-Tracked)

**Goal**: Make Knowledge Graph work traceable in the roadmap using the approved priority split: must-have, nice-to-have, future.

> Source plan: `roadmap/knowledge-graph-architecture-plan.md`
> Scope: signal extraction, constraint injection, review/correction flow, and downstream KG traceability.

### Must-Have
- [ ] **GEN4-143**: Add a typed `techSignals` model that captures facts vs inferences, evidence source, confidence, and review status
- [ ] **GEN4-144**: Add workflow-level cloud provider capture, account-level default provider, and `techSignalsContextId` lineage for shared KG context
- [ ] **GEN4-145**: Run `extractTechSignals` after PRD generation and before `agent-09-techArchitecture` so architecture sees the full signal set
- [ ] **GEN4-146**: Add a queryable `complianceRules` layer plus compact prompt formatting for decision-ready constraint blocks
- [ ] **GEN4-147**: Share a versioned KG constraint block with agents 09–13 and 19 so downstream artifacts use the same provider/compliance context
- [ ] **GEN4-148**: Add a Tech Signal Review flow so users can confirm overrides, resolve open questions, and keep corrections traceable

### Nice-to-Have
- [ ] **GEN4-149**: Add domain + scale enrichment helpers and downstream impact mapping to improve architecture guidance
- [ ] **GEN4-150**: Add a cloud service catalog for BOM-ready provider mappings, SKUs, and pricing references
- [ ] **GEN4-151**: Add resolved stack preview and review UI polish so users can validate the mapped stack before generation
- [ ] **GEN4-152**: Track correction analytics and importance scoring to improve signal quality over time

### Future
- [ ] **GEN4-153**: Add cross-document consistency checks across PRD, BRD, requirements, and downstream technical artifacts
- [ ] **GEN4-154**: Learn from confirmed corrections across projects to refine future KG defaults and pattern detection
- [ ] **GEN4-155**: Add admin-editable advanced KG rules and recommendation tuning without code deploys
- [ ] **GEN4-156**: Expand the KG beyond software-first flows into additional Genesis domains

**Deliverables:**
- Explicit KG backlog traceability in the roadmap
- Clear must-have / nice-to-have / future split for planning
- Unique `GEN4` IDs that map roadmap work back to the KG plan

---

## Performance Targets (GEN4-121 → GEN4-127)

| ID | Metric | Current (V3) | Target (V4) |
|----|--------|-------------|-------------|
| GEN4-121 | Sandbox Startup | 2-5s (WebContainers) | 0s (almostnode) |
| GEN4-122 | Agent Pipeline | 5.5 min (20 agents) | 3-5 min (parallel) |
| GEN4-123 | Tool Execution | N/A | <5s |
| GEN4-124 | Bundle Size | ~2MB | ~500KB |
| GEN4-125 | Supported Domains | 1 (software) | 5+ |
| GEN4-126 | Uptime | — | 99.9% (circuit breakers) |
| GEN4-127 | Avg Cost/Workflow | — | <$10 |

---

## Quick Stats

| Category | Count |
|----------|-------|
| Pre-Phase (Onboarding) | 12 requirements |
| Pre-Phase (Menu System) | 15 requirements |
| Phase 1 (Foundation) | 16 requirements |
| Phase 2 (almostnode) | 14 requirements |
| Phase 3 (Tool System) | 17 requirements |
| Phase 4 (Autonomous) | 17 requirements |
| Phase 5 (Swarms) | 20 requirements |
| Phase 6 (Hardening) | 30 requirements |
| Knowledge Graph Backlog | 14 requirements |
| Cross-Cutting | 13 requirements |
| **Total** | **168 requirements** |

---

*Full technical details, code samples, and architecture diagrams are in `vision.md`.*
*Each GEN4-XXX ID is unique and can be referenced in commits, PRs, and issue trackers.*
