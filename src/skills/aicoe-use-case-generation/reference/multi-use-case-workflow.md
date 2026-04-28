# Multi-Use Case Generation Workflow

## Purpose

Detailed guidance for generating multiple use cases using a two-phase approach to prevent token overflow and manage large-scale use case creation efficiently.

**For use case generation**: See `SKILL.md`
**For strategic guidelines**: See `strategic-guidelines.md`
**For quality checklist**: See `quality-checklist.md`

---

## The Token Overflow Problem

### Challenge

When generating many use cases from input sources (meetings, documents, folders), the complete output can exceed token limits, causing:
- Incomplete generation (cut-off mid-use case)
- Lost content and missing sections
- Need to regenerate from scratch
- Difficulty tracking what's been completed
- User frustration and wasted time

### Impact

**Example**: 15 use cases × 1800 tokens each = 27,000 tokens (exceeds typical limits)

---

## Two-Phase Workflow Solution

### When to Use Two-Phase Approach

**ALWAYS use two-phase approach when**:
- Input suggests **6+ potential use cases**
- User provides large meeting transcript
- User provides document set or folder
- Context indicates complex discovery session
- Risk of token overflow is present
- User needs overview before committing to generation

**Use direct generation when**:
- Input contains 1-5 use cases
- User requests specific use case creation
- Refining/expanding existing use case
- Token limit not a concern

---

## Phase 1: Planning

### Purpose

Generate a lightweight plan showing all use cases WITHOUT full details. This allows user to:
- See complete scope before generation
- Prioritize which use cases to generate
- Group related use cases
- Refine before committing
- Manage token budget effectively

### Planning Output Format

**Standard structure**:

```markdown
# Use Case Generation Plan

## Source Context
- **Input**: [Meeting transcript / Document / Folder / Description]
- **Domain**: [Industry or Functional Area]
- **Total Use Cases Identified**: [Number]
- **Estimated Tokens**: [Number × 1800]

## Use Case Plan

### UC001: [Clear Business-Focused Title]
- **Category**: [Domain category, e.g., Customer Experience, Risk Management]
- **Priority**: High | Medium | Low
- **Primary Actor**: [Main business user or role]
- **Brief**: [One-sentence business value statement]
- **Key Benefit**: [Main strategic outcome]

### UC002: [Clear Business-Focused Title]
- **Category**: [Domain category]
- **Priority**: High | Medium | Low
- **Primary Actor**: [Main business user or role]
- **Brief**: [One-sentence business value statement]
- **Key Benefit**: [Main strategic outcome]

[Continue for all identified use cases...]

## Generation Strategy

**Recommended Approach**: [Individual | Batch by category | By priority]
- Estimated tokens per UC: ~1500-2000
- Safe batch size: 3-5 related use cases
- Total estimated: [N use cases × 1800 = X tokens]

**Suggested Sequencing**:
- Phase 1: [Group description, e.g., "High priority - UC001, UC002, UC005"]
- Phase 2: [Group description]
- Phase 3: [Group description]

## Next Steps

Please indicate which use cases to generate:
1. All use cases (will generate one at a time)
2. Specific use cases by ID (e.g., UC001, UC003, UC005)
3. By priority (High priority first, then Medium, then Low)
4. By category (specific domain focus, e.g., all Customer Experience UCs)
```

### Planning Entry Details

**Each use case entry should include**:
- **ID**: Sequential (UC001, UC002, etc.)
- **Title**: Clear, business-focused (NOT "Use Case 1")
- **Category**: Business domain or function
- **Priority**: Based on business value
- **Primary Actor**: Main user role
- **Brief**: One-sentence value statement
- **Key Benefit**: Strategic outcome

**Token Budget**:
- Planning entry: ~50-100 tokens per use case
- Allows preview of 20-30 use cases comfortably

---

## Phase 2: Generation

### Generation Strategies

#### Strategy 1: Individual Generation (Recommended for 6+ Use Cases)

**When to use**:
- 6+ total use cases
- Unclear priorities
- User wants control over sequence
- Safest for token limits

