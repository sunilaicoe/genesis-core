# Strategic Use Case Guidelines

## Purpose

Comprehensive strategic guidelines for creating business-focused AI use cases. These guidelines ensure use cases emphasize qualitative benefits over quantitative metrics, strategic value over implementation details, and business capabilities over technical specifications.

**For use case generation**: See `SKILL.md`
**For XML structure**: See `template.md`
**For quality checklist**: See `reference/quality-checklist.md`

---

## Core Strategic Principles

### 1. Business Value Focus

**Emphasize**:
- Capabilities over specifications
- Outcomes over implementations
- Qualitative language over quantitative metrics

**Example**:
- ✅ "Enhanced customer satisfaction through personalized experiences"
- ❌ "Increase customer satisfaction score from 7.2 to 8.5"

### 2. Strategic Language

Use qualitative descriptors instead of precise numbers:

| Avoid (Quantitative) | Use (Qualitative) |
|---------------------|-------------------|
| "95% accuracy" | "High accuracy" |
| "<3 seconds response" | "Rapid response" |
| "50% reduction" | "Significant improvement" |
| "200% ROI" | "Strong business value" |
| "$1M savings" | "Cost optimization" |
| "10x faster" | "Substantially faster" |
| "99.9% uptime" | "Reliable availability" |

### 3. Implementation Agnostic

**Do NOT include**:
- Specific timelines or deadlines
- Technical performance metrics
- Deployment specifications
- Detailed technical requirements
- ROI calculations with numbers
- Specific cost figures
- Technology vendor names

**Why**: Strategic use cases focus on WHAT business value is delivered, not HOW or WHEN it's implemented.

---

## What to Include

### Business Elements (Essential)

**1. Actors**:
- Primary actor: Main business user or role
- Secondary actors: Supporting roles, stakeholders

**2. Strategic Objectives**:
- Business outcomes desired
- Operational improvements sought
- Strategic capabilities to deliver

**3. Workflows and Processes**:
- Business steps and actions
- Decision points
- Value creation flow
- Stakeholder interactions

**4. Business Rules and Constraints**:
- Governance requirements
- Compliance needs
- Operational constraints
- Business logic

**5. Qualitative Benefits**:
- Strategic value delivered
- Business outcomes achieved
- Operational improvements
- Competitive advantages

### Success Indicators (Qualitative)

**Include qualitative measures**:
- "High customer engagement levels"
- "Rapid response to customer needs"
- "Comprehensive understanding of customer preferences"
- "Strong adoption by teams"
- "Significant operational efficiency gains"

**Do NOT include quantitative metrics**:
- ❌ "85% customer engagement score"
- ❌ "Response time under 2 seconds"
- ❌ "90% customer preference accuracy"
- ❌ "75% team adoption rate"
- ❌ "30% efficiency improvement"

---

## What to Avoid

### Technical Details (Prohibited)

**Do NOT include**:
- Implementation timelines ("6-month deployment", "Go-live in Q3")
- Quantitative performance metrics ("95% accuracy", "<3 seconds")
- System architecture specifications ("Microservices architecture", "Cloud-native")
- Deployment rollout plans ("Phase 1 in May, Phase 2 in July")
- Cost-benefit analysis with numbers ("$2M investment", "3-year payback")
- Payback periods or financial projections ("200% ROI", "$5M savings")
- Specific technology choices ("TensorFlow", "AWS", "Azure")

**Why**: These are implementation details that vary based on execution strategy and should be in technical documentation, not strategic use cases.

---

## Qualitative Language Guidelines

### Replacing Quantitative Metrics

#### Performance Metrics

| Quantitative (Avoid) | Qualitative (Use) |
|---------------------|-------------------|
| "95% accuracy" | "High accuracy" |
| "<3 seconds response" | "Rapid response" |
| "99.9% uptime" | "Reliable availability" |
| "50% reduction" | "Significant improvement" |
| "10x faster" | "Substantially faster" |
| "Process 10,000 transactions/hour" | "Handle high transaction volumes" |
| "Support 5,000 users" | "Scale to enterprise needs" |

