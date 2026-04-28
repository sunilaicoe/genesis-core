---
name: AICOE Synthetic Data Generation
description: Generate realistic test data structures and synthetic datasets from use cases following enterprise data template for prototypes, mockups, and AI model training
---

# AICOE Synthetic Data Generation Skill

## Purpose

Generate enterprise-quality synthetic data from AI use cases for HTML mockups, prototypes, and AI model development. This skill enforces **minimum quality standards** to ensure mockups look professional and production-ready across ANY industry or domain.

**For general writing style**: See `writing-style` skill
**For use case understanding**: See `aicoe-use-case-generation` skill

---

## When to Use This Skill

**Use for:**
- Creating sample datasets for HTML mockups/prototypes (PRIMARY USE)
- Generating test data for development and testing
- Defining data structures from use cases
- Creating training datasets for AI models

**Don't use for:**
- Production data modeling (use proper data architecture)
- Real customer data handling (privacy/compliance)
- Direct database implementation (this creates specifications)

---

## Pipeline Dependencies

```
┌─────────────────────┐
│   Use Cases (UC)    │  ← Prerequisite
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌──────────┐  ┌──────────┐
│   UI     │  │Synthetic │   ← PARALLEL (either order)
│  Flows   │  │   Data   │
│          │  │ ← HERE   │
└────┬─────┘  └────┬─────┘
     │             │
     └──────┬──────┘
            │
            ▼
┌─────────────────────┐
│      PRD            │  ← Requires: UC + UI Flows + SD
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   HTML Mockups      │  ← Requires: All above
└─────────────────────┘
```

**YOU ARE HERE**: Synthetic Data Generation
**Dependencies**: Use Cases (UC) must exist first
**Parallel With**: UI Flows (can be generated in either order)
**Next Step**: Generate UI Flows if not done, or PRD if both complete
**Input Location**: `docs/` folder (pattern-matched)
**Output Location**: `docs/synthetic-data.json`

---

## INPUT & OUTPUT

### Input Validation - Pattern Detection (MANDATORY)

**ALWAYS detect prerequisite files using patterns BEFORE generating data**:

**Step 1: Locate docs/ folder**
- Look for `docs/` directory in project root
- If not found, STOP with error

**Step 2: Pattern-match required files**

| File Type | Pattern | Example Matches |
|-----------|---------|-----------------|
| Use Cases | `*use-cases*.xml` | `03-use-cases.xml`, `use-cases.xml` |

**Step 3: Validation result**

**If file found, display and proceed:**

```
📂 PREREQUISITE FILE DETECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Searching in: /path/to/project/docs/

[✓] Use Cases:     03-use-cases.xml

Prerequisite found. Proceeding with synthetic data generation...
```

**If file is missing, display error and STOP:**

```
📂 PREREQUISITE FILE DETECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Searching in: /path/to/project/docs/

[✗] Use Cases:     No match for *use-cases*.xml

❌ MISSING PREREQUISITE

Cannot generate synthetic data without: Use Cases

Please generate missing artifact:
→ Run `aicoe-use-case-generation` skill to create docs/use-cases.xml
```

### Output Location

**Always save to**: `project-folder/docs/synthetic-data.json`

**Instructions**:
1. Pattern-match use cases from `docs/*use-cases*.xml`
2. Save as `synthetic-data.json`
3. Use JSON format with metadata and modular structure

> **Note**: Numeric prefixes like `06-synthetic-data.json` are optional and supported via pattern matching.

**Example structure**:
```
project-folder/
└── docs/
    ├── use-cases.xml              ← Pattern: *use-cases*.xml
    └── synthetic-data.json        ← Save here
```

---

## QUALITY & VOLUME STANDARDS (Universal - Any Domain)

**IMPORTANT**: This skill enforces minimum quality standards for **mockup-ready data**. These standards are **domain-agnostic** and work for ANY industry (healthcare, finance, retail, manufacturing, etc.).

### Supporting Files (Detailed Guidance)

All detailed quality requirements are in supporting files:

1. **quality-standards.md** - Mandatory minimums, richness requirements, pre-save checklist
2. **volume-requirements.md** - UI-driven volumes by component type and entity pattern
3. **examples/good-data.json** - Reference implementation (rich, varied, realistic)
4. **examples/bad-data.json** - Anti-patterns to avoid (sparse, generic, unrealistic)
5. **reference/entity-volume-matrix.md** - Quick reference table

**Read these files BEFORE generating data to understand requirements.**

### Quick Reference (Generic Patterns)

**Entity Patterns** (NOT industry-specific):
- **Master Data** (People/Things/Places): 8-15 records minimum per entity
- **Transactional** (Orders/Activities/Events): 15-30 records minimum per entity
- **Time-Series** (Timeline/Logs/History): 20-35 records minimum per entity

**UI Component Requirements** (what mockups need):
- Tables: 8-15 visible rows (50+ with pagination)
- Dropdowns: 10-15 options minimum
- Charts: 12+ data points
- Timelines: 20-35 events
- Activity Feeds: 20-50 items

**Total Volume by Project Size**:
- Small (1-3 use cases): 150-300 total records
- Medium (4-8 use cases): 300-700 total records
- Large (9+ use cases): 700-1400 total records

### Generic Quality Requirements

**Every dataset MUST have**:
- ✅ **3+ statuses per entity** (Active/Inactive/Pending, Open/Closed, etc.)
- ✅ **10-20% edge cases** (long names, special characters, null values)
- ✅ **Temporal spread** (past 12 months + future 3 months)
- ✅ **All categories represented** (not just subset)
- ✅ **Realistic names/values** (not "Entity 1", "Record 2")
- ✅ **Valid relationships** (all FKs reference existing IDs)

### Pre-Save Checklist

**Before saving sample-data.json**, verify in `quality-standards.md`:
- [ ] Volume minimums met for each entity pattern
- [ ] Status diversity present (3+ per entity)
- [ ] Edge cases included (10-20% of records)
- [ ] Temporal variety (12-month spread)
- [ ] Realistic names and values
- [ ] All relationships valid

**IF ANY FAILS: Add more data before saving**

---

## CORE WORKFLOW

### Step 1: Analyze Use Cases

**Read use cases file**:
- Extract all entities (actors, data objects, business objects)
- Identify entity patterns (People/Things/Places/Transactions/Events)
- Map to data modules (logical groupings)
- Note relationships and dependencies

**Entity Pattern Recognition** (domain-agnostic):
- Actors (people) → People pattern (customers, users, employees, patients, students)
- Business objects (things) → Things pattern (products, assets, properties, courses)
- Locations → Places pattern (sites, branches, facilities, venues)
- Actions → Transactional pattern (orders, requests, bookings, purchases)
- Events → Time-series pattern (timeline events, status changes, notifications)

### Step 2: Determine Generation Strategy

**Decision Point: How many entities?**

**1-9 entities**: Generate all at once
**10+ entities**: Use **two-phase workflow**

### Two-Phase Workflow (10+ Entities)

**Phase 1: Create Data Generation Plan**

Generate lightweight planning document:

```markdown
# Data Generation Plan

## Entities Identified: [N]

### Module 1: [Name]
- **entity_id_1**: Entity Name (Type: Master/Transactional/Event)
  - Min records: 12
  - Key fields: id, name, status, type, created_date

- **entity_id_2**: Entity Name (Type: Transactional)
  - Min records: 25
  - Key fields: id, entity_ref, timestamp, amount, status

### Module 2: [Name]
[Continue...]

## Recommended Approach
Generate by module or 2-3 entities at a time.

Total estimated tokens: [N]
```

**Phase 2: Generate Entities**

After user approves plan, generate entities individually or by module.

---

### ⚠️ TOKEN OVERFLOW PREVENTION

**Why Two-Phase Matters:**

| Scenario | Token Cost | Result |
|----------|------------|--------|
| 5 entities, all at once | ~15,000 tokens | ✅ Safe |
| 10 entities, all at once | ~40,000 tokens | ⚠️ Risky |
| 15 entities, all at once | ~70,000 tokens | 🛑 High risk overflow |
| 20 entities, all at once | ~100,000 tokens | 🛑 **WILL overflow** |

**Protection Strategy:**
- Phase 1 plan: ~2,000 tokens (always safe)
- Batches of 3-5 entities: ~10,000-15,000 tokens each (safe)
- Total project: Same quality, zero overflow risk