**Workflow**:
```
User: "Generate UC001"
Claude: [Generates complete UC001 with all XML elements, metadata, actors, flows, rules, notes]

User: "Generate UC002"
Claude: [Generates complete UC002 with all XML elements...]

User: "Generate UC005"
Claude: [Generates complete UC005...]
```

**Advantages**:
- Zero token overflow risk
- User controls sequence and pace
- Can refine based on each output
- Easy to track progress

**Best for**: Large projects, uncertain priorities, iterative refinement

---

#### Strategy 2: Small Batch Generation (For Related Use Cases)

**When to use**:
- 3-5 related use cases
- Same domain or actor
- Grouped by business function
- User wants complete set at once

**Workflow**:
```
User: "Generate customer experience use cases (UC001-UC003)"
Claude: [Generates UC001, UC002, UC003 in single XML document with shared metadata]
```

**Batch Guidelines**:
- Maximum 3-5 use cases per batch
- Group by similarity (same actor, domain, or category)
- Ensure shared metadata makes sense
- Estimated 5,000-10,000 tokens per batch

**Best for**: Related use cases, domain-focused delivery, moderate-sized projects

---

#### Strategy 3: Prioritized Generation (By Business Value)

**When to use**:
- Clear priority differentiation
- High-priority use cases needed first
- Incremental delivery desired
- Large total number of use cases

**Workflow**:
```
Phase 1: Generate high-priority use cases (UC001, UC002, UC005)
Phase 2: Generate medium-priority use cases (UC003, UC004, UC007, UC009)
Phase 3: Generate low-priority use cases (remaining)
```

**Advantages**:
- Highest value delivered first
- Can stop if priorities change
- Clear business alignment
- Efficient for large projects

**Best for**: Large projects, clear priorities, phased delivery

---

#### Strategy 4: Category-Based Generation (By Domain)

**When to use**:
- Many use cases across multiple domains
- Domain-focused teams or delivery
- Phased implementation by area
- Organized review process desired

**Workflow**:
```
Batch 1: Document Intelligence use cases (UC001-UC008)
Batch 2: Conversational AI use cases (UC009-UC014)
Batch 3: Predictive Analytics use cases (UC015-UC021)
Batch 4: Computer Vision use cases (UC022-UC025)
```

**Advantages**:
- Logical grouping for review
- Domain expertise can be applied
- Clear implementation phases
- Organized documentation

**Best for**: Multi-domain projects, phased implementations, specialized reviews

---

## Token Management Guidelines

### Estimation Rules

| Item | Estimated Tokens |
|------|-----------------|
| Planning entry | 50-100 tokens |
| Complete use case | 1,500-2,000 tokens |
| Safe batch size | 3-5 use cases (5,000-10,000 tokens) |
| Maximum recommended batch | 5 use cases (10,000 tokens) |

### Decision Matrix

| Total Use Cases | Recommended Approach | Reason |
|----------------|---------------------|---------|
| 1-3 | Direct generation (no planning) | No token risk |
| 4-5 | Direct generation with caution | Low token risk |
| 6-10 | Planning + individual generation | Moderate token risk |
| 11-20 | Planning + batches of 3-5 | High token risk |
| 20+ | Planning + individual or by priority | Very high token risk |

---

## Planning Phase Examples

### Example 1: Meeting Transcript with 12 Use Cases

