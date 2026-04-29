# Genesis v2 — Task Board & Contribution Guide

## How We Work

- **Main branch** = stable, always deployable
- **Feature branches** = `feature/<description>` (e.g., `feature/contract-verification`)
- **Pull requests** = all code goes through PR, Rohith reviews architecture, Sunil reviews UI/UX
- **Daily updates** = email updates to each other on progress
- **Weekly update to Srinivas** = milestone summary every Friday

## Branch Naming

```
feature/contract-verification-engine
feature/graph-workflow-dag
feature/ultracontext-output-key
feature/agent-memory-system
feature/dag-review-approval-ui
fix/context-dilution-bug
refactor/actions-ts-to-agents
```

---

## Project Status

| Item | Status | Details |
|------|--------|---------|
| **GitHub Repo** | ✅ Live | [AI-Centre-of-Excellence/genesis-core](https://github.com/AI-Centre-of-Excellence/genesis-core) |
| **Convex Project** | ✅ Deployed | `dev:clean-bee-428` — [Dashboard](https://dashboard.convex.dev/d/clean-bee-428) |
| **Convex URL** | ✅ Active | `https://clean-bee-428.eu-west-1.convex.cloud` |
| **Schema** | ✅ Deployed | 37 tables (33 v1 + 4 v2) |
| **Functions** | ✅ Working | 170+ Convex functions live |
| **CI/CD** | ✅ Active | GitHub Actions on PRs |
| **Stack** | ✅ Locked | Next.js 14 + Convex + TanStack + Tailwind |

### .env.local (for all developers)

```env
CONVEX_DEPLOYMENT=dev:clean-bee-428
NEXT_PUBLIC_CONVEX_URL=https://clean-bee-428.eu-west-1.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://clean-bee-428.eu-west-1.convex.site
```

> ⚠️ **IMPORTANT:** Everyone uses the SAME Convex project (`clean-bee-428`). Do NOT create separate Convex projects.

---

## PHASE 1: Foundation (Weeks 1-4)

### Rohith's Tasks
- [ ] P1-R1: Port voice pipeline (Ultravox, UltraContext, Auth, Skills)
- [ ] P1-R2: Contract verification engine (requirements.yaml, verifier, retry loop)
- [ ] P1-R3: REQ-ID traceability system
- [ ] P1-R4: UltraContext output_key pattern per agent
- [ ] P1-R5: Convex Agent Component integration (first 3 agents)
- [ ] P1-R6: Two-Zone Doctrine enforcement (planning vs execution)

### Sunil's Tasks
- [x] P1-S1: Set up Convex dev environment ✅ *Completed Apr 28 — using clean-bee-428*
- [x] P1-S2: Port existing Convex schema (37 tables) ✅ *Completed Apr 28*
- [x] P1-S3: Port skill system (20 agent skill folders) ✅ *Completed Apr 28*
- [ ] **P1-S4: Port validation system (XML, JSON, HTML, Mermaid)** ⬅️ *NEXT — Start immediately*
- [ ] **P1-S5: Build contract verification status UI (PASS/FAIL dashboard)** ⬅️ *After S4*
- [ ] **P1-S6: Port demo config and 5-phase conversation system** ⬅️ *After S5*

### Shared Tasks
- [x] P1-A1: Code review process setup ✅ *PR-based reviews, Rohith reviews architecture*
- [ ] P1-A2: Testing framework (Vitest + Convex test helpers)
- [x] P1-A3: CI/CD pipeline (GitHub Actions) ✅ *Active on PRs*

---

## PHASE 2: Workflow (Weeks 5-8)

### Rohith's Tasks
- [ ] P2-R1: Graph-based DAG engine (WorkflowManager, step.runAction)
- [ ] P2-R2: Conditional routing logic
- [ ] P2-R3: Partial resume on failure
- [ ] P2-R4: Parallel execution with dependency resolution

### Sunil's Tasks
- [ ] P2-S1: DAG review/approval UI (Srinivas requirement)
- [ ] P2-S2: Workflow visualization (graph view of agent pipeline)
- [ ] P2-S3: Agent execution dashboard (status, timing, outputs)
- [ ] P2-S4: Human-in-the-loop approval interface

---

## PHASE 3: Intelligence (Weeks 9-12)

### Rohith's Tasks
- [ ] P3-R1: Agent memory system (session/pattern/feedback types)
- [ ] P3-R2: Nightly batch memory consolidation
- [ ] P3-R3: Evaluation framework (trajectory eval)
- [ ] P3-R4: Flywheel gap detection engine
- [ ] P3-R5: Automatic skill creation from patterns

### Sunil's Tasks
- [ ] P3-S1: Memory visualization dashboard
- [ ] P3-S2: Skill marketplace UI (browse, install, rate)
- [ ] P3-S3: Gap detection alerts UI
- [ ] P3-S4: Evaluation results dashboard

---

## PHASE 4: Platform (Weeks 13-16)

### Rohith's Tasks
- [ ] P4-R1: SaaS infrastructure (multi-tenant)
- [ ] P4-R2: Training pipeline
- [ ] P4-R3: API design for external integrations

### Sunil's Tasks
- [ ] P4-S1: Landing page and marketing site
- [ ] P4-S2: Admin panel
- [ ] P4-S3: Onboarding flow
- [ ] P4-S4: Billing/subscription UI

---

## Communication

- **Daily**: Email updates on what we completed / blockers
- **Weekly**: Friday summary to Srinivas (hi@aicoe.io)
- **Code**: GitHub PRs with descriptions
- **Urgent**: Direct message

## Key Files to Understand (from v1)

| Priority | File | Purpose |
|----------|------|---------|
| 1 | `convex/actions.ts` | 20-agent pipeline (1282 lines) |
| 2 | `convex/schema.ts` | 37 tables |
| 3 | `convex/skills/skillLoader.ts` | Dynamic prompt loading |
| 4 | `convex/lib/uc.ts` | UltraContext helpers |
| 5 | `convex/lib/constants.ts` | Agent mappings, document titles |
| 6 | `app/demo-config.ts` | 5-phase conversation, persona adaptation |

## Code Standards

- TypeScript strict mode
- ESLint + Prettier
- Meaningful commit messages: `feat:`, `fix:`, `refactor:`, `docs:`
- All functions documented with JSDoc
- Tests required for contract verification logic
