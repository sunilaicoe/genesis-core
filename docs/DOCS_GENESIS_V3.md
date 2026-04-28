# Genesis Platform V3 - Technical Documentation

## Overview
Genesis V3 is an AI-powered product discovery platform that transforms real-time voice interviews into strategic project artifacts (PRDs, BRDs, Mockups). It leverages a reactive architecture for instant visualization.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Lucide React
- **Voice AI**: Ultravox Client SDK (Llama 3.3 70B)
- **Real-time Backend**: Convex (Reactive DB & Orchestration)
- **Context Management**: UltraContext (Session versioning & forking)
- **Live Preview**: WebContainer API (Browser-based Node.js runtime)

## Core Architecture (V3 - Post-Call Reveal)

### 1. Two-Phase Interaction
- **Focus Mode (During Call)**: Prioritizes the voice orb and live transcript. The user is in a "flow state" with the AI, describing their vision without distractions.
- **Workspace Mode (Post-Call)**: Triggered automatically when the call ends. The UI transforms into a comprehensive project workspace.

### 2. 16-Agent Dependency Pipeline
Genesis V3 uses a sophisticated orchestration layer in `convex/actions.ts` that manages a 6-level dependency graph:
1. **Foundation**: Vision & Strategy, Use Cases.
2. **Strategy & Core**: Personas, UI Flows, Synthetic Data, BRD.
3. **Specifications**: Roadmap, PRD, Functional Requirements.
4. **Execution & Design**: GTM, Test Cases, Mockups, System Architecture.
5. **Technical**: Advanced Tech Architecture.
6. **Finalization**: BOM (Bill of Materials), Implementation Plan.

### 3. Document Explorer & Rendering
- **Categorization**: Artifacts are grouped into Strategy, Product, Design, Technical, and Delivery buckets.
- **Rich Rendering**:
    - **Architecture**: Automated Mermaid.js diagram generation.
    - **Tables**: Specialized styling for Test Cases and BOM (Cost analysis).
    - **Interactive Mockups**: WebContainer integration for live React previews.

## Environment Variables
Create a `.env.local` file with the following:
```env
# Convex
NEXT_PUBLIC_CONVEX_URL=your_convex_url

# Ultravox
ULTRAVOX_API_KEY=your_ultravox_key

# UltraContext
ULTRACONTEXT_API_KEY=your_ultracontext_key
```

### Production Key Policy
- `ULTRACONTEXT_API_KEY` must be server-only.
- Do not use `NEXT_PUBLIC_ULTRACONTEXT_API_KEY`.
- Set `ULTRACONTEXT_API_KEY` in:
  - Vercel project environment variables (for Next.js API routes)
  - Convex deployment environment variables (for Convex actions that call UltraContext)

## Setup Instructions
1. Install dependencies: `pnpm install`
2. Start Convex: `npx convex dev`
3. Run the app: `pnpm run dev`

## Deployment
Genesis V3 is optimized for deployment on **Vercel**. Ensure all environment variables are configured in the Vercel dashboard.
