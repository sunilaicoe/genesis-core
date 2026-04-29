# Genesis Autonomous AI Platform - Comprehensive Roadmap

## Executive Summary

This roadmap outlines the evolution of Genesis from a **software product documentation generator** to a **universal autonomous AI agent platform** capable of handling any domain (marketing, legal, research, healthcare, finance, etc.) through dynamic agent swarms, autonomous execution loops, and browser-based code execution.

**Key Integrations:**
- **Suna-inspired Architecture**: Dynamic agent swarms, autonomous decision-making, tool integration
- **almostnode Integration**: Browser-based Node.js runtime for instant mockup/code preview (10x faster than WebContainers)
- **Current Genesis Foundation**: 20-agent pipeline, UltraContext, Convex backend

---

## Table of Contents

1. [Current State Analysis](#1-current-state-analysis)
2. [Vision: Universal Autonomous Platform](#2-vision-universal-autonomous-platform)
3. [Architecture Overview](#3-architecture-overview)
4. [Key Components](#4-key-components)
5. [Integration: Suna + almostnode + Genesis](#5-integration-suna--almostnode--genesis)
6. [Implementation Phases](#6-implementation-phases)
7. [Configuration Guide](#7-configuration-guide)
8. [Technical Specifications](#8-technical-specifications)
9. [Domain-Specific Swarms](#9-domain-specific-swarms)
10. [Migration Strategy](#10-migration-strategy)

---

## 1. Current State Analysis

### Genesis V3 (Current)

**Architecture:**
```
User Voice Input
    ↓
Ultravox (Llama 3.3 70B) → Transcript
    ↓
20-Agent Linear Pipeline (Convex)
    - Vision → Use Cases → Personas → BRD → UI Flows → ... → Implementation Plan
    ↓
20 Static Artifacts (Markdown/XML/HTML)
    ↓
WebContainer Sandbox (2-5s startup)
```

**Limitations:**
- ❌ Fixed 20 agents (software only)
- ❌ Linear pipeline (no autonomy)
- ❌ Document generation only (no actions)
- ❌ Slow sandbox startup (WebContainers: 2-5s)
- ❌ No tool integration (browser, search, APIs)
- ❌ Single domain (software development)

**Strengths to Preserve:**
- ✅ Voice-driven interface (Ultravox)
- ✅ UltraContext for state management
- ✅ Convex real-time backend
- ✅ 5-minute conversation → comprehensive output

---

## 2. Vision: Universal Autonomous Platform

### Genesis V4: Autonomous Agent Platform

**New Architecture:**
```
User Input (Voice/Text)
    ↓
Intent Router Agent (Domain Classification)
    ↓
Dynamic Agent Swarm Selection
    - Software Swarm (20 agents)
    - Marketing Swarm (15 agents)
    - Legal Swarm (12 agents)
    - Research Swarm (18 agents)
    - [Custom Swarms...]
    ↓
Autonomous Execution Loop
    - Agents decide next actions
    - Tool usage (browser, search, APIs, code)
    - Parallel execution with dependency management
    ↓
Dynamic Artifacts (Domain-specific)
    - Documents, Code, Data, Analysis, etc.
    ↓
almostnode Sandbox (Instant startup)
    - Browser-based Node.js runtime
    - Live preview & hot reload
    - 10x faster than WebContainers
```

**Key Capabilities:**
1. **Domain Agnostic**: Works for any field (marketing, law, research, healthcare)
2. **Autonomous Decision Making**: Agents decide what to do next, not fixed pipeline
3. **Tool Integration**: Browser automation, web search, API calls, file operations
4. **Dynamic Agent Swarms**: Configure agents per domain
5. **Instant Preview**: almostnode for 0-delay code/mockup preview
6. **Action-Oriented**: Not just documents—agents perform tasks

---

## 3. Architecture Overview

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          GENESIS PLATFORM                                    │
│                    (Universal Autonomous AI System)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────┐ │
│  │   USER INTERFACE     │     │   INTENT ROUTER      │     │  SWARM       │ │
│  │                      │     │   (Domain Detection) │     │  REGISTRY    │ │
│  │  • Voice (Ultravox)  │────▶│                      │────▶│              │ │
│  │  • Chat Interface    │     │  Classifies input:   │     │  • Software  │ │
│  │  • Artifact Viewer   │     │  - Domain            │     │  • Marketing │ │
│  │                      │     │  - Problem Type      │     │  • Legal     │ │
│  └──────────────────────┘     │  - Confidence        │     │  • Research  │ │
│                               └──────────────────────┘     │  • Custom    │ │
│                                                            └──────────────┘ │
│                                      │                                       │
│                                      ▼                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                    AUTONOMOUS EXECUTION ENGINE                        │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │   │
│  │  │   Planner    │  │   Executor   │  │    Tools     │  │  Context  │ │   │
│  │  │   Agent      │  │   Agents     │  │   Registry   │  │  Manager  │ │   │
│  │  │              │  │              │  │              │  │           │ │   │
│  │  │ Creates plan │  │ Execute      │  │ • Browser    │  │ • Memory  │ │   │
│  │  │ of actions   │  │ actions      │  │ • Search     │  │ • State   │ │   │
│  │  │              │  │              │  │ • APIs       │  │ • History │ │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └───────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                      │                                       │
│                                      ▼                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                      SANDBOX LAYER                                    │   │
│  │  ┌──────────────────┐            ┌──────────────────┐               │   │
│  │  │   almostnode     │            │   Docker Sandbox │               │   │
│  │  │   (Browser)      │            │   (Server)       │               │   │
│  │  │                  │            │                  │               │   │
│  │  │ • Instant start  │            │ • Full isolation │               │   │
│  │  │ • Code preview   │            │ • Heavy tasks    │               │   │
│  │  │ • HMR support    │            │ • Native modules │               │   │
│  │  └──────────────────┘            └──────────────────┘               │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                      │                                       │
│                                      ▼                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                    BACKEND INFRASTRUCTURE                             │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │   │
│  │  │   Convex     │  │   Redis      │  │   UltraContext│  │  LLM API  │ │   │
│  │  │   (DB+Queue) │  │   (Cache)    │  │   (State)    │  │  (Router) │ │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └───────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Key Components

### 4.1 Intent Router Agent

**Purpose**: First point of contact—analyzes user input and routes to appropriate domain swarm.

**Implementation:**
```typescript
// convex/agents/intentRouter.ts
export const analyzeIntent = action({
  args: {
    transcript: v.string(),
    contextId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const prompt = `
      Analyze this user request and classify:
      1. Domain (software, marketing, legal, research, healthcare, finance, etc.)
      2. Problem Type (strategy, analysis, documentation, research, implementation)
      3. Key entities (product name, target audience, constraints)
      4. Required artifacts (what outputs does user need?)
      
      User Request: """${args.transcript}"""
      
      Return JSON:
      {
        "domain": "string",
        "problemType": "string", 
        "confidence": 0-1,
        "entities": {},
        "recommendedSwarm": "string",
        "requiredArtifacts": ["string"]
      }
    `;
    
    const result = await callOpenRouter(prompt, systemPrompt);
    return JSON.parse(result);
  },
});
```

**Example Classifications:**
| User Input | Domain | Problem Type | Swarm |
|-----------|--------|--------------|-------|
| "Build me a fitness tracking app" | software | product-development | software-swarm |
| "Create marketing strategy for my SaaS" | marketing | strategy | marketing-swarm |
| "Review this contract for IP issues" | legal | analysis | legal-swarm |
| "Research AI trends in healthcare" | research | trend-analysis | research-swarm |
| "Generate financial forecast Q1-Q4" | finance | analysis | finance-swarm |

### 4.2 Domain-Specific Agent Swarms

Each swarm is a collection of specialized agents for a domain.

#### 4.2.1 Software Swarm (Current Genesis - Enhanced)
```yaml
name: "Product Development"
description: "End-to-end software product development"
agents:
  - id: vision-agent
    name: "Vision & Strategy"
    phase: 1
    dependsOn: []
    skills: [product-strategy, market-analysis]
    
  - id: use-cases-agent
    name: "Use Case Generation"
    phase: 2
    dependsOn: [vision-agent]
    skills: [user-research, workflow-design]
    
  - id: architecture-agent
    name: "Technical Architecture"
    phase: 4
    dependsOn: [prd-agent]
    skills: [system-design, tech-stack-selection]
    
  # ... (current 20 agents)

tools:
  - document-generation
  - mockup-preview
  - code-generation
  
outputTypes:
  - markdown
  - xml
  - json
  - mermaid
  - html
  - code
```

#### 4.2.2 Marketing Swarm (New)
```yaml
name: "Marketing & Growth"
description: "Marketing strategy and campaign creation"
agents:
  - id: market-research-agent
    name: "Market Research"
    phase: 1
    dependsOn: []
    skills: [competitor-analysis, market-sizing, trend-identification]
    tools: [web-search, browser-automation]
    
  - id: audience-analysis-agent
    name: "Audience Analysis"
    phase: 1
    dependsOn: []
    skills: [persona-development, segmentation, psychographics]
    
  - id: brand-strategy-agent
    name: "Brand Strategy"
    phase: 2
    dependsOn: [market-research-agent]
    skills: [positioning, messaging, brand-voice]
    
  - id: content-strategy-agent
    name: "Content Strategy"
    phase: 3
    dependsOn: [brand-strategy-agent, audience-analysis-agent]
    skills: [content-planning, channel-strategy, editorial-calendar]
    
  - id: campaign-planning-agent
    name: "Campaign Planning"
    phase: 4
    dependsOn: [content-strategy-agent]
    skills: [campaign-design, budget-allocation, timeline-planning]
    
  - id: creative-generation-agent
    name: "Creative Generation"
    phase: 4
    dependsOn: [campaign-planning-agent]
    skills: [copywriting, visual-concepts, asset-planning]
    
  - id: analytics-setup-agent
    name: "Analytics & KPIs"
    phase: 5
    dependsOn: [campaign-planning-agent]
    skills: [metric-definition, tracking-setup, reporting-framework]

tools:
  - document-generation
  - web-search
  - competitor-analysis
  - browser-automation
  - data-analysis
  
outputTypes:
  - markdown
  - json
  - html
  - csv
  - pdf
```

#### 4.2.3 Legal Swarm (New)
```yaml
name: "Legal & Compliance"
description: "Legal document review, analysis, and drafting"
agents:
  - id: intake-agent
    name: "Case Intake"
    phase: 1
    dependsOn: []
    skills: [requirement-gathering, document-classification]
    
  - id: legal-research-agent
    name: "Legal Research"
    phase: 2
    dependsOn: [intake-agent]
    skills: [case-law-search, statute-analysis, precedent-research]
    tools: [legal-database-search, web-search]
    
  - id: document-analysis-agent
    name: "Document Analysis"
    phase: 2
    dependsOn: [intake-agent]
    skills: [clause-extraction, risk-identification, obligation-mapping]
    
  - id: compliance-check-agent
    name: "Compliance Review"
    phase: 3
    dependsOn: [document-analysis-agent]
    skills: [regulatory-check, standard-verification, gap-analysis]
    
  - id: contract-drafting-agent
    name: "Contract Drafting"
    phase: 3
    dependsOn: [legal-research-agent, document-analysis-agent]
    skills: [clause-drafting, term-negotiation, language-refinement]
    
  - id: risk-assessment-agent
    name: "Risk Assessment"
    phase: 4
    dependsOn: [compliance-check-agent]
    skills: [risk-scoring, mitigation-strategies, liability-analysis]
    
  - id: recommendation-agent
    name: "Recommendations"
    phase: 5
    dependsOn: [risk-assessment-agent, contract-drafting-agent]
    skills: [action-items, priority-ranking, next-steps]

tools:
  - document-generation
  - legal-research
  - clause-analysis
  - compliance-database
  
outputTypes:
  - markdown
  - pdf
  - json
```

### 4.3 Autonomous Execution Loop

Inspired by Suna's agent runner—replaces linear pipeline with autonomous decision-making.

**Suna's Approach:**
- Agents run in Docker sandboxes (Daytona)
- Thread-based context management
- Tools available to agents (browser, files, APIs)
- Agents decide next actions based on goal
- Parallel execution with Redis coordination

**Genesis Adaptation:**
```typescript
// convex/autonomous/executionEngine.ts
export const runAutonomousSession = action({
  args: {
    workflowId: v.id("workflows"),
    userInput: v.string(),
    domain: v.string(),
  },
  handler: async (ctx, args) => {
    // 1. Load domain swarm configuration
    const swarm = await ctx.runQuery(api.swarmRegistry.getSwarm, {
      domain: args.domain,
    });
    
    // 2. Initialize execution context
    const executionContext = {
      workflowId: args.workflowId,
      domain: args.domain,
      goal: args.userInput,
      artifacts: [],
      completedAgents: [],
      currentStep: 0,
      maxSteps: 50, // Prevent infinite loops
      tools: swarm.tools,
    };
    
    // 3. Execution Loop
    while (executionContext.currentStep < executionContext.maxSteps) {
      // Decide next action
      const decision = await decideNextAction(executionContext);
      
      if (decision.type === 'complete') {
        break;
      }
      
      // Execute action
      const result = await executeAction(decision, executionContext);
      
      // Update context
      executionContext.artifacts.push(...result.artifacts);
      executionContext.completedAgents.push(decision.agentId);
      executionContext.currentStep++;
      
      // Save progress
      await ctx.runMutation(api.workflows.updateProgress, {
        workflowId: args.workflowId,
        step: executionContext.currentStep,
        agent: decision.agentId,
      });
    }
    
    return executionContext.artifacts;
  },
});

async function decideNextAction(context: ExecutionContext): Promise<Decision> {
  const prompt = `
    Based on the current execution context, decide the next action:
    
    Goal: ${context.goal}
    Domain: ${context.domain}
    Completed Agents: ${context.completedAgents.join(', ')}
    Current Artifacts: ${context.artifacts.map(a => a.type).join(', ')}
    
    Available Agents: ${context.tools.join(', ')}
    
    Decide:
    1. Which agent should run next?
    2. What is its goal?
    3. What tools should it use?
    4. Is the task complete?
    
    Return JSON:
    {
      "type": "agent|tool|complete",
      "agentId": "string",
      "goal": "string",
      "tools": ["string"],
      "reasoning": "string"
    }
  `;
  
  const result = await callOpenRouter(prompt);
  return JSON.parse(result);
}
```

### 4.4 Tool System

Agents can use tools to perform actions beyond document generation.

**Tool Registry:**
```typescript
// convex/tools/registry.ts
export const TOOL_REGISTRY = {
  // Document Tools (Current)
  'document-generation': {
    handler: generateDocument,
    domains: ['software', 'marketing', 'legal', 'research'],
    input: { type: 'string', content: 'string' },
    output: { artifactId: 'string' },
  },
  
  // Web Tools (New)
  'web-search': {
    handler: searchWeb,
    domains: ['marketing', 'research', 'legal', 'finance'],
    input: { query: 'string', maxResults: 'number' },
    output: { results: 'array' },
  },
  
  'browser-automation': {
    handler: browseWebsite,
    domains: ['marketing', 'research', 'software'],
    input: { url: 'string', actions: 'array' },
    output: { screenshot: 'string', data: 'object' },
  },
  
  'competitor-analysis': {
    handler: analyzeCompetitors,
    domains: ['marketing', 'research'],
    input: { competitors: 'array', metrics: 'array' },
    output: { analysis: 'object' },
  },
  
  // Legal Tools (New)
  'legal-research': {
    handler: searchLegalDB,
    domains: ['legal'],
    input: { query: 'string', jurisdiction: 'string' },
    output: { cases: 'array', statutes: 'array' },
  },
  
  'clause-analysis': {
    handler: analyzeClauses,
    domains: ['legal'],
    input: { document: 'string', clauses: 'array' },
    output: { risks: 'array', suggestions: 'array' },
  },
  
  // Data Tools (New)
  'data-analysis': {
    handler: analyzeDataset,
    domains: ['research', 'finance', 'healthcare', 'marketing'],
    input: { data: 'object', analysisType: 'string' },
    output: { insights: 'array', visualizations: 'array' },
  },
  
  'api-integration': {
    handler: callExternalAPI,
    domains: ['software', 'marketing', 'finance'],
    input: { endpoint: 'string', method: 'string', body: 'object' },
    output: { data: 'object', status: 'number' },
  },
  
  // Code Tools
  'code-generation': {
    handler: generateCode,
    domains: ['software'],
    input: { requirements: 'string', language: 'string' },
    output: { code: 'string', explanation: 'string' },
  },
  
  'code-execution': {
    handler: executeCode,
    domains: ['software', 'research'],
    input: { code: 'string', language: 'string' },
    output: { output: 'string', error: 'string' },
  },
};
```

### 4.5 almostnode Integration

**Why almostnode over WebContainers:**

| Feature | almostnode | WebContainers | Benefit |
|---------|-----------|---------------|---------|
| Bundle Size | ~250KB | ~2MB | 10x smaller |
| Startup Time | Instant | 2-5 seconds | Immediate preview |
| Execution | Main thread or Web Worker | Web Worker only | Flexible |
| npm Install | ✅ Yes | ✅ Yes | Same capability |
| HMR | ✅ Yes | ✅ Yes | Same capability |
| Next.js/Vite | ✅ Yes | ✅ Yes | Same capability |

**Integration Points:**

```typescript
// lib/almostnode/integration.ts
import { createContainer, VirtualFS } from 'almostnode';

export class GenesisSandbox {
  private container: any;
  private vfs: VirtualFS;
  
  async initialize() {
    this.container = createContainer();
    this.vfs = this.container.vfs;
    
    // Pre-install common packages
    await this.container.npm.install('react', 'react-dom');
    await this.container.npm.install('next');
  }
  
  async previewMockup(html: string, css: string, js?: string) {
    // Write files to virtual filesystem
    this.vfs.writeFileSync('/index.html', html);
    this.vfs.writeFileSync('/styles.css', css);
    if (js) {
      this.vfs.writeFileSync('/script.js', js);
    }
    
    // Start dev server
    const server = new this.container.NextDevServer(this.vfs, { port: 3000 });
    await server.start();
    
    return {
      url: '/__virtual__/3000/',
      cleanup: () => server.stop(),
    };
  }
  
  async executeCode(code: string, language: string) {
    const filename = `/script.${language}`;
    this.vfs.writeFileSync(filename, code);
    
    try {
      const result = this.container.runtime.runFile(filename);
      return { success: true, output: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  
  async installPackages(packages: string[]) {
    for (const pkg of packages) {
      await this.container.npm.install(pkg);
    }
  }
}
```

**Usage in Agents:**
```typescript
// Agent generates mockup
const mockupHtml = await generateMockup(artifact);

// Instant preview with almostnode
const sandbox = new GenesisSandbox();
await sandbox.initialize();
const preview = await sandbox.previewMockup(mockupHtml, mockupCss);

// User sees preview instantly (0 delay)
// vs WebContainers: 2-5 second wait
```

---

## 5. Integration: Suna + almostnode + Genesis

### 5.1 How They Work Together

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         INTEGRATION ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   SUNA (Inspiration)          GENESIS (Core)           ALMOSTNODE (Runtime) │
│   ─────────────────           ───────────────          ───────────────────  │
│                                                                              │
│   • Docker Sandboxes          • Convex Backend         • Browser Node.js    │
│   • Daytona Integration       • UltraContext           • Virtual Filesystem │
│   • Tool System               • Voice Interface        • Instant Startup    │
│   • Autonomous Loop           • 20-Agent Pipeline      • HMR Support        │
│   • Redis Coordination        • Real-time Updates      • npm Install        │
│                                                                              │
│   ═══════════════════════════════════════════════════════════════════════   │
│                           GENESIS V4 PLATFORM                                │
│                                                                              │
│   Combines:                                                                  │
│   ✅ Suna's autonomous agent architecture                                    │
│   ✅ Suna's tool system & sandbox approach                                   │
│   ✅ Genesis's voice interface & UltraContext                                │
│   ✅ Genesis's Convex backend & real-time features                          │
│   ✅ almostnode's instant browser runtime (replaces WebContainers)          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 What We Take From Each

**From Suna:**
1. **Autonomous Execution Loop**: Agents decide next actions, not fixed pipeline
2. **Tool System**: Browser, search, API tools available to agents
3. **Sandbox Architecture**: Isolated execution environments
4. **Dynamic Agent Configuration**: Configure agents per domain
5. **Thread Management**: Conversation context and state

**From Genesis (Keep):**
1. **Voice Interface**: Ultravox integration for natural conversation
2. **UltraContext**: State management across agents
3. **Convex Backend**: Real-time database and queue
4. **20-Agent Foundation**: Expand to domain-specific swarms
5. **Document Generation**: Core artifact creation capability

**From almostnode:**
1. **Instant Runtime**: 0-delay code/mockup preview
2. **Browser-Based**: No server required for previews
3. **npm Support**: Install packages client-side
4. **Framework Support**: Next.js, Vite, Express
5. **Small Bundle**: 250KB vs 2MB (WebContainers)

### 5.3 Hybrid Sandbox Strategy

Use both almostnode and server-side sandboxes based on use case:

```typescript
// lib/sandbox/hybrid.ts
export class HybridSandbox {
  async execute(task: SandboxTask): Promise<SandboxResult> {
    switch (task.type) {
      case 'mockup-preview':
      case 'code-preview':
      case 'lightweight-execution':
        // Use almostnode for instant browser preview
        return this.almostnode.execute(task);
        
      case 'heavy-computation':
      case 'native-modules':
      case 'secure-isolation':
        // Use server-side Docker sandbox (Suna-style)
        return this.dockerSandbox.execute(task);
        
      case 'browser-automation':
        // Use Suna-style browser tools
        return this.browserTools.execute(task);
    }
  }
}
```

---

## 6. Implementation Phases

### Phase 1: Foundation (Weeks 1-3)
**Goal**: Intent Router + Domain Configuration

**Tasks:**
1. **Intent Router Agent**
   - Create domain classification system
   - Train/prompt for domain detection
   - Confidence scoring
   - Fallback to generic swarm

2. **Swarm Registry**
   - Database schema for swarm configs
   - Move current 20 agents to Software Swarm
   - Create configuration UI

3. **Basic Marketing Swarm**
   - 5-7 agents for marketing
   - Web search integration
   - Competitor analysis tool

**Deliverables:**
- Intent classification working
- Software Swarm (existing 20 agents) migrated
- Basic Marketing Swarm functional
- Domain selection UI

### Phase 2: almostnode Integration (Weeks 3-5)
**Goal**: Replace WebContainers with almostnode

**Tasks:**
1. **almostnode Setup**
   - Install npm package
   - Service worker configuration
   - Security setup (cross-origin sandbox)

2. **Sandbox Migration**
   - Replace WebContainer with almostnode
   - Mockup preview integration
   - Code execution
   - HMR support

3. **Performance Optimization**
   - Lazy loading
   - Package caching
   - Bundle optimization

**Deliverables:**
- almostnode sandbox working
- 0-delay mockup preview
- Code execution in browser
- WebContainers deprecated

### Phase 3: Tool System (Weeks 5-8)
**Goal**: Agent Tools + Browser Automation

**Tasks:**
1. **Tool Registry**
   - Tool definition schema
   - Tool discovery system
   - Tool permission management

2. **Web Tools**
   - Web search integration (Tavily, Serper, etc.)
   - Browser automation (Playwright-style)
   - Data extraction

3. **API Tools**
   - External API integration
   - Authentication handling
   - Rate limiting

4. **Legal Tools** (if Legal Swarm ready)
   - Legal database search
   - Clause analysis

**Deliverables:**
- Tool registry functional
- Web search working
- Browser automation demo
- API integrations ready

### Phase 4: Autonomous Execution (Weeks 8-12)
**Goal**: Replace Linear Pipeline with Autonomous Loop

**Tasks:**
1. **Execution Engine**
   - Decision-making logic
   - Action planning
   - Context management

2. **Agent Orchestration**
   - Parallel execution
   - Dependency management
   - Conflict resolution

3. **Memory System**
   - Short-term context
   - Long-term memory
   - Knowledge retrieval

4. **Monitoring & Observability**
   - Agent decision logs
   - Execution traces
   - Performance metrics

**Deliverables:**
- Autonomous loop functional
- Agents decide next actions
- Parallel execution working
- Monitoring dashboard

### Phase 5: Advanced Swarms (Weeks 12-16)
**Goal**: Legal, Research, Finance Swarms

**Tasks:**
1. **Legal Swarm**
   - 7-10 legal agents
   - Legal research tools
   - Document analysis

2. **Research Swarm**
   - Deep research agents
   - Multi-source synthesis
   - Citation management

3. **Finance Swarm**
   - Financial analysis
   - Forecasting
   - Risk assessment

4. **Custom Swarm Builder**
   - Visual swarm designer
   - Agent template library
   - Custom tool integration

**Deliverables:**
- Legal Swarm production-ready
- Research Swarm functional
- Finance Swarm beta
- Swarm builder UI

### Phase 6: Production Hardening (Weeks 16-20)
**Goal**: Enterprise-ready platform

**Tasks:**
1. **Security**
   - Sandboxed execution
   - API key management
   - Audit logging

2. **Scalability**
   - Redis clustering
   - Worker scaling
   - Database optimization

3. **Monitoring**
   - Error tracking
   - Performance monitoring
   - Cost optimization

4. **Documentation**
   - API docs
   - User guides
   - Developer tutorials

**Deliverables:**
- Security audit passed
- Load testing complete
- Documentation published
- Enterprise features

---

## 7. Configuration Guide

### 7.1 Environment Variables

```bash
# Core APIs
ULTRAVOX_API_KEY=your_ultravox_key
OPENROUTER_API_KEY=your_openrouter_key

# Convex
NEXT_PUBLIC_CONVEX_URL=your_convex_url

# UltraContext
ULTRACONTEXT_BASE_URL=https://api.ultracontext.ai
ULTRACONTEXT_API_KEY=your_key

# almostnode (Client-side, optional)
# No server config needed - runs in browser

# Tools APIs
TAVILY_API_KEY=your_tavily_key          # Web search
SERP_API_KEY=your_serp_key              # Search
FIRECRAWL_API_KEY=your_firecrawl_key    # Web scraping

# Legal (Optional)
WESTLAW_API_KEY=your_westlaw_key
LEXISNEXIS_API_KEY=your_lexis_key

# Redis (for autonomous execution)
REDIS_URL=redis://localhost:6379

# Docker (for server-side sandboxes)
DOCKER_REGISTRY=your-registry.com
SANDBOX_IMAGE=genesis-sandbox:latest
```

### 7.2 Swarm Configuration

```typescript
// convex/swarmConfigs/software.ts
export const softwareSwarm: SwarmConfig = {
  id: 'software',
  name: 'Product Development',
  description: 'End-to-end software product development',
  version: '1.0.0',
  
  agents: [
    {
      id: 'agent-01-vision',
      name: 'Vision & Strategy',
      phase: 1,
      dependsOn: [],
      systemPrompt: '...',
      skills: ['product-strategy', 'market-analysis'],
      maxRetries: 2,
      timeout: 60000,
    },
    // ... other agents
  ],
  
  tools: [
    'document-generation',
    'code-generation',
    'mockup-preview',
    'web-search',
  ],
  
  outputTypes: [
    'markdown',
    'xml',
    'json',
    'mermaid',
    'html',
    'code',
  ],
  
  sandbox: {
    type: 'almostnode',  // or 'docker'
    packages: ['react', 'react-dom', 'next'],
    timeout: 300000,
  },
};
```

### 7.3 Tool Configuration

```typescript
// convex/tools/config.ts
export const toolConfig = {
  'web-search': {
    enabled: true,
    provider: 'tavily',  // or 'serper', 'google'
    maxResults: 10,
    timeout: 30000,
    rateLimit: {
      requestsPerMinute: 60,
    },
  },
  
  'browser-automation': {
    enabled: true,
    provider: 'playwright',
    headless: true,
    timeout: 60000,
    allowedDomains: ['*'],  // or restrict
  },
  
  'legal-research': {
    enabled: process.env.ENABLE_LEGAL_TOOLS === 'true',
    provider: 'westlaw',
    jurisdictions: ['US', 'EU', 'UK'],
  },
};
```

### 7.4 almostnode Setup

```typescript
// app/providers/AlmostNodeProvider.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { createRuntime, VirtualFS } from 'almostnode';

const AlmostNodeContext = createContext(null);

export function AlmostNodeProvider({ children }) {
  const [runtime, setRuntime] = useState(null);
  
  useEffect(() => {
    async function init() {
      const vfs = new VirtualFS();
      
      // Option 1: Cross-origin sandbox (recommended for production)
      const rt = await createRuntime(vfs, {
        sandbox: process.env.NEXT_PUBLIC_ALMOSTNODE_SANDBOX_URL,
      });
      
      // Option 2: Same-origin (development only)
      // const rt = await createRuntime(vfs, {
      //   dangerouslyAllowSameOrigin: true,
      //   useWorker: true,
      // });
      
      setRuntime(rt);
    }
    
    init();
  }, []);
  
  return (
    <AlmostNodeContext.Provider value={runtime}>
      {children}
    </AlmostNodeContext.Provider>
  );
}

export const useAlmostNode = () => useContext(AlmostNodeContext);
```

**Service Worker Setup (Next.js App Router):**
```typescript
// app/__sw__.js/route.ts
import { getServiceWorkerContent } from 'almostnode/next';

export async function GET() {
  return new Response(getServiceWorkerContent(), {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'no-cache',
    },
  });
}
```

**Cross-Origin Sandbox Deployment:**
```typescript
// scripts/generate-sandbox.ts
import { generateSandboxFiles } from 'almostnode';
import fs from 'fs';

const files = generateSandboxFiles();

fs.mkdirSync('sandbox', { recursive: true });
for (const [filename, content] of Object.entries(files)) {
  fs.writeFileSync(`sandbox/${filename}`, content);
}

console.log('Sandbox files generated in ./sandbox/');
console.log('Deploy: cd sandbox && vercel --prod');
```

---

## 8. Technical Specifications

### 8.1 Database Schema (Evolved)

```typescript
// convex/schema.ts (Additions)
export default defineSchema({
  // Existing tables...
  workflows: defineTable({...}),
  artifacts: defineTable({...}),
  agentExecutions: defineTable({...}),
  
  // NEW: Domain Management
  domains: defineTable({
    domainId: v.string(),
    name: v.string(),
    description: v.string(),
    isActive: v.boolean(),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_domain_id", ["domainId"]),
  
  // NEW: Swarm Configurations
  swarms: defineTable({
    swarmId: v.string(),
    domainId: v.string(),
    name: v.string(),
    description: v.string(),
    config: v.object({
      agents: v.array(v.any()),
      tools: v.array(v.string()),
      outputTypes: v.array(v.string()),
    }),
    version: v.string(),
    isActive: v.boolean(),
    createdAt: v.number(),
  }).index("by_swarm_id", ["swarmId"])
    .index("by_domain", ["domainId"]),
  
  // NEW: Tool Registry
  tools: defineTable({
    toolId: v.string(),
    name: v.string(),
    description: v.string(),
    domains: v.array(v.string()),
    config: v.object({}),
    isActive: v.boolean(),
  }).index("by_tool_id", ["toolId"]),
  
  // NEW: Execution Plans (Autonomous)
  executionPlans: defineTable({
    workflowId: v.id("workflows"),
    domain: v.string(),
    goal: v.string(),
    steps: v.array(v.object({
      step: v.number(),
      agentId: v.string(),
      goal: v.string(),
      tools: v.array(v.string()),
      status: v.string(),
    })),
    status: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_workflow", ["workflowId"]),
  
  // NEW: Tool Executions
  toolExecutions: defineTable({
    workflowId: v.id("workflows"),
    agentId: v.string(),
    toolId: v.string(),
    input: v.any(),
    output: v.any(),
    status: v.string(),
    duration: v.number(),
    executedAt: v.number(),
  }).index("by_workflow", ["workflowId"])
    .index("by_agent", ["agentId"]),
});
```

### 8.2 API Endpoints

```typescript
// New API Routes

// Intent Classification
POST /api/intent/analyze
Request: { transcript: string }
Response: { domain, problemType, confidence, recommendedSwarm }

// Swarm Management
GET /api/swarms
Response: { swarms: [...] }

GET /api/swarms/:domain
Response: { swarm: {...} }

POST /api/swarms/:domain/execute
Request: { workflowId, userInput }
Response: { executionId }

// Tool Execution
POST /api/tools/:toolId/execute
Request: { workflowId, input }
Response: { output, status }

// almostnode Sandbox
POST /api/sandbox/almostnode/preview
Request: { html, css, js }
Response: { previewUrl }

POST /api/sandbox/almostnode/execute
Request: { code, language }
Response: { output, error }

// Execution Monitoring
GET /api/executions/:executionId
Response: { status, steps, artifacts }

GET /api/executions/:executionId/stream
Response: Server-Sent Events (real-time updates)
```

### 8.3 Agent Communication Protocol

```typescript
// Agent Message Format
interface AgentMessage {
  id: string;
  workflowId: string;
  agentId: string;
  type: 'decision' | 'action' | 'result' | 'error';
  timestamp: number;
  
  // Decision
  decision?: {
    nextAgent?: string;
    tools?: string[];
    goal?: string;
    reasoning?: string;
  };
  
  // Action
  action?: {
    toolId: string;
    input: any;
  };
  
  // Result
  result?: {
    success: boolean;
    output: any;
    artifacts?: string[];
  };
  
  // Error
  error?: {
    message: string;
    code: string;
    retryable: boolean;
  };
}

// Context Passing
interface ExecutionContext {
  workflowId: string;
  domain: string;
  goal: string;
  history: AgentMessage[];
  artifacts: Artifact[];
  memory: {
    shortTerm: any;
    longTerm: string[];  // References to knowledge base
  };
}
```

### 8.4 Performance Targets

| Metric | Current (V3) | Target (V4) | Improvement |
|--------|-------------|-------------|-------------|
| Sandbox Startup | 2-5s (WebContainers) | 0s (almostnode) | Instant |
| Agent Pipeline | 5.5 min (20 agents) | 3-5 min (parallel) | 30-50% faster |
| Domain Switch | Manual | Automatic | 0s |
| Tool Execution | N/A | <5s | New capability |
| Bundle Size | ~2MB | ~500KB | 75% smaller |
| Supported Domains | 1 (software) | 5+ | 5x more |

---

## 9. Domain-Specific Swarms

### 9.1 Marketing Swarm (Detailed)

**Use Case**: "Create marketing strategy for B2B SaaS product"

**Agent Flow:**
```
User Input
    ↓
Intent Router → Domain: marketing, Type: strategy
    ↓
Load Marketing Swarm
    ↓
1. Market Research Agent
   - Tools: web-search, competitor-analysis
   - Output: Market landscape, competitor analysis
   
2. Audience Analysis Agent
   - Tools: data-analysis, web-search
   - Output: Buyer personas, target segments
   
3. Brand Strategy Agent
   - Depends: Market Research
   - Output: Positioning, messaging framework
   
4. Content Strategy Agent
   - Depends: Brand Strategy, Audience Analysis
   - Output: Content pillars, channel strategy
   
5. Campaign Planning Agent
   - Depends: Content Strategy
   - Tools: data-analysis
   - Output: Campaign roadmap, budget allocation
   
6. Creative Generation Agent
   - Depends: Campaign Planning
   - Output: Sample copy, creative concepts
   
7. Analytics Setup Agent
   - Depends: Campaign Planning
   - Output: KPIs, tracking plan
   ↓
Final Artifacts
```

**Artifacts Generated:**
1. Market Research Report (Markdown)
2. Competitor Analysis (JSON/Markdown)
3. Buyer Personas (Markdown)
4. Brand Strategy Document (Markdown)
5. Content Strategy Guide (Markdown)
6. Campaign Roadmap (HTML/JSON)
7. Sample Creative Assets (HTML/Text)
8. Analytics & KPI Framework (Markdown)

### 9.2 Legal Swarm (Detailed)

**Use Case**: "Review employment contract for IP clauses"

**Agent Flow:**
```
User Input
    ↓
Intent Router → Domain: legal, Type: document-review
    ↓
Load Legal Swarm
    ↓
1. Intake Agent
   - Output: Document classification, key parties
   
2. Legal Research Agent (Parallel)
   - Tools: legal-research, web-search
   - Output: Relevant case law, statutes
   
3. Document Analysis Agent (Parallel)
   - Tools: clause-analysis
   - Output: Clause extraction, risk flags
   
4. Compliance Check Agent
   - Depends: Document Analysis
   - Tools: compliance-database
   - Output: Regulatory compliance status
   
5. Risk Assessment Agent
   - Depends: Compliance Check, Legal Research
   - Output: Risk scores, mitigation strategies
   
6. Recommendation Agent
   - Depends: Risk Assessment
   - Output: Action items, suggested revisions
   ↓
Final Artifacts
```

**Artifacts Generated:**
1. Intake Summary (Markdown)
2. Legal Research Memo (Markdown)
3. Contract Analysis Report (Markdown)
4. Risk Assessment (Markdown + JSON)
5. Compliance Checklist (Markdown)
6. Recommended Revisions (Markdown)
7. Executive Summary (Markdown)

### 9.3 Research Swarm (Detailed)

**Use Case**: "Research AI trends in healthcare 2025"

**Agent Flow:**
```
User Input
    ↓
Intent Router → Domain: research, Type: trend-analysis
    ↓
Load Research Swarm
    ↓
1. Query Planning Agent
   - Output: Research questions, search strategy
   
2. Search Agent (Parallel Multiple)
   - Tools: web-search, academic-search
   - Output: Source collection
   
3. Analysis Agent
   - Depends: Search Agent
   - Tools: data-analysis
   - Output: Trend identification, pattern analysis
   
4. Synthesis Agent
   - Depends: Analysis Agent
   - Output: Integrated findings, insights
   
5. Report Writing Agent
   - Depends: Synthesis Agent
   - Output: Structured report
   
6. Citation Agent
   - Depends: Report Writing
   - Output: Bibliography, citations
   ↓
Final Artifacts
```

**Artifacts Generated:**
1. Research Questions & Methodology (Markdown)
2. Source Collection (JSON)
3. Trend Analysis (Markdown + Charts)
4. Synthesis Report (Markdown)
5. Final Research Report (Markdown/HTML)
6. Citation Bibliography (Markdown)
7. Executive Summary (Markdown)

---

## 10. Migration Strategy

### 10.1 Backward Compatibility

**Current Workflows Continue Working:**
- Existing 20-agent pipeline remains functional
- Software domain uses existing agents
- No breaking changes to API

**Migration Path:**
1. **Phase 1**: Intent router added, but optional
2. **Phase 2**: New domains available alongside software
3. **Phase 3**: almostnode replaces WebContainers (transparent to users)
4. **Phase 4**: Autonomous execution optional for new domains
5. **Phase 5**: Full migration complete

### 10.2 Data Migration

```typescript
// Migration script
export const migrateToV4 = mutation({
  handler: async (ctx) => {
    // 1. Tag existing workflows as 'software' domain
    const workflows = await ctx.db.query("workflows").collect();
    
    for (const workflow of workflows) {
      await ctx.db.patch(workflow._id, {
        domain: 'software',
        executionMode: 'pipeline',  // vs 'autonomous'
      });
    }
    
    // 2. Migrate agent configs to Software Swarm
    const agentConfigs = await ctx.db.query("agentConfigs").collect();
    
    await ctx.db.insert("swarms", {
      swarmId: 'software-v1',
      domainId: 'software',
      name: 'Product Development',
      config: {
        agents: agentConfigs.map(c => ({
          id: c.agentId,
          name: c.agentName,
          phase: c.phase,
          dependsOn: c.dependsOn,
        })),
        tools: ['document-generation', 'mockup-preview'],
        outputTypes: ['markdown', 'xml', 'json', 'mermaid', 'html'],
      },
    });
    
    return { migrated: workflows.length };
  },
});
```

### 10.3 Feature Flags

```typescript
// Feature flag configuration
export const FEATURE_FLAGS = {
  // Phase 1: Intent Router
  INTENT_ROUTER: process.env.ENABLE_INTENT_ROUTER === 'true',
  
  // Phase 2: almostnode
  ALMOSTNODE_SANDBOX: process.env.ENABLE_ALMOSTNODE === 'true',
  
  // Phase 3: Tool System
  TOOL_SYSTEM: process.env.ENABLE_TOOLS === 'true',
  WEB_SEARCH: process.env.ENABLE_WEB_SEARCH === 'true',
  BROWSER_TOOLS: process.env.ENABLE_BROWSER === 'true',
  
  // Phase 4: Autonomous Execution
  AUTONOMOUS_EXECUTION: process.env.ENABLE_AUTONOMOUS === 'true',
  
  // Phase 5: New Domains
  MARKETING_SWARM: process.env.ENABLE_MARKETING === 'true',
  LEGAL_SWARM: process.env.ENABLE_LEGAL === 'true',
  RESEARCH_SWARM: process.env.ENABLE_RESEARCH === 'true',
};
```

---

## 11. Error Handling & Resilience

### 11.1 Tool Timeout Configuration
Each tool in the registry should have configurable timeouts:

```typescript
// convex/tools/config.ts
export const toolTimeouts = {
  'web-search': {
    default: 30000,        // 30 seconds
    max: 60000,            // 1 minute max
    retries: 3,
  },
  'browser-automation': {
    default: 60000,        // 60 seconds
    max: 120000,           // 2 minutes max
    retries: 2,
  },
  'legal-research': {
    default: 45000,
    max: 90000,
    retries: 3,
  },
  'api-integration': {
    default: 30000,
    max: 60000,
    retries: 2,
  },
  'document-generation': {
    default: 60000,
    max: 120000,
    retries: 2,
  },
};
```

### 11.2 Retry Logic with Exponential Backoff

```typescript
// lib/retry.ts
export async function withRetry<T>(
  operation: () => Promise<T>,
  config: {
    maxRetries: number;
    baseDelay: number;
    maxDelay: number;
    shouldRetry?: (error: Error) => boolean;
  }
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (config.shouldRetry && !config.shouldRetry(lastError)) {
        throw lastError;
      }
      
      if (attempt === config.maxRetries) {
        break;
      }
      
      const delay = Math.min(
        config.baseDelay * Math.pow(2, attempt),
        config.maxDelay
      );
      
      await sleep(delay);
    }
  }
  
  throw lastError!;
}

// Non-retryable errors
const NON_RETRYABLE_ERRORS = [
  'authentication',
  'authorization',
  'invalid_request',
  'rate_limit_exceeded',  // Wait longer before retrying
];

function shouldRetryError(error: Error): boolean {
  const message = error.message.toLowerCase();
  return !NON_RETRYABLE_ERRORS.some(e => message.includes(e));
}
```

### 11.3 Circuit Breaker Pattern

```typescript
// lib/circuitBreaker.ts
export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'closed' | 'open' | 'half-open' = 'closed';
  
  constructor(
    private threshold = 5,
    private timeout = 300000  // 5 minutes
  ) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = 'half-open';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess() {
    this.failures = 0;
    this.state = 'closed';
  }
  
  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();
    
    if (this.failures >= this.threshold) {
      this.state = 'open';
    }
  }
}

// Usage per tool
const toolCircuitBreakers: Record<string, CircuitBreaker> = {
  'web-search': new CircuitBreaker(5, 300000),
  'browser-automation': new CircuitBreaker(3, 300000),
  'legal-research': new CircuitBreaker(3, 600000),
};
```

### 11.4 LLM Provider Fallbacks

```typescript
// lib/llmProviders.ts
export type LLMProvider = 'openrouter' | 'anthropic' | 'openai';

export const LLM_PROVIDERS: Record<LLMProvider, {
  baseUrl: string;
  apiKey: string;
  models: string[];
  priority: number;
}> = {
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY!,
    models: ['google/gemini-3-flash-preview', 'anthropic/claude-3.5-sonnet'],
    priority: 1,
  },
  anthropic: {
    baseUrl: 'https://api.anthropic.com/v1',
    apiKey: process.env.ANTHROPIC_API_KEY!,
    models: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229'],
    priority: 2,
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    apiKey: process.env.OPENAI_API_KEY!,
    models: ['gpt-4o', 'gpt-4o-mini'],
    priority: 3,
  },
};

export async function callLLMWithFallback(
  prompt: string,
  systemPrompt: string,
  preferredProvider?: LLMProvider
): Promise<string> {
  const providers = Object.entries(LLM_PROVIDERS)
    .sort(([, a], [, b]) => a.priority - b.priority);
  
  let lastError: Error;
  
  for (const [providerName, config] of providers) {
    try {
      console.log(`[LLM] Trying provider: ${providerName}`);
      return await callLLM(prompt, systemPrompt, providerName as LLMProvider);
    } catch (error) {
      console.error(`[LLM] Provider ${providerName} failed:`, error);
      lastError = error as Error;
      
      // Don't retry rate limiting immediately
      if (error.message.includes('rate_limit')) {
        await sleep(60000); // Wait 1 minute
      }
    }
  }
  
  throw new Error(`All LLM providers failed. Last error: ${lastError?.message}`);
}
```

### 11.5 Execution State Persistence & Recovery

```typescript
// convex/persistence/checkpoints.ts
export const saveCheckpoint = mutation({
  args: {
    workflowId: v.id("workflows"),
    step: v.number(),
    state: v.object({
      completedAgents: v.array(v.string()),
      artifacts: v.array(v.any()),
      context: v.any(),
      toolResults: v.array(v.any()),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("checkpoints", {
      workflowId: args.workflowId,
      step: args.step,
      state: args.state,
      createdAt: Date.now(),
    });
  },
});

export const getLatestCheckpoint = query({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("checkpoints")
      .withIndex("by_workflow", (q) => q.eq("workflowId", args.workflowId))
      .order("desc")
      .first();
  },
});

export const recoverFromCheckpoint = action({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    const checkpoint = await ctx.runQuery(api.checkpoints.getLatestCheckpoint, {
      workflowId: args.workflowId,
    });
    
    if (!checkpoint) {
      throw new Error("No checkpoint found to recover from");
    }
    
    // Resume execution from checkpoint
    return {
      recovered: true,
      step: checkpoint.step,
      state: checkpoint.state,
    };
  },
});
```

---

## 12. Cost Management

### 12.1 Cost Estimation Per Agent

```typescript
// lib/costTracker.ts
const MODEL_COSTS = {
  'google/gemini-3-flash-preview': {
    input: 0.00000035,  // $0.35 per million tokens
    output: 0.00000175, // $1.75 per million tokens
  },
  'anthropic/claude-3.5-sonnet': {
    input: 0.000003,    // $3 per million tokens
    output: 0.000015,   // $15 per million tokens
  },
  'gpt-4o': {
    input: 0.0000025,   // $2.50 per million tokens
    output: 0.00001,    // $10 per million tokens
  },
};

export interface AgentCost {
  agentId: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
  cost: number;
}

export function calculateAgentCost(
  agentId: string,
  inputTokens: number,
  outputTokens: number,
  model: string
): AgentCost {
  const costs = MODEL_COSTS[model] || MODEL_COSTS['google/gemini-3-flash-preview'];
  
  const inputCost = inputTokens * costs.input;
  const outputCost = outputTokens * costs.output;
  const totalCost = inputCost + outputCost;
  
  return {
    agentId,
    inputTokens,
    outputTokens,
    model,
    cost: totalCost,
  };
}

export function calculateWorkflowCost(agentCosts: AgentCost[]): number {
  return agentCosts.reduce((sum, agent) => sum + agent.cost, 0);
}
```

### 12.2 Budget Limits Per Workflow

```typescript
// convex/budget/workflowBudgets.ts
export const WORKFLOW_BUDGET_LIMITS = {
  default: 10.00,           // $10 per workflow
  enterprise: 50.00,        // $50 for enterprise users
  trial: 2.00,               // $2 for trial users
};

export const checkBudgetLimit = mutation({
  args: {
    workflowId: v.id("workflows"),
    estimatedCost: v.number(),
  },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId);
    const user = workflow?.userId;
    
    // Get user's budget limit
    let budgetLimit = WORKFLOW_BUDGET_LIMITS.default;
    if (user) {
      const userData = await ctx.db.query("users").withIndex("by_id", q => q.eq("userId", user)).first();
      if (userData?.tier === 'enterprise') {
        budgetLimit = WORKFLOW_BUDGET_LIMITS.enterprise;
      } else if (userData?.tier === 'trial') {
        budgetLimit = WORKFLOW_BUDGET_LIMITS.trial;
      }
    }
    
    // Calculate current spent
    const costs = await ctx.db
      .query("agentCosts")
      .withIndex("by_workflow", q => q.eq("workflowId", args.workflowId))
      .collect();
    
    const totalSpent = costs.reduce((sum, c) => sum + c.cost, 0);
    const projectedTotal = totalSpent + args.estimatedCost;
    
    if (projectedTotal > budgetLimit) {
      throw new Error(
        `Budget limit exceeded. Budget: $${budgetLimit}, Projected: $${projectedTotal}`
      );
    }
    
    return { allowed: true, remaining: budgetLimit - totalSpent };
  },
});
```

### 12.3 Cost Optimization Strategies

```typescript
// lib/costOptimizer.ts
export function selectOptimalModel(taskComplexity: 'simple' | 'medium' | 'complex'): string {
  const modelSelection = {
    simple: {
      // Use fastest/cheapest for simple tasks
      primary: 'google/gemini-3-flash-preview',
      fallback: 'gpt-4o-mini',
    },
    medium: {
      // Balanced for standard tasks
      primary: 'google/gemini-3-flash-preview',
      fallback: 'anthropic/claude-3.5-sonnet',
    },
    complex: {
      // Most capable for complex reasoning
      primary: 'anthropic/claude-3.5-sonnet',
      fallback: 'gpt-4o',
    },
  };
  
  return modelSelection[taskComplexity].primary;
}

// Determine task complexity based on agent
export function getTaskComplexity(agentId: string): 'simple' | 'medium' | 'complex' {
  const complexityMap: Record<string, 'simple' | 'medium' | 'complex'> = {
    // Simple agents - fast generation
    'agent-01-vision': 'medium',
    'agent-02-personas': 'simple',
    'agent-03-useCases': 'simple',
    'agent-04-roadmap': 'simple',
    
    // Medium agents - standard generation
    'agent-05-gtm': 'medium',
    'agent-06-uiFlows': 'medium',
    'agent-15-mockup': 'medium',
    'agent-16-styleGuide': 'simple',
    
    // Complex agents - detailed reasoning
    'agent-08-prd': 'complex',
    'agent-09-techArchitecture': 'complex',
    'agent-10-databaseDesign': 'complex',
    'agent-11-apiDesign': 'complex',
    'agent-12-securitySpec': 'complex',
    'agent-17-brd': 'complex',
    'agent-18-functionalRequirements': 'complex',
  };
  
  return complexityMap[agentId] || 'medium';
}
```

---

## 13. User Interaction Enhancements

### 13.1 Domain Correction Interface

```typescript
// UI Component: DomainConfirmationModal
interface DomainConfirmationProps {
  detectedDomain: string;
  detectedType: string;
  confidence: number;
  onConfirm: () => void;
  onOverride: (domain: string) => void;
}

export function DomainConfirmationModal({
  detectedDomain,
  detectedType,
  confidence,
  onConfirm,
  onOverride,
}: DomainConfirmationProps) {
  const [showOverride, setShowOverride] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState(detectedDomain);
  
  const domains = [
    { id: 'software', name: 'Software Development', icon: '💻' },
    { id: 'marketing', name: 'Marketing & Growth', icon: '📈' },
    { id: 'legal', name: 'Legal & Compliance', icon: '⚖️' },
    { id: 'research', name: 'Research & Analysis', icon: '🔬' },
    { id: 'finance', name: 'Finance & Accounting', icon: '💰' },
    { id: 'healthcare', name: 'Healthcare', icon: '🏥' },
    { id: 'education', name: 'Education', icon: '📚' },
    { id: 'other', name: 'Other', icon: '📝' },
  ];
  
  return (
    <Modal>
      <h2>Confirm Domain</h2>
      
      <div className="detection-result">
        <p>We detected: <strong>{detectedDomain}</strong></p>
        <p>Type: <strong>{detectedType}</strong></p>
        <p>Confidence: <strong>{Math.round(confidence * 100)}%</strong></p>
      </div>
      
      {!showOverride ? (
        <div className="actions">
          <Button onClick={onConfirm}>Confirm</Button>
          <Button variant="secondary" onClick={() => setShowOverride(true)}>
            Choose Different Domain
          </Button>
        </div>
      ) : (
        <div className="domain-selector">
          <select 
            value={selectedDomain} 
            onChange={(e) => setSelectedDomain(e.target.value)}
          >
            {domains.map(d => (
              <option key={d.id} value={d.id}>
                {d.icon} {d.name}
              </option>
            ))}
          </select>
          
          <Button onClick={() => onOverride(selectedDomain)}>
            Continue with {selectedDomain}
          </Button>
        </div>
      )}
    </Modal>
  );
}
```

### 13.2 Mid-Execution Controls

```typescript
// convex/execution/control.ts
export const pauseWorkflow = mutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.workflowId, {
      status: 'paused',
      pausedAt: Date.now(),
    });
  },
});

export const resumeWorkflow = mutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    const workflow = await ctx.db.get(args.workflowId);
    
    await ctx.db.patch(args.workflowId, {
      status: 'running',
      resumedAt: Date.now(),
    });
    
    // Resume from where it left off
    await ctx.scheduler.runAfter(0, internal.queue.processQueue, {
      workflowId: args.workflowId,
    });
  },
});

export const skipCurrentAgent = mutation({
  args: { workflowId: v.id("workflows") },
  handler: async (ctx, args) => {
    // Find running agent
    const running = await ctx.db
      .query("agentExecutions")
      .withIndex("by_workflow_status", q => 
        q.eq("workflowId", args.workflowId).eq("status", "running")
      )
      .first();
    
    if (running) {
      await ctx.db.patch(running._id, {
        status: 'skipped',
        skippedAt: Date.now(),
      });
    }
  },
});

export const addMidExecutionContext = mutation({
  args: {
    workflowId: v.id("workflows"),
    additionalContext: v.string(),
  },
  handler: async (ctx, args) => {
    // Append to UltraContext
    const workflow = await ctx.db.get(args.workflowId);
    
    if (workflow?.contextId) {
      await ucAppend(workflow.contextId, {
        role: 'user',
        content: `[User added context mid-execution]: ${args.additionalContext}`,
      });
    }
  },
});
```

### 13.3 Approval Gates for Dangerous Tools

```typescript
// convex/tools/approval.ts
const DANGEROUS_TOOLS = [
  'browser-automation',
  'api-integration',
  'code-execution',
];

export const TOOL_APPROVAL_REQUIRED: Record<string, boolean> = {
  'web-search': false,
  'document-generation': false,
  'mockup-preview': false,
  'browser-automation': true,    // Needs approval
  'api-integration': true,       // Needs approval
  'code-execution': true,         // Needs approval
  'legal-research': false,
  'data-analysis': false,
};

export const requestToolApproval = mutation({
  args: {
    workflowId: v.id("workflows"),
    toolId: v.string(),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    if (!TOOL_APPROVAL_REQUIRED[args.toolId]) {
      return { approved: true }; // No approval needed
    }
    
    // Create approval request
    const approvalId = await ctx.db.insert("toolApprovals", {
      workflowId: args.workflowId,
      toolId: args.toolId,
      reason: args.reason,
      status: 'pending',
      requestedAt: Date.now(),
    });
    
    return { approved: false, approvalId };
  },
});

export const approveTool = mutation({
  args: {
    approvalId: v.id("toolApprovals"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.approvalId, {
      status: 'approved',
      approvedAt: Date.now(),
    });
  },
});
```

### 13.4 Feedback Collection

```typescript
// convex/feedback/collection.ts
export const submitArtifactFeedback = mutation({
  args: {
    artifactId: v.id("artifacts"),
    rating: v.number(),        // 1-5
    feedback: v.optional(v.string()),
    improvements: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("artifactFeedback", {
      artifactId: args.artifactId,
      rating: args.rating,
      feedback: args.feedback,
      improvements: args.improvements,
      createdAt: Date.now(),
    });
    
    // Update artifact with average rating
    const allFeedback = await ctx.db
      .query("artifactFeedback")
      .withIndex("by_artifact", q => q.eq("artifactId", args.artifactId))
      .collect();
    
    const avgRating = allFeedback.reduce((sum, f) => sum + f.rating, 0) / allFeedback.length;
    
    await ctx.db.patch(args.artifactId, {
      averageRating: avgRating,
      feedbackCount: allFeedback.length,
    });
  },
});
```

---

## 14. Multi-Session Context

### 14.1 Session History & Linking

```typescript
// convex/sessions/management.ts
export const linkWorkflows = mutation({
  args: {
    primaryWorkflowId: v.id("workflows"),
    relatedWorkflowId: v.id("workflows"),
    relationshipType: v.union(
      v.literal("follow-up"),
      v.literal("continuation"),
      v.literal("derived"),
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("workflowLinks", {
      primaryWorkflowId: args.primaryWorkflowId,
      relatedWorkflowId: args.relatedWorkflowId,
      relationshipType: args.relationshipType,
      createdAt: Date.now(),
    });
  },
});

export const getWorkflowHistory = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const workflows = await ctx.db
      .query("workflows")
      .withIndex("by_user", q => q.eq("userId", args.userId))
      .order("desc")
      .take(20);
    
    // Get artifacts for each workflow
    const withArtifacts = await Promise.all(
      workflows.map(async (w) => {
        const artifacts = await ctx.db
          .query("artifacts")
          .withIndex("by_workflow", q => q.eq("workflowId", w._id))
          .collect();
        return { ...w, artifacts };
      })
    );
    
    return withArtifacts;
  },
});
```

### 14.2 Follow-up Requests

```typescript
// convex/followup/processing.ts
export const processFollowUp = action({
  args: {
    userId: v.string(),
    followUpRequest: v.string(),
    previousWorkflowId: v.optional(v.id("workflows")),
  },
  handler: async (ctx, args) => {
    // Get previous context if available
    let previousContext = null;
    if (args.previousWorkflowId) {
      const prevWorkflow = await ctx.db.get(args.previousWorkflowId);
      const artifacts = await ctx.db
        .query("artifacts")
        .withIndex("by_workflow", q => q.eq("workflowId", args.previousWorkflowId!))
        .collect();
      
      previousContext = {
        workflow: prevWorkflow,
        artifacts: artifacts,
      };
    }
    
    // Analyze follow-up request
    const analysis = await analyzeFollowUp(args.followUpRequest, previousContext);
    
    // Determine if we need new agents or can use existing artifacts
    if (analysis.requiresNewGeneration) {
      // Start new workflow with context from previous
      const newWorkflow = await ctx.runMutation(api.workflows.create, {
        userId: args.userId,
        name: `Follow-up: ${args.followUpRequest.substring(0, 30)}`,
        parentContextId: previousContext?.workflow?.contextId,
      });
      
      return { newWorkflowId: newWorkflow };
    } else {
      // Generate response based on existing artifacts
      const response = await generateFollowUpResponse(
        args.followUpRequest,
        previousContext
      );
      
      return { response, basedOnExisting: true };
    }
  },
});
```

### 14.3 Context Window Management

```typescript
// lib/contextManager.ts
const MAX_CONTEXT_TOKENS = 100000;

export function compressContext(context: any): string {
  // Summarize old artifacts
  const summary = summarizeArtifact(context.content);
  
  return JSON.stringify({
    ...context,
    content: summary,
    compressed: true,
    originalLength: context.content?.length || 0,
  });
}

export function manageContextWindow(
  items: Array<{ content: string; importance: number }>
): string[] {
  let currentTokens = 0;
  const selectedItems: string[] = [];
  
  // Sort by importance
  items.sort((a, b) => b.importance - a.importance);
  
  for (const item of items) {
    const itemTokens = estimateTokens(item.content);
    
    if (currentTokens + itemTokens <= MAX_CONTEXT_TOKENS) {
      selectedItems.push(item.content);
      currentTokens += itemTokens;
    } else if (item.importance > 0.8) {
      // High importance - compress instead of drop
      selectedItems.push(compressContext({ content: item.content }));
      currentTokens += estimateTokens(selectedItems[selectedItems.length - 1]);
    }
  }
  
  return selectedItems;
}
```

---

## 15. Quality Assurance

### 15.1 Tool Output Validation

```typescript
// convex/tools/validation.ts
export interface ToolValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export const validateToolOutput = (
  toolId: string,
  output: any
): ToolValidation => {
  switch (toolId) {
    case 'web-search': {
      const errors = [];
      const warnings = [];
      
      if (!output.results) {
        errors.push("Missing results array");
      } else if (!Array.isArray(output.results)) {
        errors.push("Results must be an array");
      } else if (output.results.length === 0) {
        warnings.push("No search results returned");
      }
      
      return { valid: errors.length === 0, errors, warnings };
    }
    
    case 'browser-automation': {
      const errors = [];
      
      if (!output.url && !output.screenshot) {
        errors.push("Must return either url or screenshot");
      }
      
      if (output.error) {
        errors.push(`Browser error: ${output.error}`);
      }
      
      return { valid: errors.length === 0, errors, warnings: [] };
    }
    
    case 'data-analysis': {
      const errors = [];
      
      if (!output.insights) {
        errors.push("Missing insights");
      }
      
      if (output.insights?.length === 0) {
        errors.push("No insights generated");
      }
      
      return { valid: errors.length === 0, errors, warnings: [] };
    }
    
    default:
      return { valid: true, errors: [], warnings: [] };
  }
};
```

### 15.2 Cross-Agent Consistency Checks

```typescript
// convex/quality/consistency.ts
export const checkArtifactConsistency = action({
  args: {
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    const artifacts = await ctx.db
      .query("artifacts")
      .withIndex("by_workflow", q => q.eq("workflowId", args.workflowId))
      .collect();
    
    const issues: string[] = [];
    
    // Get product name from vision artifact
    const vision = artifacts.find(a => a.type === 'vision');
    const productName = extractProductName(vision?.content || '');
    
    // Check all artifacts reference same product
    for (const artifact of artifacts) {
      const mentionedProducts = extractProductNames(artifact.content);
      
      if (mentionedProducts.length > 0 && 
          !mentionedProducts.some(p => p.toLowerCase().includes(productName.toLowerCase()))) {
        issues.push(
          `${artifact.type}: Different product name detected "${mentionedProducts.join(', ')}"`
        );
      }
    }
    
    // Check data consistency across artifacts
    const prd = artifacts.find(a => a.type === 'prd');
    const roadmap = artifacts.find(a => a.type === 'roadmap');
    
    if (prd && roadmap) {
      const prdFeatures = extractFeatures(prd.content);
      const roadmapItems = extractRoadmapItems(roadmap.content);
      
      // Check if roadmap covers all PRD features
      const uncoveredFeatures = prdFeatures.filter(
        f => !roadmapItems.some(r => r.toLowerCase().includes(f.toLowerCase()))
      );
      
      if (uncoveredFeatures.length > 0) {
        issues.push(
          `Roadmap missing features from PRD: ${uncoveredFeatures.join(', ')}`
        );
      }
    }
    
    return { consistent: issues.length === 0, issues };
  },
});
```

### 15.3 Human Checkpoints

```typescript
// convex/quality/checkpoints.ts
export const PHASE_CHECKPOINTS = {
  software: {
    checkpoints: [
      { phase: 1, agent: 'agent-01-vision', autoContinue: true },
      { phase: 2, agent: 'agent-03-useCases', autoContinue: true },
      { phase: 3, agent: 'agent-08-prd', autoContinue: false },  // Pause here
      { phase: 4, agent: 'agent-09-techArchitecture', autoContinue: true },
      { phase: 5, agent: 'agent-15-mockup', autoContinue: false }, // Pause here
    ],
  },
  marketing: {
    checkpoints: [
      { phase: 1, agent: 'market-research-agent', autoContinue: false },
      { phase: 2, agent: 'brand-strategy-agent', autoContinue: false },
      { phase: 3, agent: 'campaign-planning-agent', autoContinue: false },
    ],
  },
};

export const pauseAtCheckpoint = mutation({
  args: {
    workflowId: v.id("workflows"),
    checkpoint: v.object({
      phase: v.number(),
      agent: v.string(),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.workflowId, {
      status: 'awaiting_approval',
      currentCheckpoint: args.checkpoint,
      pausedAt: Date.now(),
    });
    
    // Notify user
    await ctx.runMutation(api.notifications.send, {
      userId: args.workflowId.userId,
      type: 'checkpoint',
      message: `Workflow paused at ${args.checkpoint.agent}. Review and approve to continue.`,
    });
  },
});
```

---

## 16. Testing Strategy

### 16.1 Unit Tests

```typescript
// __tests__/intentRouter.test.ts
describe('Intent Router', () => {
  const testCases = [
    {
      input: "Build me a fitness tracking app",
      expectedDomain: "software",
      expectedType: "product-development",
    },
    {
      input: "Create marketing strategy for my SaaS",
      expectedDomain: "marketing",
      expectedType: "strategy",
    },
    {
      input: "Review this contract for IP issues",
      expectedDomain: "legal",
      expectedType: "document-review",
    },
    {
      input: "Research AI trends in healthcare 2025",
      expectedDomain: "research",
      expectedType: "trend-analysis",
    },
  ];
  
  testCases.forEach(({ input, expectedDomain, expectedType }) => {
    it(`should classify "${input}" as ${expectedDomain}`, async () => {
      const result = await analyzeIntent({ transcript: input });
      
      expect(result.domain).toBe(expectedDomain);
      expect(result.problemType).toBe(expectedType);
      expect(result.confidence).toBeGreaterThan(0.5);
    });
  });
});

// __tests__/queue.test.ts
describe('Queue Processing', () => {
  it('should respect dependency order', async () => {
    const executions = createMockExecutions([
      { agentId: 'agent-02', dependsOn: ['agent-01'] },
      { agentId: 'agent-01', dependsOn: [] },
    ]);
    
    const ready = getReadyAgents(executions);
    
    expect(ready).toContain('agent-01');
    expect(ready).not.toContain('agent-02');
  });
  
  it('should handle parallel execution', async () => {
    const executions = createMockExecutions([
      { agentId: 'agent-02', dependsOn: ['agent-01'] },
      { agentId: 'agent-03', dependsOn: ['agent-01'] },
      { agentId: 'agent-01', dependsOn: [] },
    ]);
    
    const ready = getReadyAgents(executions);
    
    expect(ready).toContain('agent-01');
  });
  
  it('should block on failed dependency', async () => {
    const executions = createMockExecutions([
      { agentId: 'agent-02', dependsOn: ['agent-01'], status: 'pending' },
      { agentId: 'agent-01', dependsOn: [], status: 'failed' },
    ]);
    
    const result = processQueue(executions);
    
    expect(result.blocked).toContain('agent-02');
  });
});
```

### 16.2 Integration Tests

```typescript
// __tests__/softwareSwarm.test.ts
describe('Software Swarm Integration', () => {
  const workflowId = 'test-workflow-1';
  
  beforeEach(async () => {
    // Create test workflow
    await createWorkflow(workflowId);
  });
  
  it('should generate all 20 artifacts', async () => {
    await runSwarm(workflowId, 'software');
    
    const artifacts = await getArtifacts(workflowId);
    
    expect(artifacts).toHaveLength(20);
    expect(artifacts.map(a => a.type)).toContain('vision');
    expect(artifacts.map(a => a.type)).toContain('prd');
    expect(artifacts.map(a => a.type)).toContain('techArchitecture');
  }, 60000); // 60s timeout
  
  it('should complete within time limit', async () => {
    const startTime = Date.now();
    
    await runSwarm(workflowId, 'software');
    
    const duration = Date.now() - startTime;
    
    expect(duration).toBeLessThan(600000); // 10 minutes
  });
});
```

### 16.3 E2E Tests

```typescript
// __tests__/e2e/voiceToArtifacts.test.ts
describe('End-to-End: Voice to Artifacts', () => {
  it('should complete full workflow', async () => {
    // 1. Start voice call
    const session = await startVoiceCall({
      transcript: "I want to build a task management app for teams",
    });
    
    // 2. Wait for completion
    await waitForWorkflow(session.workflowId, { status: 'completed' }, 300000);
    
    // 3. Verify artifacts
    const artifacts = await getArtifacts(session.workflowId);
    
    expect(artifacts.length).toBeGreaterThan(10);
    
    // 4. Verify quality
    const vision = artifacts.find(a => a.type === 'vision');
    expect(vision.content).toContain('task management');
    
    // 5. Verify mockup exists
    const mockup = artifacts.find(a => a.type === 'mockup');
    expect(mockup).toBeDefined();
  });
  
  it('should handle errors gracefully', async () => {
    // Test with invalid input
    const session = await startVoiceCall({
      transcript: "", // Empty - should handle gracefully
    });
    
    const result = await waitForWorkflow(session.workflowId, { 
      status: 'failed' 
    }, 30000);
    
    expect(result.error).toBeDefined();
  });
});
```

---

## 17. Analytics & Monitoring

### 17.1 Usage Metrics Dashboard

```typescript
// convex/analytics/usage.ts
export const trackDomainUsage = mutation({
  args: {
    domain: v.string(),
    userId: v.string(),
    workflowId: v.id("workflows"),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("domainAnalytics", {
      domain: args.domain,
      userId: args.userId,
      workflowId: args.workflowId,
      timestamp: Date.now(),
    });
  },
});

export const getDomainStats = query({
  args: { startDate: v.number(), endDate: v.number() },
  handler: async (ctx, args) => {
    const analytics = await ctx.db
      .query("domainAnalytics")
      .withIndex("by_timestamp", q => 
        q.gte("timestamp", args.startDate).lte("timestamp", args.endDate)
      )
      .collect();
    
    const byDomain = analytics.reduce((acc, a) => {
      acc[a.domain] = (acc[a.domain] || 0) + 1;
      return acc;
    }, {});
    
    const uniqueUsers = new Set(analytics.map(a => a.userId)).size;
    
    return {
      totalWorkflows: analytics.length,
      uniqueUsers,
      byDomain,
      percentage: Object.entries(byDomain).map(([domain, count]) => ({
        domain,
        count,
        percentage: (count / analytics.length) * 100,
      })),
    };
  },
});
```

### 17.2 Performance Metrics

```typescript
// convex/analytics/performance.ts
export const trackAgentPerformance = mutation({
  args: {
    agentId: v.string(),
    duration: v.number(),      // milliseconds
    tokens: v.number(),
    success: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("agentPerformance", {
      agentId: args.agentId,
      duration: args.duration,
      tokens: args.tokens,
      success: args.success,
      timestamp: Date.now(),
    });
  },
});

export const getAgentPerformanceStats = query({
  args: { agentId: v.string() },
  handler: async (ctx, args) => {
    const stats = await ctx.db
      .query("agentPerformance")
      .withIndex("by_agent", q => q.eq("agentId", args.agentId))
      .last(100)
      .collect();
    
    const durations = stats.map(s => s.duration);
    const successRate = stats.filter(s => s.success).length / stats.length;
    
    return {
      avgDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
      minDuration: Math.min(...durations),
      maxDuration: Math.max(...durations),
      successRate,
      totalTokens: stats.reduce((a, s) => a + s.tokens, 0),
    };
  },
});
```

### 17.3 Cost Analytics

```typescript
// convex/analytics/costs.ts
export const trackCost = mutation({
  args: {
    workflowId: v.id("workflows"),
    agentId: v.string(),
    cost: v.number(),
    provider: v.string(),
    model: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("costTracking", {
      workflowId: args.workflowId,
      agentId: args.agentId,
      cost: args.cost,
      provider: args.provider,
      model: args.model,
      timestamp: Date.now(),
    });
  },
});

export const getCostAnalytics = query({
  args: { startDate: v.number(), endDate: v.number() },
  handler: async (ctx, args) => {
    const costs = await ctx.db
      .query("costTracking")
      .withIndex("by_timestamp", q =>
        q.gte("timestamp", args.startDate).lte("timestamp", args.endDate)
      )
      .collect();
    
    const byDomain = {};
    const byProvider = {};
    const byModel = {};
    
    for (const cost of costs) {
      // Group by domain (from workflow)
      const workflow = await ctx.db.get(cost.workflowId);
      const domain = workflow?.domain || 'unknown';
      byDomain[domain] = (byDomain[domain] || 0) + cost.cost;
      
      // Group by provider
      byProvider[cost.provider] = (byProvider[cost.provider] || 0) + cost.cost;
      
      // Group by model
      byModel[cost.model] = (byModel[cost.model] || 0) + cost.cost;
    }
    
    return {
      totalCost: costs.reduce((sum, c) => sum + c.cost, 0),
      byDomain,
      byProvider,
      byModel,
      workflowCount: new Set(costs.map(c => c.workflowId)).size,
    };
  },
});
```

---

## Summary

### What We're Building

**Genesis V4** is a universal autonomous AI agent platform that combines:

1. **Suna's Architecture**: Autonomous agents, tool system, dynamic execution
2. **Genesis's Strengths**: Voice interface, UltraContext, Convex backend
3. **almostnode's Speed**: Instant browser-based runtime
4. **Enterprise Features**: Error handling, cost management, quality assurance

### Key Differentiators

✅ **Domain Agnostic**: Not just software—marketing, legal, research, finance, healthcare
✅ **Autonomous**: Agents decide what to do, not fixed pipelines
✅ **Tool-Enabled**: Browse web, search data, call APIs, run code
✅ **Instant**: almostnode for 0-delay preview (10x faster)
✅ **Conversational**: Voice-first like current Genesis
✅ **Resilient**: Error handling, circuit breakers, fallbacks
✅ **Cost-Controlled**: Budget limits, optimization, tracking
✅ **Quality-Assured**: Validation, consistency checks, human checkpoints

### Success Metrics

- **5+ Domains** supported (Software, Marketing, Legal, Research, Finance)
- **3-5 min** average execution time (parallel agents)
- **0s** sandbox startup (almostnode)
- **<5s** tool execution latency
- **99.9%** uptime (circuit breakers)
- **<$10** average cost per workflow
- **10x** faster than WebContainers
- **50+** agent templates across domains

### Next Steps

1. **Review this roadmap** - Validate approach and priorities
2. **Start Phase 1** - Intent router and domain configuration
3. **Set up almostnode** - Sandbox environment preparation
4. **Design Marketing Swarm** - First new domain
5. **Plan Resources** - Team allocation and timeline

---

**Questions or Need Clarification?**

This roadmap covers high-level architecture. For specific implementation details on any component:
- Intent Router design
- almostnode integration specifics
- Tool system architecture
- Domain swarm creation
- Migration strategies
- Error handling implementation
- Cost management setup

Let me know which area you'd like to dive deeper into!
