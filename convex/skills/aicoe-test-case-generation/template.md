# [Project Name] - Test Cases

**Document Status:** Draft
**Last Updated:** YYYY-MM-DD
**Version:** 0.1
**Source:** [Functional Requirements / PRD]

---

## Purpose

This document contains test cases for [Project Name] derived from [Functional Requirements / PRD]. Each test case provides step-by-step instructions for validating system behavior.

---

## Test Case Summary

| TC# | Title | Requirement | Type | Priority | Status |
|-----|-------|-------------|------|----------|--------|
| TC1 | [Title] | FR1 / PRD-S1 | Functional | High | Not Run |
| TC2 | [Title] | FR1 / PRD-S1 | Negative | High | Not Run |
| TC3 | [Title] | FR2 / PRD-S2 | Functional | Medium | Not Run |

---

## Test Cases

### TC1: [Test Case Title]

**Version**: 1.0
**Status**: Not Run
**Created**: YYYY-MM-DD by [Author]

---

**Description**
[What functionality is being tested and why]

**Maps to Requirement**
- [FR# / PRD-Section]: [Requirement Title]

**Test Type**: Functional / Negative / Boundary / Integration / Security
**Priority**: High / Medium / Low

**Preconditions**
- [Setup requirement 1]
- [Setup requirement 2]
- [User state, data state, system state required]

**Test Data**
| Field | Value |
|-------|-------|
| [Field 1] | [Specific value] |
| [Field 2] | [Specific value] |

**Test Environment**
- URL: [Test environment URL]
- Browser: Chrome / Firefox / Safari / Edge
- Device: Desktop / Mobile / Tablet

**Test Steps and Expected Results**

| Step | Action | Expected Result | Actual Result | Pass/Fail |
|------|--------|-----------------|---------------|-----------|
| 1 | [Specific action] | [Specific expected outcome] | [To be filled] | [ ] |
| 2 | [Specific action] | [Specific expected outcome] | [To be filled] | [ ] |
| 3 | [Specific action] | [Specific expected outcome] | [To be filled] | [ ] |

**Actual Results Summary**
[To be filled during execution]

**Overall Status**: [ ] Not Run  [ ] Pass  [ ] Fail  [ ] Blocked

**Execution Details**
- Executed By: [Tester name]
- Execution Date: YYYY-MM-DD
- Build Version: [v1.0.0]

**Defects**
- [DEF-#]: [Description] (if any)

**Notes**
[Additional observations or comments]

---

### TC2: [Test Case Title]

[Same structure as TC1]

---

### TC3: [Test Case Title]

[Same structure as TC1]

---

## Traceability Matrix

### Requirements to Test Cases

| Requirement | Description | Test Cases | Coverage |
|-------------|-------------|------------|----------|
| FR1 / PRD-S1 | [Requirement description] | TC1, TC2 | Positive, Negative |
| FR2 / PRD-S2 | [Requirement description] | TC3 | Positive |
| FR3 / PRD-S3 | [Requirement description] | TC4, TC5 | Positive, Boundary |

### Test Coverage by Type

| Test Type | Count | Test Cases |
|-----------|-------|------------|
| Functional (Positive) | [N] | TC1, TC3, TC4 |
| Negative | [N] | TC2 |
| Boundary | [N] | TC5 |
| Integration | [N] | TC6 |
| Security | [N] | TC7 |

---

## Test Coverage Summary

### Overall Statistics

| Metric | Value |
|--------|-------|
| Total Test Cases | [N] |
| High Priority | [N] |
| Medium Priority | [N] |
| Low Priority | [N] |
| Requirements Covered | [N] / [Total] |
| Coverage Percentage | [X]% |

### Coverage by Requirement Type

| Requirement Type | Covered | Total | Percentage |
|------------------|---------|-------|------------|
| Functional Requirements | [N] | [N] | [X]% |
| Non-Functional Requirements | [N] | [N] | [X]% |
| UI/UX Requirements | [N] | [N] | [X]% |

### Gaps Identified

| Requirement | Gap Description | Remediation |
|-------------|-----------------|-------------|
| [FR#] | [What's not covered] | [TC to be added] |

---

## Test Execution Summary

### Execution Status (Updated after testing)

| Status | Count | Test Cases |
|--------|-------|------------|
| Not Run | [N] | [List] |
| Pass | [N] | [List] |
| Fail | [N] | [List] |
| Blocked | [N] | [List] |

### Defects Summary

| Defect ID | Title | Severity | Related TC | Status |
|-----------|-------|----------|------------|--------|
| DEF-001 | [Title] | Critical/High/Medium/Low | TC# | Open/Fixed |

---

## Appendix

### Test Data Sets

**User Accounts**
| Username | Password | Role | Notes |
|----------|----------|------|-------|
| testuser01 | Test@Pass123 | Standard User | Valid credentials |
| testadmin01 | Admin@Pass123 | Admin | Admin access |
| invaliduser | wrongpass | N/A | Invalid credentials |

**Sample Data**
[Include any sample data needed for testing]

### Environment Details

| Environment | URL | Purpose |
|-------------|-----|---------|
| Development | [URL] | Developer testing |
| QA | [URL] | QA testing |
| Staging | [URL] | Pre-production |
| Production | [URL] | Live system |

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 0.1 | YYYY-MM-DD | [Author] | Initial test cases created |
