# Mockup Quality Checklist

## Purpose

Comprehensive quality verification checklist for HTML mockups. Use this checklist before completing each mockup to ensure all quality standards are met.

**For mockup generation**: See `SKILL.md`
**For design system**: See `design-system-guide.md`
**For JavaScript patterns**: See `javascript-patterns.md`

---

## Pre-Save Verification

**Before completing each mockup, verify ALL checkboxes below.**

---

## 1. HTML Quality

### Markup Structure
- [ ] Valid HTML5 (no errors when validated)
- [ ] Semantic HTML elements used (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`)
- [ ] Proper heading hierarchy (H1 → H2 → H3, no skipping levels)
- [ ] All IDs are unique (no duplicate IDs)
- [ ] All required attributes present (src, alt, href, etc.)

### Meta Tags
- [ ] Charset meta tag (`<meta charset="UTF-8">`)
- [ ] Viewport meta tag for responsive design
- [ ] Title tag present and descriptive
- [ ] Description meta tag present
- [ ] Author meta tag included

### Links and Navigation
- [ ] All links have href attributes
- [ ] All links have descriptive text (no "click here")
- [ ] Internal links working (use case navigation)
- [ ] External scripts loading correctly

---

## 2. CSS Quality

### Design System Compliance
- [ ] Linked to `design-system.css`
- [ ] All colors use CSS variables (--primary, --text-primary, etc.)
- [ ] All spacing uses design tokens (--space-md, --space-lg, etc.)
- [ ] All border-radius values use tokens (--radius-md, etc.)
- [ ] All shadows use tokens (--shadow-sm, etc.)
- [ ] All transitions use tokens (--transition-fast, etc.)

### Component Classes
- [ ] Buttons use .btn classes
- [ ] Cards use .card classes
- [ ] Tables use .table classes
- [ ] Status badges use .status classes
- [ ] Inputs use .input classes

### Light Theme Enforcement
- [ ] Background always white (#FFFFFF) or light gray (#F9FAFB)
- [ ] Text always dark (#111827, #4B5563)
- [ ] No dark mode colors used
- [ ] No light text on dark backgrounds

### Responsiveness
- [ ] Works correctly at 375px width (mobile)
- [ ] Works correctly at 768px width (tablet)
- [ ] Works correctly at 1280px width (desktop)
- [ ] No horizontal scrolling at any breakpoint
- [ ] Touch targets minimum 44px × 44px on mobile
- [ ] Font sizes readable at all viewports

### Layout
- [ ] No overflow issues (text, content, or layout)
- [ ] Consistent spacing throughout (8px grid)
- [ ] Proper alignment of elements
- [ ] Balanced whitespace
- [ ] No inline styles (except mockup-specific scoped styles)

---

## 3. JavaScript Quality

### State Management
- [ ] AppState object properly initialized
- [ ] All state properties have default values
- [ ] State structure documented in comments

### API Simulation
- [ ] API object implemented with delay
- [ ] All API methods return consistent format `{ success, data, error }`
- [ ] Sample data from PRD/sample-data.json used
- [ ] Realistic network delay (500ms) included

### Workflow Controller
- [ ] WorkflowController class implemented (if multi-step flow)
- [ ] Step navigation working (next/previous)
- [ ] Progress indicator updating correctly
- [ ] Workflow completion handling

### Event Handlers
- [ ] All buttons have event listeners attached
- [ ] Form submission handled with preventDefault
- [ ] Input changes tracked and saved to state
- [ ] Search functionality debounced (if applicable)

### Form Validation
- [ ] FormValidator object implemented (if forms present)
- [ ] All required fields validated
- [ ] Email format validation working
- [ ] Error messages displayed correctly
- [ ] Field highlighting on errors

### Error Handling
- [ ] Try-catch blocks for all async operations
- [ ] User-friendly error messages
- [ ] Errors logged to console with context
- [ ] Error notifications displayed to user

### Loading States
- [ ] Loading overlay shown during async operations
- [ ] Loading states hidden after completion
- [ ] User cannot interact during loading

### Console Logging
- [ ] Workflow state changes logged
- [ ] API calls logged
- [ ] Errors logged with details
- [ ] Descriptive log messages

### No Console Errors
- [ ] No JavaScript errors in console
- [ ] No undefined variables
- [ ] No null reference errors
- [ ] No Lucide icon errors

---

## 4. Use Case Coverage

### Workflow Demonstration
- [ ] All workflow steps from PRD demonstrated
- [ ] Preconditions met (initial state correct)
- [ ] Main flow completely implemented
- [ ] Postconditions achieved (end state correct)
- [ ] Alternative flows handled (if applicable)
- [ ] Edge cases considered and handled

### Data Integration
- [ ] Sample data from sample-data.json used
- [ ] Realistic data displayed (not placeholder "Lorem ipsum")
- [ ] Data matches entity structure from PRD
- [ ] Sufficient data volume (tables have rows, dropdowns have options)

### Actor Simulation
- [ ] User persona simulated (from PRD actors)
- [ ] User actions demonstrated
- [ ] Role-appropriate functionality shown

---

## 5. Design Quality

### AICOE Design System
- [ ] Design system followed consistently
- [ ] Design tokens used throughout
- [ ] Component classes applied correctly
- [ ] Professional, polished appearance

### Icons
- [ ] Lucide icons library loaded
- [ ] Icons displaying correctly
- [ ] lucide.createIcons() called
- [ ] Icon sizes appropriate (16px-24px)

### Typography
- [ ] Inter font loaded from Google Fonts
- [ ] Font sizes from design system used
- [ ] Font weights appropriate (400, 500, 600, 700)
- [ ] Line heights comfortable for reading

### Visual Consistency
- [ ] Consistent button styling
- [ ] Consistent card styling
- [ ] Consistent table styling
- [ ] Consistent spacing
- [ ] Consistent colors

---

## 6. Accessibility (WCAG 2.1 AA)

### Semantic HTML
- [ ] Semantic HTML5 elements used
- [ ] Heading hierarchy logical (H1 → H2 → H3)
- [ ] Lists use `<ul>`, `<ol>`, `<li>`
- [ ] Buttons use `<button>` element
- [ ] Links use `<a>` element

### ARIA Labels
- [ ] Interactive elements have aria-label or aria-labelledby
- [ ] Form inputs have associated labels
- [ ] Error messages have aria-describedby
- [ ] Modals have aria-modal="true"
- [ ] Navigation has aria-label

### Color Contrast
- [ ] All text has 4.5:1 contrast minimum (normal text)
- [ ] Large text (18px+) has 3:1 contrast minimum
- [ ] Tested with contrast checker tool
- [ ] Icons meet contrast requirements

### Keyboard Navigation
- [ ] All interactive elements reachable with Tab key
- [ ] Tab order logical
- [ ] No keyboard traps
- [ ] Enter/Space activate buttons
- [ ] Escape closes modals (if applicable)

### Focus Indicators
- [ ] Focus indicators visible on all interactive elements
- [ ] Focus indicators have 2px outline minimum
- [ ] Focus indicators use high contrast color
- [ ] Focus indicators not removed with outline: none

### Images and Media
- [ ] All images have alt text
- [ ] Alt text is descriptive
- [ ] Decorative images have alt=""
- [ ] No images of text (use actual text)

### Forms
- [ ] All inputs have associated `<label>`
- [ ] Labels use for/id relationship
- [ ] Required fields marked with aria-required
- [ ] Error messages associated with aria-describedby
- [ ] Fieldsets group related inputs

### Skip Links
- [ ] Skip to main content link present
- [ ] Skip link works with keyboard
- [ ] Skip link visible on focus

---

## 7. Performance

### Load Time
- [ ] Page loads quickly (< 2 seconds)
- [ ] No render-blocking resources
- [ ] Scripts loaded efficiently

### Animations
- [ ] Smooth animations (no jank)
- [ ] Transitions use CSS transitions
- [ ] Animations respect prefers-reduced-motion

### Images
- [ ] Images optimized (if any used)
- [ ] Appropriate image formats
- [ ] Images have width/height attributes

### Scripts
- [ ] No blocking scripts
- [ ] Scripts defer or async (if appropriate)
- [ ] Minimal external dependencies

---

## 8. Functionality Testing

### Interactive Elements
- [ ] All buttons clickable
- [ ] All links working
- [ ] All forms submittable
- [ ] All inputs accepting input

### Workflow Navigation
- [ ] Can navigate through complete workflow
- [ ] Next button advances step
- [ ] Previous button goes back
- [ ] Progress indicator accurate

### Form Submission
- [ ] Forms validate on submit
- [ ] Validation errors display
- [ ] Valid forms submit successfully
- [ ] Success notification shows

### Data Operations
- [ ] Search functionality works (if applicable)
- [ ] Filter functionality works (if applicable)
- [ ] Sort functionality works (if applicable)
- [ ] Delete functionality works (if applicable)

### State Persistence
- [ ] State saved to localStorage (if applicable)
- [ ] State loaded on page load (if applicable)
- [ ] State survives page refresh (if applicable)

---

## 9. Documentation

### Code Comments
- [ ] Complex logic explained in comments
- [ ] State structure documented
- [ ] API methods documented
- [ ] Event handlers documented

### Console Messages
- [ ] Helpful console logs for debugging
- [ ] No excessive logging
- [ ] Logs use descriptive messages

---

## 10. Final Verification

### Complete Checklist
- [ ] **ALL checkboxes above are checked**
- [ ] Mockup ready for client review
- [ ] Professional quality achieved
- [ ] All requirements from PRD met

---

## Testing Workflow

### 1. Visual Testing
1. Open mockup in browser
2. Verify design system compliance
3. Check visual consistency
4. Test responsive design at all breakpoints

### 2. Functional Testing
1. Click all buttons
2. Submit all forms
3. Navigate complete workflow
4. Test error handling
5. Test edge cases

### 3. Accessibility Testing
1. Tab through all interactive elements
2. Test with keyboard only (no mouse)
3. Check color contrast with tool
4. Test with screen reader (if available)

### 4. Code Quality Testing
1. Validate HTML (W3C validator)
2. Check console for errors
3. Review JavaScript functionality
4. Verify state management working

---

## Quality Levels

### ✅ Production Ready
All checkboxes checked, mockup meets all quality standards.

### ⚠️ Needs Improvement
1-5 checkboxes unchecked, minor issues to fix before completion.

### ❌ Not Ready
6+ checkboxes unchecked, significant work needed.

---

## Common Issues and Fixes

### Missing Lucide Icons
**Problem**: Icons not displaying
**Fix**: Include `<script src="https://unpkg.com/lucide@latest"></script>` and call `lucide.createIcons()`

### Console Errors
**Problem**: JavaScript errors in console
**Fix**: Check for undefined variables, null references, incorrect API usage

### Poor Contrast
**Problem**: Text hard to read
**Fix**: Use design system colors (--text-primary, --text-secondary), test with contrast checker

### Broken Keyboard Navigation
**Problem**: Can't Tab to elements
**Fix**: Ensure all interactive elements are `<button>` or `<a>`, add tabindex="0" if needed

### Mobile Layout Issues
**Problem**: Horizontal scrolling on mobile
**Fix**: Use responsive breakpoints, avoid fixed widths, test at 375px

---

**Use this checklist before completing every mockup to ensure consistent, professional quality.**

**For mockup generation**: See `SKILL.md`
**For design system reference**: See `design-system-guide.md`
**For JavaScript patterns**: See `javascript-patterns.md`
