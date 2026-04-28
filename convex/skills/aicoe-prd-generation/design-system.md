# PRD Design System Standards

## Purpose

This file contains all **readonly** design system templates that must be included in every PRD without modification. These standards enforce minimalistic design principles and light theme-only interfaces across all projects.

**CRITICAL**: These sections are **non-editable** and should be included as-is in PRDs to ensure consistency.

---

## Light Theme Enforcement (READONLY)

### Core Philosophy

**No dark mode support** - All interfaces must use light backgrounds
- System dark mode preferences must be ignored
- Consistent visual experience across all users and devices
- All design decisions optimized for light theme only

---

## Color Palette (READONLY - NEVER MODIFY)

```xml
<ColorPalette readonly="true">
  <!-- Light Theme Backgrounds - NEVER USE DARK COLORS -->
  <Color name="Background-Primary" hex="#FFFFFF" usage="Main content areas, cards, modals"/>
  <Color name="Background-Secondary" hex="#F9FAFB" usage="Page backgrounds"/>
  <Color name="Background-Tertiary" hex="#F3F4F6" usage="Disabled states"/>

  <!-- Light Theme Text - ALWAYS DARK ON LIGHT -->
  <Color name="Text-Primary" hex="#111827" usage="Headlines, primary content"/>
  <Color name="Text-Secondary" hex="#4B5563" usage="Supporting text"/>
  <Color name="Text-Tertiary" hex="#6B7280" usage="Captions, metadata"/>

  <!-- Interactive Colors -->
  <Color name="Primary" hex="#2563EB" usage="Primary actions, links"/>
  <Color name="Primary-Hover" hex="#1D4ED8" usage="Primary hover state"/>

  <!-- Utility Colors -->
  <Color name="Border" hex="#E5E7EB" usage="Borders, dividers"/>
  <Color name="Error" hex="#DC2626" usage="Error states"/>
  <Color name="Success" hex="#059669" usage="Success states"/>
  <Color name="Warning" hex="#D97706" usage="Warning states"/>

  <!-- Theme Rules -->
  <ThemeRules>
    <Rule>All backgrounds must be light colors</Rule>
    <Rule>All text must be dark for contrast</Rule>
    <Rule>No dark theme variables allowed</Rule>
    <Rule>Contrast ratios tested for light theme only</Rule>
  </ThemeRules>
</ColorPalette>
```

---

## Typography System (READONLY)

```xml
<Typography readonly="true">
  <FontFamily primary="Inter" fallback="system-ui, -apple-system, sans-serif"/>
  <FontSizes>
    <Size name="H1" pixels="32" weight="600" lineHeight="1.2" usage="Page titles only"/>
    <Size name="H2" pixels="24" weight="600" lineHeight="1.3" usage="Section headers"/>
    <Size name="H3" pixels="20" weight="600" lineHeight="1.4" usage="Subsection headers"/>
    <Size name="Body" pixels="16" weight="400" lineHeight="1.5" usage="All body text"/>
    <Size name="Small" pixels="14" weight="400" lineHeight="1.5" usage="Supporting text"/>
    <Size name="Caption" pixels="12" weight="400" lineHeight="1.4" usage="Labels, metadata"/>
  </FontSizes>
  <Principles>
    <Principle>Maximum 2 font weights (400, 600)</Principle>
    <Principle>Consistent line heights for readability</Principle>
    <Principle>No decorative fonts</Principle>
  </Principles>
</Typography>
```

---

## Spacing System (READONLY)

```xml
<SpacingSystem readonly="true">
  <BaseUnit>8px</BaseUnit>
  <Spacing>
    <Space size="xs">8px</Space>
    <Space size="sm">16px</Space>
    <Space size="md">24px</Space>
    <Space size="lg">40px</Space>
    <Space size="xl">64px</Space>
    <Space size="2xl">96px</Space>
  </Spacing>
  <Principles>
    <Principle>Generous padding around content blocks</Principle>
    <Principle>Minimum 40px between major sections</Principle>
    <Principle>White space equals content importance</Principle>
    <Principle>Consistent vertical rhythm using base unit</Principle>
  </Principles>
</SpacingSystem>
```

