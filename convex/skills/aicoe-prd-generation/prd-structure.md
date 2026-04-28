# PRD Structure & Components Guide

## Purpose

This file defines the complete PRD XML structure with all required sections, showing what to include and how sections relate to each other. Use this as a reference when generating comprehensive PRDs.

---

## Complete PRD Structure

```xml
<PRD>
  <!-- CORE PROJECT INFORMATION -->
  <Overview>[Business context and objectives]</Overview>
  <Goals>
    <Goal>[Measurable goal]</Goal>
  </Goals>
  <SuccessMetrics>
    <Metric name="" description="" target=""/>
  </SuccessMetrics>
  <Stakeholders>
    <Stakeholder role="" name="" contact=""/>
  </Stakeholders>

  <!-- USER RESEARCH & PERSONAS -->
  <UserPersonas>
    <Persona id="" name="">
      <Demographics></Demographics>
      <Goal></Goal>
      <PainPoint></PainPoint>
      <TechComfort></TechComfort>
      <DeviceUsage></DeviceUsage>
      <ContextOfUse></ContextOfUse>
    </Persona>
  </UserPersonas>

  <!-- USER JOURNEY MAPPING -->
  <UserJourneys>
    <Journey persona="" usecase="">
      <Stage name="" description="">
        <Actions></Actions>
        <Touchpoints></Touchpoints>
        <Emotions></Emotions>
        <PainPoints></PainPoints>
        <Opportunities></Opportunities>
      </Stage>
    </Journey>
  </UserJourneys>

  <!-- FUNCTIONAL REQUIREMENTS -->
  <UseCases>
    <UseCase id="" name="">
      <Description></Description>
      <PrimaryActor></PrimaryActor>
      <Preconditions></Preconditions>
      <Steps>
        <Step></Step>
      </Steps>
      <Postconditions></Postconditions>
      <AlternativeFlows></AlternativeFlows>
    </UseCase>
  </UseCases>

  <!-- UI/UX DESIGN SPECIFICATIONS -->
  <DesignSystem>
    <DesignPhilosophy readonly="true">
      <!-- Template defaults - DO NOT EDIT -->
      <!-- See design-system.md for complete specifications -->
    </DesignPhilosophy>
    <BrandIdentity>
      <ColorPalette readonly="true">
        <!-- Light theme colors - DO NOT EDIT -->
        <!-- See design-system.md for complete palette -->
      </ColorPalette>
      <Typography readonly="true">
        <!-- Font system - DO NOT EDIT -->
        <!-- See design-system.md for typography system -->
      </Typography>
    </BrandIdentity>
    <SpacingSystem readonly="true">
      <!-- Spacing scale - DO NOT EDIT -->
      <!-- See design-system.md for spacing system -->
    </SpacingSystem>
    <ComponentLibrary readonly="true">
      <!-- Component specs - DO NOT EDIT -->
      <!-- See design-system.md for all components -->
    </ComponentLibrary>
  </DesignSystem>

  <!-- INFORMATION ARCHITECTURE -->
  <InformationArchitecture>
    <SiteMap></SiteMap>
    <UserFlows></UserFlows>
  </InformationArchitecture>

  <!-- DETAILED UI SPECIFICATIONS -->
  <UserInterface>
    <UIComponent name="">
      <Description></Description>
      <Location></Location>
      <KeyElements></KeyElements>
      <InteractionBehavior></InteractionBehavior>
      <ResponsiveBehavior></ResponsiveBehavior>
      <AccessibilityFeatures></AccessibilityFeatures>
    </UIComponent>
  </UserInterface>

  <!-- RESPONSIVE DESIGN -->
  <ResponsiveDesign>
    <Breakpoints readonly="true"></Breakpoints>
    <AdaptiveBehaviors></AdaptiveBehaviors>
  </ResponsiveDesign>

  <!-- INTERACTION DESIGN -->
  <InteractionSpecifications>
    <MicroInteractions></MicroInteractions>
    <StateManagement></StateManagement>
    <ErrorHandling></ErrorHandling>
  </InteractionSpecifications>

  <!-- ACCESSIBILITY REQUIREMENTS -->
  <AccessibilityRequirements>
    <ComplianceLevel>WCAG 2.1 AA/AAA</ComplianceLevel>
    <Requirements></Requirements>
    <KeyboardNavigation></KeyboardNavigation>
    <ScreenReaderSupport></ScreenReaderSupport>
  </AccessibilityRequirements>

  <!-- SAMPLE DATA & CONTENT -->
  <SampleData>
    <!-- Reference from synthetic data -->
  </SampleData>

  <!-- TESTING & VALIDATION -->
  <AcceptanceCriteria></AcceptanceCriteria>
  <UsabilityTesting></UsabilityTesting>
</PRD>
```

---

## Section Categories

### Core Business Sections (Required)
- **Overview** - Business context, scope, high-level objectives
- **Goals** - Specific measurable goals (3-5 recommended)
- **SuccessMetrics** - How success will be measured
- **Stakeholders** - Key stakeholders and their roles

### User Research Sections (Required)
- **UserPersonas** - Extracted from use case actors
- **UserJourneys** - Mapped from use case workflows
- **UseCases** - Reference existing use cases or include inline

### Design System Sections (Readonly Templates)
- **DesignPhilosophy** - Minimalistic principles, light theme enforcement
- **ColorPalette** - Light theme colors only
- **Typography** - Inter font system
- **SpacingSystem** - 8px base unit scale
- **ComponentLibrary** - Button, Card, Input specifications
- **IconSystem** - Lucide icons requirement
- **Breakpoints** - Standard responsive breakpoints

