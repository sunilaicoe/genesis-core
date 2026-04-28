---
name: AICOE Functional Requirements Generation
description: Generate detailed functional requirements (FR) documents specifying system behaviors, inputs, processes, and outputs - traceable to business requirements with complete scenario coverage for SDLC projects
---

# AICOE Functional Requirements Generation Skill

## Purpose

This skill provides expertise for creating Functional Requirements (FR) documents that define **how** the system will fulfill business requirements. FRs specify the specific behaviors, features, and functions the system must provide.

**For complete guide**: See `/Users/srinivaskarri/.claude/knowledge/guides/06-guide-functional-requirements.md`

## When to Use This Skill

**Use FR format for:**
- System behavior specifications
- Feature documentation
- Developer handoff
- Test case foundation
- Technical specifications (non-implementation)

**Don't use FR format for:**
- Business needs (use BR)
- UI/UX designs (use PRD/UI Flows)
- Implementation details (use technical docs)

---

## Pipeline Dependencies

```
┌─────────────────────┐
│ Business Req (BR)   │  ← Prerequisite
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Functional Req (FR) │  ← YOU ARE HERE
│                     │  ← Requires: BR
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    Test Cases (TC)  │  ← Requires: FR
└─────────────────────┘
```

**YOU ARE HERE**: Functional Requirements
**Dependencies**: Business Requirements (BR) must exist first

---

## OUTPUT LOCATION

**Save functional requirements to:**
```
project-folder/docs/functional-requirements.md
```

> **Note**: All SDLC documents are saved to `docs/` for consistency. Skills use pattern matching (e.g., `*functional-requirements*.md`) to locate files.

---

## DOCUMENT METADATA (Required Header)

**Every generated document MUST include this header:**