---

## Component Library (READONLY)

### Button Component

```xml
<Component name="Button">
  <States>Default, hover, focus, disabled</States>
  <Variants>Primary (filled), Secondary (outline), Text-only</Variants>
  <LightThemeSpecification>
    <Primary background="#2563EB" text="#FFFFFF" border="none"/>
    <Secondary background="#FFFFFF" text="#2563EB" border="#2563EB"/>
    <TextOnly background="transparent" text="#2563EB" border="none"/>
    <Disabled background="#F3F4F6" text="#9CA3AF" border="#E5E7EB"/>
  </LightThemeSpecification>
  <Principles>
    <Principle>No shadows, gradients, or decorative elements</Principle>
    <Principle>Light backgrounds only</Principle>
    <Principle>Consistent padding: 12px horizontal, 8px vertical</Principle>
  </Principles>
</Component>
```

### Card Component

```xml
<Component name="Card">
  <States>Default, hover (if interactive)</States>
  <LightThemeSpecification>
    <Background>#FFFFFF</Background>
    <Border>#E5E7EB</Border>
    <TextPrimary>#111827</TextPrimary>
    <TextSecondary>#4B5563</TextSecondary>
  </LightThemeSpecification>
  <Principles>
    <Principle>Always white background</Principle>
    <Principle>Light gray borders only</Principle>
    <Principle>Dark text for contrast</Principle>
    <Principle>Generous internal padding (24px)</Principle>
  </Principles>
</Component>
```

### Input Component

```xml
<Component name="Input">
  <States>Default, focus, error, disabled</States>
  <Variants>Text, Search, Select</Variants>
  <LightThemeSpecification>
    <Background>#FFFFFF</Background>
    <Border>#E5E7EB</Border>
    <FocusBorder>#2563EB</FocusBorder>
    <Text>#111827</Text>
    <Placeholder>#6B7280</Placeholder>
    <ErrorBorder>#DC2626</ErrorBorder>
  </LightThemeSpecification>
  <Principles>
    <Principle>White background for all inputs</Principle>
    <Principle>Clear dark labels above inputs</Principle>
    <Principle>Light gray borders with colored focus states</Principle>
    <Principle>No dark mode support</Principle>
  </Principles>
</Component>
```

---

## Icon System (READONLY)

**Required: Lucide Icons Only**

```xml
<IconSystem readonly="true">
  <RequiredLibrary>Lucide Icons - https://lucide.dev/</RequiredLibrary>
  <CDN>https://unpkg.com/lucide@latest/dist/umd/lucide.js</CDN>
  <Specifications>
    <IconSizing>16px, 20px, 24px standard sizes</IconSizing>
    <IconColors>Use CSS variables: var(--text-primary), var(--text-secondary), var(--primary-color)</IconColors>
    <IconUsage>Functional icons only - search, navigation, status, actions</IconUsage>
    <NoCustomIcons>No custom SVGs or other icon libraries</NoCustomIcons>
  </Specifications>
  <StandardIcons>
    <Icon name="Search" lucideName="search"/>
    <Icon name="Menu" lucideName="menu"/>
    <Icon name="X" lucideName="x"/>
    <Icon name="ChevronDown" lucideName="chevron-down"/>
    <Icon name="Check" lucideName="check"/>
    <Icon name="AlertCircle" lucideName="alert-circle"/>
    <Icon name="Plus" lucideName="plus"/>
    <Icon name="Edit" lucideName="edit-2"/>
    <Icon name="Trash" lucideName="trash-2"/>
  </StandardIcons>
</IconSystem>
```

---

## Accessibility Standards (READONLY)

