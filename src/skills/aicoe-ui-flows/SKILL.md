---
name: AICOE User Interface Flows
description: Generate detailed screen-by-screen UI flow documentation in XML format specifying navigation paths, user interactions, system responses, and wireframe references - integrates into PRD Section 8
---

# AICOE User Interface Flows Skill

## Purpose

This skill provides expertise for creating User Interface Flow documentation that captures screen-by-screen interactions users experience when completing use case workflows. UI Flows complement business-focused use cases by providing UI/UX specifications, screen designs, navigation paths, and interaction patterns.

**For complete guide**: See `/Users/srinivaskarri/.claude/knowledge/guides/09-guide-user-interface-flows.md`
**For XML template**: See `/Users/srinivaskarri/.claude/knowledge/guides/10-template-user-interface-flows.xml`

## When to Use This Skill

**Use UI Flows for:**
- Screen-by-screen interaction documentation
- Navigation path mapping
- User experience specifications
- Wireframe references
- Designer/developer handoff

**Don't use UI Flows for:**
- Business rules (use Use Cases)
- Technical implementation (use technical docs)
- API details (use API documentation)
- Database schema (use data models)

---

## UI Flows Output Options

**UI Flows can be generated in two ways:**

| Scenario | Output Location | When to Use |
|----------|-----------------|-------------|
| **Standalone** | `docs/ui-flows.xml` | When UI flows are needed before PRD, or for separate documentation |
| **PRD Integrated** | PRD Section 8 | When generating a complete PRD that includes UI flows |

When creating a PRD, UI Flows content is included as Section 8 of the PRD structure. When generating UI Flows independently, output to `docs/ui-flows.xml`.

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
│ ← HERE   │  │          │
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

**YOU ARE HERE**: User Interface Flows (can also integrate into PRD)
**Dependencies**: Use Cases must exist first
**Parallel With**: Synthetic Data (can be generated in either order)
**Next Step**: Generate Synthetic Data if not done, or PRD if both complete

---

## OUTPUT FORMAT

**Output**: XML (within PRD) or standalone XML
**Location**: Integrated as PRD Section 8, or `docs/ui-flows.xml`

> **Note**: All SDLC documents are saved to `docs/` for consistency. Skills use pattern matching (e.g., `*ui-flows*.xml`) to locate files.

---

## DOCUMENT METADATA (Required in XML)

**Every generated UI Flows document MUST include this metadata block:**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<UserInterfaceFlows>
    <Metadata>
        <Title>[Project Name] - User Interface Flows</Title>
        <DocumentStatus>Draft | Active | Superseded</DocumentStatus>
        <Version>1.0</Version>
        <LastUpdated>YYYY-MM-DD</LastUpdated>
        <Author>[Author Name / Role]</Author>
    </Metadata>

    <!-- Flows here -->

    <RevisionHistory>
        <Revision version="1.0" date="YYYY-MM-DD" author="[Author]" changes="Initial draft" />
    </RevisionHistory>
</UserInterfaceFlows>
```

**Status Lifecycle:**
- **Draft** → Document in development, not approved
- **Active** → Approved and current version
- **Superseded** → Replaced by newer version

---

## RELATIONSHIP TO USE CASES

### Use Cases = Business Workflows
- Focus on business value and outcomes
- Describe "what" happens from business perspective
- Use business language and actor roles
- Capture strategic value and capabilities

### UI Flows = Interface Interactions
- Focus on user experience and screen interactions
- Describe "how" users interact with the system
- Use UI/UX terminology and screen references
- Capture visual design and interaction patterns

---

## XML STRUCTURE

```xml
<?xml version="1.0" encoding="UTF-8"?>
<UserInterfaceFlows>
    <Flow id="F001" use_case_reference="UC001">
        <FlowName>Primary [Flow Name] Flow</FlowName>
        <FlowDescription>Main user journey through the [workflow]</FlowDescription>
        <PrimaryActor>[Primary Actor Name]</PrimaryActor>

        <Screens>
            <Screen id="S001">
                <!-- Screen details -->
            </Screen>
        </Screens>

        <NavigationMap>
            <!-- Navigation paths -->
        </NavigationMap>

        <InteractionPatterns>
            <!-- Common patterns -->
        </InteractionPatterns>
    </Flow>

    <AlternativeFlows>
        <!-- Alternative paths -->
    </AlternativeFlows>

    <ErrorStates>
        <!-- Error handling -->
    </ErrorStates>

    <ValidationRules>
        <!-- Validation specifications -->
    </ValidationRules>