```markdown
# Use Case Generation Plan - Bank of Valletta Discovery Session

## Source Context
- **Input**: Discovery meeting transcript (2024-08-20)
- **Domain**: Retail Banking AI Transformation
- **Total Use Cases Identified**: 12
- **Estimated Tokens**: 12 × 1800 = 21,600 (requires phased approach)

## Use Case Plan

### UC001: AI-Powered Customer Experience Enhancement
- **Category**: Customer Experience
- **Priority**: High
- **Primary Actor**: Retail Banking Customer
- **Brief**: Deliver personalized banking experiences through advanced AI capabilities
- **Key Benefit**: Enhanced satisfaction and competitive differentiation

### UC002: Intelligent Fraud Detection and Prevention
- **Category**: Risk Management
- **Priority**: High
- **Primary Actor**: Fraud Prevention Team
- **Brief**: Real-time fraud detection using behavioral analytics and AI
- **Key Benefit**: Reduced fraud losses and faster threat detection

### UC003: Personalized Product Recommendations
- **Category**: Customer Experience
- **Priority**: Medium
- **Primary Actor**: Relationship Manager
- **Brief**: AI-driven product recommendations based on customer context
- **Key Benefit**: Increased cross-sell and customer satisfaction

### UC004: Automated Credit Assessment
- **Category**: Lending Operations
- **Priority**: Medium
- **Primary Actor**: Credit Analyst
- **Brief**: Intelligent credit risk assessment with automated decisioning
- **Key Benefit**: Faster loan processing and improved risk management

### UC005: Customer Service Chatbot
- **Category**: Customer Service
- **Priority**: High
- **Primary Actor**: Banking Customer
- **Brief**: AI-powered conversational assistant for customer inquiries
- **Key Benefit**: Improved service availability and reduced operational costs

[...continues for UC006-UC012...]

## Generation Strategy

**Recommended**: Generate by priority
- **Phase 1**: High priority (UC001, UC002, UC005) - Critical business value
- **Phase 2**: Medium priority (UC003, UC004, UC007, UC009) - Important capabilities
- **Phase 3**: Low priority (UC006, UC008, UC010-UC012) - Supporting features

**Alternative**: Generate by category
- Customer Experience: UC001, UC003
- Risk Management: UC002
- Customer Service: UC005
- [etc...]

## Next Steps

Please select generation approach:
1. Generate all high-priority use cases first (UC001, UC002, UC005)
2. Generate by category (starting with Customer Experience)
3. Generate specific use cases by ID
4. Generate one at a time (specify first UC to generate)
```

---

### Example 2: Document Folder with 25 Use Cases

```markdown
# Use Case Generation Plan - Enterprise AI Platform Requirements

## Source Context
- **Input**: Requirements folder (15 documents)
- **Domain**: Enterprise AI Capabilities
- **Total Use Cases Identified**: 25
- **Estimated Tokens**: 25 × 1800 = 45,000 (requires careful phasing)

## Use Case Plan by Category

### Document Intelligence (8 use cases)
- **UC001**: Intelligent Document Classification
- **UC002**: Automated Data Extraction from Forms
- **UC003**: Contract Analysis and Risk Identification
- **UC004**: Document Summarization and Insights
- **UC005**: Multi-Language Document Processing
- **UC006**: Handwriting Recognition and Digitization
- **UC007**: Document Version Control and Comparison
- **UC008**: Compliance Document Verification

### Conversational AI (6 use cases)
- **UC009**: Enterprise Knowledge Assistant
- **UC010**: Meeting Transcription and Analysis
- **UC011**: Multi-Turn Dialogue Management
- **UC012**: Sentiment Analysis and Intent Detection
- **UC013**: Voice-Enabled Workflows
- **UC014**: Personalized Conversational Experiences

### Predictive Analytics (7 use cases)
- **UC015**: Customer Churn Prediction
- **UC016**: Demand Forecasting
- **UC017**: Anomaly Detection
- **UC018**: Predictive Maintenance
- **UC019**: Risk Scoring and Assessment
- **UC020**: Revenue Forecasting
- **UC021**: Resource Optimization

### Computer Vision (4 use cases)
- **UC022**: Visual Quality Inspection
- **UC023**: Object Detection and Classification
- **UC024**: Facial Recognition and Verification
- **UC025**: Scene Understanding and Analysis

## Generation Strategy

**Recommended**: Generate by category in batches of 3-4 use cases
- **Batch 1**: Document Intelligence (UC001-UC004)
- **Batch 2**: Document Intelligence (UC005-UC008)
- **Batch 3**: Conversational AI (UC009-UC012)
- **Batch 4**: Conversational AI (UC013-UC014)
- **Batch 5**: Predictive Analytics (UC015-UC018)
- **Batch 6**: Predictive Analytics (UC019-UC021)
- **Batch 7**: Computer Vision (UC022-UC025)

**Alternative**: Generate high-priority across all categories first

## Next Steps

Select category or batch to generate:
1. Start with Document Intelligence (most comprehensive, 8 UCs)
2. Start with highest business value (specify priorities first)
3. Select specific category (Document Intelligence, Conversational AI, etc.)
4. Generate individual use cases by ID
```

