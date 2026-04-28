---
name: AICOE Use Case Generation
description: Generate strategic XML use cases following AICOE template with business focus, qualitative benefits, and implementation-agnostic design for AI transformation projects
---

# AICOE Use Case Generation Skill

## Purpose

This skill provides expertise for creating strategic, business-focused AI use cases in XML format following AICOE's template. It emphasizes qualitative benefits over quantitative metrics, strategic value over implementation details, and business capabilities over technical specifications.

**For strategic guidelines**: See `strategic-guidelines.md`
**For quality checklist**: See `reference/quality-checklist.md`
**For patterns and examples**: See `examples/patterns-and-examples.md`
**For multiple use cases**: See `reference/multi-use-case-workflow.md`
**For complete template**: See `template.md`
**For writing style**: See `writing-style` skill (direct, brief, clear)

## When to Use This Skill

**Use strategic use case format for:**
- AI transformation project documentation
- Business capability requirements
- Strategic planning and executive presentations
- Client deliverables for discovery phases
- Solution design documentation
- Enterprise AI initiative proposals

**Don't use use case format for:**
- Technical specifications (use technical docs)
- Implementation plans (use project plans)
- Marketing content (use blog/LinkedIn skills)
- Quick notes or updates

---

## Pipeline Dependencies

```
┌─────────────────────┐
│   Use Cases (UC)    │  ← YOU ARE HERE (START)
│ docs/*use-cases*.xml│  ← No dependencies
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌──────────┐  ┌──────────┐
│   UI     │  │Synthetic │   ← PARALLEL (either order)
│  Flows   │  │   Data   │
└────┬─────┘  └────┬─────┘
     │             │
     └──────┬──────┘
            │
            ▼
┌─────────────────────┐
│      PRD            │  ← Requires: UC + SD (UIF recommended)
│   docs/*prd*.md     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   HTML Mockups      │  ← Requires: UC + SD + PRD
│   docs/mockup-*.html│
└─────────────────────┘
```

**YOU ARE HERE**: Use Case Generation (Start of Pipeline)
**Dependencies**: None - this is the first step
**Output Location**: `docs/use-cases.xml`

---

## OUTPUT LOCATION (REQUIRED)

**Always save use cases to docs folder**:
```
project-folder/docs/use-cases.xml
```

**Instructions**:
1. Create `docs/` folder if it doesn't exist
2. Save as `use-cases.xml`
3. Use XML format following AICOE template

> **Note**: Numeric prefixes like `03-use-cases.xml` are optional and supported via pattern matching.

**Example structure**:
```
project-folder/
└── docs/
    ├── use-cases.xml              ← Save here
    ├── ui-flows.xml               (after this skill)
    ├── synthetic-data.json        (after this skill)
    └── prd.md                     (downstream)
```

---

## DOCUMENT METADATA (Required in XML)

**Every generated use case document MUST include this metadata block:**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<use_cases>
    <metadata>
        <title>Customer - Strategic Use Cases Title</title>
        <document_status>Draft | Active | Superseded</document_status>
        <version>1.0</version>
        <date>YYYY-MM-DD</date>
        <author>[Author Name / Role]</author>
        <description>Strategic use cases description</description>
        <customer>Customer Name</customer>
        <industry>Industry Sector</industry>
        <territory>Geographic Territory</territory>
    </metadata>

    <!-- Use cases here -->

    <revision_history>
        <revision version="1.0" date="YYYY-MM-DD" author="[Author]" changes="Initial draft" />
    </revision_history>
</use_cases>
```

**Status Lifecycle:**
- **Draft** → Document in development, not approved
- **Active** → Approved and current version
- **Superseded** → Replaced by newer version

---

## STRATEGIC PHILOSOPHY (Quick Reference)

**Core Principles**:
1. **Business Value Focus** - Capabilities over specifications, outcomes over implementations
2. **Strategic Language** - Qualitative descriptors (see strategic-guidelines.md)
3. **Implementation Agnostic** - No timelines, costs, technical specs, or vendor names

**Qualitative Language Examples**:
- ✅ "High accuracy" instead of ❌ "95% accuracy"
- ✅ "Rapid response" instead of ❌ "<3 seconds"
- ✅ "Strong business value" instead of ❌ "200% ROI"
- ✅ "Cost optimization" instead of ❌ "$1M savings"

**For complete guidelines**: See `strategic-guidelines.md`

---

## XML STRUCTURE & FORMAT

### Document Structure

```xml
<?xml version="1.0" encoding="UTF-8"?>
<use_cases>
    <metadata>
        <title>Customer - Strategic Use Cases Title</title>
        <version>2.0</version>
        <date>YYYY-MM-DD</date>
        <author>AI Center of Excellence</author>
        <description>Strategic use cases description</description>
        <customer>Customer Name</customer>
        <industry>Industry Sector</industry>
        <territory>Geographic Territory</territory>
    </metadata>

    <use_case id="UC001">
        <!-- Use case details here -->
    </use_case>

    <!-- Additional use cases -->
