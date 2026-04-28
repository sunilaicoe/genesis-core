# Genesis Core

**Autonomous Agent Platform with Contract-Gated Quality, Graph Workflows, and Flywheel Learning**

Built on Convex (TypeScript) + Next.js 14 + React 18

---

## Overview

Genesis transforms from a 16-agent pipeline into a self-improving autonomous agent platform where each agent has skills, memory, and quality contracts — running on graph-based workflows with deterministic verification.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    GENESIS PLATFORM v2.0                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  LAYER 1: AGENT RUNTIME (Convex Agent Component + Custom)        │
│  ├── Each Agent Has: Skills, Memory, Tools, Contracts            │
│  ├── 20+ specialized agents with versioned skill folders         │
│  └── Convex reactive backend with real-time sync                 │
│                                                                  │
│  LAYER 2: QUALITY PROTOCOL (Contract-Gated)                      │
│  ├── Deterministic PASS/FAIL verification per agent output       │
│  ├── Structural + Content + Cross-reference + Style checks       │
│  ├── Loop retry pattern (max 3 attempts, then Human Gate)        │
│  └── Full traceability: REQ-ID → Artefact → Test                 │
│                                                                  │
│  LAYER 3: CONTEXT & ORCHESTRATION                                │
│  ├── UltraContext — 4-layer shared memory                        │
│  ├── Graph DAG engine — dynamic routing, conditional branches    │
│  ├── Two-Zone Doctrine — Planning (LLM) + Execution (deterministic)│
│  └── Convex Workflow Component — durable, resumable              │
│                                                                  │
│  LAYER 4: FLYWHEEL & LEARNING                                    │
│  ├── Gap detection → Skill creation → Better next session        │
│  ├── Agent memory — persistent learning per tenant               │
│  └── Every session makes the platform smarter                    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Five Pillars

1. **Convex Backend** — Reactive DB, Agent Component, Workflow Component, Vector Search
2. **UltraContext** — 4-layer shared memory (Session, Tenant, Agent, Global)
3. **Contract-Gated Quality Protocol** — Deterministic verification per REQ-ID
4. **Graph-Based Workflow Engine** — Dynamic DAG routing, durable/resumable
5. **Flywheel & Learning** — Gap detection, skill creation, demand ranking

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Convex (TypeScript, reactive, serverless) |
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS |
| Agent Framework | Convex Agent Component (`@convex-dev/agents`) |
| Workflow Engine | Convex Workflow Component (`@convex-dev/workflow`) |
| Voice AI | Ultravox + Llama 3.3 70B |
| LLM | OpenRouter API (Gemini Flash) |
| Auth | Magic link via Resend |
| Quality | Contract-Gated Verification (custom, deterministic) |
| Learning | Flywheel + Gap Detection (custom) |

## Project Structure

```
genesis-core/
├── .github/workflows/     # GitHub Actions CI/CD
├── app/                   # Next.js App Router
│   ├── admin/             # Admin dashboard
│   ├── api/               # API routes
│   ├── auth/              # Auth provider + pages
│   ├── dashboard/         # User dashboard
│   ├── landing/           # Landing page
│   └── components/        # Shared UI components
├── docs/                  # Documentation
│   ├── genesis-architecture-plan-v2.md
│   ├── TASK_BOARD.md
│   └── API_DOCUMENTATION.md
├── lib/                   # Frontend utilities
├── public/                # Static assets
├── src/                   # Convex backend (server-side)
│   ├── contracts/         # Contract verification engine
│   │   ├── verifier.ts    # Deterministic PASS/FAIL checks
│   │   ├── extractor.ts   # Requirement extraction
│   │   ├── types.ts       # TypeScript types
│   │   ├── index.ts       # Contract registry
│   │   └── definitions/   # Per-agent contract definitions
│   ├── skills/            # 21 agent skill folders
│   │   ├── skillLoader.ts # Dynamic prompt loading
│   │   └── aicoe-*/       # Individual agent skills
│   ├── lib/               # Shared Convex utilities
│   │   ├── uc.ts          # UltraContext helpers
│   │   ├── constants.ts   # Agent mappings
│   │   └── auth.ts        # Auth helpers
│   ├── schema.ts          # Database schema (37 tables)
│   ├── actions.ts         # 20-agent pipeline orchestration
│   ├── workflows.ts       # Workflow management
│   ├── artifacts.ts       # Document storage
│   └── ...                # Other Convex functions
└── tests/                 # Test files
```

## Quick Start

```bash
# Clone
git clone https://github.com/AI-Centre-of-Excellence/genesis-core.git
cd genesis-core

# Install dependencies
npm install

# Set up Convex (creates new project or links existing)
npx convex dev

# Start Next.js dev server
npm run dev
```

## Convex Schema (37 Tables)

### Core Tables
- `workflows` — Workflow instances
- `artifacts` — Generated documents
- `agentExecutions` — Agent execution tracking
- `agentConfigs` — Agent configuration
- `progress` — Real-time progress tracking

### User & Auth
- `users` — User accounts
- `magicLinks` — Auth tokens
- `apiKeys` — API key management
- `whitelist` — Admin whitelist

### v2 Tables (Contract-Gated Quality)
- `contractVerifications` — PASS/FAIL results per agent output
- `agentMemories` — Persistent learning per agent per tenant
- `gapList` — Flywheel gap detection
- `workflowDagNodes` — Graph-based workflow engine

## Contract Verification Engine

Every agent output goes through deterministic verification:

```
Agent Output
      ↓
┌─────────────────────────────────────────┐
│ STRUCTURAL CHECK                         │
│ - Required sections present              │
│ - Section count within range             │
│ - Word count within range                │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│ CONTENT CHECK                            │
│ - All REQ-IDs addressed                  │
│ - Keyword matching per requirement       │
│ - Minimum match threshold                │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│ CROSS-REFERENCE CHECK                    │
│ - References upstream agent outputs      │
│ - Links to vision/personas/etc.          │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│ STYLE CHECK                              │
│ - No placeholder text                    │
│ - Proper markdown structure              │
│ - Agent-specific format validation       │
└─────────────────────────────────────────┘
      ↓
  PASS → Next agent
  FAIL → Retry with feedback (max 3x)
  STILL FAIL → Human Gate escalation
```

## 16-Week Roadmap

| Phase | Weeks | Focus |
|-------|-------|-------|
| Phase 1 | 1-4 | Foundation — Contract verification, port voice pipeline, Agent Component |
| Phase 2 | 5-8 | Workflow — Graph DAG engine, conditional routing, DAG review UI |
| Phase 3 | 9-12 | Intelligence — UltraContext, agent memory, evaluation, flywheel |
| Phase 4 | 13-16 | Platform — SaaS infra, training, skill marketplace, launch |

## Team

| Name | Role | Focus |
|------|------|-------|
| Rohith Bollineni | CTO / Lead Architect | Architecture, Backend, ML, Contract Verification, UltraContext |
| Sunil Pitti | Full-Stack Developer | Convex/TypeScript, UI/UX, Frontend Components |

## License

Proprietary — AI Centre of Excellence (AICOE)
