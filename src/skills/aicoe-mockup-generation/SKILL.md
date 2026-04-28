---
name: AICOE HTML Mockup Generation
description: Generate interactive HTML mockups with JavaScript from PRD use cases following AICOE design system with full workflow simulation and state management
---

# AICOE HTML Mockup Generation Skill

## Purpose

This skill guides creation of interactive HTML mockups from PRD use cases. Each mockup includes advanced JavaScript functionality with state management, API simulation, and complete workflow demonstration. All mockups follow the AICOE design system with professional, accessible, responsive design.

**For PRD creation**: See `aicoe-prd-generation` skill
**For use case creation**: See `aicoe-use-case-generation` skill
**For sample data creation**: See `aicoe-synthetic-data-generation` skill
**For writing style**: See `writing-style` skill

---

## When to Use This Skill

**Use for:**
- Converting PRD use cases into interactive HTML demonstrations
- Creating working prototypes with JavaScript workflows
- Demonstrating complete use case flows with state management
- Generating versioned mockup sets from PRDs
- Producing client-ready interactive demos

**Don't use for:**
- Production code development
- Backend API implementation
- Database integration
- Static wireframes without interactivity

---

## Pipeline Dependencies

```
┌─────────────────────┐
│   Use Cases (UC)    │  ← START HERE (no dependencies)
│  docs/*use-cases*.xml│
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Synthetic Data (SD) │  ← Requires: UC
│docs/*synthetic-data*│
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│      PRD            │  ← Requires: UC + SD
│   docs/*prd*.md     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   HTML Mockups      │  ← YOU ARE HERE (END)
│  docs/[NN]-mockup-* │  ← Requires: UC + SD + PRD
└─────────────────────┘
```

**YOU ARE HERE**: HTML Mockup Generation (End of Pipeline)
**Dependencies**: Use Cases (UC) + Synthetic Data (SD) + PRD
**Input Location**: `docs/` folder (pattern-matched)
**Output Location**: `docs/` folder (same location as other SDLC artifacts)

---

## SDLC INTEGRATION

### Flat docs/ Folder Structure

This skill works with the AICOE SDLC flat `docs/` folder structure where all artifacts are numbered. **Mockups are generated in the same folder as all other SDLC artifacts.**

```
project-folder/
└── docs/
    ├── 00-project-summary.md
    ├── 01-business-requirements.md
    ├── 02-functional-requirements.md
    ├── 03-use-cases.xml           ← Pattern: *use-cases*.xml
    ├── 04-prd.md                  ← Pattern: *prd*.md
    ├── 05-ui-flows.xml
    ├── 06-synthetic-data.json     ← Pattern: *synthetic-data*.json
    ├── 07-test-cases.md
    ├── 09-mockup-index.html       ← MOCKUP OUTPUT (this skill)
    ├── 09-uc001-account-mgmt.html ← MOCKUP OUTPUT (this skill)
    ├── 09-uc002-dashboard.html    ← MOCKUP OUTPUT (this skill)
    └── design-system.css          ← MOCKUP OUTPUT (this skill)
```

**CRITICAL**: Mockups use the same numbered prefix pattern as other artifacts (e.g., `09-` or next available number).

### File Detection Patterns

**Pattern matching allows flexibility in numbering:**

| Artifact | Pattern | Example Matches |
|----------|---------|-----------------|
| Use Cases | `*use-cases*.xml` | `03-use-cases.xml`, `use-cases.xml`, `client-use-cases.xml` |
| PRD | `*prd*.md` | `04-prd.md`, `prd.md`, `product-prd.md` |
| Synthetic Data | `*synthetic-data*.json` | `06-synthetic-data.json`, `synthetic-data.json` |
| Synthetic Data (alt) | `*sample-data*.json` | `sample-data.json` (legacy support) |

**Detection priority for data**:
1. First match `*synthetic-data*.json`
2. If not found, try `*sample-data*.json`
3. If neither found, error

### Detection Algorithm

```
Step 1: Locate docs/ folder in project root
Step 2: Pattern match each required file type
Step 3: Select first alphabetical match (numbered files sort correctly)
Step 4: If any missing, display error with guidance
```

---

## REQUIRED FOLDER STRUCTURE & VALIDATION

### Expected Project Structure

Before generating mockups, project must have a `docs/` folder with prerequisite artifacts:

```
project-folder/
└── docs/
    ├── *use-cases*.xml       ← REQUIRED (pattern match)
    ├── *prd*.md              ← REQUIRED (pattern match)
    ├── *synthetic-data*.json ← REQUIRED (or *sample-data*.json)
    │
    │   ← MOCKUPS GENERATED HERE (same folder)
    ├── [NN]-mockup-index.html
    ├── [NN]-uc001-*.html
    └── design-system.css
```

### MANDATORY Validation - Pattern Detection

**ALWAYS detect prerequisite files using patterns BEFORE generating mockups**:

**Step 1: Locate docs/ folder**
- Look for `docs/` directory in project root
- If not found, STOP with error

**Step 2: Pattern-match required files**

| File Type | Pattern | Example Matches |
|-----------|---------|-----------------|
| Use Cases | `*use-cases*.xml` | `03-use-cases.xml`, `use-cases.xml` |
| PRD | `*prd*.md` | `04-prd.md`, `prd.md` |
| Synthetic Data | `*synthetic-data*.json` OR `*sample-data*.json` | `synthetic-data.json` |

