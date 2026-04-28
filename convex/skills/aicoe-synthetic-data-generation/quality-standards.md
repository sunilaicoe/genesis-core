# Synthetic Data Quality Standards for Mockups

## Purpose

Universal quality standards for mockup-ready synthetic data across all industries and domains. These standards ensure data is rich, realistic, and adequate for professional UI demonstrations regardless of business context.

---

## MANDATORY Volume Minimums (By Entity Pattern)

### Pattern 1: Master/Reference Data

**What it is**: Core entities that change infrequently
**Examples across domains**:
- Healthcare: Patients, Doctors, Facilities, Treatments
- Finance: Accounts, Customers, Products, Portfolios
- Retail: Products, Customers, Stores, Suppliers
- Education: Students, Courses, Instructors, Departments
- Manufacturing: Equipment, Parts, Suppliers, Plants

**Volume Requirements**:
- **Small dropdowns/selects**: 8-12 records minimum
- **Large dropdowns/searchable lists**: 12-20 records minimum
- **Main data tables**: 15-25 records minimum

**Why**: Dropdowns need 10+ options to feel realistic, tables need 8-15 rows to look professional

---

### Pattern 2: Transactional/Activity Data

**What it is**: Events and actions that happen frequently
**Examples across domains**:
- Healthcare: Appointments, Treatments, Lab Results, Prescriptions
- Finance: Transactions, Trades, Payments, Transfers
- Retail: Orders, Purchases, Returns, Shipments
- Education: Enrollments, Assignments, Grades, Attendance
- Manufacturing: Work Orders, Quality Checks, Shipments, Inventory Moves

**Volume Requirements**:
- **Transaction tables**: 15-30 records minimum
- **Activity feeds**: 20-50 records minimum
- **History/audit logs**: 15-25 records minimum

**Why**: Activity feeds need volume to show patterns, transaction tables need substance to demonstrate filtering/sorting

---

### Pattern 3: Time-Series/Events

**What it is**: Timestamped events forming timelines or sequences
**Examples across domains**:
- Healthcare: Patient History, Treatment Timeline, Vital Signs
- Finance: Account Activity, Price History, Transaction Log
- Retail: Order Status Changes, Shipment Tracking, Customer Interactions
- Education: Student Progress, Assignment History, Grade Changes
- Manufacturing: Production Events, Quality Alerts, Equipment Status

**Volume Requirements**:
- **Timeline displays**: 20-35 records minimum
- **Event streams**: 25-50 records minimum
- **Notification lists**: 15-25 records minimum

**Why**: Charts need 12+ data points, timelines need depth to look active and meaningful

---

### Pattern 4: Hierarchical/Nested Data

**What it is**: Data with parent-child or category-subcategory relationships
**Examples across domains**:
- Healthcare: Department → Unit → Room, Disease → Condition → Symptom
- Finance: Portfolio → Account → Holdings, Product Category → Product → SKU
- Retail: Category → Subcategory → Products, Store → Department → Items
- Education: School → Department → Course → Section
- Manufacturing: Plant → Line → Station → Equipment

**Volume Requirements**:
- **Parent nodes**: 5-8 minimum
- **Child nodes per parent**: 3-6 minimum
- **Total tree nodes**: 20-40 minimum

**Why**: Trees need depth and breadth to demonstrate navigation, collapsing, and searching

---

## Universal Data Richness Requirements

### 1. Status/State Diversity (MANDATORY)

Every entity collection MUST include 3+ distinct states. Do not make all records the same status.

**Generic state examples** (adapt to your domain):
- Active, Inactive, Pending, Archived, Draft, Published, Deleted
- Open, In Progress, Completed, Cancelled, On Hold
- Approved, Rejected, Under Review, Needs Revision
- Available, Reserved, In Use, Maintenance, Retired

**Requirements**:
- ✅ Minimum 3 different statuses per entity collection
- ✅ Realistic distribution (not uniform - some statuses more common than others)
- ✅ Status-appropriate for domain context

