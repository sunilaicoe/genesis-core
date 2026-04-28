# ADR-001: Contract-Gated Quality Protocol

## Status

Accepted

## Context

Genesis v1 generates 20 documents from a voice conversation, but has no way to verify if the outputs are correct. There's no quality assurance — the pipeline runs to completion regardless of output quality.

We need a deterministic verification system that can check every agent output against defined quality rules.

## Decision

Implement a Contract-Gated Quality Protocol with four verification layers:

1. **Structural** — Required sections, section count, word count
2. **Content** — Keyword matching per REQ-ID
3. **Cross-Reference** — Upstream agent output references
4. **Style** — No placeholders, markdown structure, format

Each agent has a `ContractDefinition` that defines what its output MUST contain. Verification is deterministic — no LLM involved.

Failed outputs retry with feedback (max 3 attempts), then escalate to Human Gate.

## Consequences

**Positive:**
- Every agent output is verified before acceptance
- Deterministic — same input always produces same result
- Traceable — REQ-ID → Artefact → Test
- Auto-fix — retry loop with failure feedback
- Human escalation for persistent failures

**Negative:**
- More code to maintain per agent
- Keyword matching may miss semantic issues
- Need to define contracts for all 21 agents

## Related

- Architecture Plan v2.0, Section 7: Quality Protocol
- ADK v2 LoopAgent pattern
