# Use Case Patterns and Domain Examples

## Purpose

Common patterns and domain-specific examples for strategic use cases. This reference provides reusable patterns for actor identification, workflow structures, business rules, and complete examples across different industries.

**For use case generation**: See `SKILL.md`
**For strategic guidelines**: See `strategic-guidelines.md`
**For XML template**: See `template.md`

---

## Actor Identification Patterns

### Primary Actors

**Definition**: End users who directly benefit from the use case or business roles that initiate workflows.

**Characteristics**:
- Directly interact with the system/capability
- Receive primary business value
- Initiate or drive the workflow
- Customer-facing or decision-making roles

**Examples Across Domains**:
- **Financial Services**: Retail Banking Customer, Wealth Manager, Loan Officer, Relationship Manager
- **Healthcare**: Patient, Clinician, Physician, Nurse Practitioner
- **Retail**: Customer, Store Manager, Category Manager, Inventory Planner
- **Manufacturing**: Production Manager, Quality Engineer, Supply Chain Manager
- **Education**: Student, Instructor, Administrator, Department Head

### Secondary Actors

**Definition**: Supporting roles that enable the use case but aren't the primary beneficiaries.

**Characteristics**:
- Support the primary actor
- Provide oversight or governance
- Enable compliance or operations
- Technical or administrative roles

**Examples Across Domains**:
- **Financial Services**: Compliance Officer, Risk Manager, Operations Manager, Branch Manager
- **Healthcare**: Medical Records Administrator, Compliance Officer, Department Head
- **Retail**: Store Associate, Merchandising Team, Distribution Center Manager
- **Manufacturing**: Maintenance Technician, Safety Officer, Logistics Coordinator
- **Education**: Academic Advisor, Registrar, IT Support, Career Services

### Actor XML Structure

```xml
<actors>
    <primary_actor>Retail Banking Customer</primary_actor>
    <secondary_actors>
        <actor>Customer Service Representative</actor>
        <actor>Branch Manager</actor>
        <actor>Relationship Manager</actor>
        <actor>Compliance Officer</actor>
    </secondary_actors>
</actors>
```

---

## Workflow Patterns

### Pattern 1: Discovery & Analysis

**Use When**: User needs insights, recommendations, or analysis

**Structure**:
1. User initiates request or query
2. System analyzes context and requirements
3. AI capabilities process and generate insights
4. Results presented with business context
5. User takes informed action

**Example (Financial Services)**:
```xml
<main_flow>
    <step number="1">Customer requests personalized financial guidance</step>
    <step number="2">System analyzes customer profile, goals, and financial situation</step>
    <step number="3">AI generates tailored recommendations and action plans</step>
    <step number="4">Recommendations presented with clear rationale and options</step>
    <step number="5">Customer makes informed decision with confidence</step>
</main_flow>
```

**Example (Healthcare)**:
```xml
<main_flow>
    <step number="1">Clinician accesses patient data for diagnosis support</step>
    <step number="2">System analyzes patient history, symptoms, and test results</step>
    <step number="3">AI synthesizes clinical evidence and generates differential diagnosis</step>
    <step number="4">Evidence-based recommendations presented with supporting literature</step>
    <step number="5">Clinician makes informed clinical decision</step>
</main_flow>
```

---

### Pattern 2: Automation & Efficiency

**Use When**: Automating routine processes or operations

**Structure**:
1. Business process triggers automation
2. System handles routine operations
3. Exceptions escalated to human oversight
4. Results validated and confirmed
5. Strategic outcomes achieved

**Example (Retail)**:
```xml
<main_flow>
    <step number="1">Inventory levels trigger automated replenishment analysis</step>
    <step number="2">System analyzes demand patterns, seasonality, and supply chain factors</step>
    <step number="3">AI generates optimized ordering recommendations</step>
    <step number="4">Exceptions requiring human judgment escalated to planners</step>
    <step number="5">Inventory optimization achieved with minimal manual intervention</step>
</main_flow>
```

**Example (Manufacturing)**:
```xml
<main_flow>
    <step number="1">Production schedule triggers quality prediction analysis</step>
    <step number="2">System monitors production parameters and historical quality data</step>
    <step number="3">AI identifies potential quality issues before they occur</step>
    <step number="4">Alerts generated for operators to adjust process parameters</step>
    <step number="5">Proactive quality management reduces defects and waste</step>
</main_flow>
```

---

### Pattern 3: Prediction & Recommendation

**Use When**: Providing predictive insights or recommendations

**Structure**:
1. System monitors business context
2. AI analyzes patterns and trends
3. Predictive insights generated
4. Recommendations provided to decision-makers
5. Business actions optimized

