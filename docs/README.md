# Genesis Core — Platform Documentation

**Version:** 4.0.0  
**Status:** Production-Ready  
**Last Updated:** April 30, 2026

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Getting Started](#getting-started)
4. [Core Components](#core-components)
5. [API Reference](#api-reference)
6. [CLI Reference](#cli-reference)
7. [Deployment](#deployment)
8. [Configuration](#configuration)
9. [Contributing](#contributing)

---

## Overview

Genesis Core is a **dynamic autonomous agent platform** that transforms voice/text input into production-ready documentation through intelligent agent orchestration.

**Key Features:**
- 🧠 **Intent Router** — Classifies domain and entities from user input
- 🔀 **DAG Planner** — Composes dynamic workflows based on intent
- 🤖 **20+ Agent Swarm** — Domain-specific agents with skills and contracts
- ✅ **5-Layer Contract Verification** — Deterministic quality checks
- 🧬 **Agent Delegation** — Sub-agent spawning with context inheritance
- 🔄 **Flywheel Learning** — Gets smarter from every session
- 📊 **Multi-Model Routing** — Cost-optimized LLM selection
- 🔌 **REST API + CLI** — Full programmatic access

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  USER INPUT (Voice/Text)                                     │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  INTENT ROUTER                                               │
│  Domain: software | healthcare | fintech | marketing | ...   │
│  Entities: product, compliance, techStack, cloudProvider     │
│  Confidence: 0-1 (fallback to generic if < 0.6)             │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  DAG PLANNER                                                 │
│  Select agents by domain → Resolve dependencies → Batches    │
│  Gap detection → Skill loading → Rationale generation        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  EXECUTION ZONE (Convex Workflow Component)                  │
│  For each batch (parallel):                                  │
│    1. Load agent context (skills, memory, contracts)         │
│    2. Run agent via Convex Agent Component                   │
│    3. Contract verification (5 layers)                       │
│    4. If FAIL → retry (max 3) → self-heal → human gate      │
│    5. If PASS → save artifact, update memory                 │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  FLYWHEEL                                                    │
│  Gap detection → Demand ranking → Auto skill creation        │
│  Nightly consolidation → Better next session                 │
└─────────────────────────────────────────────────────────────┘
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (recommended)
- Convex account

### Installation

```bash
# Clone the repository
git clone https://github.com/AI-Centre-of-Excellence/genesis-core.git
cd genesis-core

# Install dependencies
pnpm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your keys

# Start development
npx convex dev  # Terminal 1
pnpm dev        # Terminal 2
```

### Quick Start

```typescript
import { classifyIntent } from "./convex/intentRouter";

// Classify user intent
const intent = classifyIntent(
  "Build a HIPAA-compliant patient portal using React and PostgreSQL"
);

console.log(intent.domain);      // "healthcare"
console.log(intent.confidence);  // 0.85
console.log(intent.entities.compliance); // ["HIPAA"]
```

---

## Core Components

### 1. Intent Router (`convex/intentRouter/`)

Classifies user input into domain + entities + confidence.

**Domains:** software, healthcare, fintech, marketing, legal, research

**Entities Extracted:**
- Product name
- Target audience
- Compliance requirements (HIPAA, PCI-DSS, GDPR)
- Cloud provider (AWS, GCP, Azure)
- Tech stack (React, Node.js, PostgreSQL, etc.)

### 2. DAG Planner (`convex/dagPlanner/`)

Composes dynamic workflows from intent classification.

**Features:**
- Dependency resolution (topological sort)
- Parallel batch organization
- Gap detection (missing skills)
- Rationale generation

### 3. Dynamic Skill System (`convex/skillsSystem/`)

Runtime skill loading based on domain, compliance, and tenant preferences.

**Skill Sources (priority order):**
1. Tenant-specific (user customized)
2. Compliance (regulatory requirements)
3. Domain (industry specific)
4. Base (always loaded)
5. Auto-created (from flywheel)

### 4. Contract Verification V2 (`convex/contractsV2/`)

5-layer deterministic verification:

| Layer | Check | Type |
|-------|-------|------|
| A | Structural | Required sections, word count |
| B | Content | Keyword matching per REQ-ID |
| C | Cross-Reference | Upstream agent references |
| D | Style | No placeholders, markdown structure |
| E | Domain | Industry-specific rules |

### 5. Agent Delegation (`convex/agents/`)

Sub-agent spawning with context inheritance.

**Hierarchy:**
```
Orchestrator (depth 0)
├── Worker Agent 1 (depth 1)
│   ├── Sub-Worker 1.1 (depth 2) — cannot delegate further
│   └── Sub-Worker 1.2 (depth 2)
└── Worker Agent 2 (depth 1)
```

### 6. Multi-Model Routing (`convex/models/`)

Cost-optimized model selection:

| Tier | Model | Cost | Use Case |
|------|-------|------|----------|
| Flash | Gemini 2.0 Flash | $0.0001/1k | Classification, extraction |
| Pro | Gemini 2.5 Pro | $0.005/1k | Generation, analysis |
| Premium | Claude Sonnet 4 | $0.015/1k | Complex reasoning |
| Local | Llama 3.3 70B | $0 | Sensitive data |

### 7. Memory System (`convex/memory/`)

Persistent, searchable memory per agent.

**Memory Types:**
- Session: learnings from a single workflow
- Pattern: cross-session patterns
- Feedback: user corrections
- Contract-failure: what failed and how it was fixed

### 8. Flywheel (`convex/flywheel/`)

The platform gets smarter from every session:

```
Session → Gaps → Demand Ranking → Skill Creation → Better Session
```

---

## API Reference

### Base URL
```
https://api.genesis.aicoe.io
```

### Authentication
```bash
# Get token
POST /api/v1/auth/token
Body: { "api_key": "your-api-key" }

# Use token
Authorization: Bearer <token>
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/sessions/trigger` | Trigger artifact generation |
| GET | `/api/v1/sessions` | List sessions |
| GET | `/api/v1/sessions/{id}` | Get session details |
| GET | `/api/v1/sessions/{id}/artifacts` | List artifacts |
| GET | `/api/v1/health` | Health check |

### Trigger Example
```bash
curl -X POST https://api.genesis.aicoe.io/api/v1/sessions/trigger \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "input_type": "text",
    "content": "Build a HIPAA-compliant patient portal",
    "domain": "healthcare",
    "compliance": ["HIPAA"]
  }'
```

---

## CLI Reference

### Installation
```bash
npm install -g @aicoe/genesis-cli
```

### Commands

```bash
# Login
genesis login --api-key YOUR_KEY

# Trigger generation
genesis trigger transcript.md

# Watch for completion
genesis trigger transcript.md --watch

# List sessions
genesis sessions list

# Download artifacts
genesis artifacts download SESSION_ID

# Check status
genesis status

# Initialize project
genesis init --name my-project
```

---

## Deployment

### Convex Backend
```bash
# Deploy functions
npx convex deploy

# Seed data
npx convex run scripts/seed
```

### Open Source Build
```bash
# Build OSS version
./scripts/build-oss.sh

# Push to public repo
./scripts/build-oss.sh --push
```

---

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `CONVEX_DEPLOYMENT` | Convex deployment URL | Yes |
| `OPENROUTER_API_KEY` | OpenRouter API key | Yes |
| `ULTRAVOX_API_KEY` | Ultravox voice API key | For voice |
| `RESEND_API_KEY` | Resend email API key | For auth |

### Pricing Tiers

| Tier | Price | Sessions | Users |
|------|-------|----------|-------|
| Free | $0/mo | 5 | 1 |
| Starter | $49/mo | 50 | 5 |
| Growth | $199/mo | 200 | 20 |
| Enterprise | Custom | Unlimited | Unlimited |
| PAYG | $2/session | Unlimited | 1 |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

MIT License — see [LICENSE](LICENSE)

---

## Support

- 📧 Email: support@aicoe.io
- 🌐 Website: https://aicoe.io/genesis
- 📖 Docs: https://docs.genesis.aicoe.io
