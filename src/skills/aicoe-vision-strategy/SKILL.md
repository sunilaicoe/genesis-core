---
name: AICOE Vision & Strategy
description: Generate strategic vision and mission documents defining product direction, value proposition, strategic pillars, and guiding principles for projects and ventures
---

# AICOE Vision & Strategy Skill

## Purpose

This skill generates comprehensive Vision & Strategy documents that define the overarching direction, mission, and strategic foundation for projects. It creates the strategic north star that guides all product and business decisions.

**Key Deliverable**: Complete vision-strategy.md with executive summary, vision/mission statements, problem statement, strategic pillars, target market, value proposition, success metrics, and guiding principles.

**For downstream deliverables**:
- `aicoe-roadmap-generation` - Uses vision for roadmap phases
- `aicoe-gtm-strategy` - Uses vision for go-to-market alignment
- `aicoe-user-personas` - Uses target market for persona development

---

## When to Use This Skill

**Use vision-strategy generation for:**
- Starting new product initiatives
- Defining strategic direction for ventures
- Creating alignment documents for stakeholders
- Establishing product vision before detailed planning
- Documenting the "why" behind a project

**Don't use for:**
- Detailed product requirements (use `aicoe-prd-generation`)
- Technical specifications (use architecture skills)
- Operational plans (use `aicoe-roadmap-generation`)

---

## Pipeline Position

```
┌─────────────────────────┐
│  Vision & Strategy      │  ← YOU ARE HERE (Foundation)
│  vision-strategy.md     │
└──────────┬──────────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌──────────┐ ┌──────────────┐
│ Roadmap  │ │ User Personas│
└────┬─────┘ └──────┬───────┘
     │              │
     └──────┬───────┘
            ▼
     ┌──────────────┐
     │ GTM Strategy │
     └──────────────┘
```

**YOU ARE HERE**: Vision & Strategy (Foundation document)
**Dependencies**: None (this is a foundation document)
**Downstream**: Roadmap, User Personas, GTM Strategy

---

## OUTPUT REQUIREMENTS

### Output Location

**Always save to**:
```
project-folder/vision-strategy/vision-strategy.md
```

**Instructions**:
1. Create `vision-strategy/` subfolder in project directory
2. Save as `vision-strategy.md`
3. Use markdown format with consistent structure

---

## DOCUMENT STRUCTURE

### Required Sections

```markdown
# [Project Name] - Vision & Strategy

**Document Status:** Draft | Active | Superseded
**Version:** X.X
**Last Updated:** YYYY-MM-DD
**Author:** [Author Name / Role]

---

## Purpose
[Why this document exists and how it guides decisions]

---

## 1. Executive Summary
- One-paragraph summary of the product/project
- Key value proposition in a single sentence

## 2. Vision Statement
- Long-term aspiration (3-5 year horizon)
- The future state being worked towards
- Aspirational but achievable

## 3. Mission Statement
- What the product does, for whom, and why
- How it creates value for users
- Clear and actionable

## 4. Problem Statement
- Pain points being solved
- Current state vs desired state
- Why existing solutions fall short
- Evidence of the problem (quotes, data)

## 5. Strategic Pillars
- 3-5 core strategic themes guiding development
- Priority areas for investment and focus
- Decision-making frameworks

## 6. Target Market
- Primary market segment
- Secondary/expansion markets
- Market size and opportunity (qualitative)

## 7. Value Proposition
- Unique benefits delivered to users
- Differentiation from competitors
- Key outcomes for users

## 8. Success Metrics
- North star metric (single most important measure)
- Key performance indicators (3-5 KPIs)
- Success milestones

## 9. Guiding Principles
- Design principles (3-5 core principles)
- Product philosophy
- Decision-making criteria

## 10. Strategic Risks
- Key risks and mitigation strategies
- Dependencies and assumptions
- Watch points

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| X.X | YYYY-MM-DD | [Author] | [Changes] |
```

---

## CORE WORKFLOW

### Step 1: Gather Context

**Collect information about**:
- Project background and origin
- Key stakeholders and their needs
- Market context and opportunity
- Existing documentation (meeting notes, research)
- Competitive landscape
- User pain points and needs

### Step 2: Define Vision and Mission

**Vision (3-5 year horizon)**:
- What does success look like?
- What change will exist in the world?
- How will users be different?

**Mission (day-to-day purpose)**:
- What do we do?
- For whom?
- Why does it matter?

### Step 3: Articulate the Problem

**Problem statement should include**:
- Clear description of pain points
- Evidence (quotes, data, observations)
- Gap between current and desired state
- Why existing solutions are inadequate

### Step 4: Define Strategic Pillars

**Identify 3-5 pillars that**:
- Guide all development decisions
- Are distinctive and memorable
- Can be tested against (does this align with pillar X?)

