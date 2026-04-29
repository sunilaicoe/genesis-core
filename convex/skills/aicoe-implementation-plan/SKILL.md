---
name: AICOE Implementation Plan Generation
description: Generate phased implementation plans with developer-ready task checklists, file locations, and verification criteria from PRDs, FRs, and architecture documents
---

# AICOE Implementation Plan Generation Skill

## Purpose

This skill generates step-by-step implementation plans that translate design documents (PRD, Functional Requirements, Technical Architecture) into actionable developer tasks. Each task includes specific files to create/modify, validation steps, and verification criteria.

**Output**: `docs/implementation-plan.md`

## When to Use This Skill

**Use Implementation Plan for:**
- Translating PRD into development tasks
- Breaking down features into implementable phases
- Creating developer handoff documentation
- Project planning and estimation
- Sprint/milestone planning

**Don't use Implementation Plan for:**
- Requirements gathering (use BR/FR skills)
- Design specifications (use PRD skill)
- Test documentation (use Test Cases skill)
- Architecture design (use Architecture skill)

---

## Pipeline Dependencies

```
┌─────────────────────┐
│ PRD / FR / Arch     │  ← Prerequisites (at least one)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Implementation Plan │  ← YOU ARE HERE
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Development/Coding  │  ← Downstream
└─────────────────────┘
```

**YOU ARE HERE**: Implementation Plan Generation
**Dependencies**: At least ONE of the following must exist in `docs/`:
- `docs/*prd*.md` (Product Requirements Document - AI/Product path)
- `docs/*functional-requirements*.md` (Functional Requirements - Traditional path)
- `docs/*architecture*.html` (Technical Architecture)

---

## INPUT VALIDATION

### MANDATORY Validation (Check First)

**ALWAYS verify at least ONE of these inputs exists BEFORE generating implementation plan**:

Use pattern matching to find files in `docs/`:

1. ✅ `docs/*prd*.md` exists, OR
2. ✅ `docs/*functional-requirements*.md` exists, OR
3. ✅ `docs/*architecture*.html` OR `docs/*architecture*.md` exists

**If ALL are missing, display error and STOP**:

```
❌ MISSING REQUIRED INPUT

Cannot generate implementation plan without upstream deliverables.

At least ONE of these must exist in docs/:
[ ] docs/*prd*.md (PRD - from AI/Product path)
[ ] docs/*functional-requirements*.md (FR - from Traditional path)
[ ] docs/*architecture*.html or *architecture*.md (Architecture)

Generate the missing file(s) using:
- aicoe-prd-generation → creates docs/prd.md
- aicoe-functional-requirements → creates docs/functional-requirements.md
- aicoe-architecture-diagram → creates docs/architecture.html

Implementation plans translate design documents into development tasks.
Without design documents, there's nothing to implement.
```

**Do NOT proceed with implementation plan generation if all inputs are missing.**

### Which Input to Use

| If you have... | Generate implementation plan from... |
|----------------|-------------------------------------|
| Only PRD | PRD sections and components |
| Only FR | Functional requirements |
| Only Architecture | Architecture components |
| PRD + FR | Both (FR for tasks, PRD for context) |
| All three | All documents (most comprehensive) |

---

## OUTPUT LOCATION

**Save implementation plan to:**
```
project-folder/docs/implementation-plan.md
```

> **Note**: All SDLC documents are saved to `docs/` for consistency. Skills use pattern matching (e.g., `*implementation-plan*.md`) to locate files.

---

## DOCUMENT METADATA (Required Header)

**Every generated implementation plan MUST include this header:**

```markdown
# [Project Name] - Implementation Plan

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

## DOCUMENT STRUCTURE

### Standard 7 Phases

Implementation plans follow a standard 7-phase structure:

| Phase | Name | Purpose |
|-------|------|---------|
| 0 | Environment Setup | Project setup, dependencies, configuration |
| 1 | Database/Data Layer | Schema, migrations, models, data access |
| 2 | Authentication/Security | Auth flows, permissions, security controls |
| 3 | Core Components | UI components, business logic, utilities |
| 4 | Pages/Features | Full pages, feature implementations |
| 5 | Integration/API | APIs, external services, data flows |
| 6 | Testing/QA/Deployment | Tests, validation, CI/CD, release |

### Phase Selection

Not all phases apply to every project. Include phases based on what the PRD/FR requires:

- **API-only project**: Skip Phase 3 (Components), Phase 4 (Pages)
- **Frontend-only**: Skip Phase 1 (Database), Phase 5 (Integration)
- **Full-stack app**: Include all phases
- **Feature addition**: Focus on Phases 3-5

---

## TASK STRUCTURE

Each task follows this structure:

```markdown
- [ ] **X.X.X Task Name**
  - Action: [What to do - clear imperative statement]
  - File(s): `path/to/file.ext`
  - Schema/Command/Logic: [Code snippet, SQL, or command if applicable]
  - Validation: [How to verify during development - immediate check]
  - Verification: [Acceptance criteria - how to confirm it works end-to-end]
