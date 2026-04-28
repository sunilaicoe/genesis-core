---
name: AICOE Test Case Generation
description: Generate comprehensive test cases from Functional Requirements and PRDs with explicit steps, specific test data, and measurable expected results
---

# Test Case Generation

## Purpose
Create comprehensive, reproducible test cases that verify Functional Requirements are correctly implemented. Test cases provide step-by-step instructions for validating system behavior.

## When to Use This Skill
- Creating test cases from PRDs and Functional Requirements
- Validating AI/ML system behavior
- Quality assurance documentation
- UAT preparation
- Regression test suite development

---

## Output Modes

This skill supports two output modes:

### 1. Documentation Mode (Default)
Generates human-readable test case specifications in markdown format for manual QA.

**Output**: `docs/test-cases.md`

> **Note**: All SDLC documents are saved to `docs/` for consistency. Skills use pattern matching (e.g., `*test-cases*.md`) to locate files.

Use when:
- Manual testing by QA team
- UAT with business stakeholders
- Compliance documentation
- Test case review and approval

### 2. Code Mode
Generates executable test files that can be run by a test runner.

**Output Structure**:
```
tests/
├── config/
│   └── test-setup.[ext]          ← Test runner configuration
├── helpers/
│   └── test-utils.[ext]          ← Render helpers, mock factories
├── unit/
│   └── [feature].test.[ext]      ← Unit tests for business logic
├── integration/
│   └── [feature].test.[ext]      ← Component/integration tests
└── e2e/
    └── [flow].test.[ext]         ← End-to-end test scaffolds
```

Use when:
- Automated testing in CI/CD pipeline
- Regression test suites
- TDD/BDD development
- Continuous integration

### Code Mode Requirements

When generating executable tests:

1. **Test Structure**
   - One test file per functional requirement group
   - Clear test names matching TC# from documentation
   - Setup/teardown for each test suite
   - Mock data derived from synthetic-data.json (if exists)

2. **Test Patterns**
   - Arrange-Act-Assert structure
   - Descriptive test names: `should [expected behavior] when [condition]`
   - Group related tests in describe blocks
   - Independent tests (no shared state)

3. **Coverage Requirements**
   - Positive tests (valid inputs)
   - Negative tests (invalid inputs, error handling)
   - Boundary tests (min/max values)
   - Integration tests (component interactions)

4. **Test Data**
   - No hardcoded credentials in code
   - Use environment variables for sensitive data
   - Create test fixtures/factories for complex objects
   - Clean up test data after each test

### Invoking Code Mode

To generate executable tests instead of documentation:

```
Generate executable test files for [project-name]

Output mode: Code
Test framework: [framework name] (or auto-detect from project)
```

The skill will:
1. Read Functional Requirements
2. Map FRs to test categories
3. Generate test configuration
4. Generate test utility helpers
5. Generate test files with proper assertions

---

## DOCUMENT METADATA (Required Header)

**Every generated test case document MUST include this header:**