**Example (Financial Services)**:
```xml
<main_flow>
    <step number="1">System continuously monitors customer behavior and life events</step>
    <step number="2">AI analyzes patterns indicating financial needs or opportunities</step>
    <step number="3">Personalized product recommendations generated</step>
    <step number="4">Relationship manager receives actionable insights for customer outreach</step>
    <step number="5">Proactive customer engagement enhances satisfaction and cross-sell</step>
</main_flow>
```

**Example (Healthcare)**:
```xml
<main_flow>
    <step number="1">System monitors patient population health metrics</step>
    <step number="2">AI identifies patients at risk for specific conditions</step>
    <step number="3">Preventive care recommendations generated</step>
    <step number="4">Care coordinators receive prioritized intervention list</step>
    <step number="5">Proactive care management improves outcomes and reduces costs</step>
</main_flow>
```

---

## Business Rules Patterns

### Compliance & Governance Rules

**Purpose**: Ensure regulatory compliance and governance requirements

**Pattern**:
```xml
<business_rules>
    <rule id="BR001">All [entity] interactions must maintain data privacy compliance with applicable regulations</rule>
    <rule id="BR002">[Action] requires appropriate disclosures and [compliance requirement] assessments</rule>
    <rule id="BR003">System must maintain audit trail of all [critical decisions] for governance oversight</rule>
</business_rules>
```

**Examples by Domain**:

**Financial Services**:
```xml
<business_rules>
    <rule id="BR001">All customer interactions must maintain data privacy compliance with applicable financial regulations</rule>
    <rule id="BR002">Financial recommendations require appropriate disclosures and suitability assessments</rule>
    <rule id="BR003">System must maintain audit trail of all decision points for regulatory compliance</rule>
</business_rules>
```

**Healthcare**:
```xml
<business_rules>
    <rule id="BR001">All patient data access must comply with HIPAA privacy and security requirements</rule>
    <rule id="BR002">Clinical decision support must preserve clinician autonomy and professional judgment</rule>
    <rule id="BR003">System must maintain comprehensive audit logs for quality assurance and compliance</rule>
</business_rules>
```

---

### Operational Constraints Rules

**Purpose**: Define operational boundaries and constraints

**Pattern**:
```xml
<business_rules>
    <rule id="BR001">[Entity] consent required before [action] features are enabled</rule>
    <rule id="BR002">[Process] must complete before [dependent process] can initiate</rule>
    <rule id="BR003">System must maintain [quality standard] throughout [operation]</rule>
</business_rules>
```

**Examples**:

**Retail**:
```xml
<business_rules>
    <rule id="BR001">Customer consent required before personalization features are enabled</rule>
    <rule id="BR002">Inventory verification must complete before order confirmation</rule>
    <rule id="BR003">System must maintain price consistency across all customer touchpoints</rule>
</business_rules>
```

**Manufacturing**:
```xml
<business_rules>
    <rule id="BR001">Quality inspection required before batch approval for shipment</rule>
    <rule id="BR002">Safety protocols must be verified before production line startup</rule>
    <rule id="BR003">System must maintain traceability for all materials and components</rule>
</business_rules>
```

---

### Business Logic Rules

**Purpose**: Define business decision logic and prioritization

**Pattern**:
```xml
<business_rules>
    <rule id="BR001">[High-value entity] receive priority [treatment] to [specialized resources]</rule>
    <rule id="BR002">[Complex transactions] require [approval level] approval workflows</rule>
    <rule id="BR003">[Condition] triggers escalation to [appropriate authority]</rule>
</business_rules>
```

**Examples**:

**Financial Services**:
```xml
<business_rules>
    <rule id="BR001">High-value customers receive priority routing to specialized relationship teams</rule>
    <rule id="BR002">Complex transactions require multi-level approval workflows</rule>
    <rule id="BR003">Risk threshold exceedances trigger escalation to risk management team</rule>
</business_rules>
```

**Healthcare**:
```xml
<business_rules>
    <rule id="BR001">Critical patient alerts receive priority notification to on-call providers</rule>
    <rule id="BR002">High-risk procedures require peer review and approval</rule>
    <rule id="BR003">Abnormal results trigger automated care coordinator notification</rule>
</business_rules>
```

---

## Complete Examples by Domain

### Financial Services: AI-Powered Customer Experience