**CRITICAL**: All design system sections are readonly. See `design-system.md` for complete specifications.

### UI/UX Sections (Custom per Project)
- **InformationArchitecture** - Site map, user flows
- **UserInterface** - UI component specifications
- **ResponsiveDesign** - Adaptive behaviors across breakpoints
- **InteractionSpecifications** - Micro-interactions, states, error handling

### Accessibility & Testing Sections (Required)
- **AccessibilityRequirements** - WCAG 2.1 compliance specifications
- **SampleData** - Reference to synthetic data
- **AcceptanceCriteria** - Specific acceptance criteria
- **UsabilityTesting** - Test scenarios and success metrics

---

## Readonly Sections Reference

**CRITICAL**: These sections contain non-editable template defaults:

| Section | Content | Source File |
|---------|---------|-------------|
| `<DesignPhilosophy readonly="true">` | Minimalistic principles, light theme enforcement | design-system.md |
| `<ColorPalette readonly="true">` | Light theme colors only (white backgrounds, dark text) | design-system.md |
| `<Typography readonly="true">` | Inter font system with 6 sizes | design-system.md |
| `<SpacingSystem readonly="true">` | 8px base unit spacing scale | design-system.md |
| `<ComponentLibrary readonly="true">` | Button, Card, Input specifications | design-system.md |
| `<IconSystem readonly="true">` | Lucide icons requirement | design-system.md |
| `<Breakpoints readonly="true">` | Standard responsive breakpoints | design-system.md |
| `<LightThemeEnforcement readonly="true">` | No dark mode rules | design-system.md |
| `<AccessibilityStandards readonly="true">` | WCAG 2.1 requirements | design-system.md |

**DO NOT MODIFY** readonly sections - use as-is for consistency and light theme enforcement.

---

## Section Count Guidelines

### Simple PRD (1-10 Sections)
**Total sections**: 5-10
**Typical includes**:
- Core: Overview, Goals, Stakeholders (3)
- Users: 1-2 Personas, 1-2 Journeys (2-4)
- Design: Readonly templates (1 combined section)
- UI: 2-5 UI Components (1 section)
- Testing: Acceptance Criteria (1)

**Generation strategy**: Direct generation, all at once

### Medium PRD (11-15 Sections)
**Total sections**: 11-15
**Typical includes**:
- Core: Overview, Goals, Metrics, Stakeholders (4)
- Users: 2-3 Personas, 2-3 Journeys, Use Cases (3)
- Design: Readonly templates (multiple sections)
- Architecture: Site Map, User Flows (2)
- UI: 5-8 UI Components (1-2 sections)
- Testing: Acceptance Criteria, Usability Tests (2)

**Generation strategy**: Consider two-phase approach or category batching

### Comprehensive PRD (16-20+ Sections)
**Total sections**: 16-20+
**Typical includes**:
- Core: All core sections (4)
- Users: 3+ Personas, 4+ Journeys, Use Cases (3+)
- Design: All readonly template sections separately (6-8)
- Architecture: Detailed site maps, flows (2-3)
- UI: 10+ UI Components (2-3 sections)
- Responsive: Detailed adaptive behaviors (1-2)
- Interactions: Micro-interactions, states, errors (2-3)
- Testing: Comprehensive testing sections (2-3)

**Generation strategy**: Two-phase workflow (planning + incremental generation)

---

## Section Dependencies

### Extraction from Use Cases
| Use Case Element | Maps To PRD Section |
|------------------|---------------------|
| Primary Actor | User Persona (primary) |
| Secondary Actors | User Personas (secondary/tertiary) |
| Main Flow Steps | User Journey Stages |
| Business Rules | Functional Requirements |
| Success Conditions | Success Metrics |
| Notes | Goals, Value Propositions |

### Extraction from Data Structures
| Data Element | Maps To PRD Section |
|--------------|---------------------|
| Master Entity | UI Component (Profile/Detail Card) |
| Transactional Entity | UI Component (Data Table) |
| Entity Fields | UI Component Key Elements |
| Relationships | Information Architecture (User Flows) |
| Data Constraints | Functional Requirements (Validation) |

See `reference/mapping-tables.md` for complete mapping guidelines.

---

## Quality Checklist

Before finalizing PRD, verify all required sections present:

### Core Sections
- [ ] Overview with business context
- [ ] Goals defined (3-5 goals)
- [ ] Success metrics specified
- [ ] Stakeholders identified

### User Research
- [ ] User personas created (from UC actors)
- [ ] User journeys mapped (from UC workflows)
- [ ] Use cases referenced or included

### Design System
- [ ] All readonly sections included without modification
- [ ] No dark mode references or theme switching
- [ ] Design system references `design-system.md`

### UI/UX
- [ ] Information architecture (site map, flows)
- [ ] UI components specified
- [ ] Responsive behaviors defined
- [ ] Interaction specifications documented

### Accessibility & Testing
- [ ] WCAG 2.1 compliance specified
- [ ] Accessibility features documented
- [ ] Acceptance criteria defined
- [ ] Sample data referenced

See `quality-standards.md` for complete validation checklist.

---

## Usage Guidelines

### When to Use This File
- **Planning phase** - Determine which sections needed for your PRD
- **Section count estimation** - Calculate total sections for two-phase decision
- **Structure validation** - Ensure all required sections present
- **Quick reference** - Look up section names and purposes

### Related Files
- **design-system.md** - Complete readonly template specifications
- **template.md** - Full PRD template with all XML
- **quality-standards.md** - Validation checklist
- **reference/mapping-tables.md** - UC/Data to PRD mappings
- **patterns.md** - Common application pattern examples