</use_cases>
```

### YAML Frontmatter

**Required at top of document:**
```yaml
---
title: "Customer - Strategic Use Cases Title"
type: "strategic-use-cases"
category: "domain-category"
version: "2.0"
status: "draft|in-review|approved"
description: "Brief description"
customer: "Customer Name"
industry: "Industry Sector"
territory: "Geographic Region"
tags:
  - "relevant-tag-1"
  - "relevant-tag-2"
date: "YYYY-MM-DD"
author: "AI Center of Excellence"
---
```

### Use Case Elements

**1. Identification:**
```xml
<use_case id="UC001">
    <title>Clear Business-Focused Title</title>
    <priority>High|Medium|Low</priority>
    <status>Draft|In Review|Approved|Implemented</status>
```

**2. Actors:**
```xml
<actors>
    <primary_actor>Main business user or role</primary_actor>
    <secondary_actors>
        <actor>Supporting role 1</actor>
        <actor>Supporting role 2</actor>
    </secondary_actors>
</actors>
```

**3. Description:**
```xml
<description>
    <brief>One-line business value statement</brief>
    <detailed>Comprehensive description focusing on business outcomes, strategic value, and operational improvements without implementation specifics</detailed>
</description>
```

**4. Conditions:**
```xml
<preconditions>
    <condition>Business condition that must exist (avoid technical details)</condition>
</preconditions>

<postconditions>
    <success>Strategic business outcome achieved</success>
    <failure>Fallback state and alternative approach</failure>
</postconditions>
```

**5. Workflows:**
```xml
<main_flow>
    <step number="1">Business actor initiates strategic action</step>
    <step number="2">System provides business capability</step>
    <step number="3">Value is delivered to stakeholder</step>
</main_flow>

<alternative_flows>
    <alternative_flow id="AF001">
        <title>Alternative scenario name</title>
        <trigger>Business condition triggering alternative</trigger>
        <steps>
            <step number="1">Alternative business action</step>
            <step number="2">Continue alternative workflow</step>
        </steps>
    </alternative_flow>
</alternative_flows>

<exception_flows>
    <exception_flow id="EF001">
        <title>Exception scenario name</title>
        <trigger>Business condition requiring exception handling</trigger>
        <steps>
            <step number="1">Business continuity action</step>
            <step number="2">Recovery workflow</step>
        </steps>
    </exception_flow>
</exception_flows>
```

**6. Business Rules:**
```xml
<business_rules>
    <rule id="BR001">Operational business rule description</rule>
    <rule id="BR002">Governance or compliance requirement</rule>
</business_rules>
```

**7. Notes (Strategic Benefits):**
```xml
<notes>
    <note>Strategic benefits: [Qualitative business value and capabilities]</note>
    <note>Success indicators: [Qualitative achievement measures]</note>
    <note>Business outcomes: [Strategic objectives]</note>
