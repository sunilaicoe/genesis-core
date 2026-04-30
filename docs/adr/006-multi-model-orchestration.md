# ADR-006: Multi-Model Orchestration

## Status

Accepted

## Context

current Genesis uses a single LLM (OpenRouter / Gemini Flash) for all 20 agents. This means:
- Simple classification tasks use the same expensive model as complex reasoning
- No cost optimization based on task complexity
- No fallback when primary model is unavailable
- Sensitive data (HIPAA, financial) goes through external APIs

## Decision

Implement multi-model routing where different agents use different LLMs based on task complexity and data sensitivity:

### Model Tiers

| Tier | Use Case | Models | Cost |
|------|----------|--------|------|
| Fast | Classification, extraction, verification | Gemini 2.0 Flash, GPT-4o-mini | $0.001-0.01/task |
| Balanced | Generation, analysis, synthesis | Gemini 2.5 Pro, GPT-4o | $0.01-0.10/task |
| Complex | Architecture, PRD, implementation planning | Claude Sonnet, GPT-4o | $0.05-0.50/task |
| Local | Sensitive data (HIPAA, financial) | Ollama/Llama 3.3 70B | $0 (self-hosted) |

### Routing Logic

```typescript
const MODEL_ROUTING = {
  "intent-router": "fast",           // Classification
  "requirement-extractor": "fast",   // Extraction
  "contract-verifier": "fast",       // Verification
  "use-cases": "balanced",           // Generation
  "personas": "balanced",            // Generation
  "brd": "balanced",                 // Generation
  "architecture": "complex",         // Complex reasoning
  "prd": "complex",                  // Complex reasoning
  "hipaa-compliance": "local",       // PHI handling
  "pci-dss": "local",               // Financial data
};
```

### Fallback Chain

```
Primary model → 429/500 error → Fallback model → 429/500 → Local model
```

## Consequences

**Positive:**
- Cost optimization (simple tasks use cheap models)
- Sensitive data stays local (HIPAA, PCI-DSS)
- Fallback ensures availability
- Complex tasks get powerful models

**Negative:**
- More complex model management
- Need to test each agent with multiple models
- Local models require GPU infrastructure
- Model routing adds latency (minimal)

## Related

- Architecture Document: `docs/GENESIS_ARCHITECTURE.md`, Section 12
- ADR-001: Contract-Gated Quality Protocol (verification is model-agnostic)
