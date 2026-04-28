# CLAUDE.md — Genesis Voice Agent

## Overview
Genesis is an AI-powered product discovery platform that transforms real-time voice interviews into comprehensive SDLC documents (PRDs, BRDs, mockups, etc.) via a 20-agent pipeline. One 5-minute voice conversation → 20 documents.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Lucide React, Framer Motion
- **Voice AI**: Ultravox Client SDK (Llama 3.3 70B)
- **Backend/DB**: Convex (reactive database + serverless functions)
- **Context Management**: UltraContext (session versioning & forking)
- **Live Preview**: CodeSandbox SDK (mockup previews)
- **Auth**: Magic link email auth via Resend
- **AI Models**: OpenRouter API
- **Deployment**: Vercel

## Repository
- **Origin**: `https://github.com/BollineniRohith123/Genesis-Voice-Agent`
- **Dev port**: `3012` (configured in package.json)

## Directory Structure
```
├── app/                    # Next.js App Router pages & API routes
│   ├── actions/            # Server actions (mockup generation)
│   ├── api/                # API routes (auth, ultravox, ultracontext, sandbox, PDF)
│   ├── backlog/            # Backlog view
│   ├── components/         # Shared UI components
│   ├── dashboard/          # User dashboard
│   ├── landing/            # Landing page
│   ├── login/              # Auth pages
│   ├── roadmap/            # Roadmap view
│   ├── sandbox/            # Sandbox/preview pages
│   └── share/              # Shared artifact views
├── convex/                 # Convex backend (schema, mutations, queries, actions)
│   ├── schema.ts           # Database schema (all tables)
│   ├── actions.ts          # 20-agent pipeline orchestration
│   ├── requirements.ts     # Requirements tracking queries/mutations
│   ├── workflows.ts        # Workflow management
│   ├── artifacts.ts        # Generated document storage
│   ├── agentConfigs.ts     # Agent configuration
│   ├── agentExecutions.ts  # Agent execution tracking
│   ├── skills/             # Agent skill definitions
│   └── lib/                # Shared Convex utilities
├── lib/                    # Frontend utilities (auth, types, design tokens, etc.)
├── scripts/                # Dev/ops scripts (seeding, diagnostics, validation)
├── roadmap/                # Product roadmap & planning docs
│   ├── v4-todo.md          # V4 outstanding work items
│   └── vision.md           # Long-term product vision
├── public/                 # Static assets
└── DOCS_GENESIS_V3.md      # V3 technical documentation
```

## Requirements & Roadmap

### Where Requirements Live
- **Convex DB tables**: `requirementBatches`, `requirements`, `testCases` — the live requirements tracking system
  - Batches group related requirements (e.g. "3-1-SK-fixes")
  - Each requirement has phases: Schema, Backend, Frontend, Seed Data, QA
  - Test cases link to requirements with pass/fail/pending status
- **`convex/requirements.ts`**: Queries and mutations for requirements CRUD
- **`scripts/seed-test-scripts.mjs`**: Seeds test data for requirements
- **`roadmap/v4-todo.md`**: V4 feature backlog extracted from roadmap (task-level checklist)
- **`roadmap/vision.md`**: Long-term product vision and strategy
- **`app/roadmap/page.tsx`**: UI page for viewing roadmap

### Convex Schema — Requirements Tables
```
requirementBatches  → batchId, title, description, status (active/completed/archived)
requirements        → batchId, reqId, title, phase, status, files[], implPlan[]
testCases           → batchId, reqId, tcId, description, expectedResult, testScript, result
```

## Core Architecture

### 20-Agent Pipeline (6 Levels)
1. **Foundation**: Vision & Strategy, Use Cases
2. **Strategy & Core**: Personas, UI Flows, Synthetic Data, BRD
3. **Specifications**: Roadmap, PRD, Functional Requirements
4. **Execution & Design**: GTM, Test Cases, Mockups, System Architecture
5. **Technical**: Database Design, API Design, Security Spec, Testing Strategy, DevOps, Style Guide
6. **Finalization**: BOM (Bill of Materials), Implementation Plan

### Two-Phase UX
- **Focus Mode** (during call): Voice orb + live transcript, user describes their vision
- **Workspace Mode** (post-call): Full project workspace with all generated artifacts

## Git & PRs
- **Branch**: `srinivas-karri` (PR to `main`)
- **GitHub token** (`aicoe-code`) does NOT have access to create PRs via the GitHub API on this repo
- **Use `gh` CLI instead** for creating PRs:
  ```bash
  gh pr create --base main --head srinivas-karri --title "..." --body "..."
  ```
