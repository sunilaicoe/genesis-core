# Data Volume Requirements for Mockups

## Purpose

Define minimum data volumes based on UI component needs and entity patterns, applicable to any industry or domain. These are NOT industry-specific - they're driven by what mockup interfaces require to look professional and functional.

---

## UI Component-Driven Volumes (Domain-Agnostic)

| UI Component | Minimum Records | Recommended | Maximum | Why |
|--------------|-----------------|-------------|---------|-----|
| **Dropdown Select** | 10 | 15 | 25 | Needs scrolling, multiple options visible |
| **Multi-Select** | 12 | 20 | 30 | Users expect substantial choices |
| **Autocomplete/Search** | 15 | 25 | 50 | Search must return varied results |
| **Data Table (paginated)** | 8 visible + 50 total | 15 visible + 100 total | 25 visible + 200 total | Professional appearance, pagination needed |
| **Data Table (simple)** | 8 | 12 | 20 | Fill viewport without scrolling |
| **List View** | 10 | 20 | 40 | Shows variety and patterns |
| **Grid/Card View (3-col)** | 12 | 24 | 48 | Multiple rows visible (4x3, 8x3) |
| **Grid/Card View (4-col)** | 16 | 32 | 64 | Multiple rows visible (4x4, 8x4) |
| **Timeline/Activity Feed** | 20 | 35 | 60 | Shows history and activity patterns |
| **Line Chart** | 12 | 20 | 50 | Smooth curves, trend visibility |
| **Bar Chart** | 8 | 15 | 25 | Comparison meaningful |
| **Pie Chart** | 5 | 8 | 12 | Distribution visible, not too cluttered |
| **Tree/Hierarchy View** | 20 total | 40 total | 80 total | Depth + breadth for navigation |

**Key Principle**: Data volume is dictated by UI needs, not industry. A table is a table whether it shows patients, products, or projects.

---

## Entity Pattern-Based Volumes (Generic)

| Pattern | Domain Examples | Minimum | Recommended | Maximum |
|---------|-----------------|---------|-------------|---------|
| **People** | Customers, Users, Employees, Patients, Students, Members | 12 | 18 | 30 |
| **Things** | Products, Assets, Properties, Courses, Equipment, Inventory | 10 | 15 | 25 |
| **Places** | Locations, Sites, Branches, Facilities, Venues, Warehouses | 8 | 12 | 20 |
| **Transactions** | Orders, Bookings, Enrollments, Purchases, Requests, Payments | 15 | 25 | 50 |
| **Activities** | Events, Interactions, Logs, Sessions, Visits, Actions | 20 | 35 | 60 |
| **Documents** | Contracts, Reports, Invoices, Files, Submissions, Tickets | 12 | 20 | 40 |
| **Relationships** | Assignments, Memberships, Associations, Links, Connections | 15 | 30 | 60 |
| **Categories** | Types, Groups, Tags, Labels, Classifications | 8 | 12 | 20 |
| **Time-Entries** | Timeline Events, Status Changes, Notifications, Alerts | 20 | 35 | 60 |

**Note**: These patterns work across ALL industries. "People" could be customers (retail), patients (healthcare), students (education), employees (HR), etc.

---

## Project Complexity Guidelines

### Small Project (1-3 Use Cases)

**Total Records**: 150-300 across all entities

**Breakdown**:
- Master data entities: 50-100 total records (8-15 per entity)
- Transactional entities: 50-150 total records (15-30 per entity)
- Event/timeline entities: 50-100 total records (20-35 per entity)

**Example (any domain)**:
- 3 master entities × 12 records = 36 records
- 2 transactional entities × 25 records = 50 records
- 2 event entities × 30 records = 60 records
- **Total: 146 records** ✅ Meets 150 minimum

---

### Medium Project (4-8 Use Cases)

**Total Records**: 300-700 across all entities