**Step 3: Validation result**

**If ALL files found, display and proceed:**

```
📂 PREREQUISITE FILE DETECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Searching in: /path/to/project/docs/

[✓] Use Cases:     03-use-cases.xml
[✓] PRD:           04-prd.md
[✓] Sample Data:   06-synthetic-data.json

All prerequisites found. Proceeding with mockup generation...
```

**If ANY file is missing, display error and STOP:**

```
📂 PREREQUISITE FILE DETECTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Searching in: /path/to/project/docs/

[✓] Use Cases:     03-use-cases.xml
[✗] PRD:           No match for *prd*.md
[✓] Sample Data:   06-synthetic-data.json

❌ MISSING PREREQUISITES

Cannot generate mockups without: PRD

Please generate missing artifacts:
→ Run `aicoe-prd-generation` skill to create docs/prd.md

All prerequisite artifacts must exist before mockup generation.
```

### Output Location

**Always save mockups to the same `docs/` folder as other artifacts**:
```
project-folder/docs/
├── ... (existing SDLC artifacts)
├── [NN]-mockup-index.html      ← Index page
├── [NN]-uc001-[name].html      ← Use case mockups
├── [NN]-uc002-[name].html
├── design-system.css           ← Design system CSS
└── (additional use case files)
```

**Naming Convention**:
- `[NN]` = Next available number prefix (e.g., if highest existing is `08-`, use `09-`)
- All mockups share the same prefix number
- Index: `[NN]-mockup-index.html`
- Use cases: `[NN]-uc001-[descriptive-name].html`
- CSS: `design-system.css` (no prefix needed)

**Instructions**:
1. Detect all required files in `docs/` using patterns
2. Validate all prerequisites exist (STOP if missing)
3. Determine next available prefix number (scan existing files)
4. Generate mockups with numbered prefix + standard naming
5. Copy `design-system.css` to `docs/` folder
6. No separate subfolder - all files go directly in `docs/`

---

## MOCKUP GENERATION WORKFLOW

### Overview

**Input**: Project folder with `docs/` containing:
- Pattern-matched `*use-cases*.xml`
- Pattern-matched `*prd*.md`
- Pattern-matched `*synthetic-data*.json` OR `*sample-data*.json`

**Output**: Mockup files in the same `docs/` folder with numbered prefix
**Versioning**: All mockups for one PRD share the same prefix number (e.g., `09-`)

### High-Level Process

**Step 1: Analyze PRD**
- Read PRD document completely
- Extract all use cases with full details
- Identify actors, workflows, data requirements
- Count total use cases for token planning

**Step 2: Determine Approach**
- **1-2 use cases**: Generate all at once
- **3+ use cases**: Use two-phase planning workflow

**Step 3: Generate Mockups**
- Create one HTML file per use case
- Include complete JavaScript functionality
- Use synthetic data from synthetic-data.json
- Follow AICOE design system (see design-system-guide.md)
- Implement state management and workflow (see javascript-patterns.md)

**Step 4: Generate Index Page**
- Create index.html after all mockups complete
- Use index-template.html as reference
- Link to all generated mockups
- Include search functionality

**Step 5: Verify Quality**
- Run quality checklist (see reference/quality-checklist.md)
- Test JavaScript functionality
- Verify accessibility
- Confirm responsive design

---

## PRD TO MOCKUP MAPPING

### Extracting from PRD

**Read PRD document from `docs/*prd*.md`**

**For each use case, extract**:
- Use case ID (UC001, UC002, etc.)
- Title and description
- Actors involved
- Workflow steps (main flow)
- Alternative flows (if any)
- Sample data references
- UI requirements

### Mockup Components

**Map PRD elements to HTML**:
- **Main Flow Steps** → JavaScript workflow controller with multi-step navigation
- **Actors** → Simulated user personas in state management
- **Data Requirements** → Sample data from `docs/*synthetic-data*.json` integrated into mockup
- **UI Elements** → AICOE design system components (buttons, cards, tables, forms)
- **Interactions** → JavaScript event handlers and API simulation

**Use supporting files**:
- **JavaScript patterns**: See `javascript-patterns.md`
- **Design system**: See `design-system-guide.md`
- **HTML template**: See `template.html` in skill folder
- **Index template**: See `templates/index-template.html`

---

## TOKEN MANAGEMENT (3+ Use Cases)

### Two-Phase Workflow

**When 3+ use cases, use two-phase approach**:

**Phase 1: Create Mockup Generation Plan**

Generate planning document:

```markdown
# Mockup Generation Plan

## Total Use Cases: [N]

### Use Cases to Generate

**UC001 - [Title]**
- Description: [Brief description]
- Actors: [Actor list]
- Steps: [Step count]
- Complexity: [Simple/Medium/Complex]

**UC002 - [Title]**
- Description: [Brief description]
- Actors: [Actor list]
- Steps: [Step count]
- Complexity: [Simple/Medium/Complex]

[Continue for all use cases...]

## Recommended Generation Order

1. UC001 (simplest workflow)
2. UC002 (builds on UC001)
3. UC003 (most complex)
...

## Token Management

- Estimated tokens per mockup: ~800-1200
- Total estimated tokens: [N x 1000]
- Generate one mockup at a time
```

**Phase 2: Generate Mockups**

After user approves plan:
- Generate mockups one at a time
- Update progress tracking
- Generate index.html last

---

