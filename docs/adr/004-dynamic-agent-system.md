# ADR-004: Dynamic Agent System (Intent Router + DAG Planner)

## Status

Accepted

## Context

current Genesis uses a static 20-agent pipeline that runs the same agents in the same order for every input, regardless of domain, compliance requirements, or user preferences. This means:

- A healthcare app gets the same pipeline as a fintech platform
- No domain-specific agents (HIPAA, PCI-DSS) are ever added
- Skills are hardcoded to agents, never loaded dynamically
- The pipeline can't adapt to the specific needs of each session
- No way to detect what the user actually needs before running agents

## Decision

Replace the static pipeline with a dynamic agent system consisting of:

1. **Intent Router** — First agent that runs. Classifies domain, problem type, compliance needs, and extracts entities from the user's voice/text input.

2. **DAG Planner** — Takes Intent Classification and composes a dynamic workflow DAG. Selects which agents to run, in what order, what skills to load, and detects gaps (skills needed but not available).

3. **Dynamic Skill Loading** — Skills are NOT hardcoded to agents. They are loaded at runtime based on domain, compliance requirements, user preferences, and auto-created skills from the flywheel.

4. **Domain Swarms** — Pre-configured agent collections per domain (Software, Marketing, Legal, Research). The Intent Router selects the appropriate swarm, and the DAG Planner customizes it for the specific session.

### How It Works

```
Voice/Text Input
    ↓
Intent Router
  → domain: "healthcare"
  → compliance: ["HIPAA"]
  → cloudProvider: "aws"
  → confidence: 0.92
    ↓
DAG Planner
  → Selects: Software Swarm + HIPAA Compliance Agent
  → Loads: HIPAA skill, AWS architecture skill, healthcare domain skill
  → Detects gap: "HL7/FHIR integration skill not available"
  → Composes DAG: Vision → UseCases → HIPAA-Compliance → BRD → PRD → Architecture
    ↓
Human Gate (optional)
  → User reviews DAG, approves or modifies
    ↓
Execution Zone
  → Walks DAG, runs agents with loaded skills
  → Contract verification at each step
  → Real-time UI updates
```

## Consequences

**Positive:**
- Domain-specific agent selection (healthcare gets HIPAA, fintech gets PCI-DSS)
- Dynamic skill loading based on actual needs
- Gap detection identifies missing capabilities
- Pipeline adapts to each session instead of being one-size-fits-all
- Foundation for multi-domain support (software, marketing, legal, research)

**Negative:**
- More complex than static pipeline
- Intent Router must be accurate (wrong classification = wrong pipeline)
- DAG Planner must handle edge cases (no agents available, circular dependencies)
- Need skill registry with metadata for dynamic loading

## Related

- Architecture Document: `docs/GENESIS_ARCHITECTURE.md`, Sections 4-6
- ADR-001: Contract-Gated Quality Protocol
- ADR-002: Graph-Based Workflow Engine
- ADR-003: Flywheel Learning System
