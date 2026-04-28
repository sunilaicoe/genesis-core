---
name: AICOE PRD Generation
description: Generate comprehensive Product Requirements Documents from use cases and data structures following strategic PRD template with light theme enforcement, minimalistic design, and accessibility standards for mockups and prototypes
---

# AICOE PRD Generation Skill

## Purpose

This skill generates comprehensive Product Requirements Documents (PRDs) from use cases and data structures. It creates business-focused specifications with **light theme enforcement**, minimalistic design standards, Lucide icons, and WCAG 2.1 accessibility compliance for mockups and prototypes.

**Key Deliverable**: Complete PRD (prd.md) ready for mockup generation with readonly design system, UI component specifications, and user journey mapping.

**For use case input**: See `aicoe-use-case-generation` skill
**For data structure input**: See `aicoe-synthetic-data-generation` skill
**For general writing style**: See `writing-style` skill

---

## When to Use This Skill

**Use PRD generation for:**
- Creating UI/UX specifications from use cases
- Generating mockup requirements
- Defining design systems for prototypes
- Documenting user interfaces and interactions
- Specifying accessibility requirements
- Creating technical specifications for developers

**Don't use for:**
- Technical architecture documents (use architecture docs)
- API specifications alone (use API docs)
- Marketing materials (use blog/LinkedIn skills)

---

## Pipeline Dependencies

```
┌─────────────────────┐
│   Use Cases (UC)    │  ← START HERE (no dependencies)
│ docs/*use-cases*.xml│
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌──────────┐  ┌──────────┐
│ UI Flows │  │Synthetic │
│ (UIF)    │  │Data (SD) │
│*ui-flows*│  │*synth..* │
└────┬─────┘  └────┬─────┘
     │             │
     └──────┬──────┘
            │
            ▼
┌─────────────────────┐
│      PRD            │  ← YOU ARE HERE
│   docs/*prd*.md     │  ← Requires: UC + SD (UIF optional)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   HTML Mockups      │  ← Requires: PRD + SD
│  docs/mockup-*.html │
└─────────────────────┘
```

**YOU ARE HERE**: PRD Generation
**Dependencies**:
- **Required**: Use Cases (UC) + Synthetic Data (SD)
- **Recommended**: UI Flows (UIF) - Provides detailed screen interactions for Section 8
  - If UIF exists: Integrates existing UI flows into PRD Section 8
  - If UIF missing: PRD generates basic UI flows (less detailed)
**Downstream**: HTML mockup generation
**Input Location**: `docs/` folder (pattern-matched)
**Output Location**: `docs/prd.md`

---

## INPUT & OUTPUT REQUIREMENTS

### MANDATORY Validation - Pattern Detection

**ALWAYS detect prerequisite files using patterns BEFORE generating PRD**:

**Step 1: Locate docs/ folder**
- Look for `docs/` directory in project root
- If not found, STOP with error

**Step 2: Pattern-match required and optional files**

| File Type | Pattern | Required? | Example Matches |
|-----------|---------|-----------|-----------------|
| Use Cases | `*use-cases*.xml` | **Required** | `03-use-cases.xml`, `use-cases.xml` |
| Synthetic Data | `*synthetic-data*.json` OR `*sample-data*.json` | **Required** | `synthetic-data.json` |
| UI Flows | `*ui-flows*.xml` | Optional | `04-ui-flows.xml`, `ui-flows.xml` |

**Step 3: Validation result**

**If required files found, display and proceed:**

```
📂 PREREQUISITE FILE DETECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Searching in: /path/to/project/docs/

[✓] Use Cases:     03-use-cases.xml
[✓] Sample Data:   06-synthetic-data.json
[✓] UI Flows:      04-ui-flows.xml (optional - will integrate into Section 8)

All required prerequisites found. Proceeding with PRD generation...
```

**If UI Flows not found (still valid):**

```
📂 PREREQUISITE FILE DETECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Searching in: /path/to/project/docs/

[✓] Use Cases:     03-use-cases.xml
[✓] Sample Data:   06-synthetic-data.json
[○] UI Flows:      Not found (optional - PRD will generate basic UI flows)

All required prerequisites found. Proceeding with PRD generation...
```

**If ANY file is missing, display error and STOP:**

```
📂 PREREQUISITE FILE DETECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Searching in: /path/to/project/docs/

[✓] Use Cases:     03-use-cases.xml
[✗] Synthetic Data: No match for *synthetic-data*.json or *sample-data*.json

❌ MISSING PREREQUISITES

Cannot generate PRD without: Synthetic Data

Please generate missing artifacts:
→ Run `aicoe-synthetic-data-generation` skill to create docs/synthetic-data.json

PRD generation requires BOTH use cases AND data structures.
The PRD maps data entities to UI components.
```