- The `gh` CLI is authenticated as `aicoe-code` via keyring and has `repo` scope

## Commands
```bash
pnpm install              # Install dependencies
npx convex dev            # Start Convex backend (required)
pnpm run dev              # Start Next.js on port 3012
pnpm run build            # Production build
pnpm run lint             # ESLint
```

## Environment Variables
See `.env.example` for full list. Key ones:
- `OPENROUTER_API_KEY` — AI model access
- `CONVEX_DEPLOYMENT` / `NEXT_PUBLIC_CONVEX_URL` — Convex connection
- `ULTRAVOX_API_KEY` — Voice AI (server-only, set in Convex env too)
- `ULTRACONTEXT_API_KEY` — Context management (server-only)
- `CSB_API_KEY` — CodeSandbox for mockup previews
- `RESEND_API_KEY` / `RESEND_FROM_EMAIL` — Magic link auth
- `NEXT_PUBLIC_APP_URL` — App URL for magic links

## Key Files
| File | Purpose |
|------|---------|
| `convex/schema.ts` | Full database schema (workflows, artifacts, users, requirements, etc.) |
| `convex/actions.ts` | 20-agent pipeline orchestration |
| `convex/requirements.ts` | Requirements tracking backend |
| `middleware.ts` | Auth middleware |
| `lib/types.ts` | Shared TypeScript types |
| `DOCS_GENESIS_V3.md` | Detailed V3 technical docs |

## Auth & Session Architecture (Critical)

### Cookie & Token Flow
- `session_token` cookie is **httpOnly** — JavaScript (`document.cookie`) CANNOT read it
- Server-side API routes (`/api/auth/session`, `/api/auth/verify`) read it via `request.cookies`
- Frontend components get the token via `useAuth().sessionToken` from `AuthProvider`
- **Never use `document.cookie` to read `session_token`** — always use `useAuth()`

### AuthProvider (`app/auth/AuthProvider.tsx`)
- Calls `/api/auth/session` on mount → gets `{ user, sessionToken }`
- Exposes: `user`, `sessionToken`, `isAuthenticated`, `isAdmin`, `refreshSession`, `logout`
- `isAdmin` = `user.role === "admin"` (role comes from Convex `users` table)

### Admin Role Flow
- Whitelist seed in `convex/whitelist.ts` defines initial admins (hi@aicoe.io, rohith@aicoe.io, sunil@aicoe.io)
- Role is assigned at user creation time from whitelist entry
- `user.role` field is **optional** in schema (some legacy users lack it, defaults to `"user"`)
- `convex/lib/auth.ts` has `requireUser()` and `requireAdmin()` helpers for Convex mutations

### Magic Link Flow
- `app/api/auth/send-magic-link/route.ts` → generates token via Convex, sends email via Resend
- In **development**, magic link URL uses the derived request URL (localhost:3012)
- In **production**, uses `APP_URL` / `NEXT_PUBLIC_APP_URL` env vars
- Tokens are single-use — once verified, they cannot be reused

### Multi-Deployment Gotcha
- `.env` has `CONVEX_URL` pointing to one deployment (e.g. `jovial-marmot-891`)
- `.env.local` overrides `NEXT_PUBLIC_CONVEX_URL` and `CONVEX_DEPLOYMENT` to another (e.g. `rapid-bullfrog-423`)
- **Both `CONVEX_URL` and `NEXT_PUBLIC_CONVEX_URL` must point to the same deployment** in `.env.local`
- `CONVEX_URL` is used by server-side API routes; `NEXT_PUBLIC_CONVEX_URL` by the frontend Convex client
- If they mismatch, sessions created on one deployment can't be validated on the other
- Always run `npx convex dev --once` after schema/function changes to push to the active dev deployment

### Resend Email (Dev vs Prod)
- Dev uses `onboarding@resend.dev` (free test sender) — rate limited, may batch/delay emails
- Prod uses `noreply@aicoe.io` (verified domain)
- Test emails via Convex CLI: `node -e` with `ConvexHttpClient` to call `auth:requestMagicLink` directly

## V4 Roadmap Highlights
- Intent Router for multi-domain support (software, marketing, legal, etc.)
- Swarm Registry (configurable agent groups per domain)
- Marketing Swarm (5-7 agents)
- almostnode integration (replacing WebContainers)
- See `roadmap/v4-todo.md` for full checklist