</UserInterfaceFlows>
```

---

## SCREEN DOCUMENTATION

### Screen Identification
```xml
<Screen id="S001">
    <ScreenID>SC-UC001-001</ScreenID>
    <ScreenName>[Descriptive Screen Name]</ScreenName>
    <ScreenPurpose>[Purpose of this screen]</ScreenPurpose>
    <NavigationPath>[Navigation Path] → [Screen Name]</NavigationPath>
```

### Screen ID Convention
- Format: `SC-UC[use_case_number]-[sequence]`
- Example: `SC-UC001-001`, `SC-UC001-002`
- Alternative screens: `SC-UC001-ALT-001`

### Key Elements
```xml
<KeyElements>
    <Element type="header">
        <Name>Page Header</Name>
        <Description>Application header with navigation</Description>
        <Location>Top of screen</Location>
    </Element>
    <Element type="action">
        <Name>Submit Button</Name>
        <Description>Primary action to submit form</Description>
        <Style>Primary button style</Style>
    </Element>
    <Element type="data">
        <Name>Results Table</Name>
        <Description>Displays search results in tabular format</Description>
    </Element>
</KeyElements>
```

**Element Types:**
- `header` - Page headers, titles, breadcrumbs
- `action` - Buttons, links, clickable elements
- `data` - Data displays, tables, cards
- `form` - Input fields, dropdowns, checkboxes
- `indicator` - Status indicators, progress bars
- `visualization` - Charts, graphs, diagrams

### User Interactions
```xml
<UserInteractions>
    <Interaction type="primary">
        <Action>User clicks Submit button</Action>
        <Trigger>Form validation passes</Trigger>
        <Result>System processes request and navigates to confirmation</Result>
    </Interaction>
    <Interaction type="secondary">
        <Action>User clicks Cancel button</Action>
        <Trigger>User wants to abandon current action</Trigger>
        <Result>Returns to previous screen without saving</Result>
    </Interaction>
</UserInteractions>
```

### System Responses
```xml
<SystemResponses>
    <Response type="immediate">
        <Trigger>User clicks button</Trigger>
        <Action>Show loading indicator</Action>
    </Response>
    <Response type="validation">
        <Trigger>Form field loses focus</Trigger>
        <Action>Validate field and show inline error if invalid</Action>
        <ErrorMessage>Please enter a valid email address</ErrorMessage>
        <ErrorStyle>Red border, error text below field</ErrorStyle>
    </Response>
    <Response type="completion">
        <Trigger>Process completes successfully</Trigger>
        <Action>Display success message and navigate to next screen</Action>
    </Response>
</SystemResponses>
```

**Response Types:**
- `immediate` - Instant feedback (loading, button state)
- `validation` - Input validation results
- `progressive` - Multi-step progress indicators
- `completion` - Success/completion feedback
- `error` - Error states and messages

---

## NAVIGATION MAP

```xml
<NavigationMap>
    <Path>
        <From screen_id="S001">Login Screen</From>
        <To screen_id="S002">Dashboard</To>
        <Trigger>Successful authentication</Trigger>
        <Condition>User credentials valid</Condition>
    </Path>
    <Path>
        <From screen_id="S001">Login Screen</From>
        <To screen_id="S001">Login Screen (with error)</To>
        <Trigger>Authentication fails</Trigger>
        <Condition>Invalid credentials</Condition>
    </Path>
</NavigationMap>
```

---

## COMMON NAVIGATION PATTERNS

### Authentication Flow
```
Login Screen → Authentication → Dashboard
```

### Data Entry Flow
```
List Screen → Create Form → Validation → Confirmation → Updated List
```

### Review Flow
```
Dashboard → Detail View → Review Options → Action Selection → Confirmation
```

### Search Flow
```
Search Interface → Results List → Filter/Refine → Selected Result → Detail View
```

---

## ALTERNATIVE FLOWS

```xml
<AlternativeFlows>
    <AlternativeFlow id="AF001">
        <FlowName>Forgotten Password Flow</FlowName>
        <Trigger>User clicks "Forgot Password" link</Trigger>
        <UseCaseReference>UC001 - AF001</UseCaseReference>

        <Screens>
            <Screen id="S001_ALT">
                <ScreenID>SC-UC001-ALT-001</ScreenID>
                <ScreenName>Password Reset Request</ScreenName>
                <ScreenPurpose>Allow user to request password reset</ScreenPurpose>
                <!-- Additional screen details -->
            </Screen>
        </Screens>
    </AlternativeFlow>
