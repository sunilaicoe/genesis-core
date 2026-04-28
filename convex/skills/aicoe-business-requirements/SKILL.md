---
name: AICOE Business Requirements Generation
description: Generate structured business requirements (BR) documents focusing on business needs, user goals, and measurable success criteria - technology-agnostic, outcome-oriented documentation for SDLC projects
---

# AICOE Business Requirements Generation Skill

## Purpose

This skill provides expertise for creating Business Requirements (BR) documents that articulate **what** the business needs and **why**, focusing on user goals, business objectives, and measurable success criteria. BRs are the foundation of the SDLC process.

**For complete guide**: See `/Users/srinivaskarri/.claude/knowledge/guides/05-guide-business-requirements.md`

## When to Use This Skill

**Use BR format for:**
- Initial requirements gathering
- Business capability documentation
- Stakeholder alignment
- Project scoping and planning
- Foundation for Functional Requirements

**Don't use BR format for:**
- Technical specifications (use FR)
- UI/UX designs (use PRD/UI Flows)
- Test documentation (use Test Cases)

---

## Pipeline Dependencies

```
┌─────────────────────┐
│ Business Req (BR)   │  ← YOU ARE HERE (FOUNDATION)
│                     │  ← No dependencies
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Functional Req (FR) │  ← Requires: BR
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    Test Cases (TC)  │  ← Requires: FR
└─────────────────────┘
```

**YOU ARE HERE**: Business Requirements (Foundation of SDLC)
**Dependencies**: None - this is the starting point

---

## OUTPUT LOCATION

**Save business requirements to:**
```
project-folder/docs/business-requirements.md
```

> **Note**: All SDLC documents are saved to `docs/` for consistency. Skills use pattern matching (e.g., `*business-requirements*.md`) to locate files.

---

## DOCUMENT METADATA (Required Header)

**Every generated document MUST include this header:**

```markdown
# [Project Name] - Business Requirements

**Document Status:** Draft | Active | Superseded
**Version:** 1.0
**Last Updated:** YYYY-MM-DD
**Author:** [Author Name / Role]

---
```

**And this footer at the end:**

```markdown
---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | YYYY-MM-DD | [Author] | Initial draft |
```

**Status Lifecycle:**
- **Draft** → Document in development, not approved
- **Active** → Approved and current version
- **Superseded** → Replaced by newer version

---

## STRUCTURE (Required Format)

### Naming Convention
- **Format**: BR1, BR2, BR3, BR4, ...
- **Rule**: Each Business Requirement must have a unique identifier
- **Best Practice**: Never reuse IDs, even for deleted requirements

### Required Components

```markdown
**BR[#]: [Clear, Concise Requirement Title]**

- **Description**: Clear statement of the business need (2-3 sentences)
- **Business Goal**: What the organization aims to achieve
- **User Goal**: What the end user wants to accomplish
- **Success Criteria**:
  - [Measurable criterion 1 with target]
  - [Measurable criterion 2 with target]
  - [Measurable criterion 3 with target]
- **Priority**: High / Medium / Low
- **Stakeholder**: [Name, Role]
```

---

## WRITING GUIDELINES

### 1. Focus on "What" and "Why", Not "How"

**GOOD:**
```markdown
**BR1: Enable Real-Time Inventory Visibility**

- **Description**: Sales and warehouse teams need accurate, up-to-date inventory
  information to prevent overselling and improve order fulfillment
- **Business Goal**: Reduce order cancellations by 40% and improve customer satisfaction
- **User Goal**: Check current stock levels instantly to make informed decisions
```

**BAD:**
```markdown
**BR1: Implement WebSocket API for Inventory Updates**

- **Description**: The system needs to use WebSocket connections to push inventory
  updates every 5 seconds using React and Node.js
```

### 2. Be Outcome-Oriented

Focus on results, not activities.

**GOOD:** "Increase customer retention by 25% through improved self-service capabilities"
**BAD:** "Build a help center with 50 articles"

### 3. Use Business Language

Write for business stakeholders, not technical teams. Avoid jargon.

### 4. Make It Measurable

Include specific, quantifiable success criteria.

**GOOD:**
```markdown
**Success Criteria**:
  - Order processing time reduced from 48 hours to 4 hours
  - 90% of orders processed without manual intervention
  - Customer satisfaction score increases from 3.2 to 4.5 out of 5
```

**BAD:**
```markdown
**Success Criteria**:
  - Orders process faster
  - Customers are happier
```

### 5. One Objective Per BR

Keep each BR focused on a single business need.

---

## KEY CHARACTERISTICS

Good Business Requirements are:
1. **Outcome-oriented** - Focus on results, not methods
2. **Measurable** - Include quantifiable success criteria
3. **User-centric** - Consider end-user goals
4. **Business-aligned** - Tie to organizational objectives
5. **Technology-agnostic** - Avoid implementation details
6. **Traceable** - Can be linked to FRs and tested

---

## WHAT BRs ARE NOT

Business Requirements should NOT include:
- Technical implementation details
- Specific technologies or platforms
- User interface designs
- Detailed system behaviors (those belong in Functional Requirements)

---

## QUALITY CHECKLIST

Before finalizing, verify:

- [ ] Describes a business need or user goal (not technical solution)
- [ ] Free from technical implementation details
- [ ] Success can be measured with specific targets
- [ ] Clearly understood by non-technical stakeholders
- [ ] Provides clear value to the business or user
- [ ] Single, focused objective (not combining multiple needs)
- [ ] Uniquely identified with BR#
- [ ] Clear stakeholder owner identified
- [ ] Priority clearly defined (High/Medium/Low)
- [ ] Traceable to future FRs and Test Cases

---

## NEXT STEP: FUNCTIONAL REQUIREMENTS

**After completing business requirements, prompt the user to generate functional requirements.**

### When Business Requirements Are Complete, Say:

```
Business Requirements have been created for [project-name].

**Next Step in Pipeline**: Generate Functional Requirements

Functional Requirements will specify HOW the system fulfills each business need:
- System behaviors for each BR
- Input/output specifications
- Process flows with error handling
- Testable acceptance criteria

Each FR will trace back to your Business Requirements (BR1 → FR1, FR2, etc.)

Would you like me to generate Functional Requirements now using the
`aicoe-functional-requirements` skill?
```

### Why Functional Requirements Come Next

1. **BRs define WHAT** the business needs
2. **FRs define HOW** the system meets those needs
3. **Test Cases verify** the FRs are implemented correctly
4. **Traceability**: BR → FR → TC

**See**: `SDLC-PIPELINE.md` for complete workflow

---

## EXAMPLES

### Example 1: E-Commerce

```markdown
**BR1: Enable Customer Self-Service Account Management**

- **Description**: Customers currently must contact support to update their
  account information, leading to high support costs and customer frustration.
  Enabling self-service will improve efficiency and satisfaction.
- **Business Goal**: Reduce customer support costs by 30% and improve customer
  satisfaction scores
- **User Goal**: Update personal information, view order history, and manage
  preferences independently without contacting support
- **Success Criteria**:
  - 70% of account updates performed by customers without support intervention
  - Customer satisfaction score increases from 3.8 to 4.5 out of 5
  - Support tickets related to account management decrease by 30%
  - Self-service adoption rate reaches 60% within 3 months
- **Priority**: High
- **Stakeholder**: Sarah Chen, Customer Success Director
```

### Example 2: Healthcare

```markdown
**BR2: Improve Patient Appointment Scheduling Efficiency**

- **Description**: Patients experience long wait times on phone to schedule
  appointments, and clinic staff spend 40% of their time on scheduling tasks.
  Streamlining the process will improve patient experience and staff productivity.
- **Business Goal**: Reduce scheduling-related calls by 50% and free up 20 hours
  per week of staff time for patient care
- **User Goal**: Book, reschedule, or cancel appointments at any time without
  calling the clinic
- **Success Criteria**:
  - 60% of appointments booked through self-service within 6 months
  - Average appointment booking time reduced from 8 minutes to 2 minutes
  - No-show rate decreases from 15% to 8% (due to automated reminders)
  - Patient satisfaction with scheduling increases by 35%
- **Priority**: High
- **Stakeholder**: Dr. Michael Roberts, Chief Medical Officer
```

---

## COMMON PITFALLS TO AVOID

1. **Including Technical Implementation** - No "Implement REST API" or "Use PostgreSQL"
2. **Combining Multiple Objectives** - One BR per need
3. **Vague Success Criteria** - No "faster" or "better" - use numbers
4. **Missing Stakeholder** - Always identify who owns this requirement
5. **Technology-Specific Language** - No database names, frameworks, or APIs

---

## NOTES FOR CLAUDE

### Top 5 Priorities When Creating Business Requirements

1. **Business Language Only** - No technical terms, platforms, or implementation details
2. **Measurable Success Criteria** - Every BR needs 2-4 quantifiable metrics with targets
3. **User-Centric** - Always include what the user wants to accomplish
4. **One Objective Per BR** - Don't combine multiple needs
5. **Stakeholder Identified** - Every BR needs an owner with name and role

### Default Behavior

When creating business requirements:
1. Start with BR document header (title, version, date)
2. Number BRs sequentially (BR1, BR2, BR3...)
3. Use the required structure for each BR
4. Focus on business outcomes, not technical solutions
5. Include measurable success criteria with specific targets
6. Identify stakeholder for each requirement
7. Validate against quality checklist before completion

### Supporting Files

**Complete Guide**: `/Users/srinivaskarri/.claude/knowledge/guides/05-guide-business-requirements.md`
- Full writing guidelines
- Extended examples by industry
- Attributes reference table
- Document templates (minimal and extended)
- Status definitions
- Best practices and common pitfalls

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating the business requirements document, apply quality review.

**How to apply**: Read `aicoe-quality-review/SKILL.md` and run the document-mode checks:
- **Mode**: document
- **Type**: business-requirements
- **Output**: `docs/business-requirements.md`

**Review checklist** (apply before presenting to user):
1. All sections from template present
2. No placeholder text (`YYYY-MM-DD`, `[TODO]`, `[TBD]`)
3. Metadata complete (date, version, status)
4. BR# numbering sequential
5. Each BR has: Description, Business Goal, User Goal, Success Criteria, Priority, Stakeholder
6. Success criteria are measurable with specific targets
7. No technical implementation details

**After review**: Include a brief quality status in your response (PASSED / PASSED WITH WARNINGS / NEEDS ATTENTION).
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
