---
name: AICOE Bill of Materials Generation
description: Generate cloud infrastructure Bill of Materials (BOM) documents mapping architecture components to cloud provider services with SKUs, cost estimates, and scaling scenarios - for procurement and budgeting
---

# AICOE Bill of Materials Generation Skill

## Purpose

This skill provides expertise for creating Bill of Materials (BOM) documents that map technical architecture components to specific cloud provider services with accurate cost estimates and procurement details.

**For complete guide**: See `/Users/srinivaskarri/.claude/knowledge/guides/02-guide-bom-creation.md`

## When to Use This Skill

**Use BOM format for:**
- Cloud infrastructure cost estimation
- Procurement planning
- Budget allocation
- Vendor service mapping
- Scaling cost analysis

**Don't use BOM format for:**
- Technical implementation specs
- Network topology design
- Application code/deployment
- Security configurations

---

## Pipeline Dependencies

```
┌─────────────────────┐
│ Architecture Diagram│  ← Prerequisite (aicoe-architecture-diagram skill)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Bill of Materials   │  ← YOU ARE HERE
│       (BOM)         │  ← Requires: Architecture Document
└─────────────────────┘
```

**YOU ARE HERE**: Bill of Materials Generation
**Dependencies**: Architecture Document/Diagram must exist first

---

## OUTPUT FORMAT

**Output**: HTML document
**Save to**: `docs/bom.html`

> **Note**: All SDLC documents are saved to `docs/` for consistency. Skills use pattern matching (e.g., `*bom*.html`) to locate files.

---

## KEY PRINCIPLES

1. **Architecture-to-Service Mapping** - Direct mapping between architecture layers and cloud services
2. **Cost Transparency** - Clear cost estimates with multiple pricing models
3. **Procurement Readiness** - Include SKUs, service IDs, and metrics
4. **Scalability Planning** - Document scaling scenarios and cost implications
5. **Vendor Specificity** - Use official cloud provider service names and identifiers

---

## DOCUMENT METADATA (Required in HTML)

**Every generated BOM MUST include this metadata block in the HTML:**

```html
<div class="document-meta">
    <p><strong>Document Status:</strong> Draft | Active | Superseded</p>
    <p><strong>Version:</strong> X.X</p>
    <p><strong>Last Updated:</strong> YYYY-MM-DD</p>
    <p><strong>Author:</strong> [Author Name / Role]</p>
</div>
```

**Status Lifecycle:**
- **Draft** → Document in development, not approved
- **Active** → Approved and current version
- **Superseded** → Replaced by newer version

---

## DOCUMENT STRUCTURE

### 1. Header & Summary
```html
<header>
    <h1>[Project Name]</h1>
    <p class="subtitle">[Cloud Provider] - Bill of Materials</p>
</header>

<div class="summary-cards">
    <div class="summary-card">
        <div class="summary-label">Total [Cloud] Services</div>
        <div class="summary-value">[Number]</div>
    </div>
    <div class="summary-card">
        <div class="summary-label">Estimated Monthly Cost</div>
        <div class="summary-value">$[Amount]</div>
    </div>
</div>
```

### 2. Architecture Reference
- Link to source architecture document
- Brief description of what's being mapped

### 3. Layer Mapping Sections
For each architecture layer:
- Layer header with icon
- Architecture mapping: `[Components] → [Cloud Services]`
- Services table with columns:
  - Cloud Service (official name)
  - Service ID/SKU
  - Use Case (5-15 words)
  - Metric (quantity x units)
  - Est. Monthly Cost

### 4. Cost Summary
- Costs organized by category
- Monthly total (prominent)
- Annual total calculated
- Pricing model comparisons

### 5. Scaling Scenarios
- 3-5 deployment tiers (Pilot/Production/Enterprise)
- Usage volumes for each
- Resource scaling
- Cost estimates per tier

### 6. Notes & Assumptions
- Pricing source and date
- Usage assumptions
- Free tier benefits
- Support costs
- Regional considerations

---