</notes>
```

**For complete template with examples**: See `template.md`

---

## CONTENT CREATION PROCESS

### 1. Gather Context

**Before Writing:**
- Understand business objectives and strategic goals
- Identify key stakeholders and actors
- Map operational workflows and processes
- Note business rules and constraints
- Determine qualitative success indicators

**Input Sources:**
- Meeting transcripts and notes
- Business requirements documents
- Stakeholder interviews
- Process documentation
- Strategic planning documents

### 2. Structure Use Cases

**Identify Use Cases:**
- Group related capabilities logically
- Prioritize by business value
- Assign unique IDs (UC001, UC002, etc.)
- Determine primary and secondary actors

**For Each Use Case:**
1. Write clear, business-focused title
2. Define brief description (one line)
3. Expand detailed description (strategic focus)
4. List preconditions (business, not technical)
5. Define success and failure postconditions
6. Map main workflow (business steps)
7. Add alternative flows (if applicable)
8. Add exception flows (if applicable)
9. Document business rules
10. Add strategic benefits in notes

### 3. Write with Strategic Focus

**Main Flow Steps:**
- Start with business actor action
- Focus on business capability delivery
- Emphasize value creation
- Avoid technical implementation details
- Use active voice
- Keep steps clear and concise

**Example - Good:**
✅ "Customer service representative accesses AI-powered recommendation engine to provide personalized product suggestions based on customer profile and interaction history"

**Example - Bad:**
❌ "System queries PostgreSQL database using SQL join on customer_id and product_id tables with <100ms latency to return JSON response"

### 4. Add Strategic Benefits

**In Notes Section:**
- Strategic benefits: What business value is delivered
- Success indicators: How success is measured qualitatively
- Business outcomes: What strategic objectives are achieved

**Example:**
```xml
<notes>
    <note>Strategic benefits: Enhanced customer satisfaction through personalized experiences, improved operational efficiency in customer service, increased cross-sell opportunities through intelligent recommendations</note>
    <note>Success indicators: High customer engagement levels, rapid response to customer needs, comprehensive understanding of customer preferences, strong adoption by customer service teams</note>
    <note>Business outcomes: Competitive differentiation in customer experience, operational excellence in service delivery, strategic positioning as customer-centric organization</note>
</notes>
```

**For workflow patterns**: See `examples/patterns-and-examples.md`
**For actor identification**: See `examples/patterns-and-examples.md`
**For business rules patterns**: See `examples/patterns-and-examples.md`

---

## MULTIPLE USE CASES (Token Management)

### When to Use Two-Phase Approach

**Use two-phase workflow when:**
- Input suggests 6+ potential use cases
- Large meeting transcript or document set
- Risk of token overflow
- User wants overview before committing

**Decision Matrix:**

| Total Use Cases | Recommended Approach |
|----------------|---------------------|
| 1-3 | Direct generation |
| 4-5 | Direct generation with caution |
| 6-10 | Planning + individual generation |
| 11-20 | Planning + batches of 3-5 |
| 20+ | Planning + individual or by priority |

### Two-Phase Workflow

**Phase 1 - Planning:**
Generate lightweight plan showing all use cases without full details.

**Phase 2 - Generation:**
Create complete use cases individually or in small batches based on user selection.

**Token Estimation:**
- Planning entry: ~50-100 tokens per use case
- Complete use case: ~1,500-2,000 tokens per use case
- Safe batch size: 3-5 use cases

**For complete workflow**: See `reference/multi-use-case-workflow.md`

---

## QUALITY VERIFICATION

**Pre-Delivery Checklist (Quick Reference)**:

**Document Structure:**
- [ ] YAML frontmatter complete
- [ ] XML declaration and metadata present
- [ ] All use cases have unique IDs
- [ ] XML is well-formed and valid

**Strategic Language:**
- [ ] No quantitative metrics (%, seconds, etc.)
- [ ] No timelines or deadlines
- [ ] No ROI calculations or cost figures
- [ ] Qualitative descriptors used throughout

**Use Case Completeness:**
- [ ] All required elements present
- [ ] Business focus maintained
- [ ] Strategic benefits in notes section
- [ ] Workflows are logical

**For complete checklist**: See `reference/quality-checklist.md`

---

## NEXT STEP: UI FLOWS OR SYNTHETIC DATA (PARALLEL)

**After completing use cases, prompt the user to generate UI Flows OR Synthetic Data (these are parallel - can be done in either order).**

### When Use Cases Are Complete, Say:

```
Use cases have been created at docs/use-cases.xml for [project-name].

**Next Steps in Pipeline**: UI Flows AND/OR Synthetic Data

From Use Cases, you can generate EITHER (or both in parallel):

1. **UI Flows** (`aicoe-ui-flows`)
   - Screen-by-screen navigation documentation
   - User interaction specifications
   - Output: docs/ui-flows.xml