**Common pillar themes**:
- Simplicity over complexity
- User empowerment
- Privacy-first
- Speed to value
- Incremental delivery

### Step 5: Map Target Market

**Define market in terms of**:
- Who are the primary users?
- What context are they in?
- What triggers their need?
- How big is the opportunity?

### Step 6: Craft Value Proposition

**Value proposition should**:
- Be specific and measurable
- Differentiate from alternatives
- Resonate with target users
- Be provable through product experience

### Step 7: Set Success Metrics

**North Star Metric**:
- Single metric that captures value delivery
- Example: "Active accounts researched per week"

**Supporting KPIs**:
- 3-5 metrics that track progress
- Mix of leading and lagging indicators

### Step 8: Document Guiding Principles

**Principles should be**:
- Actionable and testable
- Distinctive (not generic "be good")
- Memorable and quotable

**Example principles**:
- "Less is more" - concise over comprehensive
- "Island hopping" - master one thing before expanding
- "Privacy by design" - local processing first

### Step 9: Identify Risks

**For each risk, document**:
- Nature of the risk
- Likelihood and impact
- Mitigation strategy
- Owner and watch triggers

---

## QUALITY STANDARDS

### Pre-Delivery Checklist

- [ ] Executive summary captures essence in one paragraph
- [ ] Vision is aspirational but achievable
- [ ] Mission is clear and actionable
- [ ] Problem statement includes evidence
- [ ] 3-5 strategic pillars defined
- [ ] Target market is specific
- [ ] Value proposition differentiates
- [ ] North star metric defined
- [ ] 3-5 guiding principles documented
- [ ] Key risks identified with mitigations
- [ ] Revision history included

### Writing Style

**Follow these principles**:
- Direct and efficient (no fluff)
- Brief sentences with clear meaning
- Get straight to the point
- Use evidence and quotes where available
- Avoid jargon and buzzwords
- Be specific, not generic

---

## EXAMPLES

### Good Vision Statement
> "To be the trusted companion that empowers sales professionals to navigate their territory with confidence, turning every interaction into an opportunity for meaningful connection."

### Good Mission Statement
> "We help B2B sales representatives discover and prioritize opportunities within their accounts through AI-powered research and insights, delivered in actionable formats they can use immediately."

### Good Strategic Pillar
> **"Less is More"**: We deliver concise, actionable summaries rather than comprehensive reports. Users need quick insights they can action immediately - not "War and Peace".

### Good Guiding Principle
> **"Island Hopping"**: We master one capability completely before expanding. Do one thing really well, prove its value, then extend to adjacent problems.

---

## NOTES FOR CLAUDE

### Top Priorities

1. **Clarity Over Comprehensiveness** - Better to have crisp, memorable statements than exhaustive documentation
2. **Evidence-Based** - Ground statements in real user quotes, market data, or observations
3. **Actionable Principles** - Principles should help make decisions, not just sound good
4. **Aligned Hierarchy** - Vision → Mission → Pillars → Principles should cascade logically

### Default Behavior

**When generating vision-strategy documents**:
1. Ask for or review project context and background
2. Extract key themes from meeting notes or research
3. Draft vision and mission statements
4. Articulate problem with evidence
5. Define 3-5 strategic pillars
6. Map target market clearly
7. Craft differentiated value proposition
8. Set measurable success metrics
9. Document memorable guiding principles
10. Identify risks with mitigations
11. Run quality checklist before saving
12. Save to `vision-strategy/vision-strategy.md`

### Common Mistakes to Avoid

- Generic statements that could apply to any product
- Vision too vague to be actionable
- Mission that doesn't explain "for whom"
- Pillars that don't help make decisions
- Success metrics that can't be measured
- Principles that sound good but aren't distinctive
- Missing evidence for problem statement
- Risks without mitigation strategies

### Success Criteria

**A good vision-strategy document**:
- Can be read and understood in 10 minutes
- Vision inspires and direction is clear
- Mission explains what, for whom, and why
- Pillars can be tested against decisions
- Principles are quotable and memorable
- Someone new could understand the strategy

---

## Quick Start

1. **Gather context**: Review project background, meeting notes, research
2. **Draft core statements**: Vision, mission, problem statement
3. **Define pillars**: 3-5 strategic themes
4. **Map market and value**: Target users and differentiation
5. **Set metrics**: North star + 3-5 KPIs
6. **Document principles**: 3-5 memorable, actionable guidelines
7. **Identify risks**: Key concerns with mitigations
8. **Validate**: Run quality checklist
9. **Save**: To `vision-strategy/vision-strategy.md`

**Remember**: This document is the strategic foundation. Quality here cascades to all downstream deliverables (roadmap, GTM, personas).

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating vision and strategy, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: vision-strategy
- Output: strategy/vision-strategy.md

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