**Breakdown**:
- Master data entities: 100-200 total records (8-15 per entity)
- Transactional entities: 150-350 total records (15-30 per entity)
- Event/timeline entities: 100-200 total records (20-35 per entity)

**Example (any domain)**:
- 6 master entities × 15 records = 90 records
- 5 transactional entities × 25 records = 125 records
- 4 event entities × 30 records = 120 records
- **Total: 335 records** ✅ Meets 300 minimum

---

### Large/Complex Project (9+ Use Cases)

**Total Records**: 700-1400 across all entities

**Breakdown**:
- Master data entities: 200-400 total records (8-15 per entity)
- Transactional entities: 300-700 total records (15-30 per entity)
- Event/timeline entities: 200-400 total records (20-35 per entity)

**Example (any domain)**:
- 12 master entities × 18 records = 216 records
- 10 transactional entities × 30 records = 300 records
- 8 event entities × 35 records = 280 records
- **Total: 796 records** ✅ Meets 700 minimum

---

## By Mockup Type (What UI Needs)

### Dashboard Mockups

**What they contain**: KPI cards, multiple charts, summary tables, activity feeds

**Volume needed**:
- Total records: 200+ across all entities
- KPI calculations: 6-10 distinct metrics
- Charts: 12+ data points each (3-4 charts typical)
- Summary tables: 8-15 rows visible
- Activity feed: 20-30 recent items

**Why**: Dashboards show aggregate data from multiple sources. Need volume to make KPIs meaningful and charts readable.

---

### Form Mockups

**What they contain**: Input fields, dropdowns, multi-selects, autocomplete

**Volume needed**:
- Dropdown selects: 10-15 options per dropdown
- Multi-select: 15-20 options
- Autocomplete suggestions: 20+ items
- Related data lookups: 12+ reference records

**Why**: Forms need reference data for dropdowns. Empty or sparse dropdowns look incomplete.

---

### Table Mockups

**What they contain**: Paginated data tables, sorting, filtering

**Volume needed**:
- Visible rows: 8-15 (what user sees without scrolling)
- Total rows: 50-100+ (to demonstrate pagination)
- Filterable categories: Use all available categories (3-6 typically)
- Sortable columns: Data variety to show sorting works

**Why**: Pagination only makes sense with 50+ total records. 5-10 records doesn't demonstrate table functionality.

---

### Chart/Analytics Mockups

**What they contain**: Line charts, bar charts, pie charts, time-series graphs

**Volume needed**:
- Line charts: 12-20 data points (smooth curves)
- Bar charts: 8-15 bars (comparison visible)
- Pie charts: 5-8 slices (not too cluttered)
- Time series: 12-24 time periods (month, week, quarter)

**Why**: Charts with 3-4 data points look empty and don't demonstrate trends or patterns.

---

### List/Feed Mockups

**What they contain**: Activity feeds, notification lists, timeline views, search results

**Volume needed**:
- Activity feeds: 20-30 items (shows pattern of usage)
- Notification lists: 15-25 items
- Timeline views: 25-40 events (depth of history)
- Search results: 15-30 items (varies by query)

**Why**: Feeds and timelines show history. Need volume to demonstrate system usage over time.

---

## Decision Framework (Step-by-Step)

### Step 1: Identify UI Components in Mockup

```
What UI components are in your mockup?
├─ Data table? → Need 8-15 visible rows (50+ total with pagination)
├─ Dropdown? → Need 10-15 options
├─ Chart? → Need 12-20 data points
├─ Timeline/feed? → Need 20-35 events
├─ Search? → Need 30+ total records to demonstrate
└─ Dashboard? → Need 200+ records across all entities
```

### Step 2: Identify Entity Patterns

```
What entity patterns do you have?
├─ People/Things/Places (Master) → 8-15 records each
├─ Transactions/Activities → 15-30 records each
├─ Events/Timeline entries → 20-35 records each
└─ Hierarchies/Trees → 20-40 total nodes
```