```xml
<use_case id="UC001">
    <title>AI-Powered Customer Experience Enhancement</title>
    <priority>High</priority>
    <status>Draft</status>

    <actors>
        <primary_actor>Retail Banking Customer</primary_actor>
        <secondary_actors>
            <actor>Customer Service Representative</actor>
            <actor>Relationship Manager</actor>
            <actor>Branch Manager</actor>
        </secondary_actors>
    </actors>

    <description>
        <brief>Deliver personalized banking experiences through advanced AI capabilities</brief>
        <detailed>Transform customer interactions through intelligent AI technologies that understand customer context, predict needs, and provide personalized financial guidance. Enable customers to receive contextually-aware product recommendations, life event predictions, and seamless omnichannel experiences that evolve based on preferences and behavioral patterns.</detailed>
    </description>

    <preconditions>
        <condition>Customer has active banking relationship with established profile</condition>
        <condition>Customer provides appropriate consent for personalized services</condition>
    </preconditions>

    <main_flow>
        <step number="1">Customer interacts through preferred channel (mobile, web, branch, contact center)</step>
        <step number="2">System analyzes customer context, relationship history, and behavioral patterns</step>
        <step number="3">AI generates personalized recommendations and contextual guidance</step>
        <step number="4">Customer receives tailored experience with clear next steps and value proposition</step>
        <step number="5">System learns from interaction to continuously improve future experiences</step>
    </main_flow>

    <postconditions>
        <success>Customer receives highly relevant, personalized experience that meets needs and exceeds expectations</success>
        <failure>System provides standard service with manual intervention from representative</failure>
    </postconditions>

    <business_rules>
        <rule id="BR001">All customer interactions must maintain data privacy compliance with financial regulations</rule>
        <rule id="BR002">Customer consent required before enabling advanced personalization features</rule>
        <rule id="BR003">System must maintain audit trail of recommendations for governance oversight</rule>
    </business_rules>

    <notes>
        <note>Strategic benefits: Enhanced customer satisfaction through personalized experiences, increased customer engagement and loyalty, competitive differentiation in customer experience, operational efficiency through intelligent automation</note>
        <note>Success indicators: High customer satisfaction scores, strong adoption of digital channels, comprehensive understanding of customer needs, effective cross-sell and retention rates</note>
        <note>Business outcomes: Competitive differentiation in customer experience, strategic positioning as customer-centric organization, enhanced brand loyalty and customer lifetime value</note>
    </notes>
</use_case>
```

---

### Healthcare: Clinical Decision Support

```xml
<use_case id="UC002">
    <title>Clinical Decision Support Enhancement</title>
    <priority>High</priority>
    <status>Draft</status>

    <actors>
        <primary_actor>Clinician</primary_actor>
        <secondary_actors>
            <actor>Physician</actor>
            <actor>Nurse Practitioner</actor>
            <actor>Clinical Specialist</actor>
        </secondary_actors>
    </actors>

    <description>
        <brief>Augment clinical decision-making with AI-powered insights and evidence-based recommendations</brief>
        <detailed>Empower healthcare professionals with intelligent clinical decision support that synthesizes patient data, medical literature, and best practices to provide context-aware guidance at point of care. Enable rapid access to relevant clinical evidence, potential diagnosis considerations, and treatment pathway recommendations while maintaining clinician autonomy and professional judgment.</detailed>
    </description>

    <preconditions>
        <condition>Clinician has appropriate access to patient medical records</condition>
        <condition>Patient data available in integrated health information system</condition>
    </preconditions>

    <main_flow>
        <step number="1">Clinician accesses patient information during clinical encounter</step>
        <step number="2">System analyzes patient history, presenting symptoms, and diagnostic data</step>
        <step number="3">AI synthesizes clinical evidence and generates differential diagnosis considerations</step>
        <step number="4">Evidence-based treatment recommendations presented with supporting medical literature</step>
        <step number="5">Clinician makes informed decision incorporating AI insights with clinical judgment</step>
    </main_flow>

    <postconditions>
        <success>Clinician receives relevant, evidence-based guidance that enhances clinical decision-making</success>
        <failure>Clinician proceeds with standard clinical protocols without AI-enhanced support</failure>
    </postconditions>

    <business_rules>
        <rule id="BR001">All patient data access must comply with healthcare privacy regulations</rule>
        <rule id="BR002">Clinical decision support must preserve clinician autonomy and professional judgment</rule>
        <rule id="BR003">System must maintain comprehensive audit logs for quality assurance</rule>
    </business_rules>

    <notes>
        <note>Strategic benefits: Improved clinical outcomes through evidence-based care, enhanced provider confidence and efficiency, comprehensive clinical coverage across specialties, strategic position as technology-enabled healthcare organization</note>
        <note>Success indicators: High provider satisfaction and adoption, comprehensive integration into care workflows, strong clinical evidence foundation, effective support across diverse clinical scenarios</note>
        <note>Business outcomes: Enhanced quality of care, improved patient outcomes, operational excellence in clinical delivery, competitive advantage through advanced clinical capabilities</note>
    </notes>
</use_case>
```