**If you generate 10+ entities at once, you WILL cause token overflow and waste the user's time. ALWAYS use two-phase workflow for 10+ entities.**

---

### Step 3: Generate Sample Data

**For each entity**:

1. **Determine volume** using volume-requirements.md
2. **Create realistic records**:
   - Use domain-appropriate names (not "Entity 1")
   - Include 3+ statuses with realistic distribution
   - Add edge cases (10-20%): long names, special chars, nulls
   - Spread timestamps across 12 months
   - Use all categories/types
   - Include realistic numeric values

3. **Verify relationships**:
   - All foreign keys reference existing records
   - Parent-child relationships valid
   - No orphaned records

4. **Validate quality** using quality-standards.md checklist

### Step 4: Structure Output

**JSON Structure**:
```json
{
  "metadata": {
    "project": "Project Name",
    "domain": "Industry/Domain",
    "generated_date": "ISO-8601",
    "total_entities": N,
    "total_records": N
  },
  "modules": {
    "module_name": {
      "module_id": "id",
      "entities": {
        "entity_type": [
          {record objects}
        ]
      }
    }
  }
}
```

### Step 5: Pre-Save Validation

**Run complete checklist** from `quality-standards.md`:
- Volume minimums met?
- Status diversity present?
- Edge cases included?
- Temporal variety?
- Realistic values?
- Relationships valid?

**If any fails**: Add more data before saving.

### Step 6: Save File

Save to `project-folder/docs/synthetic-data.json`

### Step 7: Suggest Next Step

After saving, prompt user for PRD generation.

---

## NEXT STEP: UI FLOWS OR PRD

**After completing synthetic data, check if UI Flows exists. If not, prompt for UI Flows first. If both exist, prompt for PRD.**

### When Synthetic Data Is Complete, Say:

```
Synthetic data has been created at docs/synthetic-data.json for [project-name].

**Next Steps in Pipeline**:

Checking for UI Flows (parallel deliverable)...
```

**If UI Flows does NOT exist:**
```
[ ] UI Flows not found

**Recommended Next Step**: Generate UI Flows

UI Flows and Synthetic Data are parallel from Use Cases.
Both are needed before generating the PRD.

Would you like me to generate UI Flows now using the
`aicoe-ui-flows` skill?
```

**If UI Flows DOES exist:**
```
[✓] UI Flows found: docs/ui-flows.xml
[✓] Synthetic Data: docs/synthetic-data.json

Both parallel deliverables complete!

**Next Step**: Generate Product Requirements Document (PRD)

The PRD will integrate:
- Use cases (business workflows)
- UI flows (screen interactions)
- Synthetic data (realistic content for mockups)

Into complete product specifications ready for mockup generation.

Output will be saved to: docs/prd.md

Would you like me to generate the PRD now using the
`aicoe-prd-generation` skill?
```

### Why This Order

1. **Use Cases define WHAT capabilities** the system provides
2. **UI Flows define HOW users interact** with screens (parallel with SD)
3. **Synthetic Data provides REALISTIC content** for mockups (parallel with UI Flows)
4. **PRD integrates all three** into complete specifications
5. **Mockups use PRD + Synthetic Data** to create working prototypes

**See**: `SDLC-PIPELINE.md` for complete workflow

---

## ENTITY PATTERN TEMPLATES (Generic)

### Pattern 1: Master Data (People/Things/Places)

**Volume**: 8-15 records minimum

**Template**:
```json
{
  "entity_id": "ENT_UNIQUE_ID",
  "name": "Realistic Entity Name",
  "type": "TYPE_CATEGORY",
  "status": "ACTIVE|INACTIVE|PENDING|ARCHIVED",
  "category": "Category A|B|C|D|E",
  "priority": "HIGH|MEDIUM|LOW",
  "value_amount": 125000.50,
  "location": "Geographic Region",
  "created_date": "2024-06-15T10:30:00Z",
  "last_updated": "2025-10-20T14:22:00Z",
  "metadata": {}
}
```

**Requirements**:
- 3+ different statuses
- All categories represented
- Dates spread over 12 months
- 10-20% edge cases (long names, special chars, nulls)

---

