# Entity Volume Matrix - Quick Reference

## By Entity Pattern (Domain-Agnostic)

| Pattern | Examples | Min | Rec | Max | UI Use |
|---------|----------|-----|-----|-----|--------|
| **People** | Customers, Users, Employees, Patients, Students | 12 | 18 | 30 | User lists, assignments |
| **Things** | Products, Assets, Properties, Courses, Equipment | 10 | 15 | 25 | Catalogs, inventories |
| **Places** | Locations, Sites, Branches, Facilities, Venues | 8 | 12 | 20 | Maps, location selectors |
| **Transactions** | Orders, Bookings, Purchases, Requests, Payments | 15 | 25 | 50 | Transaction tables |
| **Activities** | Events, Interactions, Logs, Sessions, Visits | 20 | 35 | 60 | Activity feeds, timelines |
| **Documents** | Contracts, Reports, Invoices, Files, Tickets | 12 | 20 | 40 | Document lists |
| **Relationships** | Assignments, Memberships, Links, Connections | 15 | 30 | 60 | Association tables |
| **Categories** | Types, Groups, Tags, Labels, Classifications | 8 | 12 | 20 | Filters, taxonomies |
| **Time-Entries** | Timeline Events, Status Changes, Notifications | 20 | 35 | 60 | Timelines, audit logs |

---

## By UI Component

| UI Component | Min Records | Recommended | Why |
|--------------|-------------|-------------|-----|
| Dropdown | 10 | 15 | Needs scrolling, realistic choices |
| Multi-select | 12 | 20 | Users expect variety |
| Table (simple) | 8 | 12 | Fills viewport |
| Table (paginated) | 50 total | 100 total | Demonstrates pagination |
| List View | 10 | 20 | Shows patterns |
| Grid (3-col) | 12 | 24 | Multiple rows visible |
| Timeline/Feed | 20 | 35 | Shows history |
| Line Chart | 12 | 20 | Smooth curves |
| Bar Chart | 8 | 15 | Meaningful comparison |
| Pie Chart | 5 | 8 | Clear distribution |

---

## By Project Size

| Project | Total Records | Master | Transactional | Events |
|---------|---------------|--------|---------------|--------|
| **Small (1-3 use cases)** | 150-300 | 50-100 | 50-150 | 50-100 |
| **Medium (4-8 use cases)** | 300-700 | 100-200 | 150-350 | 100-200 |
| **Large (9+ use cases)** | 700-1400 | 200-400 | 300-700 | 200-400 |

---

## Quick Decision Tree

```
1. What's your project size?
   → Small (1-3 UC) = 150-300 total records
   → Medium (4-8 UC) = 300-700 total records
   → Large (9+ UC) = 700-1400 total records

2. What entity pattern?
   → Master (People/Things/Places) = 8-15 each
   → Transactional = 15-30 each
   → Events = 20-35 each

3. What UI components?
   → Table = 8-15 visible rows
   → Dropdown = 10-15 options
   → Chart = 12+ data points
   → Timeline = 20-35 events
```

---

## Minimum Standards Summary

- **Master Data**: 8-15 per entity
- **Transactions**: 15-30 per entity
- **Events**: 20-35 per entity
- **Total**: 200+ for small projects
- **Statuses**: 3+ per entity
- **Edge Cases**: 10-20% of records
- **Time Span**: 12 months minimum

---

See `quality-standards.md` and `volume-requirements.md` for full details.
