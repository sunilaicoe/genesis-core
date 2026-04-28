// ============================================
// DESIGN SYSTEM CONSTANTS
// ============================================
// Centralized design system specifications for AICOE skills

export const PRODUCT_NAME_PLACEHOLDER = "[PRODUCT_NAME]";
export const DEFAULT_AUTHOR = "Genesis AI";

export function getCurrentDate(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Full AICOE Design System specification derived from the actual Design System folder:
 * - 05-reference-ui-design-guidelines.html
 * - 06-reference-aicoe-design-system.css
 * - 07-component-aicoe-logo.html
 * - 09-reference-mobile-app-guidelines.html
 *
 * This provides the COMPLETE design system reference for ALL agents.
 * All document and mockup generation should follow this style.
 */
export function getDesignSystemForPrompt(): string {
  return `
## 🎨 AICOE DESIGN SYSTEM — COMPLETE REFERENCE
(Based on aicoe.io design language — Version 2.0)

### Design Principles
1. **Minimalism** — Clean, uncluttered interfaces that focus on essential elements
2. **Monochrome First** — Sophisticated grayscale foundation with strategic accent colors
3. **Systematic** — Consistent spacing, typography, and components across all contexts

### Color Palette

**Primary Monochrome Foundation (use primarily)**:
| Token | Hex | Usage |
|-------|-----|-------|
| --black | #000000 | Primary text, headings, primary buttons, card icons |
| --white | #FFFFFF | Backgrounds, inverse text |
| --gray-900 | #171717 | Dark backgrounds |
| --gray-800 | #262626 | Dark UI elements |
| --gray-700 | #404040 | Secondary dark elements |
| --gray-600 | #525252 | Secondary text |
| --gray-500 | #737373 | Tertiary text, placeholders |
| --gray-400 | #A3A3A3 | Disabled states |
| --gray-300 | #D4D4D4 | Medium borders |
| --gray-200 | #E5E5E5 | Light borders |
| --gray-100 | #F5F5F5 | Secondary backgrounds, alternating rows |

**Accent Colors (use sparingly for emphasis)**:
| Token | Hex | Light | Dark | Semantic Use |
|-------|-----|-------|------|-------------|
| --accent-red | #FF0000 | #FFE5E5 | #CC0000 | Errors, critical, AICOE brand dot |
| --accent-blue | #0066FF | #E5F0FF | #0052CC | Primary actions, links, info badges |
| --accent-green | #00CC66 | #E5F9F0 | #00A352 | Success states, positive metrics |
| --accent-orange | #FF8800 | #FFF4E5 | #CC6D00 | Warnings, caution |
| --accent-purple | #8800FF | #F2E5FF | #6D00CC | Special highlights |
| --accent-yellow | #FFD700 | #FFFAEB | #CCAC00 | Attention, featured items |

**Semantic Colors**:
- Success: --accent-green (#00CC66) with bg #E5F9F0
- Error: --accent-red (#FF0000) with bg #FFE5E5
- Warning: --accent-orange (#FF8800) with bg #FFF4E5
- Info: --accent-blue (#0066FF) with bg #E5F0FF

### Typography
- **Font Family**: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', sans-serif
- **Default Weight**: Medium (500)

| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| H1 | 5rem (80px) | 300 (Light) | 1.1 | Hero headlines |
| H2 | 3rem (48px) | 500 (Medium) | 1.1 | Section headings |
| H3 | 1.5rem (24px) | 500 (Medium) | 1.1 | Card titles |
| H4 | 1.25rem (20px) | 500 (Medium) | 1.1 | Subheadings |
| Body | 1rem (16px) | 500 (Medium) | 1.7 | Primary content |
| Small | 0.95rem (15px) | 400 | 1.5 | Supporting text |
| Caption | 0.875rem (14px) | 600 (Semibold) | 1.5 | Labels (UPPERCASE, letter-spacing: 0.1em) |

### Spacing System
| Token | Value | Usage |
|-------|-------|-------|
| --space-xs | 8px | Tight gaps, status dot spacing |
| --space-sm | 16px | Component padding, form spacing |
| --space-md | 24px | Card padding, section margins |
| --space-lg | 40px | Large component padding |
| --space-xl | 48px | Section padding |
| --space-2xl | 64px | Major section gaps |
| --space-3xl | 96px | Hero/footer padding |

### Component Library

**Buttons**:
- \`btn btn-primary\` — Black bg, white text (main actions). Hover: translateY(-2px)
- \`btn btn-secondary\` — White bg, black text, light border (secondary actions)
- \`btn btn-accent\` — Blue (#0066FF) bg, white text (highlighted actions)
- Sizes: \`btn-lg\` (large), \`btn-sm\` (small)
- Sharp corners (border-radius: 0). No rounded buttons.

**Cards**:
- \`card\` — White bg, light border, hover: dark border + shadow + translateY(-2px)
- \`card-minimal\` — White bg, light border, no hover effects
- \`card-icon\` — 48px black square with white icon
- \`card-title\` — 24px medium weight
- \`card-description\` — Secondary color, 1.7 line-height

**Metric Cards**:
- \`metric-card\` — Centered layout, light border, hover: translateY(-2px)
- \`metric-value\` — 3rem, light weight. Add accent classes: \`accent-blue\`, \`accent-green\`, \`accent-orange\`, \`accent-purple\`, \`accent-red\`
- \`metric-label\` — Uppercase, caption size, secondary color

**Status Indicators**:
- \`status status-success\` — Green badge with \`status-dot\`
- \`status status-error\` — Red badge with dot
- \`status status-warning\` — Orange badge with dot
- \`status status-info\` — Blue badge with dot

**Alerts**:
- \`alert alert-success\` — Green border/bg
- \`alert alert-error\` — Red border/bg
- \`alert alert-warning\` — Orange border/bg
- \`alert alert-info\` — Blue border/bg

**Tables**:
- \`table-container\` — Wrapper with border
- \`table\` — Full width, border-collapse
- \`th\` — Gray bg (#F5F5F5), uppercase, bold
- \`tr:hover\` — Gray bg highlight

**Forms**:
- \`form-group\` — Margin bottom container
- \`form-label\` — Uppercase, wide letter-spacing
- \`form-input\` / \`form-select\` / \`form-textarea\` — Full width, light border, dark on focus

**Navigation**:
- \`navbar\` — Fixed top, white bg, bottom border, 80px height
- \`nav-container\` — Flex between, max-width 1280px
- \`nav-brand\` — Flex with logo + text
- \`nav-link\` — Active state: black underline (2px bottom border)

**Layout**:
- \`container\` — Centered, max-width 1280px, horizontal padding 48px
- \`section\` — Vertical padding 96px
- \`grid grid-cols-2/3/4\` — CSS Grid with gap 48px
- \`flex\` / \`flex-between\` / \`flex-col\` — Flexbox utilities
- \`divider\` — 1px border with vertical margin 48px

### AICOE Logo
- **Lettermark**: Bold "ai" with tight letter-spacing
- **Border**: Bold black frame around white background
- **Red Dot**: #FF0000, positioned top-right of "i" — represents innovation & precision
- **Sizes**: SM (32px), Default (40px), LG (64px), XL (96px), 2XL (128px), 3XL (192px)
- **CSS Classes**: \`aicoe-logo\`, \`aicoe-logo-sm\`, \`aicoe-logo-lg\`, \`aicoe-logo-xl\`, \`aicoe-logo-2xl\`, \`aicoe-logo-3xl\`
- **Usage**: \`<div class="aicoe-logo"><img src="/aicoe-logo.svg" alt="AICOE Logo"></div>\`

### UI Design Patterns (from 05-reference-ui-design-guidelines.html)

**AI Chat Pattern**:
- AI messages: left-aligned, bot icon (32px circle, black bg, white icon)
- User messages: right-aligned, gray avatar
- Typing indicator: 3 red pulse dots
- Input: bottom-fixed with send button
- Max bubble width: 70%

**Tab Layout**:
- Horizontal tabs with border-bottom
- Active tab: black text, black bottom border (2px)
- Icons optional (Lucide icons)

**Data Visualization**:
- Bar charts: accent-blue bars, accent-green for highlight
- Use Chart.js or D3.js for production charts
- Scatter plots: accent colors with opacity 0.7

**Navigation Patterns**:
- Breadcrumbs: chevron separators, last item non-clickable
- Sidebar: active = black bg, white text
- Pagination: active page = btn-primary, others = btn-secondary
- Step Progress: completed = green circle with checkmark, active = black circle, upcoming = gray border circle

### Mobile Guidelines (from 09-reference-mobile-app-guidelines.html)

**Touch Targets**: Minimum 44×44px
**Mobile Typography**: Minimum 16px body text
**Safe Areas**: Use env(safe-area-inset-*) for notch devices
**Mobile Components**:
- Bottom navigation: 5 tabs max, icons + labels
- Action sheets: from bottom, with drag handle
- Floating Action Button (FAB): 56px circle, black bg, bottom-right
- Mobile cards: 12px border-radius, 8px padding, subtle shadow
- Pull to refresh: spinner animation

**Platform-Specific**:
- iOS: SF font, translucent bars, swipe-to-go-back, tab bar bottom
- Android: Roboto, Material elevation, ripple effects, 8dp grid

### Responsive Breakpoints
- Desktop: 1024px+ (3-4 column grids)
- Tablet: 768-1024px (2 column grids, H1: 3rem)
- Mobile: <768px (1 column, H1: 2.5rem)
- Small: <480px (H1: 2rem)

### Accessibility
- WCAG 2.1 AA compliant
- Focus visible: 2px solid blue (#0066FF) outline
- Minimum contrast: 4.5:1 for text
- Screen reader support: \`sr-only\` class for visually hidden text
- Reduced motion: respect \`prefers-reduced-motion\`

### Design System CSS & Assets
- **CSS File**: \`/aicoe-design-system.css\` (852 lines, complete design system)
- **Logo SVG**: \`/aicoe-logo.svg\`
- **Google Fonts**: Inter (300, 400, 500, 600, 700)
- **Icons**: Lucide Icons (https://unpkg.com/lucide@latest)

### DO's ✅
- Use design system classes consistently
- Use monochromatic base primarily (black, white, grays)
- Use accent colors sparingly for emphasis
- Include AICOE logo in navigation
- Apply proper spacing scale
- Use sharp corners (no border-radius on buttons/cards)
- Use uppercase + letter-spacing for labels
- Ensure WCAG 2.1 AA compliance

### DON'Ts ❌
- Create custom colors outside the palette
- Skip the CSS link or logo in mockups
- Use inconsistent spacing
- Add border-radius to buttons or cards
- Overuse accent colors (monochrome first!)
- Use non-English text
- Ignore responsive breakpoints

### HTML Mockup Template (REQUIRED for mockup agent)
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>[Title]</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/aicoe-design-system.css">
</head>
<body>
    <nav class="navbar">
        <div class="nav-container">
            <a href="/" class="nav-brand">
                <div class="aicoe-logo">
                    <img src="/aicoe-logo.svg" alt="AICOE Logo">
                </div>
                [App Name]
            </a>
            <ul class="nav-menu">
                <li><a href="#" class="nav-link active">Dashboard</a></li>
                <li><a href="#" class="nav-link">Features</a></li>
                <li><a href="#" class="nav-link">Settings</a></li>
            </ul>
            <button class="btn btn-primary">Get Started</button>
        </div>
    </nav>
    <main style="padding-top: 80px;">
        <section class="hero">
            <div class="container">
                <h1>Page Title</h1>
            </div>
        </section>
        <section class="section">
            <div class="container">
                <div class="grid grid-cols-4">
                    <div class="metric-card">
                        <div class="metric-value accent-blue">1,234</div>
                        <div class="metric-label">Metric Name</div>
                    </div>
                </div>
            </div>
        </section>
    </main>
    <footer class="footer">
        <div class="container">
            <p class="text-secondary text-small">© 2025 AICOE. All rights reserved.</p>
        </div>
    </footer>
</body>
</html>
\`\`\`
`;
}

export const DESIGN_SYSTEM_CONFIG = {
  colors: {
    primary: "#000000",
    accent: "#FF0000",
    background: "#FFFFFF",
    text: "#1A1A1A",
    secondary: "#F5F5F5",
  },
  fonts: {
    heading: "Inter, system-ui, sans-serif",
    body: "Inter, system-ui, sans-serif",
    code: "'Fira Code', monospace",
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    xxl: "48px",
  },
  borderRadius: {
    sm: "4px",
    md: "8px",
    lg: "12px",
    full: "9999px",
  },
};