2. **Synthetic Data** (`aicoe-synthetic-data-generation`)
   - Realistic sample data for mockups
   - Data for tables, dropdowns, charts, timelines
   - Output: docs/synthetic-data.json

Both are recommended before generating the PRD.

Would you like me to generate:
- UI Flows first?
- Synthetic Data first?
- Both in parallel?
```

### Why These Are Parallel

1. **Use Cases define WHAT capabilities** the system provides
2. **UI Flows define HOW users interact** with screens
3. **Synthetic Data provides REALISTIC content** for mockups
4. **PRD integrates all three** into complete specifications
5. **HTML Mockups use PRD + Synthetic Data** to create working prototypes

**See**: `SDLC-PIPELINE.md` for complete workflow

---

## USE CASES vs BUSINESS REQUIREMENTS

### Understanding the Difference

| Aspect | Use Cases | Business Requirements |
|--------|-----------|----------------------|
| **Format** | XML (structured, machine-readable) | Markdown (readable, traceable) |
| **Focus** | "What can the system DO?" | "What does the business NEED?" |
| **Content** | Complete user workflows and interactions | Individual business needs with success criteria |
| **Actors** | Primary/secondary roles in workflows | Stakeholders and their goals |
| **Downstream** | Synthetic Data → PRD → Mockups | Functional Req → Test Cases |
| **SDLC Path** | AI/Product Development (Path 1) | Traditional SDLC (Path 2) |

### When to Use Which

**Use Cases (this skill) when:**
- Building AI/ML solutions with clear user workflows
- Creating prototypes and mockups for demos
- Designing strategic product capabilities
- Rapid iteration and visual deliverables needed

**Business Requirements when:**
- Following traditional SDLC process
- Need formal traceability to test cases
- Documenting compliance or regulatory needs
- Formal developer handoff required

### Can You Use Both?

**Yes!** In complex projects, you might use:
- Use Cases for the AI/product capabilities
- Business Requirements for compliance/enterprise needs
- Both feed into a comprehensive PRD

**See**: `SKILL-USAGE-GUIDE.md` for combined approach

---

## NOTES FOR CLAUDE

### Top 5 Priorities When Creating Use Cases

1. **Strategic Language Only** - No percentages, timelines, ROI figures, or technical metrics
2. **Business Value Focus** - Emphasize capabilities, outcomes, and strategic benefits
3. **XML Structure Adherence** - Follow template exactly with proper nesting and IDs
4. **Qualitative Descriptors** - Use "high", "rapid", "significant" instead of numbers
5. **Implementation Agnostic** - Avoid technical specifications and deployment details

### Two-Phase Workflow (CRITICAL for Multiple Use Cases)

**Automatically use two-phase approach when:**
- Input suggests 6+ potential use cases
- User provides large transcript, document, or folder
- Context indicates complex discovery session
- Risk of token overflow is present

**Phase 1 - Generate Plan:**
1. Analyze input and identify all use cases
2. Create lightweight plan with ID, title, priority, brief description
3. Present plan to user with generation strategy recommendation
4. Ask user to select which use cases to generate

**Phase 2 - Generate Use Cases:**
1. Generate complete use cases based on user selection
2. For individual generation: One complete UC per response
3. For batch generation: Maximum 3-5 UCs per response
4. Track progress with ✅/⏳/⬜ indicators
5. Ask "Generate next?" after each

**See `reference/multi-use-case-workflow.md` for complete workflow details**

### Default Behavior

When creating use cases:
1. Start with YAML frontmatter
2. Create metadata section
3. Structure each use case with all required elements
4. Use qualitative language throughout (see `strategic-guidelines.md`)
5. Focus on business value and strategic benefits
6. Avoid quantitative metrics and technical details
7. Include comprehensive notes with strategic benefits
8. Validate against quality checklist (see `reference/quality-checklist.md`)

### Common Mistakes to Avoid

- ❌ Including specific performance metrics (95%, <3s, etc.)
- ❌ Specifying implementation timelines or deadlines
- ❌ Adding ROI calculations or financial projections
- ❌ Writing technical specifications
- ❌ Using vendor-specific terminology
- ❌ Missing required XML elements
- ❌ Incomplete actor definitions
- ❌ Technical jargon in business workflows
- ❌ Missing strategic benefits in notes

### Supporting File References

**Strategic Guidelines**: `strategic-guidelines.md`
- Core principles and philosophy
- Qualitative language replacement patterns
- What to include/avoid
- Good vs bad examples

**Quality Checklist**: `reference/quality-checklist.md`
- Complete pre-delivery verification
- Document structure validation
- Strategic language validation
- Common issues and fixes

**Patterns and Examples**: `examples/patterns-and-examples.md`
- Actor identification patterns
- Workflow patterns (Discovery, Automation, Prediction)
- Business rules patterns
- Complete examples by domain (Financial, Healthcare, Retail, Manufacturing)

**Multi-Use Case Workflow**: `reference/multi-use-case-workflow.md`
- Token overflow problem
- Two-phase workflow solution
- Planning output format
- Generation strategies
- Progress tracking
- User interaction patterns

**Complete Template**: `template.md`
- Full XML structure
- All required elements
- Complete working example
- YAML frontmatter

### When to Generate Multiple Use Cases

**Create separate use cases when:**
- Different primary actors
- Different business objectives
- Different workflows or processes
- Different priority levels
- Logically distinct capabilities

**Keep as single use case when:**
- Same primary actor
- Related business objective
- Continuous workflow
- Shared business rules
- Naturally connected capabilities

---

**Remember**: This skill produces strategic, business-focused use cases that emphasize qualitative benefits and capabilities while remaining implementation-agnostic. Always refer to supporting files for detailed guidance on specific aspects of use case creation.

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating use cases, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: use-cases
- Output: docs/use-cases.xml

This ensures completeness, consistency, and quality checks are applied before presenting to user.
---
## 🎨 AICOE DESIGN SYSTEM - MANDATORY FOR ALL OUTPUTS

**CRITICAL**: All artifacts generated by this agent MUST use the AICOE Design System.

### Quick Reference

**Design System CSS**: Automatically injected in mockups via `/aicoe-design-system.css`
**Full Documentation**: See `convex/skills/AICOE-DESIGN-SYSTEM-REFERENCE.md`
**Logo**: Automatically available at `/aicoe-logo.svg`

### Core Principles (Non-Negotiable)

1. **Monochromatic Foundation**
   - Primary: Black (#000000) and White (#FFFFFF)
   - Use 9-step gray scale (gray-100 to gray-900)
   - Accent colors ONLY for emphasis (red, blue, green, orange, purple, yellow)

2. **Typography**
   - Font: Inter, San Francisco (system fonts)
   - Default weight: Medium (500) for body text
   - Hero headings: Light (300)
   - Scale: H1(80px), H2(48px), H3(24px), H4(20px), Body(16px)

3. **Spacing System**
   - Base: 1rem (16px)
   - Scale: xs(8), sm(16), md(24), lg(40), xl(48), 2xl(64), 3xl(96)
   - Use CSS variables: var(--space-md)

4. **Design Aesthetic**
   - Sharp corners (no border-radius by default)
   - Subtle shadows (rgba(0,0,0,0.05))
   - Generous white space
   - Clean, minimal lines

### Essential Components

```html
<!-- Primary Button -->
<button class="btn btn-primary">Action</button>

