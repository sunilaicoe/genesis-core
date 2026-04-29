---
name: AICOE GTM Strategy
description: Generate go-to-market and commercialization strategies including target market, pricing, distribution, marketing, sales, launch planning, and partnerships for products and ventures
---

# AICOE GTM Strategy Skill

## Purpose

This skill generates comprehensive Go-to-Market (GTM) Strategy documents that define how to bring a product to market successfully. It covers target market definition, pricing strategy, distribution, marketing, sales approach, launch planning, and partnership considerations.

**Key Deliverable**: Complete go-to-market.md with target market, ICP, value proposition, pricing, distribution, marketing strategy, sales strategy, launch plan, partnerships, and legal/compliance considerations.

**Upstream dependencies**:
- `aicoe-vision-strategy` - Vision informs market positioning
- `aicoe-roadmap-generation` - Phases inform launch timing
- `aicoe-user-personas` - Personas inform buyer targeting

**Downstream uses**:
- Marketing execution
- Sales enablement
- Launch activities

---

## When to Use This Skill

**Use GTM strategy generation for:**
- Planning product launches
- Defining pricing and commercialization
- Creating market entry strategies
- Developing sales and marketing approaches
- Planning beta/pilot programs

**Don't use for:**
- Strategic vision (use `aicoe-vision-strategy`)
- Product features (use `aicoe-prd-generation`)
- Delivery planning (use `aicoe-roadmap-generation`)

---

## Pipeline Position

```
┌─────────────────────────┐
│  Vision & Strategy      │
└──────────┬──────────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌──────────┐ ┌──────────┐
│ Roadmap  │ │ Personas │
└────┬─────┘ └────┬─────┘
     │            │
     └──────┬─────┘
            ▼
┌─────────────────────────┐
│    GTM Strategy         │  ← YOU ARE HERE
│   go-to-market.md       │
└─────────────────────────┘
```

**YOU ARE HERE**: GTM Strategy
**Dependencies**: Vision, Roadmap, Personas (recommended)
**Downstream**: Marketing/Sales Execution

---

## OUTPUT REQUIREMENTS

### Output Location

**Always save to**:
```
project-folder/gtm/go-to-market.md
```

**Instructions**:
1. Create `gtm/` subfolder in project directory
2. Save as `go-to-market.md`
3. Use markdown format with structured sections

---

## DOCUMENT STRUCTURE

### Required Sections

