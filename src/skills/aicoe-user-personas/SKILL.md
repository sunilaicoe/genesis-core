---
name: AICOE User Personas
description: Generate detailed user persona documents with primary/secondary personas, user journey maps, jobs to be done, and persona validation for products and ventures
---

# AICOE User Personas Skill

## Purpose

This skill generates comprehensive User Persona documents that define target users deeply. Understanding users ensures products address real needs and deliver genuine value. Personas inform all product decisions from feature prioritization to UX design.

**Key Deliverable**: Complete user-personas.md with persona overview, primary/secondary personas, user journey maps, jobs to be done, and validation approach.

**Upstream dependencies**:
- `aicoe-vision-strategy` - Target market informs personas
- Meeting notes and user research

**Downstream uses**:
- `aicoe-prd-generation` - Personas inform UI/UX design
- `aicoe-gtm-strategy` - Personas inform buyer targeting
- `aicoe-mockup-generation` - Personas inform user flows

---

## When to Use This Skill

**Use persona generation for:**
- Defining target users for new products
- Creating empathy artifacts for teams
- Informing UX and product decisions
- Understanding user needs and behaviors
- Documenting user research insights

**Don't use for:**
- Buyer personas for GTM (use `aicoe-gtm-strategy`)
- Technical actors in use cases (use `aicoe-use-case-generation`)
- Generic market segmentation

---

## Pipeline Position

```
┌─────────────────────────┐
│  Vision & Strategy      │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│    User Personas        │  ← YOU ARE HERE
│   user-personas.md      │
└──────────┬──────────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌──────────┐ ┌──────────────┐
│   PRD    │ │ GTM Strategy │
└──────────┘ └──────────────┘
```

**YOU ARE HERE**: User Personas
**Dependencies**: Vision & Strategy (for target market)
**Downstream**: PRD, GTM Strategy, Mockups

---

## OUTPUT REQUIREMENTS

### Output Location

**Always save to**:
```
project-folder/personas/user-personas.md
```

**Instructions**:
1. Create `personas/` subfolder in project directory
2. Save as `user-personas.md`
3. Use markdown format with persona templates

---

## DOCUMENT STRUCTURE

### Required Sections

```markdown
# [Project Name] - User Personas

**Document Status:** Draft | Active | Superseded
**Version:** X.X
**Last Updated:** YYYY-MM-DD
**Author:** [Author Name / Role]

---

## Purpose
[Why this document exists and how it informs decisions]

---

## 1. Persona Overview
- Summary of all personas
- Primary vs secondary classification
- Prioritization for MVP

## 2. Primary Personas

### Persona 1: [Name/Role]
- **Name:** [Representative name]
- **Role:** [Job title]
- **Organisation Type:** [Company type]
- **Experience Level:** [Years/level]
- **Goals:** [What they want to achieve]
- **Pain Points:** [Frustrations and challenges]
- **Behaviours:** [Work patterns and habits]
- **Tools Currently Used:** [Existing toolset]
- **Quote:** [Representative statement]

### Persona 2: [Name/Role]
[Same structure]

## 3. Secondary Personas
[Same structure for secondary users]

## 4. User Journey Maps
- Key journeys per persona
- Touchpoints with product
- Emotional journey
- Pain points and opportunities

## 5. Jobs to Be Done
- Functional jobs
- Emotional jobs
- Social jobs

## 6. Persona Validation
- How personas were developed
- Validation approach
- Update cadence

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| X.X | YYYY-MM-DD | [Author] | [Changes] |
```

---

## CORE WORKFLOW

### Step 1: Gather User Research

**Collect insights from**:
- Meeting notes and interviews
- User quotes and observations
- Behavioral patterns
- Pain points expressed
- Tools and workflows mentioned

### Step 2: Identify Persona Categories

**Classify by**:
- Primary: Core target users (MVP focus)
- Secondary: Important but not primary
- Tertiary: Relevant but lower priority

**Common patterns**:
- End users (daily users)
- Decision makers (buyers)
- Administrators (setup/config)
- Power users (advanced features)

### Step 3: Build Persona Profiles

**For each persona, define**:

**Demographics**:
- Representative name
- Job role and title
- Organization type
- Organization type
- Experience level
- **UNIQUE Identity**: Verify name is not used by any other persona

**Goals**:
- What do they want to achieve?
- What does success look like?
- What motivates them?

**Pain Points**:
- What frustrates them today?
- What takes too long?
- What causes anxiety?

**Behaviors**:
- Work patterns and habits
- Tool preferences
- Communication style
- Decision-making process

**Context**:
- Tools currently used
- Constraints and limitations
- Environment factors