```

### Task Numbering Convention

- **X**: Phase number (0-6)
- **X.X**: Section within phase (1.1, 1.2, etc.)
- **X.X.X**: Individual task (1.1.1, 1.1.2, etc.)

### Task Attributes

| Attribute | Description | Example |
|-----------|-------------|---------|
| **Action** | Clear imperative statement | "Create table for user profiles" |
| **File(s)** | Specific file path(s) to create/modify | `lib/utils/auth.ts` |
| **Schema/Command/Logic** | Code snippet, SQL, or command | SQL CREATE TABLE statement |
| **Validation** | Immediate check during development | "Run migration, verify no errors" |
| **Verification** | End-to-end acceptance criteria | "Sign up user, verify record created" |

---

## WRITING GUIDELINES

### 1. Be Specific About Files

**Good:**
```markdown
- File(s): `app/api/auth/login/route.ts`
```

**Bad:**
```markdown
- File(s): Create login API
```

### 2. Include Code/Commands When Helpful

**Good:**
```markdown
- Schema:
  ```sql
  CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL
  );
  ```
```

**Bad:**
```markdown
- Schema: Create users table with id and email
```

### 3. Make Validation Actionable

**Good:**
```markdown
- Validation: Run `npm run build` - no TypeScript errors
```

**Bad:**
```markdown
- Validation: Make sure it works
```

### 4. Verification Should Be Testable

**Good:**
```markdown
- Verification: Navigate to /login, enter credentials, verify redirect to dashboard
```

**Bad:**
```markdown
- Verification: Login should work
```

### 5. One Task = One Deliverable

Each task should produce one clear deliverable (file, migration, component).

**Good:**
```markdown
- [ ] **1.1.1 Create users table**
- [ ] **1.1.2 Create users RLS policies**
```

**Bad:**
```markdown
- [ ] **1.1.1 Create users table and RLS policies and triggers**
```

---

## TRACEABILITY

Include a traceability matrix linking tasks to source requirements:

```markdown
## Traceability Matrix

| Task | FR Reference | PRD Section |
|------|--------------|-------------|
| 1.1.1 | FR3 | 5.1 User Management |
| 2.1.1 | FR1, FR2 | 5.2 Authentication |
| 3.1.1 | FR8 | 7.1 Dashboard |
```

---

## QUALITY CHECKLIST

Before finalizing, verify:

- [ ] All phases included have relevant tasks
- [ ] Each task has Action, File(s), Validation, Verification
- [ ] File paths are specific (not generic)
- [ ] Validation steps are actionable commands/checks
- [ ] Verification criteria are testable
- [ ] Tasks trace back to PRD/FR references
- [ ] Traceability matrix is complete
- [ ] Phase summary table shows task counts
- [ ] No duplicate or overlapping tasks
- [ ] Dependencies between tasks are noted where relevant

---

## RELATED SKILLS

Use these skills alongside the implementation plan for comprehensive development support:

| Phase | Skill | Purpose |
|-------|-------|---------|
| 0 | `aicoe-project-setup` | Generate README, .gitignore, CI/CD config, code style setup |
| 3-4 | `aicoe-prototype-to-react` | React+Supabase+AI development patterns (8-stage pipeline) |
| 6 | `aicoe-test-case-generation` | Generate test cases from FR/PRD for validation |
| 6 | `aicoe-code-review` | Quality review: security, performance, accessibility |

### Skill Integration Notes

**Phase 0 - Environment Setup:**
- After creating project structure, use `aicoe-project-setup` for standardized scaffolding
- Generates: README.md, .gitignore, CI/CD workflows, code style configuration

**Phases 3-4 - Components & Features (React projects):**
- For React+Supabase+AI projects, reference `aicoe-prototype-to-react` patterns
- 8-stage pipeline: Schema → AI Arch → API → Components → Types → Supabase → React → Assembly

**Phase 6 - Testing/QA:**
- Use `aicoe-test-case-generation` to create test cases from FR/PRD
- Each test case maps to functional requirements for traceability

**Phase 6 - Code Review:**
- Before deployment, apply `aicoe-code-review` checklist
- Covers: code quality, security vulnerabilities, performance, accessibility, error handling

---

## NEXT STEP: DEVELOPMENT

**After completing implementation plan, guide toward development.**

### When Implementation Plan Is Complete, Say:

```
Implementation Plan has been created for [project-name].

