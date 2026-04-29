---
name: AICOE Roadmap Generation
description: Generate phased product delivery roadmaps with milestones, dependencies, feature backlog, and success criteria for projects and ventures
---

# AICOE Roadmap Generation Skill

## Purpose

This skill generates comprehensive Product Roadmap documents that define the phased delivery plan for projects. It provides visibility into what is being built and when, including milestones, dependencies, and success criteria for each phase.

**Key Deliverable**: Complete roadmap.md with roadmap overview, phase definitions, feature backlog, dependencies, resource requirements, and milestones.

**Upstream dependencies**:
- `aicoe-vision-strategy` - Vision informs roadmap direction
- `aicoe-use-case-generation` - Use cases define feature scope (optional)

**Downstream uses**:
- `aicoe-gtm-strategy` - Roadmap phases inform launch timing
- `aicoe-prd-generation` - Phase scope informs PRD focus

---

## When to Use This Skill

**Use roadmap generation for:**
- Planning phased delivery of products
- Defining MVP and subsequent phases
- Creating milestone checkpoints
- Mapping feature dependencies
- Providing stakeholder visibility into delivery

**Don't use for:**
- Strategic vision documents (use `aicoe-vision-strategy`)
- Detailed feature specifications (use `aicoe-prd-generation`)
- Technical implementation plans (use architecture skills)
- Sprint or task-level planning

---

## Pipeline Position

```
┌─────────────────────────┐
│  Vision & Strategy      │
│  vision-strategy.md     │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│      Roadmap            │  ← YOU ARE HERE
│     roadmap.md          │
└──────────┬──────────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌──────────┐ ┌──────────────┐
│   PRD    │ │ GTM Strategy │
└──────────┘ └──────────────┘
```

**YOU ARE HERE**: Roadmap Generation
**Dependencies**: Vision & Strategy (recommended)
**Downstream**: PRD (per phase), GTM Strategy

---

## OUTPUT REQUIREMENTS

### Output Location

**Always save to**:
```
project-folder/roadmap/roadmap.md
```

**Instructions**:
1. Create `roadmap/` subfolder in project directory
2. Save as `roadmap.md`
3. Use markdown format with visual hierarchy

---

## DOCUMENT STRUCTURE

### Required Sections

```markdown
# [Project Name] - Product Roadmap

**Document Status:** Draft | Active | Superseded
**Version:** X.X
**Last Updated:** YYYY-MM-DD
**Author:** [Author Name / Role]

---

## Purpose
[Why this document exists and what it provides]

---

## 1. Roadmap Overview
- Visual roadmap summary (ASCII or description)
- Key milestones timeline
- Current phase indicator

## 2. Phase Definitions

### Phase 1: [Name] - [Focus Area]
- **Objective:** [What this phase achieves]
- **Scope:** [Features/use cases included]
- **Success Criteria:** [How we know it's done]
- **Key Deliverables:** [What will be delivered]

### Phase 2: [Name] - [Focus Area]
[Same structure]

### Phase 3: [Name] - [Focus Area]
[Same structure]

## 3. Feature Backlog
- Prioritized feature list
- MoSCoW classification (Must/Should/Could/Won't)
- Phase assignment for each feature

## 4. Dependencies & Risks
- Cross-phase dependencies
- External dependencies
- Risk mitigation strategies

## 5. Resource Requirements
- Team requirements per phase
- Technology requirements
- Key skills needed

## 6. Milestones & Checkpoints
- Key decision points
- Go/no-go criteria
- Review cadence

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| X.X | YYYY-MM-DD | [Author] | [Changes] |
```

---

## CORE WORKFLOW

### Step 1: Review Upstream Documents

**Check for existing**:
- Vision & Strategy document
- Use cases or feature list
- Stakeholder requirements
- Technical constraints

### Step 2: Define Phases

