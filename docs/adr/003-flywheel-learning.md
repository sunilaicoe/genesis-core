# ADR-003: Flywheel Learning System

## Status

Accepted

## Context

Genesis v1 is stateless between sessions. Each session starts fresh — no memory of past interactions, no learning from failures, no improvement over time.

We need a system where the platform gets smarter from every session.

## Decision

Implement a Flywheel Learning System with three components:

1. **Gap Detection** — Identify skills/capabilities the platform needed but didn't have
2. **Skill Creation** — Automatically create new skills from gaps
3. **Agent Memory** — Persistent learning per agent per tenant

### Agent Memory Types

- **session** — Learnings from a session (what worked, what didn't)
- **pattern** — Domain patterns discovered across sessions
- **feedback** — User corrections and preferences
- **contract-failure** — Quality check failures and their fixes

### Gap-Backlog Flywheel

```
Session Run → Gap List → Demand Ranking → New Capability → Better Next Session
```

## Consequences

**Positive:**
- Platform improves with every session
- User preferences persist across sessions
- Domain expertise accumulates
- Quality issues get fixed automatically

**Negative:**
- Memory storage costs
- Need memory consolidation (nightly batch)
- Need PII detection before memory save
- Memory retention policy needed (90 days for sessions, indefinite for patterns)

## Related

- Architecture Plan v2.0, Section 9: Flywheel & Learning
- ADR-001: Contract-Gated Quality Protocol