### Pattern 2: Transactional Data

**Volume**: 15-30 records minimum

**Template**:
```json
{
  "transaction_id": "TXN_UNIQUE_ID",
  "entity_id": "REFERENCE_TO_MASTER_ENTITY",
  "timestamp": "2025-10-20T14:30:00Z",
  "type": "PURCHASE|REFUND|ADJUSTMENT|TRANSFER",
  "status": "COMPLETED|PENDING|FAILED|CANCELLED",
  "amount": 15000.00,
  "currency": "USD|EUR|GBP",
  "items_count": 3,
  "payment_method": "INVOICE|WIRE|CHECK|CARD",
  "reference_number": "REF-2025-10-001"
}
```

**Requirements**:
- Reference valid master entity
- Multiple transaction types
- 4+ statuses
- Temporal spread (12 months)
- Variety in amounts and methods

---

### Pattern 3: Time-Series/Events

**Volume**: 20-35 records minimum

**Template**:
```json
{
  "event_id": "EVT_TIMESTAMP_SEQ",
  "timestamp": "2025-10-20T15:45:00Z",
  "event_type": "STATUS_CHANGE|TRANSACTION|UPDATE|ERROR",
  "entity_id": "REFERENCE_TO_ENTITY",
  "description": "Human-readable event description",
  "user_id": "USR_ID",
  "severity": "INFO|WARNING|ERROR"
}
```

**Requirements**:
- Chronological order
- Multiple event types
- 12-month timeline
- Varied severity levels
- Realistic descriptions

---

## NOTES FOR CLAUDE

### ⚠️ MANDATORY PRE-GENERATION CHECK (READ FIRST)

**CRITICAL: Count entities BEFORE generating any data**

**Step 1: Count Total Entities**
```bash
1. Pattern-match and read docs/*use-cases*.xml
2. Extract ALL entities (actors, objects, transactions, events)
3. Count total entities
```

**Step 2: Decision Gate - STOP HERE**

| Entity Count | Token Estimate | Required Action |
|--------------|----------------|-----------------|
| 1-9 entities | 15,000-30,000 | ✅ Generate all at once (single response) |
| 10-19 entities | 40,000-80,000 | ⚠️ **MUST use two-phase workflow** |
| 20+ entities | 80,000-150,000 | 🛑 **MANDATORY two-phase workflow** |

**If 10+ entities detected:**
- ❌ **DO NOT generate data immediately**
- ✅ **MUST generate Phase 1 plan first**
- ✅ **User approves plan before Phase 2**

**Step 3: Proceed Based on Count**
- ≤9 entities → Continue to Step 3 of Core Workflow
- ≥10 entities → Jump to Two-Phase Workflow (line 178)

---

### Key Priorities

1. **Quality over quantity** - 12 diverse records > 50 identical ones
2. **Domain-agnostic** - Use generic patterns (People/Things/Transactions) not industry-specific
3. **UI-centric** - Volume driven by what mockups need (tables, dropdowns, charts)
4. **Realistic** - Professional names and values, not "Entity 1", "User 2"
5. **Varied** - 3+ statuses, edge cases, temporal spread, all categories

### Default Behavior

**FIRST: Count entities and apply decision gate (see Mandatory Pre-Generation Check above)**

**For 1-9 entities (Single-Phase)**:
1. Pattern-match and read use cases from `docs/*use-cases*.xml`
2. For each entity:
   - Identify pattern (Master/Transactional/Event)
   - Determine minimum volume from `volume-requirements.md`
   - Generate realistic records with variety
   - Include edge cases (10-20%)
   - Spread timestamps across 12 months
3. Run `quality-standards.md` checklist BEFORE saving
4. Save to `docs/synthetic-data.json`

**For 10+ entities (Two-Phase - MANDATORY)**:
1. **Phase 1: Generate data plan ONLY** (do not generate data)
   - List all entities with patterns and volumes
   - Group into logical modules/batches
   - Estimate tokens per batch
   - Present plan to user for approval
2. **Phase 2: Generate batches after user approval**
   - Generate 2-5 entities per response
   - Track progress after each batch
   - Ask "Continue to next batch?" between batches
3. Save complete dataset to `docs/synthetic-data.json`

