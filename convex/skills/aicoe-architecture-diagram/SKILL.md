---
name: AICOE Architecture Diagram
description: Generate 5-layer AI architecture diagrams in HTML format from PRDs and use cases, featuring Lucide icons, light theme, and professional presentation for stakeholders. Also supports markdown technical architecture documents.
---

# AI Architecture Diagram Generation

## Purpose
Create professional, comprehensive AI system architecture diagrams based on Product Requirements Documents (PRDs) and use cases. Focus on visual clarity, technical completeness, and professional presentation suitable for executive stakeholders and implementation teams.

**Output Formats**:
- **HTML Diagram** (`architecture.html`) - Visual 5-layer architecture diagram
- **Markdown Document** (`technical-architecture.md`) - Detailed technical specification

## When to Use This Skill
- Creating technical architecture diagrams from PRDs
- Visualizing AI/ML system components and data flows
- Presenting to technical and executive stakeholders
- Documentation for implementation teams
- Architecture reviews and approvals
- Generating technical architecture specifications

## Output Selection

| Output Type | When to Use | Location |
|-------------|-------------|----------|
| **HTML Diagram** | Visual presentation, stakeholder demos | `docs/architecture.html` |
| **Markdown Document** | Technical documentation, detailed specs | `docs/technical-architecture.md` |
| **Both** | Complete architecture documentation | Both files |

> **Note**: All SDLC documents are saved to `docs/` for consistency. Skills use pattern matching (e.g., `*architecture*.html`) to locate files.

## Architecture Philosophy

