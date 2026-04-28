# PRD Mapping Tables - Quick Reference

## Purpose

Quick lookup tables for mapping use case elements and data structures to PRD components. Use these tables to ensure complete and consistent transformation from inputs to PRD outputs.

---

## Actor to Persona Mapping

Use this table to transform use case actors into user personas:

| Use Case Actor | Persona Type | Typical Demographics | Primary Device | Tech Comfort | Context of Use |
|----------------|--------------|---------------------|----------------|--------------|----------------|
| **Customer** | End User | Varies by industry | Mobile-first (70%) | Moderate | On-the-go, evening use |
| **Employee** | Internal User | Working professionals, 25-45 | Desktop (80%) | High | During work hours, multitasking |
| **Administrator** | Power User | Technical staff, 28-50 | Desktop (100%) | Very High | Professional system use, configuration |
| **Manager** | Decision Maker | Leadership, 35-55 | Desktop/Tablet (50/50) | High | Strategic reviews, approvals |
| **Analyst** | Data Consumer | Analytical roles, 25-40 | Desktop (90%) | High | Research, reporting, analysis |
| **Specialist** | Domain Expert | Subject matter experts, 30-50 | Desktop (85%) | High | Deep domain tasks, consulting |
| **Viewer** | Read-Only User | Occasional users, varies | Mobile/Desktop (60/40) | Moderate | Status checks, monitoring |

### Mapping Rules

1. **Primary Actor** → Primary Persona (highest priority)
2. **Secondary Actors** → Secondary/Tertiary Personas
3. **Actor characteristics** → Persona demographics, goals, pain points
4. **Actor frequency of use** → Device usage patterns
5. **Actor technical role** → Tech comfort level

---

## Workflow to Journey Stage Mapping

Use this table to transform use case workflow steps into user journey stages:

| Use Case Step | Journey Stage Name | Emotional State | UI Touchpoint | Design Opportunity |
|---------------|-------------------|-----------------|---------------|-------------------|
| **User initiates** | Access/Entry | Anticipation, preparation | Landing page, login screen | Clear CTAs, welcome message |
| **System displays** | Review/Explore | Information seeking, curious | Dashboard, list view | Clean layout, visual hierarchy |
| **User inputs data** | Action/Execute | Focused, careful | Forms, input fields | Inline validation, clear labels |
| **System processes** | Waiting/Processing | Patience, anxiety | Loading states, progress bars | Clear progress indicators, time estimates |
| **System confirms** | Completion | Relief, satisfaction | Success message, confirmation | Clear next steps, receipt/summary |
| **User reviews results** | Verification | Confident or concerned | Results page, data display | Easy error correction, export options |
| **User makes decision** | Decision Point | Thoughtful, weighing options | Comparison view, details | Clear comparison, pros/cons |
| **System validates** | Validation | Uncertain, needs feedback | Validation messages | Helpful error messages, suggestions |
| **User navigates** | Navigation | Oriented or lost | Menu, breadcrumbs | Clear paths, contextual help |

### Journey Stage Components

Every journey stage should include:
- **Actions** - What the user does
- **Touchpoints** - Systems/interfaces involved
- **Emotions** - How the user feels
- **Pain Points** - Current frustrations
- **Opportunities** - Design improvements

---

## Data Entity to UI Component Mapping

Use this table to map data entities to appropriate UI components:

| Entity Type | UI Component | Layout Pattern | Key Features | Typical Volume |
|-------------|--------------|----------------|--------------|----------------|
| **Master Data** (Customer, Product, Employee) | Profile Card | Sidebar or modal | View/Edit modes, status indicators | 8-15 records |
| **Transactional** (Order, Payment, Booking) | Data Table | Main content area | Sort, filter, search, pagination | 15-30 records |
| **Status Fields** (Active, Pending, Completed) | Badge/Indicator | Inline with data | Color-coded states, counts | 3-5 statuses |
| **Lists/Collections** (Categories, Tags) | Table or Card Grid | Responsive layout | Pagination, filtering | 10-20 items |
| **Relationships** (Assignments, Memberships) | Tabs or Sections | Grouped content | Related data access, counts | 5-15 relationships |
| **Unstructured** (JSON, Metadata) | Expandable Panel | Collapsible | Progressive disclosure, formatting | Variable |
| **Time-Series** (History, Audit Log) | Timeline | Vertical chronological | Filtering by date, search | 20-35 events |
| **Metrics/KPIs** (Revenue, Count) | Summary Card | Dashboard grid | Trend indicators, sparklines | 4-8 metrics |
| **Hierarchical** (Org Chart, Categories) | Tree View | Expandable tree | Expand/collapse, breadcrumbs | 20-40 nodes |

### Component Selection Rules

1. **Master data with few fields** → Profile Card
2. **Master data with many fields** → Detail Page with tabs
3. **Transactional data** → Data Table (always)
4. **Time-based events** → Timeline or Activity Feed
5. **Aggregated metrics** → Summary Cards or Charts
6. **Hierarchical relationships** → Tree View or Nested Lists
7. **Many-to-many relationships** → Multi-select or Tag Lists

---

## Data Field to UI Element Mapping

Use this table to map individual data fields to form inputs or display elements:

| Field Type | Display Element | Input Element | Validation | Notes |
|------------|----------------|---------------|------------|-------|
| **ID/Reference** | Read-only text (small font) | N/A (auto-generated) | Unique constraint | Display only, not editable |
| **Name/Title** | H3 heading (20px) | Text input | Required, max length | Prominent display |
| **Email** | Link with mail icon | Email input | Email format, required | Clickable mailto: link |
| **Phone** | Link with phone icon | Tel input | Phone format | Clickable tel: link |
| **Status** | Colored badge | Dropdown select | Required, predefined values | Color-coded (green/yellow/red) |
| **Category** | Text label | Dropdown or multi-select | Required, predefined list | Group related items |
| **Date** | Formatted date (MMM DD, YYYY) | Date picker | Date range, format | Relative dates when recent |
| **DateTime** | Relative time + full timestamp | DateTime picker | Timezone aware | "2 hours ago" + tooltip |
| **Amount/Currency** | Formatted number ($1,234.56) | Number input | Min/max, decimal places | Right-aligned in tables |
| **Percentage** | Formatted percent (45.6%) | Number input | 0-100 range | Progress bars for visual |
| **Boolean** | Checkmark/X icon | Checkbox or toggle | True/false | Use icons for read-only |
| **Long Text** | Truncated with "..." | Textarea | Max length | Expand on click |
| **URL** | Link with external icon | URL input | Valid URL format | Open in new tab |
| **File** | Download link with icon | File upload | File type, size limits | Show file name and size |

---

## Data Relationship to Navigation Mapping

Use this table to map entity relationships to navigation patterns:

| Relationship Type | Navigation Pattern | UI Implementation | User Action |
|------------------|-------------------|-------------------|-------------|
| **One-to-Many** (Customer → Orders) | Drill-down link | "View Orders" link in profile | Click to filter related items |
| **Many-to-Many** (Students ↔ Courses) | Related items section | Tab showing enrollments | Switch between views |
| **Parent-Child** (Category → Subcategories) | Hierarchical tree | Expandable tree view | Expand/collapse nodes |
| **Belongs-To** (Order → Customer) | Breadcrumb navigation | "Customer: John Doe" link | Click to view parent |
| **Has-Many** (Project → Tasks) | Embedded list or count | "12 tasks" with expand | View inline or navigate |
| **Self-Referential** (Employee → Manager) | Recursive navigation | "Reports to: Jane Smith" | Traverse hierarchy |

---

## Use Case Element to PRD Section Mapping

Complete mapping from use case structure to PRD structure:

| Use Case Element | PRD Section | Transformation Notes |
|------------------|-------------|---------------------|
| **Use Case Title** | Overview description | Becomes part of business context |
| **Primary Actor** | UserPersonas (primary) | First persona, highest priority |
| **Secondary Actors** | UserPersonas (secondary) | Additional personas |
| **Goal** | Goals, SuccessMetrics | User's objective → business goal |
| **Preconditions** | UseCase Preconditions | System state before starting |
| **Main Flow Steps** | UserJourneys stages | Each step → journey stage |
| **Postconditions** | UseCase Postconditions, AcceptanceCriteria | End state, success criteria |
| **Alternative Flows** | UseCase AlternativeFlows, ErrorHandling | Error paths, edge cases |
| **Business Rules** | FunctionalRequirements | Constraints, validation rules |
| **Notes** | Goals, SuccessMetrics | Strategic context, value |

---

## Application Pattern to Component Mapping

Use this table to identify common component needs by application pattern:

| Application Pattern | Required Components | Optional Components | Key Interactions |
|--------------------|---------------------|---------------------|------------------|
| **Dashboard** | Summary Cards, Charts, Data Table, Filters | Timeline, Map View | Drill-down, filtering, export |
| **Form-Heavy** | Multi-step Form, Input Fields, Validation | Progress Bar, Save Draft | Inline validation, review |
| **Data-Intensive** | Advanced Table, Search, Filters, Export | Detail Modal, Comparison | Sort, filter, search, export |
| **Workflow** | Status Indicators, Action Buttons, Timeline | Comments, Attachments | State transitions, approvals |
| **E-commerce** | Product Grid, Cart, Checkout, Search | Wishlist, Reviews | Add to cart, filtering, checkout |
| **Social/Collaboration** | Feed, Comments, Notifications | Chat, Mentions | Post, comment, react, share |

---

## Complexity Mapping

Use this table to estimate PRD complexity based on inputs:

| Input Characteristics | PRD Complexity | Section Count | Generation Strategy |
|----------------------|---------------|---------------|---------------------|
| 1-3 use cases, 1-5 entities | Simple | 5-10 | Direct generation |
| 4-6 use cases, 6-12 entities | Medium | 11-15 | Consider two-phase |
| 7+ use cases, 13+ entities | Complex | 16-20+ | Two-phase required |
| Multiple personas (3+) | +Medium | +2-3 | Add persona sections |
| Complex workflows (5+ steps) | +Medium | +2-4 | Add journey detail |
| Many UI components (10+) | +High | +3-5 | Component batching |

---

## Quick Decision Trees

### "Which UI Component Should I Use?"

```
Is it master data (Person, Product, Place)?
├─ Yes → Profile Card or Detail Page
└─ No → Is it transactional (Order, Payment, Event)?
    ├─ Yes → Data Table
    └─ No → Is it time-based (History, Timeline)?
        ├─ Yes → Timeline or Activity Feed
        └─ No → Is it a metric/KPI?
            ├─ Yes → Summary Card
            └─ No → Is it hierarchical?
                ├─ Yes → Tree View
                └─ No → List or Card Grid
```

### "How Should I Map This Actor?"

```
Is actor the primary user?
├─ Yes → Primary Persona (P001)
└─ No → Is actor essential for workflow?
    ├─ Yes → Secondary Persona (P002)
    └─ No → Tertiary Persona (P003) or exclude
```

### "Which Journey Stage Name?"

```
What is user doing?
├─ Starting → "Access" or "Entry"
├─ Looking at data → "Review" or "Explore"
├─ Entering data → "Action" or "Execute"
├─ Waiting → "Processing" or "Waiting"
├─ Seeing results → "Completion" or "Confirmation"
└─ Moving to next step → "Navigation" or "Transition"
```

---

## Related Files

- **prd-structure.md** - Complete PRD structure reference
- **patterns.md** - Common application patterns with examples
- **quality-standards.md** - Validation checklist for mappings
- **SKILL.md** - Main workflow and detailed extraction process