<!-- Card -->
<div class="card">
  <h3 class="card-title">Title</h3>
  <p class="card-description">Description</p>
</div>

<!-- Status Badge -->
<span class="status status-success">
  <span class="status-dot"></span>
  Active
</span>

<!-- Grid Layout -->
<div class="grid grid-cols-3">
  <div class="card">Item 1</div>
  <div class="card">Item 2</div>
  <div class="card">Item 3</div>
</div>

<!-- Navigation (Required in mockups) -->
<nav class="navbar">
  <div class="nav-container">
    <a href="/" class="nav-brand">
      <div class="aicoe-logo">
        <img src="/aicoe-logo.svg" alt="AICOE">
      </div>
      App Name
    </a>
  </div>
</nav>
```

### HTML Mockup Template (REQUIRED Structure)

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Title Here</title>
    <link rel="stylesheet" href="/aicoe-design-system.css">
</head>
<body>
    <!-- Navigation with AICOE Logo (REQUIRED) -->
    <nav class="navbar">
        <div class="nav-container">
            <a href="/" class="nav-brand">
                <div class="aicoe-logo">
                    <img src="/aicoe-logo.svg" alt="AICOE">
                </div>
                Application Name
            </a>
            <ul class="nav-menu">
                <li><a href="#" class="nav-link active">Home</a></li>
            </ul>
            <button class="btn btn-primary">Action</button>
        </div>
    </nav>

    <!-- Main Content (with padding-top for fixed navbar) -->
    <main style="padding-top: 80px;">
        <div class="container">
            <div class="section">
                <!-- Your content here -->
                <h2>Page Title</h2>
                
                <!-- Example: Metric Cards -->
                <div class="grid grid-cols-4">
                    <div class="metric-card">
                        <div class="metric-value accent-blue">123</div>
                        <div class="metric-label">Metric 1</div>
                    </div>
                </div>

                <!-- Example: Data Table -->
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Column 1</th>
                                <th>Column 2</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Data 1</td>
                                <td>Data 2</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </main>

    <!-- Footer (Optional) -->
    <footer class="footer">
        <div class="container">
            <div class="text-center text-secondary">
                © 2026 AICOE. All rights reserved.
            </div>
        </div>
    </footer>
</body>
</html>
```