---

## Progress Tracking

### Track Completion Status

When generating multiple use cases, maintain clear progress tracking:

```markdown
## Generation Progress

✅ UC001: AI-Powered Customer Experience Enhancement (Complete)
✅ UC002: Intelligent Fraud Detection (Complete)
✅ UC003: Personalized Product Recommendations (Complete)
⏳ UC004: Automated Credit Assessment (In Progress)
⬜ UC005: Customer Service Chatbot (Pending)
⬜ UC006: Branch Operations Optimization (Pending)
⬜ UC007: Risk Analytics Dashboard (Pending)
[...continues...]

**Completed**: 3/12 use cases
**In Progress**: 1/12 use cases
**Remaining**: 8/12 use cases
```

### Status Icons

- ✅ **Complete**: Use case fully generated and delivered
- ⏳ **In Progress**: Currently generating this use case
- ⬜ **Pending**: Not yet started
- ⚠️ **Needs Revision**: Generated but requires updates

---

## User Interaction Patterns

### Pattern 1: Progressive Generation

```
User: "Generate use cases from this meeting transcript"
Claude: [Analyzes, identifies 15 use cases]
Claude: "I've identified 15 use cases. Here's the plan..."
        [Presents planning document]
        "Which would you like me to generate first?"

User: "Generate high priority ones"
Claude: [Generates UC001 completely]
        "✅ UC001 complete. Generate UC002 next?"

User: "Yes"
Claude: [Generates UC002 completely]
        "✅ UC002 complete. Generate UC005 next (last high priority)?"

User: "Yes"
Claude: [Generates UC005 completely]
        "✅ All high-priority use cases complete. Generate medium priority next?"
```

### Pattern 2: Batch Generation

```
User: "Generate customer experience use cases"
Claude: [Presents plan showing UC001, UC003, UC008 are customer experience]
        "I'll generate UC001, UC003, and UC008 as a batch. Proceed?"

User: "Yes"
Claude: [Generates all three in single XML document]
        "✅ Customer experience use cases complete (3/3)"
```

### Pattern 3: Selective Generation

```
User: "Generate UC001, UC005, and UC012"
Claude: [Generates UC001]
        "✅ UC001 complete"
        [Generates UC005]
        "✅ UC005 complete"
        [Generates UC012]
        "✅ UC012 complete. All requested use cases delivered."
```

---

## Best Practices

### For Claude

**When you identify 6+ use cases**:
1. ALWAYS generate planning document first
2. Present clear options for generation sequence
3. Wait for user selection before generating complete use cases
4. Track progress with status icons
5. Confirm before moving to next use case
6. Estimate tokens to avoid overflow

**Planning quality**:
- Clear, descriptive titles (not generic)
- Accurate priority assessment
- Logical categorization
- Realistic token estimates

### For Users

**When providing input**:
- Specify priority if known
- Indicate preferred grouping (category, priority, actor)
- Confirm approach before large generation
- Review planning output carefully

**During generation**:
- Track what's been completed
- Request specific use cases as needed
- Adjust sequence based on review
- Stop and refine if needed

---

## Token Safety Guidelines

**Maximum safe sizes**:
- Individual use case: 1,500-2,000 tokens
- Small batch (3 UCs): ~5,000 tokens
- Medium batch (5 UCs): ~10,000 tokens
- Planning document (20 UCs): ~2,000 tokens

**Always err on the side of caution**:
- If unsure, use individual generation
- Better to generate one at a time than risk cut-off
- Planning phase costs minimal tokens
- User can always request batches if desired

---

**For complete use case generation**: See `SKILL.md`
**For strategic guidelines**: See `strategic-guidelines.md`
**For quality verification**: See `quality-checklist.md`
