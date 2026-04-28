# PRD Extraction Example

## Purpose

This file demonstrates the complete extraction process from use cases and data structures to PRD components. Use this as a reference when performing your own extractions.

---

## Example: Banking Account Management System

### Input 1: Use Case

```xml
<use_case>
  <use_case_id>UC001</use_case_id>
  <title>View Account Balance and Transactions</title>
  <actors>
    <primary_actor>Retail Banking Customer</primary_actor>
    <secondary_actors>
      <actor>Customer Service Representative</actor>
    </secondary_actors>
  </actors>
  <goal>Allow customers to view their account balance and recent transactions securely</goal>
  <preconditions>Customer is authenticated</preconditions>
  <main_flow>
    <step number="1">Customer accesses account dashboard</step>
    <step number="2">System displays account summary and recent transactions</step>
    <step number="3">Customer selects specific account for details</step>
    <step number="4">System shows full transaction history</step>
  </main_flow>
  <postconditions>Customer has viewed account information successfully</postconditions>
</use_case>
```

### Input 2: Data Structure

```json
{
  "entity_id": "customer_account",
  "fields": [
    "account_id",
    "account_number",
    "account_type",
    "balance",
    "currency",
    "status",
    "created_date"
  ],
  "relationships": [
    {
      "type": "ONE_TO_MANY",
      "related_entity": "transactions",
      "relationship_name": "account_transactions"
    }
  ]
}
```

---

## Extraction Process

### Step 1: Actor → Persona

**From Use Case**:
- Primary Actor: "Retail Banking Customer"
- Secondary Actor: "Customer Service Representative"

**To PRD**:

```xml
<UserPersonas>
  <Persona id="P001" name="Retail Banking Customer">
    <Demographics>Individual consumers, 25-55 years old, comfortable with digital banking</Demographics>
    <Goal>Complete banking tasks quickly and securely through intuitive interfaces</Goal>
    <PainPoint>Complex navigation and unclear status indicators in current systems</PainPoint>
    <TechComfort>Moderate to high - uses mobile and web regularly</TechComfort>
    <DeviceUsage>Mobile-first (70% mobile, 30% desktop)</DeviceUsage>
    <ContextOfUse>On-the-go banking, evening account reviews from home</ContextOfUse>
  </Persona>

  <Persona id="P002" name="Customer Service Representative">
    <Demographics>Bank employees, 25-45 years old, high system usage</Demographics>
    <Goal>Efficiently assist customers and resolve issues with comprehensive information access</Goal>
    <PainPoint>Multiple systems to access customer information, slow lookups</PainPoint>
    <TechComfort>High - professional system users, desktop-focused</TechComfort>
    <DeviceUsage>Desktop-primary, occasional tablet use</DeviceUsage>
    <ContextOfUse>During work hours, multitasking across systems</ContextOfUse>
  </Persona>
</UserPersonas>
```

**Extraction Rules Applied**:
- Primary actor → Primary persona (P001)
- Secondary actor → Secondary persona (P002)
- Actor characteristics inferred from role (banking customer = moderate tech, mobile-first)
- Demographics expanded from role context
- Goals derived from use case goal
- Pain points inferred from common domain issues

---

### Step 2: Workflow → User Journey

**From Use Case Main Flow**:
1. Customer accesses account dashboard
2. System displays account summary and recent transactions
3. Customer selects specific account for details
4. System shows full transaction history

**To PRD**:

```xml
<UserJourneys>
  <Journey persona="P001" usecase="UC001">
    <Stage name="Access" description="Customer logs in and navigates to dashboard">
      <Actions>Enter credentials, authenticate, navigate to dashboard</Actions>
      <Touchpoints>Login page, authentication system, dashboard interface</Touchpoints>
      <Emotions>Confident if familiar, anxious if first-time user</Emotions>
      <PainPoints>Slow loading, unclear navigation</PainPoints>
      <Opportunities>Clear visual hierarchy, fast load times, welcome message</Opportunities>
    </Stage>

    <Stage name="Review" description="Customer views account information">
      <Actions>Scan account balances, review recent transactions</Actions>
      <Touchpoints>Dashboard widgets, transaction list</Touchpoints>
      <Emotions>Satisfied when information is clear and accessible</Emotions>
      <PainPoints>Information overload, unclear status indicators</PainPoints>
      <Opportunities>Clean layout, progressive disclosure, visual grouping</Opportunities>
    </Stage>

    <Stage name="Drill Down" description="Customer selects specific account">
      <Actions>Click account card, view full details</Actions>
      <Touchpoints>Account selection, detail page</Touchpoints>
      <Emotions>Focused, seeking specific information</Emotions>
      <PainPoints>Too many clicks to get to details, slow transitions</PainPoints>
      <Opportunities>Quick access, smooth transitions, contextual actions</Opportunities>
    </Stage>

    <Stage name="Explore History" description="Customer reviews transaction history">
      <Actions>Scroll through transactions, filter by date or type</Actions>
      <Touchpoints>Transaction table, filter controls, pagination</Touchpoints>
      <Emotions>Analytical, checking specific transactions</Emotions>
      <PainPoints>Difficult filtering, can't find specific transactions</PainPoints>
      <Opportunities>Powerful search/filter, export options, clear categorization</Opportunities>
    </Stage>
  </Journey>
</UserJourneys>
```

**Extraction Rules Applied**:
- Each main flow step → Journey stage
- Stage names derived from user action type (Access, Review, Drill Down, Explore)
- Actions expanded from step description
- Touchpoints identified from system components
- Emotions inferred from user context
- Pain points from common domain issues
- Opportunities from design best practices

---

### Step 3: Data Entity → UI Component

**From Data Structure**:
- Entity: "customer_account"
- Fields: account_id, account_number, account_type, balance, currency, status, created_date
- Relationship: ONE_TO_MANY → transactions

**To PRD**:

```xml
<UIComponent name="AccountSummaryCard">
  <Description>Displays customer account information in clean card format</Description>
  <Location>Dashboard main area, responsive grid layout</Location>
  <KeyElements>
    <Element>Account Type Label (H3 heading, 20px) - "Checking Account"</Element>
    <Element>Account Number (Small text, 14px, secondary color) - "****1234"</Element>
    <Element>Balance (Large text, 32px, primary color) - "$12,450.67"</Element>
    <Element>Status Badge (Colored indicator) - "ACTIVE" (green)</Element>
    <Element>Last Updated (Caption, 12px) - "Updated 2 hours ago"</Element>
    <Element>View Details Button (Secondary button) - "View Transactions"</Element>
  </KeyElements>
  <InteractionBehavior>
    <Trigger event="click" target="View Details Button" response="Navigates to transaction history page"/>
    <Trigger event="hover" target="Card" response="Subtle elevation change (light shadow)"/>
  </InteractionBehavior>
  <ResponsiveBehavior>
    <Breakpoint size="mobile" behavior="Full width, stacked layout"/>
    <Breakpoint size="tablet" behavior="Half width, 2 columns"/>
    <Breakpoint size="desktop" behavior="Third width, 3 columns"/>
  </ResponsiveBehavior>
  <AccessibilityFeatures>
    ARIA label="Account Summary for {account_type}", keyboard navigable, focus visible on white background
  </AccessibilityFeatures>
</UIComponent>
```

**From Relationship** (ONE_TO_MANY → transactions):