```markdown
# [Project Name] - Functional Requirements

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
- **Format**: FR1, FR2, FR3, FR4, ...
- **Rule**: Each Functional Requirement must have a unique identifier
- **Traceability**: Each FR must map to at least one BR

### Required Components

```markdown
**FR[#]: [Clear, Descriptive Requirement Title]**

- **Description**: Detailed description of the function or feature
- **Maps to BR**: BR[#], BR[#]
- **Actors**: Who interacts with this function (user roles, systems)
- **Preconditions**: What must be true before this function executes
- **Input**: What data/actions are required (with formats/validation)
- **Process**: What the system does (step-by-step)
- **Output**: What result is produced (success and error)
- **Priority**: High / Medium / Low
- **Dependencies**: Other FRs or systems this depends on
```

---

## WRITING GUIDELINES

### 1. Be Specific and Detailed

**GOOD:**
```markdown
**FR1: User Profile Update**

- **Description**: The system shall allow authenticated users to update their
  profile information including name, email, and phone number with real-time
  validation and confirmation
- **Actors**: Registered Customer
- **Input**:
  - First Name (required, alphabetic characters only, 2-50 characters)
  - Last Name (required, alphabetic characters only, 2-50 characters)
  - Email Address (required, valid email format per RFC 5322, max 255 characters)
  - Phone Number (optional, E.164 format, 10-15 digits)
```

**BAD:**
```markdown
**FR1: User Updates Profile**

- **Description**: Users can change their information
- **Input**: Personal data
```

### 2. Use Standard Language

Use "The system shall..." format for clarity.

**GOOD:**
- "The system shall display an error message if..."
- "The system shall validate the email format before..."
- "The system shall send a confirmation email to..."

**BAD:**
- "There should be validation" (passive, vague)
- "Emails need to be checked" (unclear who does what)

### 3. Include All Scenarios

Cover normal flow, alternative flows, and exceptions.

**GOOD:**
```markdown
**Process**:
1. System validates all input fields
2. If validation fails:
   a. Display inline error messages next to invalid fields
   b. Keep valid field values populated
   c. Set focus to first invalid field
3. If email address changed:
   a. Check if new email already exists in database
   b. If exists, display error: "Email address already in use"
   c. If unique, proceed
4. If validation succeeds:
   a. Update user record in database
   b. If email changed, send verification email to new address
   c. Update session with new user data
   d. Display success message: "Profile updated successfully"
```

**BAD:**
```markdown
**Process**:
1. Validate input
2. Update database
3. Show success message
```

### 4. Avoid Design Constraints

Focus on functionality, not implementation or design.

**GOOD:** "Success: Display confirmation message to user"
**BAD:** "Success: Show green toast notification in top-right corner using Material-UI"

### 5. Make It Testable

Each FR should be objectively verifiable.

**GOOD:**
```markdown
**Process**:
  1. System checks password meets all criteria:
     - Minimum 8 characters
     - At least 1 uppercase letter (A-Z)
     - At least 1 lowercase letter (a-z)
     - At least 1 number (0-9)
     - At least 1 special character (!@#$%^&*)
```

**BAD:** "System ensures password is secure enough"

---

## KEY CHARACTERISTICS

Good Functional Requirements are:
1. **Specific** - Clearly defined with no ambiguity
2. **Testable** - Can be objectively verified
3. **Traceable** - Linked to Business Requirements
4. **Complete** - Covers all scenarios (normal, alternative, exceptional)
5. **Consistent** - No conflicts with other requirements
6. **Feasible** - Technically achievable

---

## WHAT FRs ARE NOT

Functional Requirements should NOT include:
- Design specifications (UI/UX mockups)
- Implementation details (specific code, database schemas)
- Technology choices (programming languages, frameworks)
- Non-functional requirements (performance, security, scalability)

---

## INPUT FIELD SPECIFICATION FORMAT

For each input field, specify:
- Field name
- Required or optional
- Data type
- Format/pattern
- Validation rules
- Length/size constraints

**Example:**
```markdown
- Email Address (required, valid email format per RFC 5322, max 255 characters)
- Phone Number (optional, E.164 format, 10-15 digits)
- Quantity (required, positive integer, default: 1, max: 99)
```

---

## QUALITY CHECKLIST

Before finalizing, verify:

- [ ] Describes a specific system function or behavior
- [ ] Clearly mapped to at least one Business Requirement (BR#)
- [ ] Can be tested objectively
- [ ] Unambiguous and complete (all scenarios covered)
- [ ] Avoids specifying design/implementation details
- [ ] All actors clearly defined
- [ ] Inputs and outputs fully specified
- [ ] Preconditions clearly stated
- [ ] All dependencies identified
- [ ] Process flow complete with error handling
- [ ] Consistent with other requirements
- [ ] Feasible to implement

---

## NEXT STEP: TEST CASE GENERATION

**After completing functional requirements, prompt the user to generate test cases.**

### When Functional Requirements Are Complete, Say:

```
Functional Requirements have been created for [project-name].

**Next Step in Pipeline**: Generate Test Cases

Test Cases will verify each Functional Requirement is correctly implemented:
- Positive test scenarios (happy path)
- Negative test scenarios (error handling)
- Boundary conditions
- Integration tests

Each Test Case will trace back to your FRs (FR1 → TC1, TC2, TC3, etc.)

Would you like me to generate Test Cases now using the
`aicoe-test-case-generation` skill?
```

### Why Test Cases Come Next

1. **FRs specify WHAT** the system does
2. **Test Cases verify** the system does it correctly
3. **Traceability**: BR → FR → TC (complete chain)
4. **UAT/QA** uses these for validation

**See**: `SDLC-PIPELINE.md` for complete workflow

---

## EXAMPLE: User Authentication

```markdown
**FR1: User Login with Username and Password**

- **Description**: The system shall authenticate users using username and password
  credentials with validation, session creation, and failed attempt tracking
- **Maps to BR**: BR1 (Secure User Authentication)
- **Actors**: Registered User, System Administrator
- **Preconditions**:
  - User has a registered account
  - Account status is active (not locked, suspended, or deleted)
  - User is not currently logged in
- **Input**:
  - Username (required, 6-50 alphanumeric characters, case-insensitive)
  - Password (required, 8-128 characters, case-sensitive)
  - "Remember Me" checkbox (optional, boolean)
- **Process**:
  1. System validates input format:
     a. Username is not empty and meets length requirements
     b. Password is not empty
  2. System queries database for username (case-insensitive match)
  3. If username not found:
     a. Log failed attempt with timestamp and IP address
     b. Display generic error: "Invalid username or password"
     c. Exit process
  4. System verifies password using bcrypt hash comparison
  5. If password incorrect:
     a. Increment failed attempt counter for account
     b. If failed attempts >= 5 within 15 minutes:
        - Set account status to "locked"
        - Set lockout expiration to current time + 30 minutes
        - Send email notification to account owner
        - Display error: "Account temporarily locked. Please try again in 30 minutes"
     c. Else display generic error: "Invalid username or password"
     d. Log failed attempt with timestamp and IP address
     e. Exit process
  6. System creates session:
     a. Generate unique session token (UUID v4)
     b. Store session in database with user ID, token, creation time, IP address
     c. If "Remember Me" checked, set expiration to 30 days; else 24 hours
     d. Set session cookie with token
  7. System resets failed attempt counter to 0
  8. System logs successful login event
  9. System redirects user to dashboard or original requested page
- **Output**:
  - Success:
    - User redirected to appropriate page
    - Session established
    - Welcome message displayed
    - Navigation shows user as logged in
  - Failure:
    - Error message displayed (generic for security)
    - User remains on login page
    - Input fields cleared (password only)
    - Failed attempt logged
    - Email sent if account locked
- **Priority**: High
- **Dependencies**:
  - FR12 (Session Management)
  - FR18 (Account Management)
  - FR23 (Email Notification Service)
  - Database: Users table, Sessions table, LoginAttempts table
```

---

## COMMON PITFALLS TO AVOID

1. **Too Vague** - "The system handles user accounts" (what does it DO?)
2. **Technology-Specific** - "Use JWT tokens stored in localStorage"
3. **Missing Error Conditions** - Only documenting happy path
4. **Unclear Language** - "Username (reasonable length)"
5. **No BR Traceability** - Every FR must map to at least one BR
6. **Combining Multiple Functions** - One FR per function

---

## NOTES FOR CLAUDE

### Top 5 Priorities When Creating Functional Requirements

1. **Traceability to BR** - Every FR must map to at least one Business Requirement
2. **Complete Process Flow** - Include normal, alternative, and error flows
3. **Specific Inputs/Outputs** - Define data types, formats, and validation rules
4. **Testable** - Every FR must be objectively verifiable
5. **No Implementation Details** - Describe behavior, not technology

### Default Behavior

When creating functional requirements:
1. Start with FR document header (title, version, date)
2. Number FRs sequentially (FR1, FR2, FR3...)
3. Always include "Maps to BR" field
4. Use "The system shall..." language
5. Specify inputs with data types and validation
6. Document process with numbered steps and sub-steps
7. Cover all scenarios (success, failure, alternative)
8. Define outputs for each scenario
9. Validate against quality checklist before completion

### Supporting Files

**Complete Guide**: `/Users/srinivaskarri/.claude/knowledge/guides/06-guide-functional-requirements.md`
- Full writing guidelines
- Extended examples (Authentication, E-Commerce, Reports)
- Attributes reference table
- Document templates (minimal and extended)
- Status definitions
- Best practices and common pitfalls

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating the functional requirements document, apply quality review.

**How to apply**: Read `aicoe-quality-review/SKILL.md` and run the document-mode checks:
- **Mode**: document
- **Type**: functional-requirements
- **Output**: `docs/functional-requirements.md`

**Review checklist** (apply before presenting to user):
1. All sections from template present
2. No placeholder text (`YYYY-MM-DD`, `[TODO]`, `[TBD]`)
3. Metadata complete (date, version, status)
4. FR# numbering sequential
5. Each FR has: Description, Maps to BR, Actors, Preconditions, Input, Process, Output, Priority, Dependencies
6. All inputs specify data types and validation rules
7. Process flows include error handling
8. Maps to BR references are valid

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
