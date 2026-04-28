# AICOE Design System Guide

## Purpose

Comprehensive design system reference for creating consistent, professional, accessible HTML mockups. All mockups must follow the AICOE design system with light theme enforcement and WCAG 2.1 AA accessibility standards.

**For mockup generation**: See `SKILL.md`
**For JavaScript patterns**: See `javascript-patterns.md`
**For CSS file**: See `design-system.css`

---

## Design Tokens Reference

### Colors

**Primary Colors**:
```css
--primary: #2563EB          /* Blue - Primary actions, links */
--primary-hover: #1D4ED8    /* Blue dark - Hover states */
--primary-light: #DBEAFE    /* Blue light - Backgrounds */
--primary-dark: #1E40AF     /* Blue darker - Active states */
```

**Accent Colors**:
```css
--accent: #475569           /* Slate - Secondary elements */
--accent-hover: #334155     /* Slate dark - Hover states */
--accent-light: #F1F5F9     /* Slate light - Backgrounds */
--accent-dark: #1E293B      /* Slate darker - Text */
```

**Status Colors**:
```css
--success: #059669          /* Green - Success states */
--success-bg: #ECFDF5       /* Green light - Success backgrounds */
--error: #DC2626            /* Red - Error states */
--error-bg: #FEF2F2         /* Red light - Error backgrounds */
--warning: #D97706          /* Orange - Warning states */
--warning-bg: #FFFBEB       /* Orange light - Warning backgrounds */
--info: #0891B2             /* Cyan - Info states */
--info-bg: #CFFAFE          /* Cyan light - Info backgrounds */
```

**Neutrals**:
```css
--text-primary: #111827     /* Dark gray - Primary text */
--text-secondary: #4B5563   /* Medium gray - Secondary text */
--text-tertiary: #9CA3AF    /* Light gray - Tertiary text */
--bg-primary: #FFFFFF       /* White - Primary background */
--bg-secondary: #F9FAFB     /* Very light gray - Secondary background */
--bg-tertiary: #F3F4F6      /* Light gray - Tertiary background */
--border: #E5E7EB           /* Light gray - Borders */
--border-hover: #D1D5DB     /* Medium gray - Border hover */
```

---

### Typography

**Font Family**:
```css
--font-primary: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif
```

**Font Sizes**:
```css
--font-h1: clamp(24px, 2.5vw, 30px)    /* Headings level 1 */
--font-h2: clamp(20px, 2vw, 24px)      /* Headings level 2 */
--font-h3: clamp(18px, 1.5vw, 20px)    /* Headings level 3 */
--font-base: 14px                       /* Body text */
--font-small: 12px                      /* Small text, captions */
--font-tiny: 11px                       /* Tiny text, labels */
```

**Font Weights**:
```css
--font-normal: 400          /* Regular text */
--font-medium: 500          /* Medium emphasis */
--font-semibold: 600        /* Headings, labels */
--font-bold: 700            /* Strong emphasis */
```

**Line Heights**:
```css
--line-height-tight: 1.25   /* Headings */
--line-height-normal: 1.5   /* Body text */
--line-height-relaxed: 1.75 /* Comfortable reading */
```

---

### Spacing (8px Grid System)

```css
--space-xs: 8px             /* Extra small */
--space-sm: 16px            /* Small */
--space-md: 24px            /* Medium */
--space-lg: 32px            /* Large */
--space-xl: 48px            /* Extra large */
--space-2xl: 64px           /* 2x Extra large */
```

**Usage Guidelines**:
- Padding/margin: Use spacing tokens consistently
- Component gaps: Use 8px increments
- Section spacing: Use --space-lg or --space-xl
- Compact components: Use --space-xs or --space-sm

---

### Border Radius

```css
--radius-sm: 4px            /* Small radius - inputs, tags */
--radius-md: 8px            /* Medium radius - cards, buttons */
--radius-lg: 12px           /* Large radius - modals, panels */
--radius-full: 9999px       /* Full radius - pills, badges */
```