```xml
<UIComponent name="TransactionHistoryTable">
  <Description>Displays paginated list of account transactions with filtering</Description>
  <Location>Transaction detail page, full width main content area</Location>
  <KeyElements>
    <Element>Table Headers (sortable) - Date, Description, Amount, Status</Element>
    <Element>Data Rows (alternating white/light gray) - Transaction details</Element>
    <Element>Pagination (bottom, centered) - Page navigation</Element>
    <Element>Filter Controls (top) - Date range, transaction type, amount range</Element>
    <Element>Export Button (top right) - "Export CSV"</Element>
  </KeyElements>
  <InteractionBehavior>
    <Trigger event="click" target="Column Header" response="Sort by column ascending/descending"/>
    <Trigger event="click" target="Row" response="Expand row to show transaction details"/>
    <Trigger event="change" target="Filter" response="Filter table in real-time"/>
  </InteractionBehavior>
  <ResponsiveBehavior>
    <Breakpoint size="mobile" behavior="Horizontal scroll with sticky first column, simplified view"/>
    <Breakpoint size="desktop" behavior="Full table display with all columns"/>
  </ResponsiveBehavior>
  <AccessibilityFeatures>
    ARIA table semantics, keyboard navigation, focus visible, screen reader announcements
  </AccessibilityFeatures>
</UIComponent>
```

**Extraction Rules Applied**:
- Master entity (customer_account) → Profile/Summary Card
- Transactional relationship (account → transactions) → Data Table
- Entity fields → UI component key elements
- Field types determine display format (balance → large formatted number, status → colored badge)
- Relationships determine navigation (ONE_TO_MANY → "View Details" link)

---

## Field-Level Mapping Example

| Data Field | Field Type | Display Element | Input Element (if editable) | Styling |
|------------|-----------|-----------------|---------------------------|---------|
| account_id | ID | Read-only text (small, secondary) | N/A (auto-generated) | Font: 12px, Color: #6B7280 |
| account_number | String | Masked display (****1234) | N/A (immutable) | Font: 14px, Color: #4B5563 |
| account_type | Enum | H3 heading (20px) | Dropdown (if changeable) | Font: 20px, Weight: 600 |
| balance | Currency | Large formatted number ($12,450.67) | N/A (calculated) | Font: 32px, Weight: 600, Right-aligned |
| currency | String | Small label after balance (USD) | N/A (fixed) | Font: 14px, Color: #6B7280 |
| status | Enum | Colored badge (ACTIVE/INACTIVE) | Toggle or dropdown | Badge: Green (#059669) or Red (#DC2626) |
| created_date | Date | Formatted date (Jan 15, 2024) | N/A (immutable) | Font: 12px, Color: #6B7280 |

---

## Complete Mapping Summary

### From Use Case UC001:

| UC Element | PRD Section | Result |
|------------|-------------|--------|
| Primary Actor | UserPersonas | P001: Retail Banking Customer |
| Secondary Actor | UserPersonas | P002: Customer Service Representative |
| Main Flow (4 steps) | UserJourneys | 4 journey stages (Access, Review, Drill Down, Explore) |
| Goal | Goals | "Enable secure, intuitive account access" |
| Postcondition | AcceptanceCriteria | "Customer can view account info in <3 seconds" |

### From Data Structure (customer_account):

| Data Element | PRD Section | Result |
|--------------|-------------|--------|
| customer_account entity | UserInterface | AccountSummaryCard component |
| 7 entity fields | UIComponent KeyElements | 7 display elements with typography/styling |
| ONE_TO_MANY relationship | UserInterface + InformationArchitecture | TransactionHistoryTable + navigation flow |
| status field | UIComponent | Colored status badge with light theme colors |

---

## Key Takeaways

1. **Actors are NOT personas** - Expand actors into full personas with demographics, goals, pain points
2. **Workflow steps are NOT journey stages** - Transform steps into emotional journey with opportunities
3. **Data entities are NOT components** - Map entities to appropriate UI patterns (cards, tables, etc.)
4. **Fields determine presentation** - Field types dictate UI element choice and styling
5. **Relationships drive navigation** - Entity relationships become user flows and navigation patterns
6. **Light theme throughout** - All color choices use light theme palette from design-system.md
7. **Lucide icons** - All interactive elements use Lucide icon names (search, menu, check, etc.)
8. **Accessibility required** - Every component includes ARIA labels, keyboard support, focus states

---

## Related Files

- **design-system.md** - Apply standard design to all extracted components
- **reference/mapping-tables.md** - Quick lookup for common mappings
- **patterns.md** - See complete pattern examples
- **prd-structure.md** - Understand complete PRD structure
