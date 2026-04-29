# Use Case Quality Checklist

## Purpose

Pre-delivery verification checklist for strategic use cases. Use this checklist before completing and delivering use case documents to ensure all quality standards are met.

**For use case generation**: See `SKILL.md`
**For strategic guidelines**: See `strategic-guidelines.md`
**For XML template**: See `template.md`

---

## Pre-Delivery Verification

**Before completing use case document, verify ALL checkboxes below.**

---

## 1. Document Structure

### YAML Frontmatter
- [ ] YAML frontmatter present at top of document
- [ ] Title field complete and descriptive
- [ ] Type set to "strategic-use-cases"
- [ ] Category specified
- [ ] Version number present (e.g., "2.0")
- [ ] Status set (draft|in-review|approved)
- [ ] Description field complete
- [ ] Customer name specified
- [ ] Industry sector specified
- [ ] Territory/region specified
- [ ] Relevant tags added
- [ ] Date in ISO format (YYYY-MM-DD)
- [ ] Author attribution present

### XML Structure
- [ ] XML declaration present (`<?xml version="1.0" encoding="UTF-8"?>`)
- [ ] Root `<use_cases>` element present
- [ ] Metadata section complete with all required fields
- [ ] All use cases have unique IDs (UC001, UC002, etc.)
- [ ] XML is well-formed (no syntax errors)
- [ ] XML is properly nested and indented
- [ ] All opening tags have matching closing tags

---

## 2. Use Case Completeness

### Required Elements (Each Use Case)

**Identification**:
- [ ] Use case ID assigned (UC001, UC002, etc.)
- [ ] Title is clear and business-focused
- [ ] Priority set (High|Medium|Low)
- [ ] Status set (Draft|In Review|Approved|Implemented)

**Actors**:
- [ ] Primary actor defined (business role/user)
- [ ] Secondary actors listed (if applicable)
- [ ] Actor names are business roles, not technical systems

**Description**:
- [ ] Brief description present (one-line summary)
- [ ] Detailed description present (comprehensive)
- [ ] Description focuses on business value
- [ ] Description emphasizes strategic outcomes
- [ ] Description avoids implementation details

**Conditions**:
- [ ] Preconditions listed
- [ ] Preconditions are business-focused (not technical)
- [ ] Success postcondition defined
- [ ] Failure postcondition defined
- [ ] Postconditions describe business outcomes

**Workflows**:
- [ ] Main flow documented with numbered steps
- [ ] Main flow steps are business-focused
- [ ] Alternative flows added (if applicable)
- [ ] Exception flows added (if applicable)
- [ ] All workflow steps use active voice
- [ ] Workflows are logical and sequential

**Business Rules**:
- [ ] Business rules documented (if applicable)
- [ ] Each rule has unique ID (BR001, BR002, etc.)
- [ ] Rules describe business logic, not technical constraints
- [ ] Governance and compliance rules included

**Strategic Benefits**:
- [ ] Notes section present
- [ ] Strategic benefits described
- [ ] Success indicators defined (qualitative)
- [ ] Business outcomes articulated

---

## 3. Strategic Language Validation

### No Quantitative Metrics
- [ ] No percentage figures (e.g., "95%", "50% reduction")
- [ ] No specific time measurements (e.g., "<3 seconds", "10ms latency")
- [ ] No specific volume/capacity numbers (e.g., "10,000 transactions/hour")
- [ ] No accuracy percentages (e.g., "99.9% accuracy")
- [ ] No availability metrics (e.g., "99.99% uptime")

### No Timeline Specifics
- [ ] No specific deadlines (e.g., "by Q3 2025", "December 15")
- [ ] No implementation durations (e.g., "6-month project", "2-week sprint")
- [ ] No phase timelines (e.g., "Phase 1 in May", "Go-live in June")
- [ ] No specific delivery dates

### No Financial Figures
- [ ] No ROI calculations (e.g., "200% ROI", "5x return")
- [ ] No cost figures (e.g., "$2M investment", "$500K savings")
- [ ] No budget amounts (e.g., "$100K budget")
- [ ] No payback periods (e.g., "3-year payback")
- [ ] No revenue projections (e.g., "$10M revenue increase")

### No Technical Implementation
- [ ] No specific technologies mentioned (e.g., "TensorFlow", "PostgreSQL")
- [ ] No vendor names (e.g., "AWS", "Azure", "Google Cloud")
- [ ] No architecture specifications (e.g., "microservices", "3-tier architecture")
- [ ] No deployment platforms (e.g., "Kubernetes", "Docker")
- [ ] No technical performance specs (e.g., "64GB RAM", "1000 IOPS")

### Qualitative Descriptors Used
- [ ] Uses "high" instead of percentages
- [ ] Uses "rapid" instead of time measurements
- [ ] Uses "significant" instead of percentage improvements
- [ ] Uses "strong business value" instead of ROI figures
- [ ] Uses "cost optimization" instead of dollar savings
- [ ] Business focus maintained throughout

### Implementation Agnostic
- [ ] No HOW details (focuses on WHAT business value)
- [ ] No WHEN specifics (focuses on strategic outcomes)
- [ ] No WHERE deployment (focuses on capabilities)
- [ ] Strategic perspective maintained

---

## 4. Content Quality

