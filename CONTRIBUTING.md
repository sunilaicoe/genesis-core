# Contributing to Genesis Core

## Branch Strategy

- `main` — Stable, always deployable. Protected. Never push directly.
- `feature/<description>` — Feature branches. All work goes here.
- `fix/<description>` — Bug fixes.
- `refactor/<description>` — Code refactoring.

## Branch Naming

```
feature/contract-verification-engine
feature/graph-workflow-dag
feature/agent-memory-system
feature/dag-review-approval-ui
fix/context-dilution-bug
refactor/actions-ts-to-agents
```

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with clear, atomic commits
3. Push and create a Pull Request
4. At least 1 approval required before merge
5. CI must pass (lint, type-check, tests)
6. Squash merge into `main`

## Commit Messages

Use conventional commits:

```
feat: add contract verification engine
fix: resolve context dilution in UltraContext
refactor: extract agent definitions to separate files
docs: update architecture plan
test: add contract verifier unit tests
chore: update dependencies
```

## Code Standards

- **TypeScript strict mode** — No `any` types without justification
- **ESLint + Prettier** — Auto-formatted on save
- **JSDoc** — All public functions documented
- **Tests** — Required for contract verification logic
- **No duplication** — DRY principle. If you write it twice, extract it.

## File Organization

```
src/
├── contracts/           # Contract verification (v2)
│   ├── definitions/     # Per-agent contract definitions
│   ├── verifier.ts      # Verification logic
│   ├── extractor.ts     # Requirement extraction
│   ├── types.ts         # TypeScript types
│   └── index.ts         # Public API
├── skills/              # Agent skill definitions
│   └── aicoe-*/         # Individual skills
├── lib/                 # Shared utilities
└── *.ts                 # Convex functions
```

## Adding a New Agent

1. Create skill folder: `convex/skills/aicoe-my-agent/`
   - `SKILL.md` — Agent instructions
   - `template.md` — Output template
   - `references/` — Reference materials

2. Create contract: `convex/contracts/definitions/my-agent.ts`
   - Define `mustAddress` checks
   - Define `structure` requirements
   - Define `crossReferences` to upstream agents
   - Define `styleChecks`

3. Register contract in `convex/contracts/index.ts`

4. Add agent config to `convex/agentConfigs.ts`

## Testing

```bash
# Run all tests
npm test

# Run specific test
npm test -- --grep "contract"

# Run with coverage
npm test -- --coverage
```

## Questions?

Contact Rohith Bollineni (rohith@aicoe.io) or Sunil Pitti (sunil@aicoe.io).