## JAVASCRIPT & DESIGN REQUIREMENTS

### JavaScript Interactivity

**Every mockup MUST include** (detailed patterns in `javascript-patterns.md`):
- ✓ State management object (AppState)
- ✓ Simulated API layer with sample data
- ✓ Workflow controller for multi-step flows
- ✓ Form validation (if forms present)
- ✓ Event handlers for all interactions
- ✓ Error handling and user feedback
- ✓ Loading states for async operations
- ✓ Console logging for debugging
- ✓ localStorage for data persistence
- ✓ Complete use case workflow simulation

**See `javascript-patterns.md` for**:
- State management patterns
- API simulation patterns
- Workflow controller implementation
- Form validation implementation
- Event handling patterns
- Data persistence patterns

### Design System

**Every mockup MUST follow** (complete guide in `design-system-guide.md`):
- ✓ Link to `design-system.css`
- ✓ Use Lucide icons
- ✓ Use CSS variables (design tokens)
- ✓ Load Inter font from Google Fonts
- ✓ Follow 8px spacing grid
- ✓ Use component classes (.btn, .card, .table, .status)
- ✓ **Light theme ONLY** (no dark mode)
- ✓ WCAG 2.1 AA accessibility
- ✓ Responsive at all breakpoints (375px, 768px, 1280px)

**See `design-system-guide.md` for**:
- Design tokens reference (colors, typography, spacing)
- Component styles (buttons, cards, forms, tables)
- Accessibility requirements
- Responsive design guidelines
- Icon usage

---

## MANDATORY CSS TOKEN REFERENCE

**CRITICAL: Never invent CSS variable names. Only use these exact tokens.**

### Color Tokens

| Purpose | CORRECT Token | WRONG (Never Use) |
|---------|---------------|-------------------|
| Primary blue | `var(--primary)` | `var(--color-primary)` |
| Primary hover | `var(--primary-hover)` | `var(--color-primary-700)` |
| Primary light bg | `var(--primary-light)` | `var(--color-primary-100)` |
| Primary dark | `var(--primary-dark)` | `var(--color-primary-800)` |
| Success green | `var(--success)` | `var(--color-success)` |
| Success bg | `var(--success-bg)` | `var(--color-success-100)` |
| Error red | `var(--error)` | `var(--color-error)` |
| Error bg | `var(--error-bg)` | `var(--color-error-100)` |
| Warning orange | `var(--warning)` | `var(--color-warning)` |
| Warning bg | `var(--warning-bg)` | `var(--color-warning-100)` |
| Info cyan | `var(--info)` | `var(--color-info)` |
| Info bg | `var(--info-bg)` | `var(--color-info-100)` |
| Accent slate | `var(--accent)` | `var(--color-accent)` |
| Accent hover | `var(--accent-hover)` | `var(--color-accent-600)` |
| Accent light | `var(--accent-light)` | `var(--color-accent-100)` |
| Accent dark | `var(--accent-dark)` | `var(--color-accent-800)` |

### Text & Background Tokens

| Purpose | CORRECT Token | WRONG (Never Use) |
|---------|---------------|-------------------|
| Text primary (dark) | `var(--text-primary)` | `var(--color-gray-900)`, `#111827` |
| Text secondary | `var(--text-secondary)` | `var(--color-gray-500)`, `#6B7280` |
| Text tertiary | `var(--text-tertiary)` | `var(--color-gray-400)` |
| Background primary | `var(--bg-primary)` | `#FFFFFF`, `white` |
| Background secondary | `var(--bg-secondary)` | `var(--color-gray-50)` |
| Background tertiary | `var(--bg-tertiary)` | `var(--color-gray-100)` |
| Border | `var(--border)` | `var(--color-gray-200)` |
| Border hover | `var(--border-hover)` | `var(--color-gray-300)` |

### Spacing Tokens

| Purpose | CORRECT Token | WRONG (Never Use) |
|---------|---------------|-------------------|
| Extra small (8px) | `var(--space-xs)` | `8px` |
| Small (16px) | `var(--space-sm)` | `16px` |
| Medium (24px) | `var(--space-md)` | `24px` |
| Large (32px) | `var(--space-lg)` | `32px` |
| Extra large (48px) | `var(--space-xl)` | `48px` |
| 2x Extra large (64px) | `var(--space-2xl)` | `64px` |

### Border Radius Tokens

| Purpose | CORRECT Token | WRONG (Never Use) |
|---------|---------------|-------------------|
| Small (4px) | `var(--radius-sm)` | `4px` |
| Medium (8px) | `var(--radius-md)` | `8px` |
| Large (12px) | `var(--radius-lg)` | `12px` |
| Full (pill) | `var(--radius-full)` | `9999px` |

### Shadow & Transition Tokens

| Purpose | CORRECT Token | WRONG (Never Use) |
|---------|---------------|-------------------|
| Shadow small | `var(--shadow-sm)` | `0 1px 2px rgba(...)` |
| Shadow medium | `var(--shadow-md)` | `0 4px 6px rgba(...)` |
| Shadow large | `var(--shadow-lg)` | `0 10px 15px rgba(...)` |
| Shadow extra large | `var(--shadow-xl)` | Custom box-shadow |
| Transition fast | `var(--transition-fast)` | `150ms ease` |
| Transition normal | `var(--transition-normal)` | `250ms ease` |
| Transition slow | `var(--transition-slow)` | `350ms ease` |