### Writing Style
- [ ] Clear and concise writing (reference writing-style skill)
- [ ] Active voice used throughout
- [ ] Direct communication (no fluff)
- [ ] Sentences are brief and to the point
- [ ] Business-appropriate language

### Business Value Emphasis
- [ ] Business value emphasized in descriptions
- [ ] Strategic benefits clearly articulated
- [ ] Operational improvements highlighted
- [ ] Competitive advantages described
- [ ] Value proposition clear

### Logical Flow
- [ ] Workflows are logical and sequential
- [ ] Steps follow natural business progression
- [ ] Preconditions align with main flow
- [ ] Postconditions match workflow outcomes
- [ ] Alternative flows make sense

### Completeness
- [ ] All required sections present
- [ ] No placeholders or [TBD] markers
- [ ] All IDs unique and sequential
- [ ] No duplicate content
- [ ] No missing information

### Professional Quality
- [ ] No technical jargon unless necessary
- [ ] Professional tone throughout
- [ ] Consistent terminology
- [ ] Proper grammar and spelling
- [ ] Well-formatted and organized

### Vendor Neutrality (if applicable)
- [ ] Vendor-agnostic language used
- [ ] Platform-neutral descriptions
- [ ] No product names unless required
- [ ] Implementation-independent focus

---

## 5. XML Validation

### Structure
- [ ] Proper XML declaration
- [ ] Root element present
- [ ] All elements properly nested
- [ ] All elements properly closed
- [ ] Consistent indentation

### Required Elements
- [ ] Metadata section complete
- [ ] All use cases have required child elements
- [ ] Actor elements present
- [ ] Description elements present
- [ ] Workflow elements present

### Element IDs
- [ ] All use case IDs unique
- [ ] All business rule IDs unique
- [ ] All alternative flow IDs unique
- [ ] All exception flow IDs unique
- [ ] ID format consistent (UC001, BR001, etc.)

---

## 6. Strategic Alignment

### Business Focus
- [ ] Emphasizes business capabilities
- [ ] Describes business outcomes
- [ ] Focuses on value delivery
- [ ] Strategic perspective maintained

### Qualitative Benefits
- [ ] Benefits described qualitatively
- [ ] Success indicators are qualitative
- [ ] Business outcomes emphasized
- [ ] No quantitative metrics

### Implementation Independence
- [ ] No technology constraints
- [ ] No vendor lock-in
- [ ] No timeline dependencies
- [ ] Platform-agnostic approach

---

## 7. Final Checks

### Completeness Review
- [ ] All use cases complete
- [ ] No placeholders remaining
- [ ] All sections filled out
- [ ] Metadata accurate

### Quality Review
- [ ] Professional appearance
- [ ] Consistent formatting
- [ ] Clear and concise
- [ ] Business-focused

### Strategic Review
- [ ] Business value clear
- [ ] Strategic benefits articulated
- [ ] Operational improvements described
- [ ] Competitive advantages highlighted

### Delivery Readiness
- [ ] Ready for client review
- [ ] Meets all quality standards
- [ ] Properly formatted
- [ ] Complete and accurate

---

## Quality Levels

### ✅ Production Ready
All checkboxes checked, document meets all quality standards and is ready for delivery.

### ⚠️ Needs Minor Revision
1-5 checkboxes unchecked, minor issues to fix before delivery.

### ❌ Needs Significant Work
6+ checkboxes unchecked, substantial revisions needed.

---

## Common Issues and Fixes

### Issue: Quantitative Metrics Present
**Problem**: Use case includes "95% accuracy" or "50% reduction"
**Fix**: Replace with qualitative descriptors: "High accuracy", "Significant improvement"

### Issue: Implementation Timelines
**Problem**: Use case specifies "6-month implementation" or "Q3 go-live"
**Fix**: Replace with qualitative timing: "Phased approach", "Planned deployment"

### Issue: Technical Details
**Problem**: Use case mentions specific technologies or architectures
**Fix**: Replace with business capabilities: "Scalable platform", "Advanced analytics"

### Issue: Financial Figures
**Problem**: Use case includes "$2M savings" or "200% ROI"
**Fix**: Replace with value statements: "Substantial cost optimization", "Strong business value"

### Issue: Missing Strategic Benefits
**Problem**: Notes section incomplete or missing
**Fix**: Add comprehensive strategic benefits, success indicators, and business outcomes

### Issue: Technical Workflow Steps
**Problem**: Main flow includes technical implementation details
**Fix**: Rewrite steps focusing on business actions and value delivery

---

## Best Practices

**Before Finalizing**:
1. Read entire document start to finish
2. Verify no quantitative metrics present
3. Confirm business focus maintained
4. Check all XML elements complete
5. Validate against this checklist
6. Review with fresh eyes
7. Consider client perspective

**Common Patterns**:
- Business actor → Business action → Value delivered
- Strategic benefit → Success indicator → Business outcome
- Precondition → Workflow → Postcondition

**Quality Indicators**:
- Clear business value proposition
- Qualitative language throughout
- Strategic perspective maintained
- Implementation agnostic
- Professional quality

---

**Use this checklist for every use case document before delivery to ensure consistent, high-quality strategic use cases.**

**For complete use case generation process**: See `SKILL.md`
**For strategic guidelines**: See `strategic-guidelines.md`
**For XML template**: See `template.md`