**Token Management**:
- Single entity (Master): ~1,500-2,500 tokens
- Single entity (Transactional): ~2,500-4,000 tokens
- Single entity (Events): ~3,000-5,000 tokens
- Safe response limit: <20,000 tokens per generation
- Maximum entities per response: 5

### Common Mistakes to Avoid

- ❌ Too few records (only 2-3 per entity)
- ❌ Generic names ("Entity 1", "Company A", "User 2")
- ❌ All same status (no variety)
- ❌ All same date (no temporal spread)
- ❌ Only one category used (out of multiple available)
- ❌ No edge cases (all happy path)
- ❌ Sequential values ($1, $2, $3 or 100, 200, 300)
- ❌ Invalid relationships (FK references non-existent record)
- ❌ **Generating 10+ entities at once (CRITICAL - causes token overflow)**
- ❌ Skipping entity count before generation
- ❌ Ignoring two-phase workflow requirement
- ❌ Not creating Phase 1 plan when entities ≥10
- ❌ Industry-specific patterns (should be generic/adaptable)

### Success Criteria

**A good synthetic dataset**:
- ✅ Meets all volume minimums (8-15 master, 15-30 transactional, 20-35 events)
- ✅ Total records: 200+ for small projects
- ✅ 3+ statuses per entity with realistic distribution
- ✅ 10-20% edge cases included
- ✅ Temporal spread across 12+ months
- ✅ All categories represented
- ✅ Realistic, domain-appropriate names and values
- ✅ Valid relationships (all FKs reference existing records)
- ✅ **Passes quality-standards.md checklist**
- ✅ Ready for mockup generation (tables will have rows, dropdowns have options, charts have data)

### Integration with Other Skills

**Upstream** (inputs from):
- `aicoe-use-case-generation` → Provides use cases with entities and actors

**Downstream** (provides to):
- `aicoe-prd-generation` → Uses sample data for data structure sections
- `aicoe-mockup-generation` → Uses sample data to populate UI components

### Quality Verification

**Before saving**, ask yourself:
1. Would a table using this data look professional? (8-15+ rows visible)
2. Would dropdowns feel realistic? (10-15+ options)
3. Would charts be meaningful? (12+ data points)
4. Would timelines show activity? (20-35+ events)
5. Are names realistic for the domain? (not "Entity 1")
6. Is there status variety? (3+ statuses represented)
7. Are there edge cases? (long names, special chars, nulls)
8. Is data spread over time? (not all same day)

**If any answer is NO → Add more data**

---

## Example Output Structure

```json
{
  "metadata": {
    "project": "Generic Enterprise System",
    "domain": "[Adapt to ANY industry]",
    "generated_date": "2025-10-22T12:00:00Z",
    "total_entities": 5,
    "total_records": 247
  },
  "modules": {
    "core_entities": {
      "master_entities": [
        {/* 12 diverse records with 4 statuses, edge cases, 12-month spread */}
      ],
      "transactions": [
        {/* 25 diverse records with varied types, statuses, amounts, dates */}
      ],
      "events": [
        {/* 30 chronological events over 12 months */}
      ]
    }
  }
}
```

**See `examples/good-data.json` for complete reference implementation**

---

## Quick Start

**STEP 0 (MANDATORY): Count entities first**
```bash
# Pattern-match and count entities in docs/*use-cases*.xml
```

**If ≤9 entities:**
1. Pattern-match `docs/*use-cases*.xml`
2. Review `quality-standards.md` for requirements
3. Check `volume-requirements.md` for entity minimums
4. Generate data following patterns above
5. Run quality checklist before saving
6. Save to `docs/synthetic-data.json`

**If ≥10 entities (TWO-PHASE REQUIRED):**
1. Pattern-match `docs/*use-cases*.xml`
2. **Generate Phase 1 plan ONLY** (list entities, volumes, batches)
3. **STOP and present plan to user**
4. After user approval, generate batches (3-5 entities per response)
5. Track progress, ask between batches
6. Save complete dataset to `docs/synthetic-data.json`

**Remember**: Token overflow ruins the workflow. Count entities, use two-phase for 10+, protect the user's time.

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating synthetic data, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: synthetic-data
- Output: docs/synthetic-data.json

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