```markdown
# [Project Name] - Go-to-Market Strategy

**Document Status:** Draft | Active | Superseded
**Version:** X.X
**Last Updated:** YYYY-MM-DD
**Author:** [Author Name / Role]

---

## Purpose
[Why this document exists and what it guides]

---

## 1. Executive Summary
- GTM strategy overview
- Key objectives
- Success metrics

## 2. Target Market

### 2.1 Market Segmentation
- Primary segment
- Secondary segments
- Geographic focus

### 2.2 Ideal Customer Profile (ICP)
- Company characteristics
- Technology environment
- Buying triggers

### 2.3 Buyer Personas
- Decision makers
- Influencers
- End users

## 3. Value Proposition
- Core value proposition
- Segment-specific messaging
- Proof points

## 4. Pricing Strategy

### 4.1 Pricing Model
- Subscription tiers
- Usage-based components
- Enterprise pricing

### 4.2 Freemium/Trial Strategy
- Free tier scope
- Conversion triggers
- Upgrade path

## 5. Distribution Strategy
- Direct sales
- Self-service
- Channel partnerships

## 6. Marketing Strategy

### 6.1 Brand & Positioning
- Brand identity
- Positioning statement
- Key messages

### 6.2 Content Strategy
- Thought leadership
- Social media
- Website

### 6.3 Demand Generation
- Inbound marketing
- Outbound campaigns
- Events

## 7. Sales Strategy
- Sales motion
- Sales enablement
- Pilot/beta approach

## 8. Launch Plan

### 8.1 Phase 1: Beta
- Beta criteria
- Feedback loop
- Success criteria

### 8.2 Phase 2: Limited Release
- Expansion criteria
- Case study development

### 8.3 Phase 3: General Availability
- Full launch activities
- Scale-up plan

## 9. Partnerships
- Technology partnerships
- Channel partnerships
- Integration partnerships

## 10. Legal & Compliance
- Company registration
- Terms of service
- Privacy policy
- Conflict of interest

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
- Product roadmap
- User personas
- Competitive analysis

### Step 2: Define Target Market

**Segment the market by**:
- Company size and type
- Industry vertical
- Geographic region
- Technology environment

**Define ICP with**:
- Firmographic characteristics
- Technographic requirements
- Buying behavior patterns
- Pain points and triggers

### Step 3: Craft Value Proposition

**Create messaging that**:
- Resonates with target buyers
- Differentiates from alternatives
- Addresses specific pain points
- Is provable through product experience

### Step 4: Design Pricing Strategy

**Consider**:
- Value-based pricing
- Competitive positioning
- Freemium/trial approach
- Upgrade path and triggers

**Common models**:
- Free tier with limits
- Tiered subscriptions
- Usage-based pricing
- Enterprise custom pricing

### Step 5: Plan Distribution

**Evaluate channels**:
- Direct self-service
- Direct sales
- Partner/reseller
- Marketplace

### Step 6: Develop Marketing Strategy

**Define**:
- Positioning and messaging
- Content strategy
- Demand generation
- Brand identity

### Step 7: Design Sales Strategy

**Establish**:
- Sales motion (PLG, SLG, hybrid)
- Qualification criteria
- Sales process
- Enablement needs

### Step 8: Create Launch Plan

**Phase the launch**:
- Beta (limited users, high touch)
- Limited release (expand gradually)
- General availability (full launch)

### Step 9: Validate Quality

**Before saving**:
- Target market clearly defined
- ICP is specific and actionable
- Pricing model is coherent
- Launch phases are realistic
- Legal considerations addressed

---

## GTM PRINCIPLES

### Low Barrier to Entry

Design for easy adoption:
- Quick onboarding (minimal questions)
- Free tier to prove value
- Self-service where possible
- Fast time-to-value

### Freemium Best Practices

Structure free tier to:
- Demonstrate core value
- Create natural upgrade triggers
- Limit by usage, not features
- Enable viral/referral growth

### Beta Strategy

Use beta to:
- Validate product-market fit
- Collect testimonials
- Build case studies
- Refine messaging

---

## QUALITY STANDARDS

### Pre-Delivery Checklist

- [ ] Target market clearly segmented
- [ ] ICP is specific and actionable
- [ ] Value proposition differentiates
- [ ] Pricing model defined
- [ ] Distribution channels identified
- [ ] Marketing strategy outlined
- [ ] Sales motion defined
- [ ] Launch phases planned
- [ ] Beta criteria established
- [ ] Legal considerations listed
- [ ] Revision history included

### Writing Style

**Follow these principles**:
- Focus on actionable strategy
- Be specific about criteria
- Include decision rationale
- Note dependencies and assumptions
- Direct and concise language

---

## NOTES FOR CLAUDE

### Top Priorities

1. **ICP Specificity** - ICP should be specific enough to qualify leads
2. **Pricing Coherence** - Pricing model should align with value and competition
3. **Launch Realism** - Launch phases should be achievable
4. **Legal Awareness** - Flag compliance and legal considerations
5. **Measurable Success** - Include success metrics for each phase

### Default Behavior

**When generating GTM strategies**:
1. Review vision, roadmap, personas if available
2. Define target market segmentation
3. Create specific ICP criteria
4. Craft differentiated value proposition
5. Design pricing model with upgrade path
6. Plan distribution channels
7. Outline marketing and sales strategy
8. Create phased launch plan
9. Identify partnership opportunities
10. Flag legal/compliance considerations
11. Run quality checklist
12. Save to `gtm/go-to-market.md`

### Common Mistakes to Avoid

- ICP too broad or vague
- Pricing without rationale
- Missing freemium/trial strategy
- Launch plan without success criteria
- Ignoring legal/compliance needs
- No beta or pilot phase

### Success Criteria

**A good GTM strategy**:
- Target market is clearly defined
- ICP can be used to qualify leads
- Pricing aligns with value delivered
- Launch plan has clear phases
- Success metrics are measurable
- Legal considerations addressed

---

## Quick Start

1. **Review inputs**: Check vision, roadmap, personas
2. **Define market**: Segment and prioritize
3. **Create ICP**: Specific qualifying criteria
4. **Craft messaging**: Differentiated value prop
5. **Set pricing**: Model with upgrade path
6. **Plan distribution**: Channels and motion
7. **Design launch**: Beta → Limited → GA
8. **Flag legal**: Compliance considerations
9. **Validate**: Run quality checklist
10. **Save**: To `gtm/go-to-market.md`

**Remember**: GTM strategy guides commercialization. It should be actionable and aligned with product roadmap.

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating GTM strategy, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: gtm-strategy
- Output: gtm/go-to-market.md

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