---

### Retail: Personalized Customer Journey

```xml
<use_case id="UC003">
    <title>Personalized Omnichannel Customer Journey Optimization</title>
    <priority>High</priority>
    <status>Draft</status>

    <actors>
        <primary_actor>Retail Customer</primary_actor>
        <secondary_actors>
            <actor>Store Associate</actor>
            <actor>Category Manager</actor>
            <actor>Marketing Team</actor>
        </secondary_actors>
    </actors>

    <description>
        <brief>Create seamless, personalized shopping experiences across all customer touchpoints</brief>
        <detailed>Transform retail customer experience through AI-powered personalization that understands shopping preferences, predicts needs, and delivers contextually relevant product recommendations and promotions across digital and physical channels. Enable unified customer view that creates consistent, personalized experiences whether customers shop online, mobile, or in-store.</detailed>
    </description>

    <main_flow>
        <step number="1">Customer engages through any channel (online, mobile app, physical store)</step>
        <step number="2">System recognizes customer and analyzes shopping history and preferences</step>
        <step number="3">AI generates personalized product recommendations and relevant offers</step>
        <step number="4">Customer receives tailored experience with seamless channel transitions</step>
        <step number="5">Purchase behavior refines future personalization and improves relevance</step>
    </main_flow>

    <notes>
        <note>Strategic benefits: Enhanced customer satisfaction and loyalty, increased basket size through relevant recommendations, seamless omnichannel experience, competitive differentiation through personalization</note>
        <note>Success indicators: High customer engagement across channels, strong conversion rates, comprehensive personalization coverage, effective channel integration</note>
        <note>Business outcomes: Increased customer lifetime value, improved operational efficiency, strategic positioning as customer-centric retailer</note>
    </notes>
</use_case>
```

---

### Manufacturing: Predictive Quality Management

```xml
<use_case id="UC004">
    <title>Predictive Quality Management and Defect Prevention</title>
    <priority>High</priority>
    <status>Draft</status>

    <actors>
        <primary_actor>Quality Engineer</primary_actor>
        <secondary_actors>
            <actor>Production Manager</actor>
            <actor>Maintenance Technician</actor>
            <actor>Process Engineer</actor>
        </secondary_actors>
    </actors>

    <description>
        <brief>Predict and prevent quality issues before defects occur in manufacturing processes</brief>
        <detailed>Transform quality management through AI-powered predictive analytics that monitor production parameters, identify patterns indicating potential quality issues, and enable proactive intervention before defects materialize. Enable shift from reactive quality control to predictive quality assurance that reduces waste, improves yields, and ensures consistent product quality.</detailed>
    </description>

    <main_flow>
        <step number="1">System continuously monitors production parameters and quality indicators</step>
        <step number="2">AI analyzes patterns and detects anomalies indicating potential quality issues</step>
        <step number="3">Predictive alerts generated before defects occur with root cause insights</step>
        <step number="4">Quality engineers and operators receive actionable recommendations for intervention</step>
        <step number="5">Proactive adjustments prevent defects and maintain consistent quality</step>
    </main_flow>

    <notes>
        <note>Strategic benefits: Reduced defects and waste through prediction, improved product quality and consistency, enhanced operational efficiency, proactive quality culture</note>
        <note>Success indicators: High prediction accuracy for quality issues, strong operator adoption, comprehensive production coverage, effective defect prevention</note>
        <note>Business outcomes: Operational excellence in manufacturing, cost optimization through waste reduction, competitive advantage through quality leadership</note>
    </notes>
</use_case>
```

---

## Pattern Selection Guide

### Choose Discovery & Analysis When:
- User needs insights or recommendations
- Analysis of complex data required
- Evidence-based decision support needed
- Strategic guidance valued

### Choose Automation & Efficiency When:
- Routine processes can be automated
- Human intervention needed only for exceptions
- Operational efficiency is goal
- Consistency and speed valued

### Choose Prediction & Recommendation When:
- Future outcomes can be predicted
- Proactive action preferred
- Pattern recognition valuable
- Preventive approach desired

---

**For complete use case generation**: See `SKILL.md`
**For strategic guidelines**: See `strategic-guidelines.md`
**For quality verification**: See `reference/quality-checklist.md`