</AlternativeFlows>
```

---

## ERROR STATES

```xml
<ErrorStates>
    <ErrorState id="E001">
        <ErrorType>Authentication Failure</ErrorType>
        <ErrorMessage>Invalid username or password. Please try again.</ErrorMessage>
        <Screen>SC-UC001-001</Screen>
        <RecoveryOptions>
            <Option>Re-enter credentials</Option>
            <Option>Reset password</Option>
            <Option>Contact support</Option>
        </RecoveryOptions>
        <WireframeReference>mockups/login-error.html</WireframeReference>
    </ErrorState>
</ErrorStates>
```

---

## VALIDATION RULES

```xml
<ValidationRules>
    <Rule id="V001">
        <RuleName>Email Format Validation</RuleName>
        <RuleDescription>Validate email follows RFC 5322 format</RuleDescription>
        <AppliesTo>SC-UC001-001</AppliesTo>
        <ValidationMessage>Please enter a valid email address</ValidationMessage>
        <ValidationStyle>Red border around field, error message below</ValidationStyle>
    </Rule>
</ValidationRules>
```

---

## WRITING GUIDELINES

### Screen Names
- Use clear, descriptive names
- Match names used in wireframes/mockups
- Be consistent across documentation
- Use title case: "Classification Results Dashboard"

### User Actions
- Write from user perspective
- Use action verbs: click, type, select, view
- Be specific about what users interact with
- Include context when helpful

### Navigation Paths
- Document both entry and exit paths
- Show complete navigation chain
- Include conditional paths
- Use arrow notation (→) for clarity

### Wireframe References
- Link to actual mockup files
- Use consistent file naming
- Include version numbers if applicable

---

## QUALITY CHECKLIST

Before finalizing, verify:

- [ ] Flow references related use case
- [ ] All screens in flow are documented
- [ ] Screen IDs follow naming convention
- [ ] Navigation paths are complete
- [ ] User interactions are detailed
- [ ] System responses are described
- [ ] Wireframe references are included
- [ ] Alternative paths are documented
- [ ] Error states are covered
- [ ] Validation rules are specified
- [ ] Flow is consistent with use case

---

## NEXT STEP: SYNTHETIC DATA OR PRD

**After completing UI Flows, guide user to the next step based on what's complete.**

### When UI Flows Are Complete, Say:

```
UI Flows have been created for [project-name].

**Pipeline Note**: UI Flows and Synthetic Data can be generated in parallel from Use Cases.
Both feed into the PRD.

**If Synthetic Data doesn't exist yet**:
→ Generate Synthetic Data next using `aicoe-synthetic-data-generation`
  (The mockups will need realistic data for tables, dropdowns, charts)

**If Synthetic Data already exists**:
→ Generate PRD next using `aicoe-prd-generation`
  (PRD combines Use Cases + UI Flows + Synthetic Data)

Would you like me to check for synthetic data and proceed accordingly?
```

### Why This Ordering

1. **Use Cases is the foundation** - Both UI Flows and Synthetic Data derive from Use Cases
2. **UI Flows and Synthetic Data are parallel** - Can be generated in either order
3. **PRD requires both** - Combines Use Cases + UI Flows + Synthetic Data
4. **HTML Mockups require PRD** - Uses complete specifications to create prototypes

---

## NOTES FOR CLAUDE

### Top 5 Priorities When Creating UI Flows

1. **Use Case Traceability** - Every flow must reference a use case (UC#)
2. **Complete Screen Documentation** - All screens with ID, name, purpose, elements
3. **Full Navigation Map** - All paths between screens documented
4. **Interaction Detail** - User actions, triggers, and results specified
5. **Error Coverage** - Error states and recovery options included

### Default Behavior

When creating UI Flows:
1. Review related use case first
2. Start with main flow (happy path)
3. Document all screens in sequence
4. Map navigation paths completely
5. Add alternative flows
6. Document error states
7. Specify validation rules
8. Include wireframe references
9. Validate against quality checklist

### Integration with PRD

When creating a PRD that includes UI Flows:
- UI Flows are Section 8 of the PRD
- Use the same XML structure
- Reference use cases from PRD Section 6
- Link to wireframes in PRD Section 10

### Supporting Files

**Complete Guide**: `/Users/srinivaskarri/.claude/knowledge/guides/09-guide-user-interface-flows.md`
**XML Template**: `/Users/srinivaskarri/.claude/knowledge/guides/10-template-user-interface-flows.xml`
**Design System**: `/Users/srinivaskarri/.claude/knowledge/design-system/`

---

## POST-COMPLETION REVIEW

**MANDATORY**: After generating UI flows, invoke quality review.

**SKILL REFERENCE**: Apply `aicoe-quality-review` skill with:
- Mode: document
- Type: ui-flows
- Output: docs/ui-flows.xml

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
