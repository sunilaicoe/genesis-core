# ADR-005: Agent Delegation & Inter-Agent Communication

## Status

Accepted

## Context

Genesis V3 agents are isolated function calls. They cannot:
- Spawn sub-agents for parallel work
- Validate upstream agent output
- Request regeneration from upstream agents
- Ask clarifying questions to other agents

This means the architecture agent can't spawn a research sub-agent when it needs cloud provider data. The BRD agent can't reject a poorly written vision statement from the vision agent. Agents operate in isolation.

## Decision

Implement two complementary capabilities:

### 1. Agent Delegation (Sub-Agent Spawning)

Agents can spawn sub-agents for parallel work, with a maximum of 2 delegation levels:

```
Level 0: Main Agent (e.g., Architecture Agent)
  ├── Level 1: Sub-Agent (e.g., Research Sub-Agent)
  │   └── Level 2: Sub-Sub-Agent (e.g., Data Analysis Sub-Agent)
  └── Level 1: Sub-Agent (e.g., Compliance Sub-Agent)
```

**Rules:**
- Max 2 levels deep (prevents infinite recursion)
- Sub-agents get restricted toolset (no delegation beyond level 2)
- Results aggregated back to parent agent
- Sub-agents share parent's session context

### 2. Inter-Agent Communication Protocol

Agents can validate upstream output and request fixes:

```
Vision Agent → output → BRD Agent
  → BRD Agent validates output
  → If REJECTED: sends feedback to Vision Agent
  → Vision Agent regenerates with feedback
  → BRD Agent re-validates
  → If PASSED: continues
```

**Validation checks:**
- Required fields present
- Minimum content length
- Required keywords/concepts
- Cross-reference consistency

## Consequences

**Positive:**
- Architecture agent can spawn research sub-agent when needed
- Agents self-correct through validation feedback
- Parallel work reduces total pipeline time
- Quality improves through inter-agent review

**Negative:**
- Delegation adds latency (sub-agent must complete before parent continues)
- Risk of delegation loops (mitigated by max depth)
- Sub-agent toolset must be carefully restricted
- Debugging is harder with nested agent calls

## Related

- Architecture Document: `docs/GENESIS_ARCHITECTURE.md`, Section 7
- ADR-001: Contract-Gated Quality Protocol (contract verification is separate from inter-agent validation)
- ADR-004: Dynamic Agent System (delegation is per-agent capability)