#### Financial Metrics

| Quantitative (Avoid) | Qualitative (Use) |
|---------------------|-------------------|
| "200% ROI" | "Strong business value" |
| "$1M savings" | "Operational cost optimization" |
| "3-year payback" | "Value realization timeline" |
| "25% cost reduction" | "Cost efficiency improvement" |
| "$500K investment" | "Strategic investment" |

#### Timeline Metrics

| Quantitative (Avoid) | Qualitative (Use) |
|---------------------|-------------------|
| "6-month implementation" | "Phased approach" |
| "Go-live in Q3" | "Planned deployment" |
| "2-week sprint" | "Iterative development" |
| "5 days to complete" | "Efficient completion" |
| "Delivered by December" | "Near-term delivery" |

#### Capacity Metrics

| Quantitative (Avoid) | Qualitative (Use) |
|---------------------|-------------------|
| "Process 10,000 transactions/hour" | "Handle high transaction volumes" |
| "Support 5,000 concurrent users" | "Scale to enterprise user needs" |
| "Store 500TB data" | "Accommodate large data requirements" |
| "99.99% availability" | "Highly reliable availability" |

---

## Qualitative Descriptors to Use

### Performance Descriptors

Use these qualitative adjectives:
- High, rapid, efficient, reliable, robust, scalable
- Enhanced, improved, optimized, streamlined
- Comprehensive, thorough, precise, accurate
- Advanced, sophisticated, intelligent
- Responsive, agile, flexible

**Examples**:
- "High-accuracy predictions enable informed decision-making"
- "Rapid response times improve customer satisfaction"
- "Efficient processing streamlines operations"
- "Reliable performance ensures business continuity"

### Business Value Descriptors

Use these strategic terms:
- Strategic, significant, substantial, valuable
- Transformative, innovative, competitive
- Operational, organizational, enterprise-wide
- Differentiated, unique, distinctive
- Measurable, tangible, demonstrable

**Examples**:
- "Strategic value through competitive differentiation"
- "Significant operational improvements"
- "Substantial business transformation"
- "Valuable insights for decision-making"

### Capability Descriptors

Use these capability-focused terms:
- Advanced, sophisticated, intelligent, adaptive
- Flexible, agile, responsive, intuitive
- Integrated, comprehensive, unified
- Proactive, predictive, prescriptive
- Automated, streamlined, optimized

**Examples**:
- "Advanced analytics provide deep insights"
- "Sophisticated algorithms enable precision"
- "Intelligent automation reduces manual effort"
- "Adaptive systems respond to changing needs"

---

## Good vs. Bad Examples

### Example 1: Customer Service

**❌ Bad (Quantitative)**:
```xml
<description>
    <detailed>Implement AI chatbot that achieves 92% first-contact resolution rate,
    responds in <2 seconds, handles 5,000 concurrent users, and reduces support
    costs by $2M annually with 18-month payback period.</detailed>
</description>
```

**✅ Good (Qualitative)**:
```xml
<description>
    <detailed>Transform customer service through intelligent AI capabilities that
    provide rapid, accurate responses to customer inquiries, enable high first-contact
    resolution rates, scale to enterprise service volumes, and deliver substantial
    operational cost optimization through automated support.</detailed>
</description>
```

### Example 2: Workflow Step

**❌ Bad (Quantitative/Technical)**:
"System queries PostgreSQL database using SQL join on customer_id and product_id tables with <100ms latency to return JSON response with 95% accuracy"

**✅ Good (Qualitative/Business)**:
"System analyzes customer profile and interaction history to provide accurate, personalized product recommendations that enhance customer experience"

### Example 3: Success Indicator

**❌ Bad (Quantitative)**:
"Success indicators: 85% customer satisfaction score, <3 second response time, 90% adoption rate, 40% cost reduction"

**✅ Good (Qualitative)**:
"Success indicators: High customer satisfaction levels, rapid system response, strong team adoption, significant cost optimization"

---

## Strategic Benefits Template