### Step 3: Calculate Total Volume Needed

```
How complex is your project?
├─ Simple (1-3 use cases) → 150-300 total records
├─ Medium (4-8 use cases) → 300-700 total records
└─ Complex (9+ use cases) → 700-1400 total records
```

### Step 4: Verify Mockup Readiness

```
Will your mockup demonstrate:
├─ Tables with 8-15+ visible rows? → YES/NO
├─ Dropdowns with 10+ options? → YES/NO
├─ Charts with 12+ data points? → YES/NO
├─ Timelines with 20+ events? → YES/NO
└─ Search/filter with variety? → YES/NO

If any NO → Add more data
```

---

## Universal Principles (Any Domain)

### 1. UI Drives Volume (Not Industry)

A data table needs 8-15 rows whether it shows:
- Patients (healthcare)
- Products (retail)
- Accounts (finance)
- Students (education)
- Equipment (manufacturing)

**The UI component determines volume, not the domain.**

---

### 2. Variety Over Quantity

12 diverse, realistic records > 50 identical generic records

**What makes data varied**:
- Different statuses (3+ states)
- Different categories (all represented)
- Different time periods (spread across 12 months)
- Edge cases (10-20% of records)
- Different numeric ranges (not all $100, $100, $100)

---

### 3. Realistic Distribution

Data should follow natural patterns:

**80/20 Rule** (Pareto): 80% of activity from 20% of entities
**Normal Distribution**: Most values near average, fewer at extremes
**Temporal**: More recent activity than old activity

---

### 4. Edge Cases Matter

10-20% of records should test boundaries:
- Very long names
- Special characters
- Null/empty optional fields
- Maximum/minimum values
- Unusual combinations

**Why**: Professional mockups demonstrate robustness, not just happy paths.

---

### 5. Temporal Spread

Don't create all records on same day:
- Historical: 6-12 months ago (20-30%)
- Recent: Last 7-30 days (40-50%)
- Current: Today (20-30%)
- Future: Next 30 days (10% for scheduled items)

---

## Quick Reference Table

| Mockup Need | Minimum Volume | Why |
|-------------|----------------|-----|
| Professional table | 8-15 visible rows | Fills viewport, looks substantial |
| Functional pagination | 50+ total records | Demonstrates paging is needed |
| Realistic dropdown | 10-15 options | Feels like real system |
| Meaningful chart | 12+ data points | Shows trends and patterns |
| Active timeline | 20-35 events | Demonstrates usage history |
| Effective search | 30+ searchable items | Returns varied results |
| Complete dashboard | 200+ total records | Aggregate metrics meaningful |

---

## Common Questions

**Q: How many records for a customer list?**
A: Customers are "People" pattern → 12-18 records minimum. If shown in table, need 8-15 visible.

**Q: How many for an order history table?**
A: Orders are "Transactions" pattern → 15-30 records minimum. If paginated table, need 50+ total.

**Q: How many for a product catalog?**
A: Products are "Things" pattern → 10-15 records minimum. If grid view (4 columns), need 16-32 for 4-8 rows.

**Q: My mockup only has one dropdown. Still need 10 options?**
A: Yes. Dropdown with 2-3 options looks incomplete regardless of context.

**Q: Can I use less data for simple mockups?**
A: NO. Even simple mockups need minimum volumes. A table with 3 rows looks unprofessional in any context.

---

## Summary

**Volume is dictated by UI components, not industry:**
- Tables need rows (8-15 visible, 50+ total)
- Dropdowns need options (10-15)
- Charts need data points (12+)
- Timelines need events (20-35)

**Use entity patterns to organize:**
- Master data: 8-15 per entity
- Transactions: 15-30 per entity
- Events: 20-35 per entity

**Total volume by project size:**
- Small: 150-300 records
- Medium: 300-700 records
- Large: 700-1400 records

**Always verify mockup readiness before saving data file**