**Representative Quote**:
- Direct quote capturing essence
- Should evoke empathy

### Step 4: Map User Journeys

**For each key journey, document**:
- Trigger (what starts the journey)
- Steps (what they do)
- Touchpoints (where they interact)
- Emotions (how they feel)
- Pain points (where it hurts)
- Opportunities (where we help)

### Step 5: Define Jobs to Be Done

**Functional Jobs**:
- What task are they trying to complete?
- What outcome do they need?

**Emotional Jobs**:
- How do they want to feel?
- What anxiety do they want to reduce?

**Social Jobs**:
- How do they want to be perceived?
- What status do they want?

### Step 6: Document Validation

**Include**:
- How personas were developed
- Data sources used
- Validation with real users
- Update frequency

---

## PERSONA PRINCIPLES

### Based on Real Insights

Personas should be grounded in:
- Direct user quotes
- Observed behaviors
- Real pain points
- Actual tool usage

**Avoid**: Imagined or assumed characteristics

### Empathy-Building

Personas should:
- Feel like real people
- Include emotional context
- Have memorable quotes
- Drive design decisions

### Actionable

Personas should help answer:
- What features do they need?
- How should the UI feel?
- What language should we use?
- What's the priority order?

---

## QUALITY STANDARDS

### Pre-Delivery Checklist

- [ ] Primary personas clearly identified
- [ ] Each persona has name and quote
- [ ] Goals are specific and measurable
- [ ] Pain points grounded in evidence
- [ ] Behaviors describe actual patterns
- [ ] User journeys mapped for key tasks
- [ ] Jobs to be done articulated
- [ ] Validation approach documented
- [ ] Revision history included

### Writing Style

**Follow these principles**:
- Use real quotes where available
- Be specific about behaviors
- Include emotional context
- Make personas memorable
- Direct and concise language

---

## PERSONA TEMPLATE

### Complete Persona Format

```markdown
### Persona: [The Role Name]

**Profile**
| Attribute | Description |
|-----------|-------------|
| Name | [Representative name] |
| Role | [Job title] |
| Organization | [Company type and size] |
| Experience | [Years in role] |
| Tech Savviness | [Low / Medium / High] |

**Goals**
1. [Primary goal]
2. [Secondary goal]
3. [Tertiary goal]

**Pain Points**
1. [Key frustration with evidence]
2. [Key frustration with evidence]
3. [Key frustration with evidence]

**Behaviors**
- [Work pattern 1]
- [Work pattern 2]
- [Work pattern 3]

**Tools Used**
- [Tool 1]: [How they use it]
- [Tool 2]: [How they use it]

**Quote**
> "[Direct quote that captures their perspective]"

**Scenario**
[Brief narrative describing a typical day/situation]
```

---

## NOTES FOR CLAUDE

### Top Priorities

1. **Ground in Evidence** - Use real quotes and observations
2. **Create Empathy** - Make personas feel real
3. **Be Specific** - Avoid generic descriptions
4. **Focus on Decisions** - Personas should inform product choices
5. **Include Emotion** - Capture frustrations and aspirations
6. **Enforce Uniqueness** - Each persona MUST have a unique name. Never reuse names (e.g. "Sarah Jenkins") for different roles.

### Default Behavior

**When generating personas**:
1. Review vision/strategy for target market
2. Extract quotes and behaviors from meeting notes
3. Identify primary vs secondary personas
4. Build complete profile for each persona
5. Map key user journeys
6. Define jobs to be done
7. Document validation approach
8. Run quality checklist
9. Save to `personas/user-personas.md`

### Common Mistakes to Avoid

- Generic descriptions that could apply to anyone
- Missing emotional context
- Personas not grounded in real data
- Too many personas (focus on 2-3 primary)
- Missing representative quotes
- No user journey mapping
- **Duplicate Names**: Using the same name for multiple personas (STRICTLY PROHIBITED)

### Success Criteria

**Good personas**:
- Feel like real people
- Include memorable quotes
- Are grounded in evidence
- Help make product decisions
- Create team empathy

---

## Quick Start

1. **Gather data**: Review meeting notes, interviews, observations
2. **Identify categories**: Primary vs secondary personas
3. **Build profiles**: Complete persona for each user type
4. **Add quotes**: Direct statements from users
5. **Map journeys**: Key user journeys and touchpoints
6. **Define JTBD**: Functional, emotional, social jobs
7. **Document validation**: How personas were developed
8. **Validate**: Run quality checklist
9. **Save**: To `personas/user-personas.md`

**Remember**: Personas build empathy and inform decisions. They should be based on real data and feel like real people.

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating user personas, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: user-personas
- Output: personas/user-personas.md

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