---

### Shadows

```css
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05)                    /* Subtle */
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1)                  /* Medium */
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1)                /* Large */
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1)                /* Extra large */
```

**Usage**:
- Cards: --shadow-sm or --shadow-md
- Dropdowns: --shadow-lg
- Modals: --shadow-xl
- Hover states: Increase shadow depth

---

### Transitions

```css
--transition-fast: 150ms ease          /* Quick interactions */
--transition-normal: 250ms ease        /* Standard interactions */
--transition-slow: 350ms ease          /* Smooth, noticeable */
```

**Usage**:
- Hover effects: --transition-fast
- Dropdowns/modals: --transition-normal
- Page transitions: --transition-slow

---

## Component Styles

### Buttons

**Primary Button**:
```css
.btn-primary {
    background: var(--primary);
    color: white;
    padding: var(--space-sm) var(--space-md);
    border-radius: var(--radius-md);
    transition: background var(--transition-fast);
}

.btn-primary:hover {
    background: var(--primary-hover);
}
```

**Secondary Button**:
```css
.btn-secondary {
    background: var(--accent-light);
    color: var(--accent-dark);
    padding: var(--space-sm) var(--space-md);
    border-radius: var(--radius-md);
}
```

**Sizes**:
- `.btn-sm`: Padding 8px 16px, Font 12px
- `.btn` (default): Padding 12px 24px, Font 14px
- `.btn-lg`: Padding 16px 32px, Font 16px

---

### Cards

```css
.card {
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: var(--space-md);
    box-shadow: var(--shadow-sm);
}

.card-header {
    font-weight: var(--font-semibold);
    margin-bottom: var(--space-sm);
}

.card-body {
    color: var(--text-secondary);
}
```

---

### Tables

```css
.table {
    width: 100%;
    border-collapse: collapse;
}

.table th {
    background: var(--bg-secondary);
    font-weight: var(--font-semibold);
    padding: var(--space-sm);
    text-align: left;
    border-bottom: 2px solid var(--border);
}

.table td {
    padding: var(--space-sm);
    border-bottom: 1px solid var(--border);
}

.table tr:hover {
    background: var(--bg-tertiary);
}
```

---

### Forms

**Input Fields**:
```css
.input {
    width: 100%;
    padding: var(--space-sm);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    font-size: var(--font-base);
    transition: border-color var(--transition-fast);
}

.input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
}

.input.error {
    border-color: var(--error);
}
```

**Labels**:
```css
.label {
    display: block;
    font-weight: var(--font-medium);
    margin-bottom: var(--space-xs);
    color: var(--text-primary);
}
```

---

### Status Badges

```css
.status {
    display: inline-block;
    padding: 4px 12px;
    border-radius: var(--radius-full);
    font-size: var(--font-small);
    font-weight: var(--font-medium);
}

.status-success {
    background: var(--success-bg);
    color: var(--success);
}

.status-error {
    background: var(--error-bg);
    color: var(--error);
}

.status-warning {
    background: var(--warning-bg);
    color: var(--warning);
}

.status-info {
    background: var(--info-bg);
    color: var(--info);
}
```

---

## Required Design Elements

**Every mockup MUST include**:

1. **Design System CSS**: Link to `design-system.css`
   ```html
   <link rel="stylesheet" href="design-system.css">
   ```

2. **Lucide Icons**: Use Lucide icon library
   ```html
   <script src="https://unpkg.com/lucide@latest"></script>
   <script>lucide.createIcons();</script>
   ```

3. **CSS Variables**: Use design tokens throughout
   ```css
   color: var(--text-primary);
   padding: var(--space-md);
   background: var(--bg-primary);
   ```