## SERVICE TABLE FORMAT

| Cloud Service | Service ID | Use Case | Metric | Est. Monthly Cost |
|--------------|------------|----------|--------|-------------------|
| [Official Name] | `SKU-XXX` | [5-15 word description] | [qty x unit x time] | $X,XXX/month |

### Column Requirements

**Cloud Service Name**
- Use official cloud provider service name
- Full name, not abbreviations
- Example: "Autonomous Database - ATP" not "ADB"

**Service ID / SKU**
- Official SKU or service identifier
- Format as badge: `<span class="sku-badge">OCI-COMP-001</span>`
- Must be verifiable in provider documentation

**Use Case**
- Brief description (5-15 words)
- What this service does in your architecture
- Example: "Customer profiles, product catalog (OLTP)"

**Metric**
- Specific unit of measurement for billing
- Include quantity estimated
- Format as badge: `<span class="metric-badge">24 OCPU x 730 hrs</span>`
- Examples: "4 ECPU x 730 hrs", "1M images/month", "500 GB storage"

**Estimated Monthly Cost**
- Dollar amount per month
- Format: "$X,XXX/month" or "Free" or "Included"
- Round appropriately based on amount

---

## COST CALCULATION METHODS

### Method 1: Usage-Based
```
Monthly Cost = Units × Hours per Month × Rate per Hour

Example:
24 OCPU × 730 hours × $0.10/OCPU-hour = $1,752/month
```

### Method 2: Storage-Based
```
Monthly Cost = Storage GB × Rate per GB-month

Example:
500 GB × $0.0255/GB-month = $13/month
```

### Method 3: Transaction-Based
```
Monthly Cost = Transactions per Month × Rate per Transaction

Example:
1,000,000 images × $0.0015/image = $1,500/month
```

### Cost Precision Guidelines
- $0-$10: Round to $1
- $10-$100: Round to $5
- $100-$1000: Round to $10
- $1000+: Round to $50 or $100

---

## SCALING SCENARIOS FORMAT

| Deployment Scale | Usage Volume | Compute Scaling | Est. Monthly Cost | Use Case |
|-----------------|--------------|-----------------|-------------------|----------|
| Small (Pilot) | 100-500 users/day | 12 OCPU, 2 GPU | $6,500/month | Single site pilot |
| Medium (Prod) | 500-2000 users/day | 24 OCPU, 4 GPU | $12,500/month | Production deployment |
| Large (Multi-Site) | 2000-5000 users/day | 48 OCPU, 8 GPU | $24,800/month | Regional deployment |
| Enterprise | 5000+ users/day | 96+ OCPU, 16+ GPU | $48,000+/month | National chain |

---

## NOTES SECTION REQUIREMENTS

Include notes about:
- Pricing sources and date
- Usage assumptions
- Free tier benefits
- Optional components
- Support costs
- Regional pricing
- Commitment model savings
- Data transfer costs
- Disaster recovery impact
- Compliance requirements

**Example:**
```html
<ul class="notes-list">
    <li><strong>Cost Estimates:</strong> Based on OCI pricing as of November 2025.</li>
    <li><strong>Auto-Scaling:</strong> Costs assume 70% average utilization.</li>
    <li><strong>Free Tier:</strong> First 10TB outbound data transfer free.</li>
    <li><strong>Support:</strong> Enterprise support included at no extra charge.</li>
</ul>
```

---

## CLOUD PROVIDER REFERENCES

When creating BOMs, consult official service catalogs:
- **OCI**: `/Users/srinivaskarri/.claude/knowledge/vendors/OCI/`
- **AWS**: `/Users/srinivaskarri/.claude/knowledge/vendors/AWS/`
- **Azure**: `/Users/srinivaskarri/.claude/knowledge/vendors/Azure/`
- **GCP**: `/Users/srinivaskarri/.claude/knowledge/vendors/GCP/`

---

## QUALITY CHECKLIST

Before finalizing, verify:

### Header & Summary
- [ ] Project name matches architecture document
- [ ] Cloud provider clearly identified
- [ ] Total service count is accurate
- [ ] Cost estimate includes timeframe (monthly)

### Layer Mappings
- [ ] All architecture layers mapped
- [ ] Service names are official
- [ ] SKUs/Service IDs are correct
- [ ] Use cases are specific (5-15 words)
- [ ] Metrics show quantity and units
- [ ] Costs are realistic

### Cost Summary
- [ ] Costs organized by category
- [ ] Total monthly cost prominent
- [ ] Annual cost calculated
- [ ] Multiple pricing models compared

### Scaling Scenarios
- [ ] 3-5 tiers defined
- [ ] Each tier shows usage volume
- [ ] Resources quantified
- [ ] Costs estimated per tier

### Notes
- [ ] Pricing source and date documented
- [ ] Usage assumptions stated
- [ ] At least 8-10 important notes

---

## COMMON MISTAKES TO AVOID

1. **Generic Service Names** - Use "Autonomous Database - ATP" not "Database"
2. **Made-up SKUs** - Only use official service IDs
3. **Vague Use Cases** - "Data storage" vs "Customer profiles (OLTP)"
4. **Unquantified Metrics** - "Some CPUs" vs "24 OCPU × 730 hrs"
5. **Missing Free Services** - Include with "$0/month"
6. **No Scaling Scenarios** - Always show multiple deployment sizes
7. **Undocumented Assumptions** - State how costs were calculated

---

## NOTES FOR CLAUDE

### Top 5 Priorities When Creating BOMs

1. **Official Names Only** - Use exact cloud provider service names and SKUs
2. **Complete Layer Mapping** - Every architecture component must be mapped
3. **Realistic Costs** - Base on actual pricing data with sources
4. **Scaling Scenarios** - Show how costs change with scale
5. **Document Assumptions** - State all assumptions in notes section

### Default Behavior

When creating BOMs:
1. Start with architecture document review
2. Identify all components by layer
3. Map each component to cloud services
4. Look up official SKUs from vendor catalogs
5. Calculate costs based on usage estimates
6. Create scaling scenarios (3-5 tiers)
7. Document all assumptions
8. Include cost optimization section
9. Validate against quality checklist

### Supporting Files

**Complete Guide**: `/Users/srinivaskarri/.claude/knowledge/guides/02-guide-bom-creation.md`
- Section-by-section creation guide
- Complete HTML structure
- Service identification process
- Cost calculation methods
- Quick reference checklist

**Vendor Service Catalogs**: `/Users/srinivaskarri/.claude/knowledge/vendors/`
- AWS, Azure, GCP, OCI service listings
- Official SKUs and pricing

---

## NEXT STEP: PROJECT SETUP OR IMPLEMENTATION PLAN

**After completing the BOM, the next step is Project Setup or Implementation Plan.**

### When BOM Is Complete, Say:

```
Bill of Materials has been created at docs/bom.html for [project-name].

**Next Steps in Pipeline**:

1. **Project Setup** (`aicoe-project-setup`)
   - README.md, .gitignore, CI/CD configuration
   - Developer environment setup
   - Output: README.md, .github/workflows/

2. **Implementation Plan** (`aicoe-implementation-plan`)
   - Phased developer task checklists
   - Uses PRD/FR + Architecture + BOM
   - Output: docs/implementation-plan.md

Would you like me to proceed with Project Setup or Implementation Plan?
```

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating the BOM, apply quality review.

**How to apply**: Read `aicoe-quality-review/SKILL.md` and run the document-mode checks:
- **Mode**: document
- **Type**: bom
- **Output**: `docs/bom.html`

**Review checklist** (apply before presenting to user):
1. All architecture layers mapped to cloud services
2. Official cloud provider service names used (not generic)
3. SKUs/Service IDs are valid and verifiable
4. Use cases are specific (5-15 words each)
5. Metrics show quantity and units
6. Cost estimates are realistic with sources documented
7. 3-5 scaling scenarios defined
8. Notes section includes pricing sources and assumptions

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