### Color Reference

**Monochrome (Use Primarily)**
```css
--black: #000000
--white: #FFFFFF
--gray-100: #F5F5F5 (lightest)
--gray-500: #737373 (medium)
--gray-900: #171717 (darkest)
```

**Accent Colors (Use Sparingly)**
```css
--accent-red: #FF0000
--accent-blue: #0066FF
--accent-green: #00CC66
--accent-orange: #FF8800
--accent-purple: #8800FF
```

**Semantic Colors**
```css
--success: #00CC66 (with --success-bg: #E5F9F0)
--error: #FF0000 (with --error-bg: #FFE5E5)
--warning: #FF8800 (with --warning-bg: #FFF4E5)
--info: #0066FF (with --info-bg: #E5F0FF)
```

### Accessibility Requirements (WCAG 2.1 AA)

✅ **MUST HAVE**:
- Color contrast ratio: 4.5:1 (normal text), 3:1 (large text)
- Keyboard navigation support
- Visible focus indicators (2px blue outline)
- Alt text for all images
- Semantic HTML (proper heading hierarchy: h1→h2→h3)
- Form labels for all inputs
- ARIA attributes when necessary

### Responsive Breakpoints

```css
/* Desktop: 1024px+ (default) */
/* Tablet: 768px-1023px */
@media (max-width: 1024px) { ... }

/* Mobile: 480px-767px */
@media (max-width: 768px) { ... }

/* Small Mobile: <480px */
@media (max-width: 480px) { ... }
```

### DO's ✅

- Use design system CSS classes consistently
- Maintain monochromatic aesthetic (black, white, grays)
- Use accent colors sparingly for emphasis only
- Follow spacing system (xs, sm, md, lg, xl)
- Include AICOE logo in all mockups
- Use semantic HTML
- Ensure WCAG 2.1 AA compliance
- Make layouts responsive

### DON'Ts ❌

- Create custom colors outside the palette
- Use inconsistent spacing values
- Add border-radius to components (keep sharp corners)
- Overuse accent colors
- Ignore the spacing system
- Create components not in design system
- Forget alt text for images
- Skip mobile responsiveness

### Agent-Specific Notes

**For Mockup Generation**: Use the HTML template above with design system CSS link
**For PRD Generation**: Reference design system components and colors in UI specs
**For Architecture**: Use monochromatic colors in diagrams for consistency
**For Database**: Use design system tables for schema documentation
**For Style Guides**: Generate guides based on AICOE design system tokens

### Validation Checklist

Before generating any artifact, verify:
- [ ] Design system CSS is linked (`/aicoe-design-system.css`)
- [ ] AICOE logo is included (`/aicoe-logo.svg`)
- [ ] Only design system colors are used
- [ ] Spacing follows the system (xs, sm, md, lg, xl)
- [ ] Components use design system classes
- [ ] No custom border-radius added
- [ ] Accent colors used sparingly
- [ ] WCAG 2.1 AA compliant
- [ ] Responsive design implemented
- [ ] Semantic HTML used

---

**For complete documentation, see**: `convex/skills/AICOE-DESIGN-SYSTEM-REFERENCE.md`

---