**WCAG 2.1 Compliance**

```xml
<AccessibilityRequirements>
  <ComplianceLevel>WCAG 2.1 AA/AAA</ComplianceLevel>
  <LightThemeAccessibility readonly="true">
    <ContrastRequirements>
      <Requirement level="AAA" ratio="7:1" description="Text-Primary on Background-Primary"/>
      <Requirement level="AA" ratio="4.5:1" description="Text-Secondary on Background-Primary"/>
      <Requirement level="AA" ratio="3:1" description="Primary color on Background-Primary"/>
    </ContrastRequirements>
    <Rules>
      <Rule>All contrast ratios calculated for light backgrounds</Rule>
      <Rule>Focus indicators visible on white backgrounds</Rule>
      <Rule>Color-coding works with light theme palette</Rule>
    </Rules>
  </LightThemeAccessibility>
  <KeyboardNavigation>
    <FocusColor>#2563EB</FocusColor>
    <FocusWidth>2px solid outline</FocusWidth>
    <FocusBackground>Maintain white background with colored outline</FocusBackground>
  </KeyboardNavigation>
</AccessibilityRequirements>
```

---

## Responsive Breakpoints (READONLY)

```xml
<Breakpoints readonly="true">
  <Breakpoint name="Mobile" minWidth="320px" maxWidth="767px"/>
  <Breakpoint name="Tablet" minWidth="768px" maxWidth="1023px"/>
  <Breakpoint name="Desktop" minWidth="1024px" maxWidth="1440px"/>
  <Breakpoint name="Wide" minWidth="1441px"/>
</Breakpoints>

<ResponsivePrinciples>
  <Principle>Mobile-first approach</Principle>
  <Principle>Maintain generous spacing across breakpoints</Principle>
  <Principle>Single-column layouts on mobile</Principle>
  <Principle>No horizontal scrolling</Principle>
  <Principle>Consistent touch targets (44px minimum)</Principle>
  <Principle>Light theme consistency across all device sizes</Principle>
</ResponsivePrinciples>
```

---

## Usage Guidelines

### When Including in PRDs

1. **Copy entire sections** from this file into PRD's `<DesignSystem>` section
2. **DO NOT MODIFY** any values - these are standardized across all projects
3. **Preserve readonly="true" attributes** to signal these are template defaults
4. **Include all sections** - don't cherry-pick individual components

### What Makes These "Readonly"

- **Universal standards** that work across all industries and use cases
- **Tested accessibility** - contrast ratios verified for WCAG 2.1 compliance
- **Consistent UX** - users experience same interaction patterns across applications
- **Light theme enforcement** - no dark mode complexity or maintenance burden
- **Production-ready** - these values are ready for implementation

### Customization (What CAN Be Changed)

While these design system standards are readonly, PRDs can customize:
- **Brand colors** (logo, accent colors) - but must maintain light theme
- **Content strategy** (tone, messaging, microcopy)
- **Component combinations** (how components are arranged)
- **Feature-specific UI** (domain-specific interfaces)

What **CANNOT** be changed:
- Core color palette (backgrounds, text, borders)
- Typography system (Inter font, size scale, weights)
- Spacing system (8px base unit, scale ratio)
- Component specifications (Button, Card, Input states and variants)
- Icon library (Lucide icons only)
- Accessibility standards (WCAG 2.1 requirements)
- Breakpoints (responsive design standards)

---

## Verification Checklist

Before finalizing any PRD, verify:

- [ ] All readonly sections included without modification
- [ ] No dark mode references or theme switching
- [ ] Color palette uses only specified hex codes
- [ ] Typography uses Inter font family
- [ ] Spacing uses 8px base unit system
- [ ] Components follow light theme specifications
- [ ] Lucide icons specified throughout
- [ ] WCAG 2.1 compliance maintained
- [ ] Responsive breakpoints preserved
- [ ] All `readonly="true"` attributes present