**Example (Generic)**:
```json
{
  "entities": [
    {"id": 1, "status": "ACTIVE"},     // 70%
    {"id": 2, "status": "ACTIVE"},
    {"id": 3, "status": "ACTIVE"},
    {"id": 4, "status": "ACTIVE"},
    {"id": 5, "status": "INACTIVE"},   // 20%
    {"id": 6, "status": "INACTIVE"},
    {"id": 7, "status": "PENDING"}     // 10%
  ]
}
```

---

### 2. Edge Cases (10-20% of records)

Include realistic edge cases to test UI handling and demonstrate robustness.

**Required edge cases**:
- ✅ Very long text values (50+ characters for names/descriptions)
- ✅ Special characters (é, ñ, ö, ü, 中文, 日本語, emoji 🎯)
- ✅ Empty optional fields (realistic incompleteness - not all data is perfect)
- ✅ Boundary values (maximum/minimum numeric values for domain)
- ✅ Unusual but valid combinations

**Example edge cases** (domain-agnostic):
```json
{
  "edge_case_examples": [
    {
      "id": "EDGE_001",
      "name": "Entity with Extraordinarily Long Name to Test UI Truncation and Tooltip Rendering Across Multiple Display Contexts",
      "description": "Very detailed description..."
    },
    {
      "id": "EDGE_002",
      "name": "Société Générale d'Études & Développement 中文测试",
      "special_field": null
    },
    {
      "id": "EDGE_003",
      "name": "Entity with Max Value",
      "amount": 999999999.99
    }
  ]
}
```

---

### 3. Temporal Variety (All Timestamps)

Spread timestamps realistically across past, present, and future.

**Required temporal spread**:
- **Historical data**: 6-12 months in the past
- **Recent activity**: Last 7 days
- **Current state**: Today
- **Future items**: Next 30 days (for deadlines, scheduled events)

**Why**: All records created on same day looks fake. Real systems accumulate data over time.

**Example timeline distribution**:
```
12 months ago  ──────────────┐
6 months ago   ──────────────┼────────┐
3 months ago   ──────────────┼────────┼────────┐
1 month ago    ──────────────┼────────┼────────┼────────┐
Last week      ──────────────┼────────┼────────┼────────┼────┐
Today          ──────────────┼────────┼────────┼────────┼────┼──→
Next 30 days   ──────────────┼────────┼────────┼────────┼────┼──→
               10%            15%      20%      30%      15%  10%
```

---

### 4. Categorical Spread

Represent all available categories, not just a subset.

**Requirements**:
- ✅ All categorical values represented (not just 1-2 out of 10 possible)
- ✅ Realistic distributions (80/20, normal curve, or uniform as appropriate)
- ✅ Geographic diversity if location-based
- ✅ Type/category variety across records

