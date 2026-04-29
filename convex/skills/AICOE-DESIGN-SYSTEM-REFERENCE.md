# AICOE Design System - Agent Reference Guide

## Overview

All agents MUST use the AICOE Design System when generating artifacts and mockups. This ensures consistent, professional, and accessible outputs across all generated content.

**Design System CSS Location**: `/aicoe-design-system.css` (auto-injected in mockups)

---

## Core Design Principles

### 1. **Monochromatic Foundation**
- Primary colors: Black (#000000) and White (#FFFFFF)
- 9-step gray scale for depth and hierarchy
- Minimal use of accent colors for emphasis only

### 2. **Typography**
- Font Family: Inter, San Francisco (system fonts)
- Font weights: 300 (Light), 400 (Normal), 500 (Medium), 600 (Semibold), 700 (Bold)
- Use Medium (500) as the default weight for body text
- Hero headings use Light (300) weight

### 3. **Spacing System**
- Base unit: 1rem (16px)
- Scale: xs(8px), sm(16px), md(24px), lg(40px), xl(48px), 2xl(64px), 3xl(96px)
- Use consistent spacing for visual rhythm

### 4. **Minimalist Aesthetic**
- Clean lines, subtle borders
- Generous white space
- No border-radius by default (sharp corners)
- Subtle shadows (rgba(0,0,0,0.05))

---

## Color Palette

### Monochrome (Primary)
```css
--black: #000000
--white: #FFFFFF
--gray-100: #F5F5F5
--gray-200: #E5E5E5
--gray-300: #D4D4D4
--gray-400: #A3A3A3
--gray-500: #737373
--gray-600: #525252
--gray-700: #404040
--gray-800: #262626
--gray-900: #171717
```

### Accent Colors (Use Sparingly)
```css
--accent-red: #FF0000
--accent-blue: #0066FF
--accent-green: #00CC66
--accent-orange: #FF8800
--accent-purple: #8800FF
--accent-yellow: #FFD700
```

### Semantic Colors
```css
--success: #00CC66 (with --success-bg: #E5F9F0)
--error: #FF0000 (with --error-bg: #FFE5E5)
--warning: #FF8800 (with --warning-bg: #FFF4E5)
--info: #0066FF (with --info-bg: #E5F0FF)
```

---

## Typography Scale

```css
--font-h1: 5rem (80px)     /* Hero sections only */
--font-h2: 3rem (48px)     /* Main page headings */
--font-h3: 1.5rem (24px)   /* Card titles, sections */
--font-h4: 1.25rem (20px)  /* Subheadings */
--font-body: 1rem (16px)   /* Body text, buttons */
--font-small: 0.95rem (15px)
--font-caption: 0.875rem (14px)
--font-label: 0.875rem (14px) /* Uppercase labels */
```

**Usage Guidelines:**
- H1: Use sparingly, hero sections only
- H2: Page titles and major sections
- H3: Card titles, subsection headings
- Body: All paragraph text, button labels
- Caption: Helper text, timestamps, metadata

---

## Component Library

### Buttons
```html
<!-- Primary Button (Black background) -->
<button class="btn btn-primary">Primary Action</button>

<!-- Secondary Button (White background, bordered) -->
<button class="btn btn-secondary">Secondary Action</button>

<!-- Accent Button (Blue for important actions) -->
<button class="btn btn-accent">Accent Action</button>

<!-- Sizes -->
<button class="btn btn-lg btn-primary">Large Button</button>
<button class="btn btn-sm btn-secondary">Small Button</button>
```

### Cards
```html
<!-- Interactive Card (hover effects) -->
<div class="card">
    <div class="card-icon">
        <!-- Icon content -->
    </div>
    <h3 class="card-title">Card Title</h3>
    <p class="card-description">Card description text</p>
</div>

<!-- Minimal Card (no hover) -->
<div class="card-minimal">
    <h3>Minimal Card</h3>
    <p class="text-secondary">No hover effects</p>
</div>
```

### Forms
```html
<div class="form-group">
    <label class="form-label">Label Text</label>
    <input type="text" class="form-input" placeholder="Enter text">
</div>

<div class="form-group">
    <label class="form-label">Textarea</label>
    <textarea class="form-textarea" placeholder="Enter details"></textarea>
</div>
```

### Status Indicators
```html
<span class="status status-success">
    <span class="status-dot"></span>
    Active
</span>

<span class="status status-error">
    <span class="status-dot"></span>
    Failed
</span>

<span class="status status-warning">
    <span class="status-dot"></span>
    Pending
</span>

<span class="status status-info">
    <span class="status-dot"></span>
    Info
</span>
```

### Alerts
```html
<div class="alert alert-success">
    Success message
</div>

<div class="alert alert-error">
    Error message
</div>

<div class="alert alert-warning">
    Warning message
</div>

<div class="alert alert-info">
    Info message
</div>
```

### Tables
```html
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
```

### Navigation
```html
<nav class="navbar">
    <div class="nav-container">
        <a href="/" class="nav-brand">
            <div class="aicoe-logo">
                <img src="/aicoe-logo.svg" alt="AICOE">
            </div>
            Brand Name
        </a>
        <ul class="nav-menu">
            <li><a href="#" class="nav-link active">Home</a></li>
            <li><a href="#" class="nav-link">About</a></li>
        </ul>
        <div>
            <button class="btn btn-primary">Action</button>
        </div>
    </div>
</nav>
```

---

## Layout Patterns

### Grid System
```html
<!-- 2 Column Grid -->
<div class="grid grid-cols-2">
    <div class="card">Column 1</div>
    <div class="card">Column 2</div>
</div>

<!-- 3 Column Grid -->
<div class="grid grid-cols-3">
    <div class="card">Column 1</div>
    <div class="card">Column 2</div>
    <div class="card">Column 3</div>
</div>

<!-- 4 Column Grid (responsive) -->
<div class="grid grid-cols-4">
    <div class="card">Column 1</div>
    <div class="card">Column 2</div>
    <div class="card">Column 3</div>
    <div class="card">Column 4</div>
</div>
```

### Flexbox Utilities
```html
<!-- Flex Row -->
<div class="flex">
    <div>Item 1</div>
    <div>Item 2</div>
</div>

<!-- Flex Between (space-between) -->
<div class="flex-between">
    <div>Left</div>
    <div>Right</div>
</div>

<!-- Flex Column -->
<div class="flex-col">
    <div>Item 1</div>
    <div>Item 2</div>
</div>
```

### Container & Section
```html
<!-- Centered Container (max-width: 1280px) -->
<div class="container">
    <div class="section">
        <h2>Section Title</h2>
        <p>Section content</p>
    </div>
</div>
```

---

## Agent-Specific Guidelines

### Mockup Generation Agent
**REQUIRED in every mockup:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mockup Title</title>
    <link rel="stylesheet" href="/aicoe-design-system.css">
</head>
<body>
    <!-- AICOE Logo (top-left) -->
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
    
    <!-- Page content with body padding for fixed navbar -->
    <main style="padding-top: 80px;">
        <div class="container">
            <!-- Mockup content here -->
        </div>
    </main>
</body>
</html>
```

### PRD Generation Agent
- Use design system tokens when describing UI specifications
- Reference component classes in mockup requirements
- Specify colors using design system variables

### Architecture Diagram Agent
- Use monochromatic color scheme in diagrams
- Reference design system colors for consistency

### Database Design Agent
- Use design system tables for schema documentation
- Apply card styling to entity descriptions

### Style Guide Agent
- Generate style guides based on this design system
- Include all design tokens and component examples

---

## Best Practices

### DO:
✅ Use design system classes consistently
✅ Maintain monochromatic aesthetic (black, white, grays)
✅ Use accent colors sparingly for emphasis
✅ Follow spacing system (xs, sm, md, lg, xl)
✅ Include AICOE logo in all mockups
✅ Use semantic HTML elements
✅ Ensure WCAG 2.1 AA accessibility compliance
✅ Make layouts responsive (mobile-first)

### DON'T:
❌ Create custom colors outside the palette
❌ Use inconsistent spacing values
❌ Add border-radius to components (keep sharp corners)
❌ Overuse accent colors
❌ Ignore the spacing system
❌ Create components not in the design system
❌ Use images without proper alt text
❌ Forget mobile responsiveness

---

## Accessibility Requirements

All generated artifacts MUST meet WCAG 2.1 AA standards:

1. **Color Contrast**: Minimum 4.5:1 for normal text, 3:1 for large text
2. **Keyboard Navigation**: All interactive elements must be keyboard accessible
3. **Focus Indicators**: Visible focus states (2px blue outline)
4. **Alt Text**: All images must have descriptive alt attributes
5. **Semantic HTML**: Use proper heading hierarchy (h1→h2→h3)
6. **Form Labels**: All form inputs must have associated labels
7. **ARIA**: Use ARIA attributes when necessary

---

## Responsive Breakpoints

```css
/* Desktop: 1024px+ (default) */
/* Tablet: 768px - 1023px */
@media (max-width: 1024px) { ... }

/* Mobile: 480px - 767px */
@media (max-width: 768px) { ... }

/* Small Mobile: <480px */
@media (max-width: 480px) { ... }
```

---

## Example: Complete Mockup Template

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - AICOE</title>
    <link rel="stylesheet" href="/aicoe-design-system.css">
</head>
<body>
    <!-- Navigation -->
    <nav class="navbar">
        <div class="nav-container">
            <a href="/" class="nav-brand">
                <div class="aicoe-logo">
                    <img src="/aicoe-logo.svg" alt="AICOE">
                </div>
                Dashboard
            </a>
            <ul class="nav-menu">
                <li><a href="#" class="nav-link active">Home</a></li>
                <li><a href="#" class="nav-link">Analytics</a></li>
                <li><a href="#" class="nav-link">Settings</a></li>
            </ul>
            <button class="btn btn-primary">Sign Out</button>
        </div>
    </nav>

    <!-- Main Content -->
    <main style="padding-top: 80px;">
        <div class="container">
            <div class="section">
                <h2>Dashboard Overview</h2>
                
                <!-- Metrics Grid -->
                <div class="grid grid-cols-4">
                    <div class="metric-card">
                        <div class="metric-value accent-blue">1,234</div>
                        <div class="metric-label">Total Users</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value accent-green">98.5%</div>
                        <div class="metric-label">Uptime</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value accent-orange">$45.2K</div>
                        <div class="metric-label">Revenue</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value accent-purple">2.4K</div>
                        <div class="metric-label">Active Now</div>
                    </div>
                </div>

                <!-- Recent Activity -->
                <h3 class="mt-xl">Recent Activity</h3>
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Action</th>
                                <th>Status</th>
                                <th>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>John Doe</td>
                                <td>Logged in</td>
                                <td><span class="status status-success"><span class="status-dot"></span>Active</span></td>
                                <td>2 min ago</td>
                            </tr>
                            <tr>
                                <td>Jane Smith</td>
                                <td>Updated profile</td>
                                <td><span class="status status-info"><span class="status-dot"></span>Complete</span></td>
                                <td>15 min ago</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </main>

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <div class="flex-between">
                <div class="text-secondary">© 2026 AICOE. All rights reserved.</div>
                <div class="flex">
                    <a href="#" class="text-secondary">Privacy</a>
                    <a href="#" class="text-secondary">Terms</a>
                    <a href="#" class="text-secondary">Contact</a>
                </div>
            </div>
        </div>
    </footer>
</body>
</html>
```

---

## Quick Reference Card

| Element | Class | Purpose |
|---------|-------|---------|
| Primary Button | `btn btn-primary` | Main actions |
| Secondary Button | `btn btn-secondary` | Secondary actions |
| Card | `card` | Content containers |
| Form Input | `form-input` | Text inputs |
| Status Badge | `status status-success` | Status indicators |
| Table | `table-container` + `table` | Data tables |
| Grid 3-col | `grid grid-cols-3` | 3-column layout |
| Flex Between | `flex-between` | Space-between layout |
| Text Secondary | `text-secondary` | Secondary text color |
| Margin Top | `mt-lg` | Top margin (40px) |

---

## Support & Resources

- **Design System CSS**: `/aicoe-design-system.css`
- **Logo Asset**: `/aicoe-logo.svg`
- **Design Guidelines**: `convex/skills/Design System/`
- **Component Examples**: See reference HTML files in Design System folder

---

**Last Updated**: February 2026
**Version**: 2.0
