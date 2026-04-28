# Common PRD Patterns by Application Type

## Purpose

This file provides reusable PRD patterns for common application types. Each pattern includes typical personas, key UI components, and sample user journeys that can be adapted to specific use cases.

**Use these patterns as starting points** - customize for your specific domain and requirements.

---

## Pattern 1: Dashboard Applications

### Overview
Applications focused on data visualization, monitoring, and analytics. Users need to quickly scan metrics, identify trends, and drill into details.

### Typical Personas

**Primary**: Business Analyst
- **Demographics**: 30-50 years old, data-driven professionals
- **Goal**: Monitor KPIs, identify trends, generate insights
- **Tech Comfort**: High - daily system users
- **Device Usage**: Desktop-primary (80%), occasional mobile checks

**Secondary**: Manager
- **Demographics**: 35-55 years old, decision-makers
- **Goal**: Quick overview of performance, status checks
- **Tech Comfort**: Moderate - periodic system usage
- **Device Usage**: Desktop and mobile equally

**Tertiary**: Data Viewer
- **Demographics**: Varies, occasional users
- **Goal**: View specific reports or metrics when needed
- **Tech Comfort**: Moderate
- **Device Usage**: Desktop-primary

### Key UI Components

1. **Summary Cards** (KPI widgets on white background)
   - Display key metrics with trends
   - Color-coded status indicators (light theme)
   - Click to drill into details

2. **Data Tables** (sortable, filterable, light theme)
   - Display tabular data with sorting/filtering
   - Pagination for large datasets
   - Export functionality

3. **Charts/Graphs** (minimal design, light colors)
   - Line charts for trends
   - Bar charts for comparisons
   - Pie charts for distributions
   - Clean, functional design

4. **Filters Panel** (sidebar, white background)
   - Date range selectors
   - Category filters
   - Search functionality
   - Clear all option

5. **Refresh Button** (primary action)
   - Manual data refresh
   - Auto-refresh indicator
   - Last updated timestamp

### Sample User Journey

```xml
<Journey persona="BusinessAnalyst" usecase="ViewDashboard">
  <Stage name="Access">
    <Actions>Login, navigate to dashboard</Actions>
    <Touchpoints>Login page, dashboard home</Touchpoints>
    <Emotions>Anticipation for data insights</Emotions>
    <Opportunities>Fast load, clear layout</Opportunities>
  </Stage>
  <Stage name="Overview">
    <Actions>Scan KPI cards, identify trends</Actions>
    <Touchpoints>Summary cards, quick stats</Touchpoints>
    <Emotions>Confidence when data is clear</Emotions>
    <Opportunities>Visual hierarchy, color-coding</Opportunities>
  </Stage>
  <Stage name="Analysis">
    <Actions>Apply filters, drill into details</Actions>
    <Touchpoints>Filter controls, data tables</Touchpoints>
    <Emotions>Focused, analytical</Emotions>
    <Opportunities>Easy filtering, export options</Opportunities>
  </Stage>
</Journey>
```

### Design Considerations
- **Performance**: Fast load times critical for dashboard credibility
- **Visual Hierarchy**: Most important metrics prominent
- **Color Usage**: Minimal colors, status indicators clear on light backgrounds
- **White Space**: Generous spacing between metrics for scanability

---

## Pattern 2: Form-Heavy Applications

### Overview
Applications focused on data entry, submissions, and structured input workflows. Users need clear guidance, inline validation, and confidence in data accuracy.

### Typical Personas

**Primary**: Data Entry Specialist
- **Demographics**: 25-45 years old, high-volume system users
- **Goal**: Accurately complete forms quickly and efficiently
- **Tech Comfort**: High - daily repetitive tasks
- **Device Usage**: Desktop-exclusive

**Secondary**: Administrator
- **Demographics**: 30-50 years old, oversight role
- **Goal**: Review submitted forms, manage exceptions
- **Tech Comfort**: High - system power users
- **Device Usage**: Desktop-primary

### Key UI Components

1. **Multi-step Forms** (progress indicator)
   - Clear step navigation
   - Progress bar showing completion
   - Save draft functionality
   - Previous/Next navigation

2. **Input Fields** (white background, light borders)
   - Clear labels above fields
   - Inline validation messages
   - Helper text for complex fields
   - Required field indicators

3. **Validation Messages** (inline, error color)
   - Real-time validation
   - Clear error descriptions
   - Suggestions for correction
   - Success confirmation

4. **Save/Submit Buttons** (primary action)
   - Prominent placement
   - Disabled until valid
   - Loading state during submission
   - Clear action labels