---

## INLINE CSS PATTERN (REQUIRED)

**CRITICAL: All mockups must embed CSS inline within `<style>` tags.**

### Why Inline CSS is Required

1. **Self-contained mockups** - Each HTML file works independently
2. **Correct tokens enforced** - CSS variables defined inline from template.html
3. **No broken links** - Doesn't depend on external files being present
4. **Consistent design** - Same `:root` variables across all mockups

### Implementation Pattern

**Step 1: Copy the complete `:root` block from `template.html`**

```html
<style>
    :root {
        /* AICOE Design System - BLACK/WHITE ONLY Palette */
        /* Primary Colors - Monochrome */
        --primary: #000000;           /* Black - primary actions */
        --primary-hover: #262626;     /* Dark gray hover */
        --primary-light: #F5F5F5;     /* Light gray */
        --primary-dark: #000000;      /* Black */

        /* Accent Colors - Grayscale Only */
        --accent: #525252;            /* Neutral gray */
        --accent-hover: #404040;      /* Darker gray hover */
        --accent-light: #FAFAFA;      /* Off-white */
        --accent-dark: #171717;       /* Near-black */

        /* Status Colors - Semantic ONLY (limited use) */
        --success: #00CC66;           /* AICOE success green */
        --success-bg: #E5F9F0;
        --error: #FF0000;             /* AICOE error red */
        --error-bg: #FFE5E5;
        --warning: #F59E0B;           /* Warning amber */
        --warning-bg: #FEF3C7;
        --info: #3B82F6;              /* Info blue */
        --info-bg: #EFF6FF;

        /* Neutrals - CRITICAL: Use these for main UI */
        --text-primary: #000000;      /* BLACK text */
        --text-secondary: #525252;    /* Gray secondary */
        --text-tertiary: #A3A3A3;     /* Light gray */
        --bg-primary: #FFFFFF;        /* WHITE background */
        --bg-secondary: #FAFAFA;      /* Off-white */
        --bg-tertiary: #F5F5F5;       /* Light gray */
        --border: #E5E5E5;            /* AICOE standard border */
        --border-hover: #D4D4D4;

        /* Typography */
        --font-primary: 'Inter', system-ui, sans-serif;

        /* Spacing (8px grid) */
        --space-xs: 8px;
        --space-sm: 16px;
        --space-md: 24px;
        --space-lg: 32px;
        --space-xl: 48px;
        --space-2xl: 64px;

        /* Border Radius */
        --radius-sm: 4px;
        --radius-md: 8px;
        --radius-lg: 12px;
        --radius-full: 9999px;

        /* Shadows */
        --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1);

        /* Transitions */
        --transition-fast: 150ms ease;
        --transition-normal: 250ms ease;
        --transition-slow: 350ms ease;
    }

    /* Then add component styles using ONLY these tokens */
</style>
```

**Step 2: Use design system component classes**