### In Notes Section, Include:

**1. Strategic Benefits**:
What business value is delivered? What capabilities are enabled?

**Example**:
"Strategic benefits: Enhanced customer satisfaction through personalized experiences, improved operational efficiency in customer service, increased cross-sell opportunities through intelligent recommendations, competitive differentiation in customer experience"

**2. Success Indicators**:
How is success measured qualitatively? What outcomes indicate achievement?

**Example**:
"Success indicators: High customer engagement levels, rapid response to customer needs, comprehensive understanding of customer preferences, strong adoption by customer service teams, efficient handling of customer inquiries"

**3. Business Outcomes**:
What strategic objectives are achieved? What organizational impact?

**Example**:
"Business outcomes: Competitive differentiation in customer experience, operational excellence in service delivery, strategic positioning as customer-centric organization, enhanced brand loyalty and customer retention"

---

## Writing Guidelines

### Main Flow Steps

**Do**:
- Start with business actor action
- Focus on business capability delivery
- Emphasize value creation
- Use active voice
- Keep steps clear and concise
- Describe business outcomes

**Don't**:
- Include technical implementation details
- Specify technology components
- Add performance metrics
- Define system architecture
- Use technical jargon unnecessarily

**Good Example**:
"Customer service representative accesses AI-powered recommendation engine to provide personalized product suggestions based on customer profile and interaction history"

**Bad Example**:
"System queries PostgreSQL database using SQL join on customer_id and product_id tables with <100ms latency to return JSON response"

### Descriptions

**Good Description Characteristics**:
- Focuses on business transformation
- Emphasizes strategic value
- Highlights operational improvements
- Describes capabilities delivered
- Uses qualitative language throughout
- Maintains business perspective

**Example**:
"Transform customer interactions through intelligent AI technologies that understand customer context, predict needs, and provide personalized financial guidance. Enable customers to receive contextually-aware product recommendations, life event predictions, and seamless omnichannel experiences that evolve based on preferences and behavioral patterns."

---

## Common Mistakes to Avoid

### Mistake 1: Including Performance Metrics
❌ "Achieve 95% accuracy in predictions"
✅ "Deliver highly accurate predictions"

### Mistake 2: Specifying Timelines
❌ "Implement in 6 months with Q3 go-live"
✅ "Phased implementation approach"

### Mistake 3: Adding Financial Figures
❌ "Save $2M annually with 200% ROI"
✅ "Deliver substantial cost optimization and strong business value"

### Mistake 4: Technical Implementation Details
❌ "Deploy microservices on Kubernetes with PostgreSQL database"
✅ "Scalable architecture supporting enterprise operations"

### Mistake 5: Vendor-Specific Language
❌ "Use specific vendor AI Platform with cloud infrastructure"
✅ "AI-powered platform with cloud infrastructure"

---

## Quick Reference

### Qualitative Language Cheat Sheet

**Performance**: High, rapid, efficient, reliable, robust, scalable
**Business Value**: Strategic, significant, substantial, valuable, transformative
**Capabilities**: Advanced, sophisticated, intelligent, adaptive, comprehensive
**Improvements**: Enhanced, improved, optimized, streamlined
**Reliability**: Reliable, consistent, dependable, resilient
**Efficiency**: Efficient, effective, productive, streamlined
**Quality**: High-quality, accurate, precise, thorough

### Replacement Patterns

**Numbers → Qualitative**:
- 95% → High
- <3s → Rapid
- 50% reduction → Significant improvement
- 10x → Substantially
- 99.9% → Highly reliable

**Timeline → Qualitative**:
- 6 months → Phased approach
- Q3 2025 → Planned deployment
- 2 weeks → Iterative development

**Money → Qualitative**:
- $1M → Substantial
- 200% ROI → Strong business value
- 3-year payback → Value realization timeline

---

**For complete use case generation process**: See `SKILL.md`
**For XML structure and template**: See `template.md`
**For quality verification**: See `reference/quality-checklist.md`
**For examples and patterns**: See `examples/patterns-and-examples.md`