5. **Cancel/Back Buttons** (secondary action)
   - Clear escape path
   - Confirmation for unsaved changes
   - Return to previous screen

### Sample User Journey

```xml
<Journey persona="DataEntrySpecialist" usecase="SubmitForm">
  <Stage name="InitiateEntry">
    <Actions>Access form, review requirements</Actions>
    <Touchpoints>Form landing page, instructions</Touchpoints>
    <Emotions>Prepared, methodical</Emotions>
    <Opportunities>Clear instructions, field labels</Opportunities>
  </Stage>
  <Stage name="DataEntry">
    <Actions>Fill form fields, validate input</Actions>
    <Touchpoints>Input fields, validation messages</Touchpoints>
    <Emotions>Careful, needs accuracy feedback</Emotions>
    <Opportunities>Inline validation, helpful errors</Opportunities>
  </Stage>
  <Stage name="Review">
    <Actions>Review entered data, correct errors</Actions>
    <Touchpoints>Review screen, edit options</Touchpoints>
    <Emotions>Cautious, double-checking</Emotions>
    <Opportunities>Clear summary, easy corrections</Opportunities>
  </Stage>
  <Stage name="Submit">
    <Actions>Submit form, receive confirmation</Actions>
    <Touchpoints>Submit button, success message</Touchpoints>
    <Emotions>Relief upon completion</Emotions>
    <Opportunities>Clear success, next steps, receipt</Opportunities>
  </Stage>
</Journey>
```

### Design Considerations
- **Clarity**: Every field needs clear label and purpose
- **Validation**: Real-time feedback prevents submission errors
- **Progress**: Users need to know how much remains
- **Error Prevention**: Design to prevent common mistakes

---

## Pattern 3: Data-Intensive Applications

### Overview
Applications for exploring, analyzing, and managing large datasets. Users need powerful search, filtering, sorting, and export capabilities.

### Typical Personas

**Primary**: Data Scientist
- **Demographics**: 28-45 years old, analytical professionals
- **Goal**: Explore datasets, identify patterns, extract insights
- **Tech Comfort**: Very high - technical users
- **Device Usage**: Desktop-exclusive with multiple monitors

**Secondary**: Analyst
- **Demographics**: 25-40 years old, data consumers
- **Goal**: Find specific records, generate reports
- **Tech Comfort**: High - regular system users
- **Device Usage**: Desktop-primary

### Key UI Components

1. **Advanced Data Tables** (sorting, pagination, light theme)
   - Column sorting (ascending/descending)
   - Multi-column filtering
   - Pagination with page size selector
   - Row selection for bulk actions
   - Alternating row colors (white/light gray)

2. **Search/Filter Panel** (comprehensive filters)
   - Full-text search
   - Faceted filtering (multiple criteria)
   - Date range selectors
   - Advanced query builder
   - Save filter presets

3. **Export Options** (CSV, Excel, PDF)
   - Multiple format support
   - Export current view or all data
   - Schedule recurring exports
   - Email delivery option

4. **Detail Views** (modal or slide-out panel)
   - Full record details
   - Related data display
   - Edit functionality
   - Action history

### Sample UI Component

```xml
<UIComponent name="AdvancedDataTable">
  <Description>Displays large datasets with sorting, filtering, and export</Description>
  <Location>Main content area, full width</Location>
  <KeyElements>
    <Element>Column Headers (sortable, H3 20px)</Element>
    <Element>Data Rows (alternating white/light gray)</Element>
    <Element>Pagination (bottom, centered)</Element>
    <Element>Search Bar (top right, search icon)</Element>
    <Element>Export Button (top right, download icon)</Element>
  </KeyElements>
  <InteractionBehavior>
    <Trigger event="click" target="Column Header" response="Sort by column ascending/descending"/>
    <Trigger event="click" target="Row" response="Opens detail view in modal"/>
    <Trigger event="input" target="Search Bar" response="Filters table in real-time"/>
  </InteractionBehavior>
  <ResponsiveBehavior>
    <Breakpoint size="mobile" behavior="Horizontal scroll with sticky first column"/>
    <Breakpoint size="desktop" behavior="Full table display, auto column widths"/>
  </ResponsiveBehavior>
  <AccessibilityFeatures>
    ARIA table semantics, keyboard navigation, focus visible on white background
  </AccessibilityFeatures>
</UIComponent>
```

### Design Considerations
- **Performance**: Handle large datasets efficiently (pagination, lazy loading)
- **Flexibility**: Users need many ways to slice data
- **Density**: Balance information density with readability
- **Export**: Critical for analysis workflows

