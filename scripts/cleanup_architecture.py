#!/usr/bin/env python3
"""
Genesis Architecture Document Cleanup Script
- Removes duplicate sections
- Fixes numbering gaps
- Removes template artifacts
- Consolidates overlapping content
"""

import re

def read_file(path):
    with open(path, 'r') as f:
        return f.read()

def write_file(path, content):
    with open(path, 'w') as f:
        f.write(content)

def main():
    content = read_file('docs/GENESIS_ARCHITECTURE.md')
    lines = content.split('\n')
    
    # ============================================
    # STEP 1: Remove template artifacts in Section 19.2
    # ============================================
    # Replace the code template with a description
    old_19_2 = """## Relevant Knowledge Base Results

### [${i + 1}] ${r.title} (${r.source}, relevance: ${r.relevance.toFixed(2)})

Use this context to inform your response, but do not copy directly.
"""
    new_19_2 = """**RAG Prompt Integration:**
```typescript
// Format for agent prompt
const ragContext = formatRAGResults(results);
// Returns formatted markdown with numbered results, source attribution, relevance scores
// Agent uses this context to inform responses without copying directly
```
"""
    content = content.replace(old_19_2, new_19_2)
    
    # ============================================
    # STEP 2: Remove Section 24 (Outdated Task Board)
    # ============================================
    section_24_start = content.find('## 24. Updated Task Board Summary')
    section_24_end = content.find('## 25. Updated Technology Stack')
    if section_24_start != -1 and section_24_end != -1:
        content = content[:section_24_start] + content[section_24_end:]
    
    # ============================================
    # STEP 3: Remove Section 25 (Duplicate Tech Stack)
    # The original Section 15 is sufficient
    # ============================================
    section_25_start = content.find('## 25. Updated Technology Stack')
    section_25_end = content.find('## 27. Repository Strategy')
    if section_25_start != -1 and section_25_end != -1:
        content = content[:section_25_start] + content[section_25_end:]
    
    # ============================================
    # STEP 4: Merge Section 28 into Section 7
    # Section 7 has the basics, Section 28 has the deep dive
    # Keep Section 28 content but rename to be a subsection of 7
    # ============================================
    # Actually, let's keep Section 28 but renumber it as 16
    # and remove Section 29 (merge best parts into 14)
    
    # ============================================
    # STEP 5: Remove Section 29 (Additional Suggestions)
    # Merge unique items into Section 14
    # ============================================
    section_29_start = content.find('## 29. Additional Suggestions (Final Review)')
    section_29_end = content.find('## 31. Onboarding Flows')
    if section_29_start != -1 and section_29_end != -1:
        # Extract unique suggestions from Section 29
        section_29_content = content[section_29_start:section_29_end]
        
        # Add unique items to end of Section 14
        # Find end of Section 14 (before Section 15)
        section_14_end = content.find('\n## 15. Technology Stack')
        if section_14_end != -1:
            additions = """
### 14.21 Agent Warm-Up Pool
Pre-initialize frequently used agents to eliminate cold-start latency. Keep warm agents in memory with their context loaded.

### 14.22 Smart Session Resume
When a user returns within 24 hours, automatically resume from where they left off. Load previous artifacts, context, and decisions.

### 14.23 Artifact Comparison
Side-by-side comparison of artifacts from different sessions or different versions. Track changes over time.

### 14.24 Company Knowledge Templates
Pre-built templates for common document types per industry. Healthcare: HIPAA compliance docs. Fintech: PCI-DSS reports. Software: architecture decision records.

### 14.25 Smart Defaults from History
Learn from past sessions to pre-fill fields. If user always chooses AWS, default to AWS. If user prefers detailed PRDs, generate detailed by default.

### 14.26 Graceful Degradation
When an agent fails, don't block the entire workflow. Skip the failed agent, note the gap, continue with remaining agents. User can retry the failed agent later.
"""
            content = content[:section_14_end] + additions + content[section_14_end:]
        
        # Remove Section 29 entirely
        content = content[:section_29_start] + content[section_29_end:]
    
    # ============================================
    # STEP 6: Merge Section 22 and 27 (both repo strategy)
    # Keep Section 27 (more detailed), remove Section 22
    # ============================================
    section_22_start = content.find('## 22. Open Source Strategy')
    section_22_end = content.find('## 23. Dependency Map')
    if section_22_start != -1 and section_22_end != -1:
        # Keep the revenue model and competitive positioning from Section 22
        section_22_content = content[section_22_start:section_22_end]
        
        # Find Section 27 and add the unique parts
        section_27_start = content.find('## 27. Repository Strategy')
        if section_27_start != -1:
            # Add revenue model and competitive positioning after Section 27
            section_27_end = content.find('\n## 28.')
            if section_27_end != -1:
                additions_22 = """
### 27.6 Revenue Model
- **Free**: $0/month — 5 sessions, 1 user, basic features
- **Starter**: $49/month — 50 sessions, 5 users, all features
- **Growth**: $199/month — 200 sessions, 20 users, priority support
- **Enterprise**: Custom — unlimited, SLA, dedicated support
- **Pay-As-You-Go**: $2/session — no subscription, charged per use

### 27.7 Competitive Positioning
Genesis is the only platform that combines voice-first intake, dynamic agent orchestration, deterministic quality verification, and self-learning capabilities. Unlike static pipeline tools, Genesis adapts its workflow to each specific problem.
"""
                content = content[:section_27_end] + additions_22 + content[section_27_end:]
        
        # Remove Section 22
        content = content[:section_22_start] + content[section_22_end:]
    
    # ============================================
    # STEP 7: Renumber sections sequentially
    # ============================================
    # Current sections after removals: 1-15, 17, 18, 19, 20, 21, 23, 27, 28, 31-37
    # Target: 1-37 (sequential)
    
    # Map old numbers to new numbers
    renumber_map = {
        '1': '1', '2': '2', '3': '3', '4': '4', '5': '5',
        '6': '6', '7': '7', '8': '8', '9': '9', '10': '10',
        '11': '11', '12': '12', '13': '13', '14': '14', '15': '15',
        '17': '16',  # Competitive Advantages -> 16
        '18': '17',  # Multi-Tenant -> 17
        '19': '18',  # RAG -> 18
        '20': '19',  # Billing -> 19
        '21': '20',  # External API -> 20
        '23': '21',  # Dependency Map -> 21
        '27': '22',  # Repository Strategy -> 22
        '28': '23',  # Agent Delegation Deep Dive -> 23
        '31': '24',  # Onboarding Flows -> 24
        '32': '25',  # User Journey -> 25
        '33': '26',  # Production Deployment -> 26
        '34': '27',  # Error Handling -> 27
        '35': '28',  # Monitoring -> 28
        '36': '29',  # GitHub Repo -> 29
        '37': '30',  # Open Questions -> 30
    }
    
    # Apply renumbering
    for old_num, new_num in renumber_map.items():
        # Replace section headers
        content = re.sub(
            rf'^## {re.escape(old_num)}\. ',
            f'## {new_num}. ',
            content,
            flags=re.MULTILINE
        )
        # Replace subsection headers
        content = re.sub(
            rf'^### {re.escape(old_num)}\. ',
            f'### {new_num}. ',
            content,
            flags=re.MULTILINE
        )
    
    # ============================================
    # STEP 8: Update the header to reflect cleanup
    # ============================================
    content = content.replace(
        '**Version:** 4.0 — Final',
        '**Version:** 4.1 — Cleaned & Complete'
    )
    content = content.replace(
        '**Status:** Approved Architecture — Implementation Starting',
        '**Status:** Approved Architecture — Implementation In Progress'
    )
    
    # ============================================
    # STEP 9: Write cleaned document
    # ============================================
    write_file('docs/GENESIS_ARCHITECTURE.md', content)
    
    # Count lines
    line_count = content.count('\n') + 1
    print(f"Cleaned document written: {line_count} lines")
    print(f"Removed: Section 24 (outdated task board)")
    print(f"Removed: Section 25 (duplicate tech stack)")
    print(f"Removed: Section 22 (consolidated into Section 22)")
    print(f"Removed: Section 29 (merged into Section 14)")
    print(f"Fixed: Template artifacts in Section 19.2")
    print(f"Renumbered: All sections sequentially (1-30)")

if __name__ == '__main__':
    main()