4. **Inter Font**: Google Fonts preconnect and import
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com">
   <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
   ```

5. **Responsive Grid**: 8px spacing grid system

6. **Component Classes**: Use standard component classes (.btn, .card, .table, .status)

---

## Light Theme Enforcement

### CRITICAL: NO Dark Mode Allowed

**Requirements**:
- Background: Always white (#FFFFFF) or light gray (#F9FAFB)
- Text: Always dark (#111827, #4B5563)
- No dark background colors
- No light text on dark backgrounds

**Rationale**: Client requirement for professional, accessible light theme only.

**Prohibited**:
```css
/* ❌ DO NOT USE */
background: #000000;
background: #1F2937;
color: #FFFFFF on dark background;
```

**Required**:
```css
/* ✅ ALWAYS USE */
background: #FFFFFF;
background: #F9FAFB;
color: #111827;
color: #4B5563;
```

---

## Accessibility Standards (WCAG 2.1 AA)

### Required Accessibility Features

**1. Semantic HTML5**:
```html
<header>, <nav>, <main>, <article>, <section>, <aside>, <footer>
<h1>-<h6> in logical order
<button> for clickable actions
<a> for navigation links
```

**2. ARIA Labels on Interactive Elements**:
```html
<button aria-label="Close dialog">×</button>
<input aria-describedby="email-error" />
<nav aria-label="Main navigation">
```

**3. Color Contrast (4.5:1 minimum)**:
- Normal text: 4.5:1 minimum
- Large text (18px+): 3:1 minimum
- Test with contrast checker tool

**4. Keyboard Navigation Support**:
```html
<button tabindex="0">Accessible</button>
<a href="#" tabindex="0">Link</a>
<!-- Avoid tabindex > 0 -->
```

**5. Focus Indicators**:
```css
button:focus, a:focus, input:focus {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
}
```

**6. Alt Text on Images**:
```html
<img src="chart.png" alt="Sales data showing 25% growth">
```

**7. Form Labels Associated with Inputs**:
```html
<label for="email">Email Address</label>
<input id="email" type="email">
```

**8. Skip Navigation Links**:
```html
<a href="#main-content" class="skip-link">Skip to main content</a>
```

**9. Descriptive Link Text**:
```html
<!-- ❌ Bad -->
<a href="#">Click here</a>

<!-- ✅ Good -->
<a href="#">View complete user profile</a>
```

**10. Error Messages Associated with Fields**:
```html
<input id="email" aria-describedby="email-error">
<span id="email-error" class="error-message">Invalid email format</span>
```

### Accessibility Testing

**Test with**:
1. **Tab navigation**: All interactive elements reachable
2. **Screen reader**: Logical reading order
3. **Contrast checker**: All text meets minimum ratios (4.5:1)
4. **Keyboard only**: Complete all workflows without mouse
5. **WAVE tool**: Automated accessibility scan

---

## Responsive Design

### Breakpoints

```css
/* Mobile first approach */
@media (min-width: 768px) {
    /* Tablet and up */
}

@media (min-width: 1024px) {
    /* Desktop and up */
}
```

**Standard Breakpoints**:
- Mobile: < 768px (default)
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Mobile Adjustments

**Layout**:
- Single column layouts
- Stack grid items vertically
- Hide/collapse non-essential elements

**Touch Targets**:
- Minimum 44px × 44px
- Adequate spacing between targets

**Navigation**:
- Hamburger menu for mobile
- Simplified navigation structure

**Typography**:
```css
font-size: clamp(14px, 2vw, 16px);
```

### Test Viewports

**Required testing**:
- 375px width (mobile - iPhone SE)
- 768px width (tablet - iPad)
- 1280px width (desktop - standard)

---

## Icon Usage (Lucide)

### Setup

```html
<!-- Include Lucide -->
<script src="https://unpkg.com/lucide@latest"></script>

<!-- Initialize icons -->
<script>
    lucide.createIcons();
</script>
```

### Usage

```html
<!-- Icon with size and color -->
<i data-lucide="user" class="icon"></i>
<i data-lucide="search" style="width: 20px; height: 20px;"></i>