### 5-Layer Structure (Top to Bottom)
1. **Presentation Layer** - User interfaces (icon: `monitor`, color: #2563EB)
2. **Application Services Layer** - Business logic (icon: `cpu`, color: #059669)
3. **AI/ML Intelligence Layer** - ML models (icon: `brain`, color: #D97706)
4. **Data Persistence Layer** - Databases (icon: `database`, color: #DC2626)
5. **Infrastructure Layer** - Hardware/cloud (icon: `server`, color: #6B7280)

### Design Standards
- **Light theme only** - No dark backgrounds
- **Lucide icons exclusively** - Never Font Awesome, emojis, or images
- **8px spacing base unit** - 16px, 24px, 32px, 40px
- **Inter font family** with system fallbacks
- **A4 portrait optimized** for print
- **WCAG 2.1 AA** accessibility

## Color Palette (Light Theme Only)

```css
Background-Primary: #FFFFFF
Background-Secondary: #F9FAFB
Text-Primary: #111827
Text-Secondary: #4B5563
Text-Tertiary: #6B7280
Primary-Blue: #2563EB
Border: #E5E7EB
Error-Red: #DC2626
Success-Green: #059669
Warning-Orange: #D97706
```

## HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>[System Name] - AI Architecture</title>
    <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.js"></script>
    <style>/* CSS styles */</style>
</head>
<body>
    <div class="container">
        <header>
            <h1>[System Name]</h1>
            <p class="subtitle">[Architecture Description]</p>
        </header>

        <div class="architecture-diagram">
            <div class="layer"><!-- Presentation Layer --></div>
            <div class="data-flow"><!-- Flow arrow --></div>
            <div class="layer"><!-- Application Layer --></div>
            <div class="data-flow"><!-- Flow arrow --></div>
            <div class="layer"><!-- AI/ML Layer --></div>
            <div class="data-flow"><!-- Flow arrow --></div>
            <div class="layer"><!-- Data Layer --></div>
            <div class="data-flow"><!-- Flow arrow --></div>
            <div class="layer"><!-- Infrastructure Layer --></div>
        </div>

        <div class="technical-specs"><!-- Performance, Security, Accuracy, Scalability --></div>
        <div class="integration-section"><!-- Key data flows --></div>
        <div class="legend"><!-- Visual legend --></div>
        <footer><!-- Version and date --></footer>
    </div>
    <script>lucide.createIcons();</script>
</body>
</html>
```

## Component Card Structure

```html
<div class="component">
    <div class="component-header">
        <i data-lucide="[icon]" width="20" height="20" style="color: [layer-color];"></i>
        <h3 class="component-title">[Component Name]</h3>
    </div>
    <p class="component-desc">[Brief description of capabilities]</p>
    <p class="component-tech">Tech: [Specific technology stack]</p>
</div>
```

## Layer Component Guidelines

### Presentation Layer (#2563EB)
- Customer Mobile App (`smartphone`)
- Staff Interface (`tablet`, `monitor`)
- Manager Dashboard (`layout-dashboard`)
- Admin Portal (`settings`)

### Application Services Layer (#059669)
- Core services from use cases (`user-check`, `scan`, `shopping-cart`)
- Payment services (`credit-card`)
- Analytics services (`bar-chart`)
- Notification services (`bell`)

### AI/ML Intelligence Layer (#D97706)
- Computer Vision (`eye`)
- Neural Networks (`brain`)
- Real-time Processing (`activity`)
- Predictive Analytics (`trending-up`)

### Data Persistence Layer (#DC2626)
- Customer/User data (`users`)
- Transactional data (`receipt`)
- Product data (`package`)
- Cache (`zap`)
- Data warehouse (`archive`)

### Infrastructure Layer (#6B7280)
- Cameras (`video`)
- IoT/Networking (`wifi`)
- Cloud infrastructure (`cloud`)
- Servers (`server`)

## Technical Specifications Section

Include 4 spec cards:
1. **Performance Targets** (`zap`) - Latency, throughput, availability
2. **Security & Compliance** (`shield`) - Encryption, PCI DSS, GDPR
3. **AI Model Accuracy** (`target`) - Accuracy %, false positive rates
4. **Scalability** (`trending-up`) - Concurrent users, data volume

## Data Flow Integration

Show 3-5 critical workflows:
```html
<div class="integration-flow">
    <div class="integration-box">[Component 1]</div>
    <i data-lucide="arrow-right" width="20" height="20"></i>
    <div class="integration-box">[Component 2]</div>
    <i data-lucide="arrow-right" width="20" height="20"></i>
    <div class="integration-box">[Component 3]</div>
</div>
```

## Flow Diagrams (Optional Extensions)

Beyond the static 5-layer architecture, include flow diagrams to show dynamic system behavior.

### Available Flow Diagram Types

| Flow Type | Purpose | Icon | When to Include |
|-----------|---------|------|-----------------|
| **Error Flow** | How errors propagate and are handled | `alert-triangle` | Complex systems with error recovery |
| **Auth Flow** | Authentication and authorization paths | `lock` | Systems with user authentication |
| **Data Flow** | How data moves through the system | `git-branch` | Data-intensive applications |
| **State Flow** | Application state transitions | `git-commit` | Stateful workflows |

### Error Flow Diagram

Shows error propagation from source to user notification:

```html
<div class="flow-section">
    <h3><i data-lucide="alert-triangle"></i> Error Handling Flow</h3>
    <div class="flow-diagram">
        <div class="flow-node source">
            <i data-lucide="database"></i>
            <span>Error Source</span>
            <small>Database, API, Validation</small>
        </div>
        <i data-lucide="arrow-right"></i>
        <div class="flow-node process">
            <i data-lucide="filter"></i>
            <span>Error Handler</span>
            <small>Categorize, Log, Transform</small>
        </div>
        <i data-lucide="arrow-right"></i>
        <div class="flow-node decision">
            <i data-lucide="git-branch"></i>
            <span>Recoverable?</span>
        </div>
        <div class="flow-branches">
            <div class="branch yes">
                <small>Yes</small>
                <i data-lucide="arrow-down"></i>
                <div class="flow-node action">
                    <i data-lucide="refresh-cw"></i>
                    <span>Auto-Retry</span>
                </div>
            </div>
            <div class="branch no">
                <small>No</small>
                <i data-lucide="arrow-down"></i>
                <div class="flow-node action">
                    <i data-lucide="alert-circle"></i>
                    <span>User Notification</span>
                </div>
            </div>
        </div>
    </div>
</div>
```

### Auth Flow Diagram

Shows authentication and authorization paths:

```html
<div class="flow-section">
    <h3><i data-lucide="lock"></i> Authentication Flow</h3>
    <div class="flow-diagram horizontal">
        <div class="flow-node">
            <i data-lucide="user"></i>
            <span>User Request</span>
        </div>
        <i data-lucide="arrow-right"></i>
        <div class="flow-node">
            <i data-lucide="shield"></i>
            <span>Auth Check</span>
        </div>
        <div class="flow-branches horizontal">
            <div class="branch authenticated">
                <small>Valid Token</small>
                <i data-lucide="arrow-right"></i>
                <div class="flow-node success">
                    <i data-lucide="check-circle"></i>
                    <span>Authorized Access</span>
                </div>
            </div>
            <div class="branch unauthenticated">
                <small>No/Invalid Token</small>
                <i data-lucide="arrow-down"></i>
                <div class="flow-node">
                    <i data-lucide="log-in"></i>
                    <span>Login Redirect</span>
                </div>
            </div>
        </div>
    </div>
</div>
```

### Data Flow Diagram

Shows data movement through system layers:

```html
<div class="flow-section">
    <h3><i data-lucide="git-branch"></i> Data Flow</h3>
    <div class="flow-diagram">
        <div class="flow-lane" data-label="Input">
            <div class="flow-node">
                <i data-lucide="upload"></i>
                <span>User Input</span>
            </div>
            <i data-lucide="arrow-right"></i>
            <div class="flow-node">
                <i data-lucide="shield-check"></i>
                <span>Validation</span>
            </div>
        </div>
        <i data-lucide="arrow-down"></i>
        <div class="flow-lane" data-label="Processing">
            <div class="flow-node">
                <i data-lucide="cpu"></i>
                <span>Business Logic</span>
            </div>
            <i data-lucide="arrow-right"></i>
            <div class="flow-node">
                <i data-lucide="brain"></i>
                <span>AI Processing</span>
            </div>
        </div>
        <i data-lucide="arrow-down"></i>
        <div class="flow-lane" data-label="Storage">
            <div class="flow-node">
                <i data-lucide="database"></i>
                <span>Persist Data</span>
            </div>
            <i data-lucide="arrow-right"></i>
            <div class="flow-node">
                <i data-lucide="hard-drive"></i>
                <span>Cache Update</span>
            </div>
        </div>
    </div>
</div>
```

### State Flow Diagram

Shows application state transitions:

```html
<div class="flow-section">
    <h3><i data-lucide="git-commit"></i> Application State Flow</h3>
    <div class="state-diagram">
        <div class="state initial">
            <i data-lucide="circle"></i>
            <span>Initial</span>
        </div>
        <div class="transition">
            <i data-lucide="arrow-right"></i>
            <small>Load Data</small>
        </div>
        <div class="state">
            <i data-lucide="loader"></i>
            <span>Loading</span>
        </div>
        <div class="transition-group">
            <div class="transition success">
                <i data-lucide="arrow-right"></i>
                <small>Success</small>
                <div class="state success">
                    <i data-lucide="check-circle"></i>
                    <span>Ready</span>
                </div>
            </div>
            <div class="transition error">
                <i data-lucide="arrow-right"></i>
                <small>Error</small>
                <div class="state error">
                    <i data-lucide="alert-circle"></i>
                    <span>Error</span>
                </div>
            </div>
        </div>
    </div>
</div>
```

### Flow Diagram Styling

```css
.flow-section {
    margin-top: 40px;
    padding: 24px;
    background: #F9FAFB;
    border-radius: 8px;
}

.flow-section h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 24px;
    color: #111827;
}

.flow-diagram {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
}

.flow-diagram.horizontal {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
}

.flow-node {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px 24px;
    background: #FFFFFF;
    border: 1px solid #E5E7EB;
    border-radius: 8px;
    text-align: center;
}

.flow-node.success { border-color: #059669; }
.flow-node.error { border-color: #DC2626; }
.flow-node.decision { border-radius: 50%; }

.flow-branches {
    display: flex;
    gap: 32px;
    margin-top: 16px;
}

.branch {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
}

.branch small {
    color: #6B7280;
    font-size: 12px;
}
```

### When to Include Flow Diagrams

| Diagram | Include When |
|---------|--------------|
| Error Flow | System has complex error handling, retry logic, or user notifications |
| Auth Flow | Multiple auth methods, role-based access, or OAuth integration |
| Data Flow | ETL processes, data transformations, or multi-step data processing |
| State Flow | Complex UI states, wizard flows, or state machine patterns |

## Common Mistakes to Avoid

- Using Font Awesome, emojis, or custom icons instead of Lucide
- Dark backgrounds or gradients
- Vague technology names ("Database" instead of "PostgreSQL 14")
- Missing layers for AI systems
- Components without tech stack specification

## Quick Reference Checklist

- [ ] All 5 layers present with correct icons and colors
- [ ] Lucide icons only (initialized with `lucide.createIcons()`)
- [ ] Light theme throughout
- [ ] 8px spacing base unit
- [ ] Component cards: icon + title + description + tech
- [ ] Technical specs: Performance, Security, Accuracy, Scalability
- [ ] 3-5 key data flows
- [ ] Legend explaining color coding
- [ ] Footer with version and date
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Print optimized for A4 portrait

---

## NEXT STEP: BILL OF MATERIALS

**After completing the architecture diagram, prompt the user to generate a BOM.**

### When Architecture Diagram Is Complete, Say:

```
Architecture diagram has been created for [project-name].

**Next Step in Pipeline**: Generate Bill of Materials (BOM)

The BOM will map your architecture components to cloud services:
- Service-by-service cloud mapping (AWS/Azure/GCP/OCI)
- Cost estimates for each component
- Scaling scenarios (Pilot/Production/Enterprise)
- Procurement-ready documentation

Would you like me to generate a Bill of Materials now using the
`aicoe-bom-generation` skill?

Which cloud provider should I use?
- AWS
- Azure
- GCP
- OCI (Oracle Cloud)
```

### Why BOM Comes Next

1. **Architecture defines WHAT** components are needed
2. **BOM maps to CLOUD services** with costs
3. **Procurement** uses BOM for budgeting
4. **Scaling scenarios** show growth costs

**See**: `SDLC-PIPELINE.md` for complete workflow

---

## Related Resources
- PRD Writing Guide: `aicoe-prd-generation` skill
- Use Case Guide: `aicoe-use-case-generation` skill
- Design System: `~/.claude/knowledge/design-system/06-reference-aicoe-design-system.css`

---

## MARKDOWN DOCUMENT FORMAT

When generating a technical architecture document (instead of or in addition to HTML), use this structure:

### Technical Architecture Document Structure

```markdown
# [Project Name] - Technical Architecture

**Document Status:** Draft | Active | Superseded
**Version:** X.X
**Last Updated:** YYYY-MM-DD
**Author:** [Author Name / Role]

---

## Purpose

[Describe the purpose of this architecture document and what it guides]

---

## 1. Architecture Overview

### 1.1 High-Level Architecture
[Overview of the system architecture with key components]

### 1.2 Architecture Principles
- [Principle 1]: [Description]
- [Principle 2]: [Description]

---

## 2. System Components

### 2.1 Presentation Layer
| Component | Purpose | Technology |
|-----------|---------|------------|
| [Component] | [Purpose] | [Tech stack] |

### 2.2 Application Services Layer
| Component | Purpose | Technology |
|-----------|---------|------------|
| [Component] | [Purpose] | [Tech stack] |

### 2.3 AI/ML Intelligence Layer
| Component | Purpose | Technology |
|-----------|---------|------------|
| [Component] | [Purpose] | [Tech stack] |

### 2.4 Data Persistence Layer
| Component | Purpose | Technology |
|-----------|---------|------------|
| [Component] | [Purpose] | [Tech stack] |

### 2.5 Infrastructure Layer
| Component | Purpose | Technology |
|-----------|---------|------------|
| [Component] | [Purpose] | [Tech stack] |

---

## 3. Data Architecture

### 3.1 Data Model
[Key entities and relationships]

### 3.2 Data Flow
[How data moves through the system]

### 3.3 Data Storage
[Database choices and rationale]

---

## 4. Integration Architecture

### 4.1 External Integrations
| Integration | Purpose | Protocol | Priority |
|-------------|---------|----------|----------|
| [Integration] | [Purpose] | [REST/GraphQL/etc] | [Priority] |

### 4.2 Internal Service Communication
[How services communicate internally]

---

## 5. Security Architecture

### 5.1 Authentication
[Authentication approach]

### 5.2 Authorization
[Authorization model]

### 5.3 Data Protection
[Encryption, data handling]

---

## 6. Infrastructure

### 6.1 Deployment Architecture
[Cloud/on-premise, regions, etc.]

### 6.2 Scalability
[How the system scales]

### 6.3 Availability
[High availability approach]

---

## 7. Technology Stack Summary

| Layer | Technologies |
|-------|--------------|
| Frontend | [Technologies] |
| Backend | [Technologies] |
| Database | [Technologies] |
| AI/ML | [Technologies] |
| Infrastructure | [Technologies] |

---

## 8. Architecture Decisions

| Decision | Rationale | Alternatives Considered |
|----------|-----------|------------------------|
| [Decision] | [Why] | [What else was considered] |

---

## 9. Constraints & Assumptions

### Constraints
- [Constraint 1]
- [Constraint 2]

### Assumptions
- [Assumption 1]
- [Assumption 2]

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| X.X | YYYY-MM-DD | [Author] | [Changes] |
```

### When to Generate Markdown vs HTML

| Scenario | Recommended Output |
|----------|-------------------|
| Executive presentation | HTML Diagram |
| Technical documentation | Markdown Document |
| Implementation handoff | Both |
| Architecture review | Both |
| Quick visualization | HTML Diagram |
| Detailed specifications | Markdown Document |

### Markdown Document Quality Checklist

- [ ] All 5 architecture layers covered
- [ ] Technology stack specified for each component
- [ ] Data architecture documented
- [ ] Integrations listed with protocols
- [ ] Security considerations addressed
- [ ] Infrastructure approach defined
- [ ] Key decisions documented with rationale
- [ ] Constraints and assumptions stated

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating architecture diagram, apply quality review.

**How to apply**: Read `aicoe-quality-review/SKILL.md` and run the document-mode checks:
- **Mode**: document
- **Type**: architecture
- **Output**: `docs/architecture.html` or `docs/technical-architecture.md`

**Review checklist** (apply before presenting to user):
1. All 5 architecture layers documented
2. Lucide icons used exclusively (no Font Awesome or emojis)
3. Light theme enforced throughout
4. Each component has: icon, title, description, tech stack
5. Technical specs section: Performance, Security, Accuracy, Scalability
6. 3-5 key data flows documented
7. Legend explaining color coding
8. Responsive design for A4 portrait print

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