---

## Pattern 4: Workflow Applications

### Overview
Applications for managing processes, tasks, approvals, and state-based workflows. Users need clear status visibility, contextual actions, and audit trails.

### Typical Personas

**Primary**: Process Manager
- **Demographics**: 32-50 years old, process owners
- **Goal**: Monitor workflow progress, take action on items, ensure completion
- **Tech Comfort**: High - daily workflow management
- **Device Usage**: Desktop-primary, mobile for approvals

**Secondary**: Team Member
- **Demographics**: 25-45 years old, task executors
- **Goal**: Complete assigned tasks efficiently
- **Tech Comfort**: Moderate to high
- **Device Usage**: Desktop-primary

### Key UI Components

1. **Status Indicators** (badges, color-coded light theme)
   - Clear visual status (Open/In Progress/Completed/Rejected)
   - Color-coded for quick scanning
   - Count badges for quantities
   - Status change history

2. **Action Buttons** (contextual per status)
   - Available actions based on current state
   - Prominent primary action
   - Confirmation for destructive actions
   - Bulk action support

3. **Timeline/History** (vertical timeline, white background)
   - Chronological event display
   - User actions and system events
   - Timestamps and actors
   - Comments and attachments

4. **Comments/Notes** (text area, light border)
   - Threaded discussions
   - @mentions for collaboration
   - Rich text formatting
   - Attachment support

### Sample User Journey

```xml
<Journey persona="ProcessManager" usecase="ManageWorkflow">
  <Stage name="ViewTasks">
    <Actions>Review task list, check statuses</Actions>
    <Touchpoints>Task dashboard, status indicators</Touchpoints>
    <Emotions>Organized, in control</Emotions>
    <Opportunities>Clear status, priority indicators</Opportunities>
  </Stage>
  <Stage name="TakeAction">
    <Actions>Select task, perform action (approve/reject/comment)</Actions>
    <Touchpoints>Task detail, action buttons</Touchpoints>
    <Emotions>Decisive, responsible</Emotions>
    <Opportunities>Clear action options, confirmation</Opportunities>
  </Stage>
  <Stage name="Track">
    <Actions>View history, monitor progress</Actions>
    <Touchpoints>Timeline view, history panel</Touchpoints>
    <Emotions>Confident in visibility</Emotions>
    <Opportunities>Complete audit trail, clear timeline</Opportunities>
  </Stage>
</Journey>
```

### Design Considerations
- **Status Clarity**: Users must immediately understand state
- **Action Visibility**: Available actions must be obvious
- **History**: Complete audit trail for compliance
- **Notifications**: Keep users informed of changes

---

## Pattern Selection Guide

| Application Type | Primary User Need | Key Success Factor | Recommended Pattern |
|------------------|-------------------|-------------------|---------------------|
| Analytics Platform | Monitor metrics, identify trends | Fast data visualization | Dashboard |
| Data Entry System | Accurate form completion | Clear guidance, validation | Form-Heavy |
| Research Tool | Explore large datasets | Powerful search/filter | Data-Intensive |
| Approval System | Process management | Clear status, easy actions | Workflow |
| Reporting Portal | Generate and view reports | Dashboard + Data-Intensive | Hybrid |
| Collaboration Tool | Team coordination | Workflow + real-time updates | Hybrid |

---

## Adapting Patterns

### To Adapt a Pattern:

1. **Start with closest pattern** - Select the pattern that best matches primary use case
2. **Customize personas** - Adjust demographics and goals for your domain
3. **Modify components** - Keep core components, add domain-specific ones
4. **Adjust journey** - Modify stages to match your specific workflow
5. **Apply design system** - Use standard colors, typography, spacing from design-system.md
6. **Validate with use cases** - Ensure pattern addresses all use case requirements

### Combining Patterns:

Many applications need multiple patterns:
- **Dashboard + Workflow**: Monitoring with action capability
- **Form + Data Table**: Entry with search/review
- **Data-Intensive + Export**: Analysis with reporting

When combining patterns:
- Keep personas distinct and prioritized
- Separate pattern interfaces (tabs, sections, separate pages)
- Maintain consistent design language across patterns
- Consider user context switching between pattern modes

---

## Related Files

- **design-system.md** - Apply standard design system to all patterns
- **prd-structure.md** - Complete PRD structure for any pattern
- **examples/** - See complete PRD examples using these patterns
- **reference/mapping-tables.md** - Map use cases to patterns
