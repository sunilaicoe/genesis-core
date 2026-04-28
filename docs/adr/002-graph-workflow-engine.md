# ADR-002: Graph-Based Workflow Engine

## Status

Accepted

## Context

Genesis v1 uses a linear pipeline with parallel batches. This works for the current 16-agent setup, but breaks down when:

- Dynamic routing needed (domain-specific agents)
- Conditional branching (compliance-specific agents)
- Partial resume (restart from failed node, not scratch)
- Loop refinement (contract retry)
- Nested workflows (subagent spawning)

## Decision

Replace the flat pipeline with a DAG-based orchestration engine using Convex Workflow Component.

Key components:
- **Planning Zone** (LLM-free) — Composes the DAG based on transcript/domain
- **Execution Zone** (Convex Workflow) — Walks the DAG, runs agents, verifies contracts
- **NodeRunner** — Per-node isolation with partial resume
- **Human Gates** — Convex Human Agent for approval on persistent failures

## Consequences

**Positive:**
- Dynamic agent routing based on domain/intent
- Resume from failed node (not restart from scratch)
- Durable execution (survives server crashes)
- Conditional and parallel execution
- Nested workflows for complex tasks

**Negative:**
- More complex than linear pipeline
- Need to design DAG schema and execution engine
- Debugging is harder with dynamic routing

## Related

- Architecture Plan v2.0, Section 5: Graph-Based Workflow Engine
- Google ADK v2 Workflow(BaseNode) pattern