**For each phase, establish**:
- Clear objective (what success looks like)
- Scope boundaries (what's in/out)
- Success criteria (measurable outcomes)
- Key deliverables (tangible outputs)

**Common phase patterns**:
- **Phase 1: MVP** - Core value proposition
- **Phase 2: Enhancement** - Extended functionality
- **Phase 3: Scale** - Growth and optimization
- **Phase 4: Expansion** - New markets/features

### Step 3: Prioritize Features

**Use MoSCoW classification**:
- **Must Have** - Essential for phase success
- **Should Have** - Important but not critical
- **Could Have** - Nice to have if time permits
- **Won't Have** - Explicitly out of scope

### Step 4: Map Dependencies

**Identify**:
- Feature-to-feature dependencies
- Phase-to-phase dependencies
- External dependencies (APIs, partners)
- Technical prerequisites

### Step 5: Define Milestones

**Set checkpoints with**:
- Clear criteria for completion
- Go/no-go decision points
- Review and adjustment windows

### Step 6: Validate Quality

**Before saving**:
- Phases have clear boundaries
- MVP is appropriately scoped
- Dependencies are mapped
- Success criteria are measurable
- Revision history included

---

## ROADMAP PRINCIPLES

### "Island Hopping" Approach

Focus on one capability at a time:
1. Master one thing completely
2. Prove its value
3. Then expand to adjacent areas

**Avoid**: Trying to build everything at once

### MVP Scoping

MVP should:
- Prove the core value proposition
- Be deliverable quickly
- Provide learning for future phases
- Be usable by real users

**Avoid**: Feature creep in MVP phase

### Phase Boundaries

Each phase should:
- Have clear entry and exit criteria
- Be independently valuable
- Build on previous phases
- Set up future phases

---

## QUALITY STANDARDS

### Pre-Delivery Checklist

- [ ] Roadmap overview provides visual summary
- [ ] Each phase has clear objective
- [ ] Each phase has success criteria
- [ ] MVP phase is appropriately scoped
- [ ] Features are prioritized (MoSCoW)
- [ ] Dependencies are mapped
- [ ] Milestones have go/no-go criteria
- [ ] Current phase is indicated
- [ ] Revision history included

### Writing Style

**Follow these principles**:
- No time estimates (focus on what, not when)
- Clear scope boundaries per phase
- Measurable success criteria
- Direct and concise language
- Visual representation where helpful

---

## VISUAL ROADMAP EXAMPLE

```
Phase 1 - MVP (Current)
└── Core Value Proposition
    ├── Primary Feature A
    ├── Primary Feature B
    └── Essential Integration

Phase 2 - Enhancement
├── Extended Feature Set
│   ├── Feature C
│   └── Feature D
└── Secondary Integration

Phase 3 - Scale
├── Performance Optimization
└── Analytics & Insights

Phase 4 - Expansion
├── New Market Features
└── Advanced Integrations
```

---

## NOTES FOR CLAUDE

### Top Priorities

1. **Clear Phase Boundaries** - Each phase should be independently valuable
2. **MVP Focus** - Keep MVP appropriately scoped for quick delivery
3. **Dependency Mapping** - Show what blocks what
4. **Measurable Criteria** - Success criteria must be verifiable
5. **No Time Estimates** - Focus on what, not when

### Default Behavior

**When generating roadmaps**:
1. Review vision/strategy if available
2. Identify all features/use cases
3. Define 3-4 phases with clear objectives
4. Assign features to phases (MoSCoW)
5. Map dependencies between phases
6. Set milestones with go/no-go criteria
7. Create visual roadmap representation
8. Run quality checklist
9. Save to `roadmap/roadmap.md`

### Common Mistakes to Avoid

- Overloading MVP with too many features
- Vague phase objectives
- Missing success criteria
- Unmapped dependencies
- Features without phase assignment
- Including time estimates

### Success Criteria

**A good roadmap**:
- Can be understood at a glance (visual overview)
- Each phase has clear purpose and scope
- MVP proves core value proposition
- Dependencies are visible
- Success criteria are measurable
- Stakeholders can track progress

---

## Quick Start

1. **Review inputs**: Check vision/strategy, use cases
2. **Define phases**: 3-4 phases with clear objectives
3. **Scope MVP**: Focus on core value proposition
4. **Prioritize features**: MoSCoW classification
5. **Map dependencies**: Feature and phase dependencies
6. **Set milestones**: Go/no-go checkpoints
7. **Create visual**: ASCII or descriptive roadmap
8. **Validate**: Run quality checklist
9. **Save**: To `roadmap/roadmap.md`

**Remember**: The roadmap provides visibility into delivery. It should be easy to understand and update as the project evolves.

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating the roadmap, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: roadmap
- Output: roadmap/roadmap.md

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