**Anti-pattern** (DON'T DO THIS):
```json
// Only using 1 category out of 5 available
{"category": "Category A"},
{"category": "Category A"},
{"category": "Category A"}
```

**Good pattern**:
```json
{"category": "Category A"},  // 40%
{"category": "Category A"},
{"category": "Category B"},  // 30%
{"category": "Category B"},
{"category": "Category C"},  // 20%
{"category": "Category D"},  // 8%
{"category": "Category E"}   // 2%
```

---

### 5. Completeness Variety (90/10 Rule)

Not all records should be 100% complete. Real data has gaps.

**Requirements**:
- ✅ 90% of records: All required fields + most optional fields populated
- ✅ 10% of records: Only required fields populated (realistic incompleteness)

**Why**: Real-world data quality is never perfect. Some records have missing optional information.

---

## Pre-Save Quality Checklist (Universal)

Before saving `sample-data.json`, verify ALL checkboxes:

### Volume Compliance
- [ ] Master/reference entities: 8-15+ records each
- [ ] Transactional entities: 15-30+ records each
- [ ] Event/timeline entities: 20-35+ records each
- [ ] Hierarchical entities: 20-40 total nodes (5-8 parents with 3-6 children each)
- [ ] **Total across all entities: 200+ for small projects, 300-700 for medium**

### Richness Compliance
- [ ] Each entity collection has 3+ different states/statuses
- [ ] 10-20% of records include edge cases (long text, special chars, nulls, boundary values)
- [ ] Timestamps span past 12 months + next 3 months (not all same date)
- [ ] All categorical values represented (not just subset)
- [ ] Special characters present in 5%+ of text fields

### Realism Compliance
- [ ] Names/labels are realistic for domain (not "Entity1", "Record2", "Item3")
- [ ] Numeric values appropriate for domain (realistic ranges, not $1, $2, $3)
- [ ] Dates make logical sense (created_at < updated_at, start_date < end_date)
- [ ] Relationships are valid (all foreign keys reference existing IDs)
- [ ] Business logic honored (domain-specific rules followed)

### Mockup Readiness (UI-Centric)
- [ ] Tables will display 8-15+ visible rows
- [ ] Charts will have 12+ data points
- [ ] Dropdowns will have 10+ options
- [ ] Search/filter will demonstrate variety
- [ ] Timeline will show substantial activity history

**IF ANY CHECKBOX FAILS: Add more data before saving**

---

## Generic Anti-Patterns to Avoid

### ❌ Anti-Pattern 1: Too Few Records

```json
{
  "entities": [
    {"id": 1, "name": "Entity A"},
    {"id": 2, "name": "Entity B"}
  ]
}
```

**Problems**:
- Only 2 records (need 8-15 minimum)
- Table will look empty and unprofessional
- Mockup won't demonstrate functionality

**Fix**: Generate 8-15 records minimum for master data

---

### ❌ Anti-Pattern 2: Generic/Sequential Names

```json
{
  "customers": [
    {"id": 1, "name": "Company 1"},
    {"id": 2, "name": "Company 2"},
    {"id": 3, "name": "User 3"},
    {"id": 4, "name": "Product 4"}
  ]
}
```

**Problems**:
- Generic naming (Company 1, User 2)
- Sequential IDs (not realistic)
- No variety or realism

**Fix**: Use domain-appropriate realistic names

---

### ❌ Anti-Pattern 3: Single Status

```json
{
  "items": [
    {"id": 1, "status": "active"},
    {"id": 2, "status": "active"},
    {"id": 3, "status": "active"}
  ]
}
```

**Problems**:
- All same status (no variety)
- Can't demonstrate filtering
- Unrealistic

**Fix**: Use 3+ different statuses with realistic distribution

---

### ❌ Anti-Pattern 4: Identical Timestamps

```json
{
  "records": [
    {"id": 1, "created": "2025-01-01T00:00:00Z"},
    {"id": 2, "created": "2025-01-01T00:00:00Z"},
    {"id": 3, "created": "2025-01-01T00:00:00Z"}
  ]
}
```

**Problems**:
- All created same instant
- No temporal variety
- Timeline will be empty

**Fix**: Spread dates across 12 months + future

---

### ❌ Anti-Pattern 5: No Categorical Variety

```json
{
  "products": [
    {"id": 1, "type": "TypeA"},
    {"id": 2, "type": "TypeA"},
    {"id": 3, "type": "TypeA"}
  ]
}
```

**Problems**:
- Only one category used (out of multiple available)
- Can't demonstrate filtering by category
- Unrealistic

**Fix**: Represent all available categories

---

## Quality Standards Summary

**Minimum Volumes**:
- Master Data: 8-15 records
- Transactions: 15-30 records
- Events: 20-35 records
- Total: 200+ for small projects

**Mandatory Richness**:
- 3+ statuses per entity
- 10-20% edge cases
- Temporal spread (12 months)
- All categories represented
- 90/10 completeness rule

**Realism Requirements**:
- Realistic names (domain-appropriate)
- Realistic values (not sequential $1, $2, $3)
- Valid relationships (FKs reference existing records)
- Logical dates (start < end, created < updated)

**Mockup Readiness**:
- Tables: 8-15+ rows
- Dropdowns: 10+ options
- Charts: 12+ data points
- Timelines: 20-35 events

**Before saving, verify ALL checkboxes in Pre-Save Quality Checklist above**