**Do NOT proceed with PRD generation if files are missing.**

### Output Location

**Always save PRD to**:
```
project-folder/docs/prd.md
```

**Instructions**:
1. Pattern-match use cases from `docs/*use-cases*.xml`
2. Pattern-match data structures from `docs/*synthetic-data*.json` or `docs/*sample-data*.json`
3. Save as `prd.md`
4. Use markdown format

> **Note**: Numeric prefixes like `04-prd.md` are optional and supported via pattern matching.

**Example structure**:
```
project-folder/
└── docs/
    ├── use-cases.xml              ← Pattern: *use-cases*.xml
    ├── synthetic-data.json        ← Pattern: *synthetic-data*.json
    └── prd.md                     ← Save here
```

---

## DOCUMENT METADATA (Required Header)

**Every generated PRD MUST include this header:**

```markdown
# [Project Name] - Product Requirements Document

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

## CORE WORKFLOW

### Step 1: Validate Dependencies

**Before starting**:
- [ ] Locate `docs/` folder in project root
- [ ] Pattern-match `docs/*use-cases*.xml` exists
- [ ] Pattern-match `docs/*synthetic-data*.json` or `docs/*sample-data*.json` exists
- [ ] Display detection report
- [ ] If missing, STOP and display error message

### Step 2: Analyze Inputs

**Extract from Use Cases**:
- Actors → User Personas (see `reference/mapping-tables.md`)
- Workflow steps → User Journey stages
- Business rules → Functional requirements
- Notes → Success metrics and goals

**Extract from Data Structures**:
- Entities → UI components or pages
- Fields → Form inputs or display elements
- Relationships → Navigation patterns
- Constraints → Validation rules

**See `examples/extraction-example.md` for complete walkthrough.**

### Step 3: Determine Generation Strategy

**Count total PRD sections needed**:

| Section Count | Strategy | Approach |
|--------------|----------|----------|
| **1-10 sections** | Direct generation | Generate all sections at once |
| **11-15 sections** | Category batching | Generate by related groups |
| **16+ sections** | Two-phase workflow | Planning + incremental generation |

**See "Two-Phase Workflow" section below for 11+ sections.**

### Step 4: Generate PRD Sections

**For each section**:

1. **Core sections** - Overview, Goals, Metrics, Stakeholders
2. **User research** - Personas (from UC actors), Journeys (from UC workflows)
3. **Design system** - Copy readonly templates from `design-system.md` (NO modifications)
4. **UI/UX** - Information architecture, UI components (from data entities)
5. **Testing** - Acceptance criteria, usability testing scenarios

**CRITICAL**: All design system sections are readonly. See `design-system.md` for complete specifications.

### Step 5: Validate Quality

**Before saving**, run checklist from `quality-standards.md`:
- [ ] All core sections complete
- [ ] Readonly design system sections unmodified
- [ ] All UC actors mapped to personas
- [ ] All UC workflows mapped to journeys
- [ ] All data entities mapped to UI components
- [ ] WCAG 2.1 compliance specified
- [ ] Light theme enforced (no dark mode)
- [ ] Lucide icons specified

**If any fails**: Fix before saving.

### Step 6: Save File

Save to `project-folder/docs/prd.md`

### Step 7: Suggest Next Step

After saving, prompt user for mockup generation.

---

## NEXT STEP: MOCKUP GENERATION

**After completing PRD, prompt the user to generate HTML mockups.**

### When PRD Is Complete, Say:

```
PRD has been created at docs/prd.md for [project-name].

**Next Step in Pipeline**: Generate HTML Mockups

The interactive mockups will:
- Demonstrate all use case workflows
- Use the synthetic data for realistic content
- Follow the PRD design specifications
- Show navigation and interaction patterns

Output will be saved to: html-mockups/v1/

Would you like me to generate HTML mockups now using the
`aicoe-mockup-generation` skill?

**Parallel Option**: You can also generate an Architecture Diagram
using the `aicoe-architecture-diagram` skill.
```

### Why Mockups Come Next

1. **PRD provides complete specifications** for mockup screens
2. **Synthetic Data populates** tables, dropdowns, charts
3. **Mockups demonstrate** the solution to stakeholders
4. **Architecture can run in parallel** with mockups

**See**: `SDLC-PIPELINE.md` for complete workflow

---

## TWO-PHASE WORKFLOW (For 11+ Sections)

### When to Use Two-Phase Approach

**Use when**:
- 11+ total PRD sections needed
- Multiple personas (3+) and journeys (4+)
- Many UI components (10+)
- Complex interactions and states
- Risk of token overflow

### Phase 1: Generate Planning Document

Create lightweight plan showing all sections:

```markdown
# PRD Generation Plan

## Source Context
- Input: Use cases + data structures
- Domain: [Industry/Function]
- Total PRD Sections: [Number]
- Design Complexity: Simple|Moderate|Complex

## Section Plan

### Core Sections (Required)
- **Overview & Goals**: Project context, objectives
  - Complexity: Low
  - Token estimate: ~500

- **User Personas**: [N] personas from UC actors
  - Complexity: Low-Moderate
  - Token estimate: ~300 per persona

[Continue for all sections...]

## Generation Strategy
- Phase 1: Core sections
- Phase 2: Design system (readonly templates)
- Phase 3: UI/UX sections
- Phase 4: Testing & validation

## Next Steps
Please indicate which sections to generate:
1. All sections (by phase)
2. Specific phase
3. Specific sections by name
```

### Phase 2: Generate Sections

**Options**:
1. **Individual** - One section at a time (safest)
2. **Category** - Related sections together (2-3 sections)
3. **Phase** - By logical phase (core, design, UI, testing)

**Track progress**:
```markdown
## PRD Generation Progress

### Core Sections
✅ Overview & Goals - Complete
✅ User Personas (3) - Complete
⏳ User Journeys (4) - In Progress (2 of 4)
⬜ Use Cases - Pending
```

---

## STRATEGIC PRD PRINCIPLES

### Business-Focused Specifications
- Emphasize user value and business capabilities
- Strategic product vision over implementation details
- Qualitative user outcomes over quantitative metrics
- Business workflows and user experiences

### Light Theme Enforcement (CRITICAL)
- **No dark mode support** - light theme only
- All backgrounds must be light (#FFFFFF, #F9FAFB, #F3F4F6)
- All text must be dark for contrast on light backgrounds
- System dark mode preferences must be ignored
- Consistent visual experience across all users

**See `design-system.md` for complete light theme specifications.**

### Minimalistic Design
- Content-first approach with purposeful white space
- Clean, functional design without decorative elements
- Essential functionality only
- Simplicity over complexity

### Accessibility-First
- WCAG 2.1 AA/AAA compliance
- Contrast ratios tested for light theme
- Keyboard navigation support
- Screen reader compatibility
- Focus states visible on white backgrounds

### Use Case Driven
- Personas extracted from use case actors
- User journeys derived from use case workflows
- Functional requirements from use case steps
- UI components mapped to data entities

---

## SUPPORTING FILES (Read Before Generating)

**Essential References**:

1. **design-system.md** - All readonly design standards
   - Color palette (light theme only)
   - Typography system (Inter font)
   - Spacing system (8px base)
   - Component library (Button, Card, Input)
   - Icon system (Lucide icons)
   - Accessibility standards (WCAG 2.1)
   - **USE THIS**: Copy readonly sections as-is, no modifications

2. **prd-structure.md** - Complete PRD XML structure
   - All section names and hierarchy
   - Readonly section reference
   - Section count guidelines
   - **USE THIS**: Understand what sections to generate

3. **patterns.md** - Common PRD patterns
   - Dashboard applications
   - Form-heavy applications
   - Data-intensive applications
   - Workflow applications
   - **USE THIS**: Start with closest pattern, customize

4. **quality-standards.md** - Pre-delivery checklist
   - Core sections checklist
   - Readonly verification
   - Integration validation
   - **USE THIS**: Validate before saving

5. **reference/mapping-tables.md** - Quick lookup tables
   - Actor → Persona mapping
   - Workflow → Journey stage mapping
   - Data entity → UI component mapping
   - **USE THIS**: Quick reference during extraction

6. **examples/extraction-example.md** - Complete example
   - Full use case → PRD transformation
   - Field-level mapping
   - Component generation
   - **USE THIS**: Follow this pattern

---

## QUICK REFERENCE

### Readonly Sections (NEVER MODIFY)

From `design-system.md` - copy these sections exactly as-is:

- `<DesignPhilosophy readonly="true">` - Minimalistic principles
- `<ColorPalette readonly="true">` - Light theme colors (#FFFFFF, #F9FAFB, etc.)
- `<Typography readonly="true">` - Inter font, 6 sizes, 2 weights
- `<SpacingSystem readonly="true">` - 8px base unit scale
- `<ComponentLibrary readonly="true">` - Button, Card, Input specs
- `<IconSystem readonly="true">` - Lucide icons requirement
- `<Breakpoints readonly="true">` - Mobile/Tablet/Desktop/Wide
- `<AccessibilityStandards readonly="true">` - WCAG 2.1 requirements

**CRITICAL**: Copy from design-system.md, do NOT modify values.

### Common Mappings

From `reference/mapping-tables.md`:

**Actor → Persona**:
- Customer → End User (Mobile-first, Moderate tech)
- Employee → Internal User (Desktop, High tech)
- Administrator → Power User (Desktop, Very High tech)
- Manager → Decision Maker (Desktop/Tablet, High tech)

**Entity → Component**:
- Master Data → Profile Card
- Transactional → Data Table
- Status Fields → Badge/Indicator
- Time-Series → Timeline/Activity Feed
- Metrics/KPIs → Summary Card

**Workflow Step → Journey Stage**:
- User initiates → "Access/Entry"
- System displays → "Review/Explore"
- User inputs → "Action/Execute"
- System processes → "Waiting/Processing"
- System confirms → "Completion"

### Application Patterns

From `patterns.md`:

| If building... | Use pattern... | Key components... |
|---------------|---------------|------------------|
| Analytics platform | Dashboard | Summary Cards, Charts, Data Table, Filters |
| Data entry system | Form-Heavy | Multi-step Forms, Inputs, Validation |
| Research tool | Data-Intensive | Advanced Table, Search, Filters, Export |
| Approval system | Workflow | Status Indicators, Action Buttons, Timeline |

---

## NOTES FOR CLAUDE

### Top 5 Priorities

1. **Use Case Integration** - Extract personas from actors, journeys from workflows
2. **Light Theme Enforcement** - Maintain readonly sections, no dark mode, white backgrounds only
3. **Data Structure Mapping** - Map entities to components, fields to inputs, relationships to navigation
4. **Accessibility Compliance** - WCAG 2.1 standards, contrast for light theme, keyboard navigation
5. **Token Management** - Use two-phase approach for 11+ sections

### Default Behavior

**When generating PRDs**:
1. Locate `docs/` folder in project root
2. Pattern-match use cases from `docs/*use-cases*.xml`
3. Pattern-match data structures from `docs/*synthetic-data*.json` or `docs/*sample-data*.json`
4. Display detection report with found files
5. Count total sections → decide direct or two-phase
6. Extract personas from UC actors (see `reference/mapping-tables.md`)
7. Create journeys from UC workflows
8. Map data entities to UI components
9. Copy readonly sections from `design-system.md` (unmodified)
10. Specify Lucide icons for all interactive elements
11. Ensure WCAG 2.1 accessibility
12. Run checklist from `quality-standards.md` before saving
13. Save to `docs/prd.md`

### Skill Integration

**Upstream inputs**:
- `aicoe-use-case-generation` → Actors, workflows, business rules
- `aicoe-synthetic-data-generation` → Entities, fields, relationships

**This skill adds**:
- User personas and journeys
- Light theme design system (readonly)
- UI/UX specifications
- Accessibility requirements
- Interaction specifications

**Downstream uses**:
- `aicoe-mockup-generation` → Uses PRD for HTML mockup generation

### Common Mistakes to Avoid

- ❌ Modifying readonly sections (design system templates)
- ❌ Adding dark mode support or theme switching
- ❌ Using non-Lucide icons
- ❌ Missing personas from use case actors
- ❌ Not mapping workflows to user journeys
- ❌ Ignoring data structure to UI mapping
- ❌ Incomplete accessibility specifications
- ❌ Breaking light theme enforcement (dark backgrounds)
- ❌ Not referencing supporting files
- ❌ Generating without two-phase for 11+ sections

### Success Criteria

**A good PRD**:
- ✅ All use case actors mapped to personas
- ✅ All use case workflows mapped to journeys
- ✅ All data entities mapped to UI components
- ✅ All readonly sections included unmodified
- ✅ Light theme consistently enforced (no dark mode)
- ✅ Lucide icons specified throughout
- ✅ WCAG 2.1 accessibility complete
- ✅ Passes `quality-standards.md` checklist
- ✅ Ready for mockup generation without additional info

---

## Quick Start

1. **Verify dependencies**: Pattern-match `docs/*use-cases*.xml` and `docs/*synthetic-data*.json` exist
2. **Review supporting files**: Skim `design-system.md`, `prd-structure.md`, `patterns.md`
3. **Analyze inputs**: Extract actors, workflows, entities using `reference/mapping-tables.md`
4. **Decide strategy**: Count sections → Direct (1-10) or Two-Phase (11+)
5. **Generate PRD**: Follow closest pattern from `patterns.md`, apply `design-system.md`
6. **Validate**: Run complete checklist from `quality-standards.md`
7. **Save**: To `docs/prd.md`

**Remember**: This skill creates the specification layer between use cases and mockups. PRD quality directly impacts mockup quality.

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating the PRD, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: prd
- Output: docs/prd.md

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
