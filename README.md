# Genesis Platform v2.0

**Autonomous Agent Platform with Contract-Gated Quality, Graph Workflows, and Flywheel Learning**

Built on Convex (TypeScript) + Next.js 14 + React 18

## Overview

Genesis transforms from a 16-agent pipeline into a self-improving autonomous agent platform where each agent has skills, memory, and quality contracts — running on graph-based workflows with deterministic verification.

## Five Pillars

1. **Convex Backend** — Reactive DB, Agent Component, Workflow Component, Vector Search
2. **UltraContext** — 4-layer shared memory (Session, Tenant, Agent, Global)
3. **Contract-Gated Quality Protocol** — Deterministic PASS/FAIL verification per REQ-ID
4. **Graph-Based Workflow Engine** — Dynamic DAG routing, durable/resumable
5. **Flywheel & Learning** — Gap detection, skill creation, demand ranking

## Two-Zone Doctrine

- **Planning Zone** (LLM-Free) — Read-only, deterministic routing
- **Execution Zone** (Deterministic) — Agent execution with contract verification

## Team

| Name | Role | Focus |
|------|------|-------|
| Rohith Bollineni | CTO / Lead Architect | Architecture, Backend, ML, Contract Verification, UltraContext |
| Sunil Pitti | Full-Stack Developer | Convex/TypeScript, UI/UX, Frontend Components |

## 16-Week Roadmap

| Phase | Weeks | Focus |
|-------|-------|-------|
| Phase 1 | 1-4 | Foundation — Contract verification, port voice pipeline, Agent Component |
| Phase 2 | 5-8 | Workflow — Graph DAG engine, conditional routing, DAG review UI |
| Phase 3 | 9-12 | Intelligence — UltraContext, agent memory, evaluation, flywheel |
| Phase 4 | 13-16 | Platform — SaaS infra, training, skill marketplace, launch |

## Getting Started

```bash
# Clone
git clone https://github.com/rohithbollineni-aicoe/genesis-v2-platform.git
cd genesis-v2-platform

# Install dependencies
npm install

# Set up Convex
npx convex dev
```

## Current Codebase (v1)

- 131 TypeScript files, 26,650 LOC
- 33 Convex tables, 20 agent skills
- Stack: Next.js 14 + React 18 + Convex + Tailwind + Radix/shadcn

## Architecture Document

See `docs/genesis-architecture-plan-v2.md` for the full architecture plan.

## License

Internal — AI Centre of Excellence (AICOE)