<!-- Common icons -->
<i data-lucide="check-circle"></i>  <!-- Success -->
<i data-lucide="x-circle"></i>      <!-- Error -->
<i data-lucide="alert-triangle"></i> <!-- Warning -->
<i data-lucide="info"></i>          <!-- Info -->
<i data-lucide="chevron-right"></i> <!-- Navigation -->
```

**Icon Guidelines**:
- Use 16px-20px for inline icons
- Use 24px for primary actions
- Match icon color to surrounding text
- Always include accessible labels

---

## Quality Standards

### Professional Appearance Checklist

Before completing mockup, verify:

**Visual Quality**:
- [ ] Consistent spacing (8px grid)
- [ ] Proper color usage (design tokens)
- [ ] Aligned elements
- [ ] Balanced whitespace
- [ ] Professional typography
- [ ] Polished UI elements

**Design System Compliance**:
- [ ] All design tokens used (no hardcoded colors)
- [ ] Component classes applied correctly
- [ ] Light theme enforced
- [ ] Lucide icons display properly
- [ ] Inter font loaded
- [ ] Responsive at all breakpoints

**Accessibility**:
- [ ] WCAG 2.1 AA compliant
- [ ] Color contrast 4.5:1 minimum
- [ ] Keyboard navigation works
- [ ] ARIA labels present
- [ ] Focus indicators visible
- [ ] Semantic HTML used

**Responsiveness**:
- [ ] Works at 375px (mobile)
- [ ] Works at 768px (tablet)
- [ ] Works at 1280px (desktop)
- [ ] No horizontal scroll
- [ ] Touch targets 44px minimum
- [ ] Text readable at all sizes

---

## Common Mistakes to Avoid

**Design System Violations**:
- ❌ Using hardcoded colors instead of CSS variables
- ❌ Creating custom button styles instead of using .btn classes
- ❌ Ignoring 8px spacing grid
- ❌ Using different border radius values
- ❌ Mixing font families

**Light Theme Violations**:
- ❌ Dark backgrounds (#000, #1F2937, etc.)
- ❌ Light text on dark backgrounds
- ❌ Dark mode color schemes
- ❌ Custom dark themes

**Accessibility Issues**:
- ❌ Missing alt text
- ❌ Poor color contrast
- ❌ No keyboard navigation
- ❌ Missing ARIA labels
- ❌ Non-semantic HTML

**Responsive Failures**:
- ❌ Horizontal scrolling on mobile
- ❌ Touch targets too small
- ❌ Text too large or too small
- ❌ Fixed widths breaking layout
- ❌ Not testing on actual devices

---

## Design System File Reference

### design-system.css

The complete design system is in `design-system.css` (483 lines). This file includes:

- CSS Reset
- Design tokens (:root variables)
- Typography styles
- Component classes (buttons, cards, tables, forms)
- Utility classes
- Responsive helpers

**Always link this file first**:
```html
<link rel="stylesheet" href="design-system.css">
```

---

## Quick Reference

**Most Used Tokens**:
```css
color: var(--text-primary);
background: var(--bg-primary);
padding: var(--space-md);
border-radius: var(--radius-md);
box-shadow: var(--shadow-sm);
transition: var(--transition-fast);
```

**Most Used Classes**:
```html
<button class="btn btn-primary">Action</button>
<div class="card">Content</div>
<span class="status status-success">Active</span>
<input class="input" type="text">
<table class="table">...</table>
```

**Most Used Icons**:
```html
<i data-lucide="user"></i>
<i data-lucide="search"></i>
<i data-lucide="settings"></i>
<i data-lucide="check-circle"></i>
<i data-lucide="x"></i>
```

---

**For mockup generation**: See `SKILL.md`
**For JavaScript patterns**: See `javascript-patterns.md`
**For templates**: See `templates/mockup-template.html`
**For quality verification**: See `reference/quality-checklist.md`