**Next Steps**:

1. **Review with team**: Walk through phases and tasks for estimates
2. **Prioritize phases**: Identify which phases are critical path
3. **Assign tasks**: Distribute tasks to developers
4. **Begin Phase 0**: Start with environment setup

The plan includes [N] phases with [M] total tasks.
Estimated completion based on task count: [rough estimate]

Would you like me to:
- Generate test cases for validation criteria?
- Create a project timeline/Gantt chart?
- Start implementing Phase 0?
```

---

## COMMON MISTAKES TO AVOID

| Mistake | Problem | Solution |
|---------|---------|----------|
| Vague file paths | "Create API file" | Specify exact path: `app/api/users/route.ts` |
| Missing validation | No way to check during dev | Include command or check |
| Untestable verification | "Should work correctly" | Specify user action and expected result |
| Giant tasks | Too much in one task | Split into smaller, focused tasks |
| No traceability | Can't trace back to requirements | Include FR/PRD references |
| Wrong phase | Auth task in Components phase | Place tasks in correct phase |

---

## NOTES FOR CLAUDE

### Top 6 Priorities When Creating Implementation Plans

1. **Specific File Paths** - Every task must specify exact files to create/modify
2. **Actionable Validation** - Include commands or checks to verify during development
3. **Testable Verification** - Acceptance criteria that can be objectively verified
4. **Correct Phase Placement** - Tasks belong in the right phase
5. **Traceability** - Link tasks back to PRD/FR sections
6. **Execute Review** - ALWAYS invoke `aicoe-quality-review` skill before presenting output

### Default Behavior

When creating implementation plans:
1. Read all available input documents (PRD, FR, Architecture)
2. Identify technology stack from documents
3. Create Phase 0 with environment setup
4. Map features/requirements to phases
5. Break down each feature into individual tasks
6. Specify file paths based on project structure
7. Add validation and verification for each task
8. Create traceability matrix
9. Add implementation summary table
10. Validate against quality checklist
11. **Execute quality review** (mandatory - invoke `aicoe-quality-review` skill)
12. Present reviewed document to user

### Phase Assignment Guidelines

| Content Type | Assign to Phase |
|--------------|-----------------|
| Project setup, deps, env vars | Phase 0 |
| Database tables, migrations | Phase 1 |
| Auth, login, permissions | Phase 2 |
| UI components, utilities | Phase 3 |
| Full pages, features | Phase 4 |
| API routes, integrations | Phase 5 |
| Tests, CI/CD, deployment | Phase 6 |

---

## EXAMPLE TASK

```markdown
### 2.1 Authentication Setup

- [ ] **2.1.1 Create Auth Utility Functions**
  - Action: Create server-side authentication helper functions
  - File(s): `lib/auth/server.ts`
  - Logic:
    ```typescript
    export async function getSession() {
      const supabase = createServerClient();
      const { data: { session } } = await supabase.auth.getSession();
      return session;
    }

    export async function requireAuth() {
      const session = await getSession();
      if (!session) redirect('/login');
      return session;
    }
    ```
  - Validation: File compiles without TypeScript errors
  - Verification: Import and call `getSession()` from a server component, returns null for unauthenticated user

- [ ] **2.1.2 Create Auth Middleware**
  - Action: Create Next.js middleware for route protection
  - File(s): `middleware.ts`
  - Logic: Check session, redirect unauthenticated users from protected routes
  - Validation: `npm run build` succeeds
  - Verification: Access `/dashboard` without login, verify redirect to `/login`
```

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating implementation plan, apply quality review.

**How to apply**: Read `aicoe-quality-review/SKILL.md` and run the document-mode checks:
- **Mode**: document
- **Type**: implementation-plan
- **Output**: `docs/implementation-plan.md`

**Review checklist** (apply before presenting to user):
1. All required phases (0-6) present and numbered correctly
2. No placeholder text (`YYYY-MM-DD`, `[TODO]`, `[TBD]`)
3. Metadata complete (date, version, status)
4. Task numbering follows X.X.X format
5. Each task has: Action, File(s), Validation, Verification
6. File paths are specific (not generic)
7. Traceability matrix links tasks to PRD/FR sections
8. Phase summary table shows task counts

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