Use these existing classes (don't invent new ones):
- Buttons: `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-accent`, `.btn-lg`, `.btn-sm`
- Cards: `.card`, `.card-header`, `.card-title`, `.metric-card`, `.metric-value`
- Tables: `.table-container`, `.table`
- Status: `.status`, `.status-success`, `.status-error`, `.status-warning`, `.status-info`
- Layout: `.container`, `.section`, `.grid`, `.grid-cols-2`, `.grid-cols-3`, `.flex`
- Navigation: `.navbar`, `.nav-brand`, `.nav-menu`, `.nav-link`

**Step 3: For custom components, use ONLY approved tokens**

```css
/* ✅ CORRECT - using design tokens */
.custom-card {
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: var(--space-md);
    box-shadow: var(--shadow-sm);
}

/* ❌ WRONG - inventing tokens or using hardcoded values */
.custom-card {
    background: #FFFFFF;
    border: 1px solid var(--color-gray-200);
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
```

---

## PRE-GENERATION CHECKLIST

**MANDATORY: Complete this checklist before writing ANY mockup HTML**

### Before Starting Each Mockup

- [ ] **Read `template.html`** - Copy the complete `<style>` block including all `:root` variables
- [ ] **Review token reference** - Only use tokens from the tables above
- [ ] **Identify reusable classes** - Check if `.btn`, `.card`, `.table`, `.status` can be used
- [ ] **Plan custom styles** - For new components, use ONLY approved tokens

### During Generation

- [ ] **Every color** uses `var(--token-name)` not hex values
- [ ] **Every spacing value** uses `var(--space-*)` not pixel values
- [ ] **Every border-radius** uses `var(--radius-*)` not pixel values
- [ ] **Every shadow** uses `var(--shadow-*)` not custom rgba()
- [ ] **Every transition** uses `var(--transition-*)` not custom timing

### Self-Verification Before Save

For each mockup, run this mental check:
1. Search the file for `#` (hex colors) - should only appear in `:root` definitions
2. Search for hardcoded `px` values - should only appear in `:root` or font-size
3. Search for `rgba(` - should only appear in `:root` shadow definitions
4. Search for `var(--color-` - should find ZERO matches (wrong pattern)
5. Verify all custom classes use tokens from `:root`

### Common Violations to Avoid

```css
/* ❌ VIOLATIONS - Never do these */
background: var(--color-gray-50);     /* Wrong: invented token */
color: var(--color-primary);          /* Wrong: invented token */
padding: 16px;                        /* Wrong: hardcoded value */
border-radius: 8px;                   /* Wrong: hardcoded value */
border: 1px solid #E5E7EB;           /* Wrong: hardcoded color */

/* ✅ CORRECT - Always do these */
background: var(--bg-secondary);      /* Correct: approved token */
color: var(--primary);                /* Correct: approved token */
padding: var(--space-sm);             /* Correct: spacing token */
border-radius: var(--radius-md);      /* Correct: radius token */
border: 1px solid var(--border);      /* Correct: border token */
```

---

## UI STATE VARIATIONS

### Required State Mockups

For each use case with data dependencies, mockups must demonstrate all UI states - not just the happy path success state.

| UI State | When to Show | Required Elements |
|----------|--------------|-------------------|
| **Loading** | During async operations | Progress indicator, disabled inputs |
| **Empty** | No data available | Explanatory message, call-to-action |
| **Error** | Operation failed | Error message, retry option |
| **Success** | Operation completed | Confirmation feedback, next steps |

### State Implementation Requirements

#### 1. Loading State
- Visual indicator (spinner, skeleton, or progress bar)
- Disabled interactive elements during load
- Optional: estimated wait time for long operations
- User can see something is happening

```html
<!-- Loading state example structure -->
<div class="loading-state">
  <div class="spinner"></div>
  <p>Loading your documents...</p>
</div>

<!-- Skeleton placeholder example -->
<div class="skeleton-card">
  <div class="skeleton-line skeleton-title"></div>
  <div class="skeleton-line skeleton-text"></div>
  <div class="skeleton-line skeleton-text short"></div>
</div>
```

#### 2. Empty State
- Clear message explaining why no data exists
- Primary action to add first item
- Optional: helpful illustration or icon
- Should not look like an error

```html
<!-- Empty state example structure -->
<div class="empty-state">
  <i data-lucide="inbox" class="empty-icon"></i>
  <h3>No documents yet</h3>
  <p>Upload your first document to get started</p>
  <button class="btn btn-primary">
    <i data-lucide="upload"></i>
    Upload Document
  </button>
</div>
```

#### 3. Error State
- User-friendly error message (not technical jargon)
- Clear explanation of what went wrong
- Retry or refresh action
- Alternative navigation option
- Optional: help link or support contact

```html
<!-- Error state example structure -->
<div class="error-state">
  <i data-lucide="alert-circle" class="error-icon"></i>
  <h3>Unable to load documents</h3>
  <p>We couldn't connect to the server. Please check your connection and try again.</p>
  <div class="error-actions">
    <button class="btn btn-primary" onclick="retryLoad()">
      <i data-lucide="refresh-cw"></i>
      Try Again
    </button>
    <button class="btn btn-secondary" onclick="goToHelp()">
      Get Help
    </button>
  </div>
</div>
```

#### 4. Success State
- Confirmation of completed action
- Summary of what happened
- Clear next step or navigation
- Dismissible after viewing

```html
<!-- Success state example structure -->
<div class="success-state">
  <i data-lucide="check-circle" class="success-icon"></i>
  <h3>Document uploaded successfully</h3>
  <p>Your file "report.pdf" has been saved.</p>
  <div class="success-actions">
    <button class="btn btn-primary" onclick="viewDocument()">
      View Document
    </button>
    <button class="btn btn-secondary" onclick="uploadAnother()">
      Upload Another
    </button>
  </div>
</div>
```

### JavaScript State Simulation

Include state toggle functionality to demonstrate all states:

```javascript
// State management for UI states
const UIState = {
  current: 'success', // success, loading, empty, error

  // State transition methods
  setLoading() {
    this.current = 'loading';
    this.render();
  },

  setEmpty() {
    this.current = 'empty';
    this.render();
  },

  setError(message) {
    this.current = 'error';
    this.errorMessage = message || 'An unexpected error occurred';
    this.render();
  },

  setSuccess(data) {
    this.current = 'success';
    this.data = data;
    this.render();
  },

  render() {
    // Hide all state containers
    document.querySelectorAll('[data-state]').forEach(el => {
      el.style.display = 'none';
    });
    // Show current state
    const currentEl = document.querySelector(`[data-state="${this.current}"]`);
    if (currentEl) currentEl.style.display = 'block';
  }
};

// Demo controls (for mockup demonstration)
function simulateLoading() { UIState.setLoading(); }
function simulateEmpty() { UIState.setEmpty(); }
function simulateError() { UIState.setError('Connection failed'); }
function simulateSuccess() { UIState.setSuccess(sampleData); }
```

### State Demo Controls

Include visible controls in mockups to demonstrate state transitions:

```html
<!-- State demo controls (visible in mockup) -->
<div class="demo-controls" style="position: fixed; bottom: 16px; right: 16px; background: white; padding: 12px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
  <p style="margin: 0 0 8px 0; font-weight: 600; font-size: 12px;">Demo States:</p>
  <div style="display: flex; gap: 4px;">
    <button onclick="simulateSuccess()" class="btn btn-sm">Success</button>
    <button onclick="simulateLoading()" class="btn btn-sm">Loading</button>
    <button onclick="simulateEmpty()" class="btn btn-sm">Empty</button>
    <button onclick="simulateError()" class="btn btn-sm">Error</button>
  </div>
</div>
```

### Mockup Naming Convention for States

When states are complex enough to warrant separate files:

```
docs/
├── 09-uc001-dashboard.html           ← Default (success) state
├── 09-uc001-dashboard-loading.html   ← Loading state variation
├── 09-uc001-dashboard-empty.html     ← Empty state variation
├── 09-uc001-dashboard-error.html     ← Error state variation
└── ...
```

**For simpler use cases**, include all states in single mockup with JavaScript toggle (preferred approach).

### Quality Checklist for States

- [ ] Loading state has visual indicator
- [ ] Loading state disables interactive elements
- [ ] Empty state has clear message and CTA
- [ ] Empty state does not look like an error
- [ ] Error state has user-friendly message
- [ ] Error state has retry action
- [ ] Success state confirms the action
- [ ] Success state provides next steps
- [ ] State demo controls work in mockup
- [ ] All states are accessible (WCAG 2.1 AA)

---

## ACCESSIBILITY IMPLEMENTATION PATTERNS

Mockups must include proper accessibility patterns, not just mention "WCAG compliance." These patterns ensure generated code works for all users.

### Focus Trap for Modals (Prevents ACC-002)

When a modal opens, keyboard focus must be trapped inside it:

```html
<!-- Modal with focus trap -->
<div id="modal-overlay" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title" style="display: none;">
  <div class="modal">
    <div class="modal-header">
      <h2 id="modal-title">Modal Title</h2>
      <button type="button" class="modal-close" aria-label="Close modal" onclick="closeModal()">
        <i data-lucide="x" aria-hidden="true"></i>
      </button>
    </div>
    <div class="modal-body">
      <!-- Modal content -->
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn btn-primary">Confirm</button>
    </div>
  </div>
</div>

<script>
// Focus trap implementation
let previousFocus = null;

function openModal() {
  previousFocus = document.activeElement;
  const modal = document.getElementById('modal-overlay');
  modal.style.display = 'flex';

  // Focus first focusable element
  const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (focusable.length) focusable[0].focus();

  // Trap focus
  modal.addEventListener('keydown', trapFocus);
}

function closeModal() {
  const modal = document.getElementById('modal-overlay');
  modal.style.display = 'none';
  modal.removeEventListener('keydown', trapFocus);

  // Return focus to trigger element
  if (previousFocus) previousFocus.focus();
}

function trapFocus(e) {
  if (e.key !== 'Tab') return;

  const modal = e.currentTarget;
  const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    last.focus();
    e.preventDefault();
  } else if (!e.shiftKey && document.activeElement === last) {
    first.focus();
    e.preventDefault();
  }
}

// Close on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});
</script>
```

### Skip Link Pattern (Prevents ACC-004)

First focusable element should allow skipping navigation:

```html
<!-- Skip link as first element in body -->
<a href="#main-content" class="skip-link">Skip to main content</a>

<!-- Navigation -->
<nav aria-label="Main navigation">
  <!-- Nav items -->
</nav>

<!-- Main content with id -->
<main id="main-content">
  <!-- Page content -->
</main>

<style>
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  padding: 8px 16px;
  background: var(--color-primary);
  color: white;
  z-index: 9999;
  transition: top 0.2s;
}
.skip-link:focus {
  top: 0;
}
</style>
```

### Dynamic Content Announcements (Prevents ACC-003)

Screen readers must be notified of dynamic content changes:

```html
<!-- Alert container for important messages -->
<div role="alert" aria-live="assertive" id="alert-container" class="sr-only">
  <!-- Dynamic error/success messages inserted here -->
</div>

<!-- Status container for non-urgent updates -->
<div aria-live="polite" id="status-container" class="sr-only">
  <!-- Dynamic status messages inserted here -->
</div>

<!-- Toast notification (visible and announced) -->
<div id="toast" class="toast" role="alert" aria-live="assertive" style="display: none;">
  <i data-lucide="check-circle" aria-hidden="true" class="toast-icon"></i>
  <span id="toast-message"></span>
</div>

<script>
// Announce to screen readers
function announceError(message) {
  const container = document.getElementById('alert-container');
  container.textContent = message;
}

function announceStatus(message) {
  const container = document.getElementById('status-container');
  container.textContent = message;
}

// Show visible toast with screen reader announcement
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  toastMessage.textContent = message;
  toast.className = `toast toast-${type}`;
  toast.style.display = 'flex';

  setTimeout(() => {
    toast.style.display = 'none';
  }, 3000);
}
</script>

<style>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
</style>
```

### Icon Button Accessibility (Prevents ACC-001)

Icon-only buttons must have accessible names:

```html
<!-- Icon buttons with aria-label -->
<button type="button" class="btn btn-icon" aria-label="Edit document">
  <i data-lucide="edit" aria-hidden="true"></i>
</button>

<button type="button" class="btn btn-icon" aria-label="Delete item">
  <i data-lucide="trash-2" aria-hidden="true"></i>
</button>

<!-- Menu button with expanded state -->
<button
  type="button"
  class="btn btn-icon"
  aria-label="Open menu"
  aria-expanded="false"
  aria-haspopup="menu"
  id="menu-button"
  onclick="toggleMenu()"
>
  <i data-lucide="more-vertical" aria-hidden="true"></i>
</button>

<div id="dropdown-menu" role="menu" aria-labelledby="menu-button" style="display: none;">
  <button role="menuitem">Edit</button>
  <button role="menuitem">Delete</button>
</div>

<script>
function toggleMenu() {
  const button = document.getElementById('menu-button');
  const menu = document.getElementById('dropdown-menu');
  const expanded = button.getAttribute('aria-expanded') === 'true';

  button.setAttribute('aria-expanded', !expanded);
  menu.style.display = expanded ? 'none' : 'block';
}
</script>
```

### Loading State Accessibility

Loading states must be communicated to assistive technology:

```html
<!-- Loading container with aria-busy -->
<div id="content-area" aria-busy="false">
  <!-- Content here -->
</div>

<!-- Loading spinner (announce when shown) -->
<div id="loading" class="loading-state" style="display: none;" role="status">
  <div class="spinner" aria-hidden="true"></div>
  <span>Loading documents...</span>
</div>

<script>
function setLoading(isLoading) {
  const contentArea = document.getElementById('content-area');
  const loadingEl = document.getElementById('loading');

  contentArea.setAttribute('aria-busy', isLoading);
  loadingEl.style.display = isLoading ? 'flex' : 'none';

  if (isLoading) {
    announceStatus('Loading, please wait');
  }
}
</script>
```

### Accessibility Checklist for Mockups

Before completing any mockup:

- [ ] Skip link is first focusable element
- [ ] All icon buttons have aria-label
- [ ] All images have alt text (or aria-hidden if decorative)
- [ ] Modals trap focus and return focus on close
- [ ] Dynamic content uses aria-live regions
- [ ] Loading states use aria-busy
- [ ] Form inputs have associated labels
- [ ] Error messages are announced to screen readers
- [ ] Tab order is logical (no positive tabindex)
- [ ] Color is not the only indicator (icons + text)

---

## QUALITY STANDARDS

### Pre-Save Checklist

**Before completing each mockup, verify** (full checklist in `reference/quality-checklist.md`):

**HTML Quality**:
- [ ] Valid HTML5 (no errors)
- [ ] Semantic elements used
- [ ] All IDs unique
- [ ] Meta tags complete

**CSS Quality**:
- [ ] Linked to design-system.css
- [ ] Design tokens used correctly
- [ ] Responsive at all breakpoints
- [ ] Light theme enforced

**JavaScript Quality**:
- [ ] No console errors
- [ ] State management implemented
- [ ] API simulation working
- [ ] Workflow navigation working

**Accessibility**:
- [ ] WCAG 2.1 AA compliant
- [ ] Keyboard navigation works
- [ ] ARIA labels present
- [ ] Color contrast sufficient

**Use Case Coverage**:
- [ ] All workflow steps demonstrated
- [ ] Complete use case flow implemented

**See `reference/quality-checklist.md` for complete verification checklist**

---

## OUTPUT STRUCTURE AND VERSIONING

### File Naming Convention

**Standard naming with numbered prefix**:
- Index: `[NN]-mockup-index.html`
- Use cases: `[NN]-uc001-[descriptive-name].html`, `[NN]-uc002-[descriptive-name].html`
- Design system: `design-system.css`

**Example** (if next available prefix is `09-`):
```
docs/
├── ... (existing artifacts 00- through 08-)
├── 09-mockup-index.html
├── 09-uc001-account-management.html
├── 09-uc002-document-upload.html
├── 09-uc003-document-discovery.html
└── design-system.css
```

### Prefix Number Determination

**Algorithm to determine prefix**:
1. Scan all files in `docs/` folder
2. Extract numeric prefixes (e.g., `08` from `08-synthetic-data.json`)
3. Find the highest number
4. Use next number (highest + 1) for all mockups
5. If no numbered files exist, start with `09-`

### Versioning Rules

**One PRD = One Prefix Number**:
- All use cases from one PRD → Same prefix (e.g., `09-`)
- Updated PRD with new mockups → Next prefix (e.g., `10-`)
- This maintains version history within the flat docs/ structure

### Copy design-system.css

**Always copy design-system.css to docs/ folder**:
- Ensures mockups work independently
- Prevents breaking when design system updates
- One copy per project (not per mockup)

---

## INDEX PAGE GENERATION

**Generate index.html AFTER all mockups are complete**

**Use template**: `templates/index-template.html`

**Replace placeholders**:
- `[VERSION]` → Version number (v1, v2, etc.)
- `[PRD_NAME]` → Project/PRD name
- `[GENERATION_DATE]` → ISO date (2025-10-22)
- `[TOTAL_USE_CASES]` → Count of use cases
- `[TOTAL_ACTORS]` → Count of unique actors
- `[TOTAL_STEPS]` → Sum of workflow steps

**Create use case cards**:
- Extract data from PRD for each use case
- Create card using template structure
- Link to each mockup HTML file
- Include title, description, actors, step count

**Features**:
- Search functionality (filter by title, actors, description)
- Statistics dashboard (use cases, actors, steps)
- Version information (PRD name, date, status)
- Use case cards with hover effects
- Responsive grid layout

---

## NOTES FOR CLAUDE

### Top 5 Priorities

1. **Complete Workflow Simulation** - Full JavaScript implementation with state management and API simulation
2. **AICOE Design System** - Use design-system.css tokens and components consistently
3. **Token Management** - Use two-phase workflow for 3+ use cases to prevent overflow
4. **Quality Standards** - Meet all HTML, CSS, JS, accessibility, and design checklist items
5. **Versioning Correctness** - One PRD = One Version with all use cases in that version

### Supporting Files Reference

**When generating mockups, refer to**:
- `javascript-patterns.md` → JavaScript architecture, state management, API simulation, validation
- `design-system-guide.md` → Design tokens, component styles, accessibility, responsive design
- `reference/quality-checklist.md` → Complete quality verification checklist
- `templates/index-template.html` → Index page template with search and navigation
- `template.html` (root) → Complete mockup template with all patterns
- `design-system.css` (root) → Complete design system CSS file (copy to version folder)

### Default Behavior

**When generating mockups**:

1. **Validate Dependencies (Pattern Detection)**
   - Locate `docs/` folder in project root
   - Pattern-match: `*use-cases*.xml` (find first match)
   - Pattern-match: `*prd*.md` (find first match)
   - Pattern-match: `*synthetic-data*.json` OR `*sample-data*.json` (find first match)
   - Display detection report with found files
   - STOP if any pattern has no match

2. **Analyze PRD**
   - Read PRD from detected `docs/*prd*.md` file
   - Count use cases
   - Determine if two-phase needed (3+ use cases)
   - Extract all use case details

3. **Plan if Needed**
   - 3+ use cases → Create planning document
   - Show generation order
   - Ask user for confirmation

4. **Generate Mockups**
   - Determine next available prefix number (scan docs/ for highest existing)
   - Create complete HTML with JavaScript (refer to javascript-patterns.md)
   - Use AICOE design system (refer to design-system-guide.md)
   - One mockup at a time
   - Save to `docs/` folder with numbered prefix (e.g., `09-uc001-*.html`)
   - Use sample data from detected `docs/*synthetic-data*.json` file

5. **Generate Index**
   - After all mockups complete
   - Use templates/index-template.html
   - Link all mockups
   - Include search functionality

6. **Verify Quality**
   - Check all checklist items (reference/quality-checklist.md)
   - Test JavaScript functionality
   - Verify accessibility
   - Confirm responsive design

### Common Mistakes to Avoid

- ❌ Creating version per use case (should be version per PRD)
- ❌ Missing JavaScript interactivity
- ❌ Incomplete workflow simulation
- ❌ Not using design system tokens
- ❌ Forgetting Lucide icons
- ❌ No state management
- ❌ Missing error handling
- ❌ No loading states
- ❌ Breaking accessibility
- ❌ Exceeding token limits without planning
- ❌ Generating index before all mockups complete
- ❌ Not testing JavaScript functionality
- ❌ Missing responsive design
- ❌ Using dark mode colors

### Testing Each Mockup

**Mentally verify**:
1. Would this JavaScript actually work if run?
2. Does it demonstrate the complete use case flow?
3. Are all design system tokens used correctly?
4. Is the workflow simulation complete?
5. Are error cases handled?
6. Is state management implemented?
7. Would this meet WCAG 2.1 AA standards?
8. Is it responsive at all breakpoints?

### Success Criteria

**A successful mockup generation includes**:
- ✓ All prerequisite files detected via pattern matching
- ✓ All use cases from PRD converted to HTML mockups
- ✓ Full JavaScript workflows for each use case
- ✓ Index page with search and navigation
- ✓ Consistent AICOE design system usage
- ✓ Complete quality checklist verified
- ✓ All mockups saved to `docs/` folder with numbered prefix
- ✓ design-system.css copied to docs/ folder
- ✓ Professional, client-ready quality

---

## Quick Reference

### File Locations

```
Skill Files:
├── SKILL.md (this file)
├── javascript-patterns.md (JS architecture)
├── design-system-guide.md (design system reference)
├── design-system.css (CSS file to copy)
├── template.html (mockup template)
├── templates/
│   └── index-template.html (index page template)
└── reference/
    └── quality-checklist.md (quality verification)

Project Structure (all in docs/ folder):
└── docs/
    ├── *use-cases*.xml           (pattern-matched input)
    ├── *prd*.md                  (pattern-matched input)
    ├── *synthetic-data*.json     (pattern-matched input)
    ├── [NN]-mockup-index.html    (generated output)
    ├── [NN]-uc001-*.html         (generated output)
    ├── [NN]-uc002-*.html         (generated output)
    └── design-system.css         (copied to docs/)
```

### Generation Checklist

Before starting:
- [ ] Locate `docs/` folder in project root
- [ ] Pattern-match all required files
- [ ] Display detection report
- [ ] Determine next available prefix number
- [ ] Count use cases for token planning
- [ ] Read supporting files for patterns

During generation:
- [ ] Follow javascript-patterns.md for JS implementation
- [ ] Follow design-system-guide.md for styling
- [ ] Use data from detected `*synthetic-data*.json` file
- [ ] Generate one mockup at a time
- [ ] Save directly to `docs/` folder with numbered prefix

After completion:
- [ ] Generate `[NN]-mockup-index.html` last
- [ ] Copy `design-system.css` to docs/ folder
- [ ] Run quality-checklist.md verification
- [ ] Test all mockups
- [ ] Verify all mockups have same prefix number

---

**Remember**: This skill produces client-ready, professional-quality interactive mockups that fully demonstrate use case workflows with complete JavaScript functionality and AICOE design system compliance.

**For detailed implementation guidance**, always refer to the supporting files:
- `javascript-patterns.md`
- `design-system-guide.md`
- `reference/quality-checklist.md`
- `templates/index-template.html`

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating mockups, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: work
- Type: mockup-generation
- Files: List of all HTML mockup files created

This ensures all mockups are valid HTML, interactive elements work, states are handled, and design system is applied.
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