```markdown
# [Project Name] - Test Cases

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

## Pipeline Dependencies

Test cases can be generated from **either** path:

### Path 1: Traditional SDLC (FR-based)

```
┌─────────────────────┐
│ Business Req (BR)   │  ← Foundation
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Functional Req (FR) │  ← Prerequisite
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    Test Cases (TC)  │  ← YOU ARE HERE
└─────────────────────┘
```

### Path 2: AI/Product SDLC (PRD-based)

```
┌─────────────────────┐
│   Use Cases (UC)    │  ← Foundation
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│        PRD          │  ← Prerequisite
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    Test Cases (TC)  │  ← YOU ARE HERE
└─────────────────────┘
```

**YOU ARE HERE**: Test Case Generation
**Dependencies**: Functional Requirements (FR) OR PRD must exist
**Upstream**: BR → FR (Traditional) OR UC → PRD (AI/Product)
**Downstream**: UAT, Regression Testing, QA Validation

---

## INPUT VALIDATION

### MANDATORY Validation (Check First)

**ALWAYS verify at least ONE of these inputs exists BEFORE generating test cases**:

**Path 1 - Traditional SDLC:**
- ✅ `docs/*functional-requirements*.md` exists (pattern matching)

**Path 2 - AI/Product SDLC:**
- ✅ `docs/*prd*.md` exists (pattern matching)

**If BOTH are missing, display error and STOP**:

```
❌ MISSING REQUIRED INPUT

Cannot generate test cases without upstream deliverables.

At least ONE of these must exist:
[ ] docs/*functional-requirements*.md (Traditional SDLC path)
[ ] docs/*prd*.md (AI/Product SDLC path)

Generate the missing file(s) using:
- aicoe-functional-requirements → creates docs/functional-requirements.md
- aicoe-prd-generation → creates docs/prd.md

Test cases verify requirements. Without requirements, there's nothing to test.
```

**Do NOT proceed with test case generation if both inputs are missing.**

### Which Input to Use

| If you have... | Generate test cases from... |
|----------------|----------------------------|
| Only FR | Functional Requirements |
| Only PRD | PRD functional specifications |
| Both FR and PRD | FR takes precedence (more detailed) |

---

## Document Hierarchy
```
Business Requirements (BR)
    ↓ maps to
Functional Requirements (FR)
    ↓ maps to
Test Cases (TC)  ← THIS SKILL
```

## Naming Convention
- **Format**: TC1, TC2, TC3, TC4...
- **Rule**: Each Test Case must have a unique identifier
- **Never** reuse IDs, even for deleted test cases
- Each TC must map to at least one FR

## Test Case Structure

```markdown
**TC[#]: [Clear, Descriptive Title]**

- **Description**: What is being tested
- **Maps to FR**: FR[#], FR[#]
- **Test Type**: Functional / Integration / System / Acceptance / Regression
- **Priority**: High / Medium / Low
- **Preconditions**: Setup required before test execution
- **Test Data**: Specific values to use

**Test Steps:**

| Step | Action | Expected Result |
|------|--------|----------------|
| 1 | [Action] | [Expected outcome] |
| 2 | [Action] | [Expected outcome] |

- **Actual Results**: [To be filled during execution]
- **Status**: Not Run / Pass / Fail / Blocked
- **Notes**: Additional information
```

## Test Types

| Type | Description | Icon |
|------|-------------|------|
| **Functional** | Tests specific function or feature | `check-circle` |
| **Integration** | Tests interaction between components | `link` |
| **System** | Tests complete end-to-end workflows | `workflow` |
| **Acceptance** | Validates business requirements (UAT) | `user-check` |
| **Regression** | Re-tests after changes | `refresh-cw` |
| **Smoke** | Quick validation of basic functions | `flame` |
| **Performance** | Tests speed, load, scalability | `zap` |
| **Security** | Tests security controls | `shield` |
| **Usability** | Tests user experience | `user` |

## Priority Levels

| Priority | Definition | Usage |
|----------|------------|-------|
| **High** | Critical functionality, must pass for release | Core features, security, payments |
| **Medium** | Important but not blocking | Secondary features, edge cases |
| **Low** | Nice-to-have, can defer | UI polish, minor enhancements |

## Writing Guidelines

### 1. Be Explicit and Reproducible
Anyone should be able to execute the test and get the same results.

**Good:**
```markdown
| Step | Action | Expected Result |
|------|--------|----------------|
| 1 | Navigate to https://app.example.com/login | Login page displays with username field, password field, and "Login" button |
| 2 | Enter "testuser01" in Username field | Text "testuser01" appears in field |
| 3 | Enter "Test@Pass123" in Password field | Password characters are masked |
| 4 | Click "Login" button | User redirected to dashboard within 2 seconds |
```

**Bad:**
```markdown
1. Go to login page
2. Log in
3. Check if it worked
```

### 2. Use Specific Test Data
Never use placeholders or generic values.

**Good:**
```markdown
**Test Data:**
- Username: "testuser01"
- Password: "Test@Pass123"
- Email: "testuser01@example.com"
```

**Bad:**
```markdown
**Test Data:**
- Username: [valid username]
- Password: [valid password]
```

### 3. One Action Per Step
Each step should describe exactly one action.

**Good:**
```markdown
1. Click the "Add to Cart" button
2. Verify the cart badge shows "1"
3. Click the cart icon
4. Verify the product "Blue Widget" appears
```

**Bad:**
```markdown
1. Add item to cart and check that it appears with the right quantity and price
```

### 4. Define Clear Expected Results
Observable, measurable outcomes.

**Good:**
```markdown
**Expected Result:**
- Error message displays: "Invalid username or password"
- Error appears in red text below login form
- Username field retains entered value
- Password field is cleared
- User remains on login page
```

**Bad:**
```markdown
**Expected Result:**
- Shows error
- Doesn't work
```

### 5. Keep Tests Independent
Each test should stand alone.

**Good:**
```markdown
**Preconditions:**
- User "testuser01" is logged in
- Shopping cart is empty
- Product "Blue Widget" (ID: 12345) exists and is in stock
```

**Bad:**
```markdown
**Preconditions:**
- TC4 (User Login) has been executed successfully
- Use the same session from TC4
```

## Test Coverage Categories

### For Each Feature, Create:
1. **Positive Test** - Valid inputs, expected behavior
2. **Negative Tests** - Invalid inputs, error handling
3. **Boundary Tests** - Min/max values, edge cases
4. **Integration Tests** - Component interactions

### Example Coverage:
```
Login Feature
├── TC1: Successful login with valid credentials (Positive)
├── TC2: Login failure with invalid password (Negative)
├── TC3: Login failure with invalid username (Negative)
├── TC4: Account lockout after 5 failed attempts (Security)
├── TC5: Password with 8 characters - minimum (Boundary)
└── TC6: Remember me functionality (Functional)
```

## Status Definitions

| Status | Definition | Action |
|--------|------------|--------|
| **Not Run** | Test not yet executed | Execute test |
| **Pass** | All steps passed, actual = expected | Mark as regression test |
| **Fail** | One or more steps failed | Create defect, re-test |
| **Blocked** | Cannot execute due to dependency | Remove blocker |
| **Skipped** | Intentionally not run | Document reason |

## Quality Checklist

Before finalizing, verify:

- [ ] Test steps are clear and unambiguous
- [ ] Can be executed by someone unfamiliar with the feature
- [ ] Expected results are specific and measurable
- [ ] Tests one specific scenario or condition
- [ ] Test data is clearly specified (no placeholders)
- [ ] Preconditions are clearly stated
- [ ] Maps to at least one Functional Requirement
- [ ] Test is independent (no dependencies on other tests)
- [ ] Priority is appropriate
- [ ] All fields are completed

## Common Pitfalls to Avoid

| Pitfall | Problem | Solution |
|---------|---------|----------|
| Vague steps | "Log in to the system" | Specify URL, credentials, actions |
| Multiple actions | "Enter username, password, and click Submit" | One action per step |
| No expected results | "Check the cart" | Specify what to verify |
| Placeholder data | "[valid username]" | Use concrete values |
| Dependent tests | "Run after TC4" | Make tests independent |
| Testing multiple things | "Registration, login, and profile update" | Split into separate TCs |

---

## NEXT STEP: TEST EXECUTION & UAT

**After completing test cases, guide the user toward execution.**

### When Test Cases Are Complete, Say:

```
Test Cases have been created for [project-name].

**Next Steps**:

1. **UAT Preparation**: Test cases are ready for User Acceptance Testing
   - Assign testers to test cases by priority
   - Set up test environment with required data
   - Schedule testing sessions

2. **Regression Suite**: Mark passing tests for regression testing
   - Automate high-priority test cases
   - Set up CI/CD integration

3. **Traceability Review**: Verify complete coverage
   - Every FR has at least one TC
   - Coverage includes positive, negative, boundary tests

Would you like me to:
- Generate a test execution plan?
- Create a traceability matrix (BR → FR → TC)?
- Suggest automation candidates?
```

### Test Cases in the SDLC

Test Cases complete the **Traditional SDLC Path**:
```
BR → FR → TC → UAT → Go-Live
```

Test Cases can also validate the **AI/Product Path**:
```
PRD functionality → TC validation → Mockup verification
```

**See**: `SDLC-PIPELINE.md` for complete workflow

---

## Extended Template

```markdown
**TC[#]: [Title]**

**Version**: 1.0
**Status**: Not Run
**Created**: YYYY-MM-DD by [Author]

---

**Description**
[What functionality is being tested and why]

**Maps to FR**
- FR[#]: [Functional Requirement Title]

**Test Type**: [Type]
**Priority**: [High / Medium / Low]

**Preconditions**
- [Setup requirement 1]
- [Setup requirement 2]

**Test Data**
- [Field]: [Specific Value]
- [Field]: [Specific Value]

**Test Environment**
- URL: [Test environment URL]
- Browser: [Chrome / Firefox / Safari]

**Test Steps and Expected Results**

| Step | Action | Expected Result | Actual Result | Pass/Fail |
|------|--------|----------------|---------------|-----------|
| 1 | [Action] | [Expected] | [To be filled] | [ ] |
| 2 | [Action] | [Expected] | [To be filled] | [ ] |

**Actual Results Summary**
[To be filled during execution]

**Overall Status**: [ ] Not Run  [ ] Pass  [ ] Fail  [ ] Blocked

**Execution Details**
- Executed By: [Tester]
- Execution Date: YYYY-MM-DD
- Build Version: [v1.2.3]

**Defects**
- DEF-[#]: [Description]

**Notes**
[Additional observations]
```

## Related Resources
- PRD Writing Guide: `aicoe-prd-generation` skill
- Use Case Guide: `aicoe-use-case-generation` skill
- Functional Requirements: Derived from PRD

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating test cases, apply quality review.

**How to apply**: Read `aicoe-quality-review/SKILL.md` and run the document-mode checks:
- **Mode**: document
- **Type**: test-cases
- **Output**: `docs/test-cases.md`

**Review checklist** (apply before presenting to user):
1. All sections from template present
2. No placeholder text (`YYYY-MM-DD`, `[TODO]`, `[TBD]`)
3. Metadata complete (date, version, status)
4. TC# numbering sequential
5. Each TC has: Description, Maps to FR/PRD, Test Type, Priority, Preconditions, Test Data, Steps, Expected Results
6. Test data uses specific values (no placeholders)
7. Expected results are measurable and specific
8. Coverage includes positive, negative, and boundary tests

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
