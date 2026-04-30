/**
 * @module intentRouter/domains
 * @description Domain definitions with required agents and skills per domain
 * 
 * Each domain has a pre-configured swarm of agents, skills, and compliance
 * standards. The Intent Router selects the appropriate domain based on
 * user input analysis.
 *
 * TODO (Phase 2 — Dynamic Agent Registry):
 *   Currently agents are hardcoded in DOMAIN_CONFIGS. For the flywheel vision,
 *   agents should be registered dynamically via DB-backed registry:
 *
 *   1. Add `agentRegistry` table to schema (agentId, name, domain, phase,
 *      capabilities, model, outputKey, artifactType, active)
 *   2. Replace DOMAIN_CONFIGS with a query: `getDomainConfig(domain)` that
 *      fetches active agents from the registry for a given domain
 *   3. New agents created by the gap-detection flywheel auto-register here
 *   4. Support agent versioning — when an agent is upgraded, old version
 *      stays in registry for in-flight DAGs to reference
 *   5. Admin UI to enable/disable agents per domain without code changes
 *
 *   Migration path: Keep DOMAIN_CONFIGS as fallback default. On startup,
 *   seed registry from these configs if registry is empty. After that,
 *   all reads go to DB.
 */
     9|
    10|import type { DomainConfig, DomainPatterns } from "./types";
    11|
    12|// ============================================
    13|// DOMAIN CONFIGURATIONS
    14|// ============================================
    15|
    16|export const DOMAIN_CONFIGS: Record<string, DomainConfig> = {
    17|  software: {
    18|    domain: "software",
    19|    name: "Product Development",
    20|    description: "Full software product development lifecycle",
    21|    agents: [
    22|      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "vision_statement", artifactType: "vision" },
    23|      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "use_cases", artifactType: "useCases" },
    24|      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "user_personas", artifactType: "userPersonas" },
    25|      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "google/gemini-2.5-pro", required: true, outputKey: "business_requirements", artifactType: "brd" },
    26|      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "product_requirements", artifactType: "prd" },
    27|      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "system_architecture", artifactType: "techArchitecture" },
    28|      { agentId: "agent-07-design", name: "UI/UX Design", phase: 4, dependencies: ["agent-05-prd"], model: "google/gemini-2.5-pro", required: false, outputKey: "ui_design", artifactType: "uiDesign" },
    29|      { agentId: "agent-08-bom", name: "Bill of Materials", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.0-flash", required: false, outputKey: "bill_of_materials", artifactType: "bom" },
    30|      { agentId: "agent-09-implementation", name: "Implementation Plan", phase: 6, dependencies: ["agent-06-architecture", "agent-07-design"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "implementation_plan", artifactType: "implementationPlan" },
    31|      { agentId: "agent-10-testcases", name: "Test Cases", phase: 6, dependencies: ["agent-05-prd"], model: "google/gemini-2.5-pro", required: false, outputKey: "test_cases", artifactType: "testCases" },
    32|      { agentId: "agent-11-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "anthropic/claude-sonnet-4", required: false, outputKey: "security_spec", artifactType: "securitySpec" },
    33|      { agentId: "agent-12-devops", name: "DevOps Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.5-pro", required: false, outputKey: "devops_spec", artifactType: "devopsSpec" },
    34|      { agentId: "agent-13-database", name: "Database Design", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.5-pro", required: false, outputKey: "database_design", artifactType: "databaseDesign" },
    35|      { agentId: "agent-14-api", name: "API Design", phase: 5, dependencies: ["agent-06-architecture"], model: "google/gemini-2.5-pro", required: false, outputKey: "api_design", artifactType: "apiDesign" },
    36|      { agentId: "agent-15-styleguide", name: "Style Guide", phase: 4, dependencies: ["agent-07-design"], model: "google/gemini-2.5-pro", required: false, outputKey: "style_guide", artifactType: "styleGuide" },
    37|      { agentId: "agent-16-mockups", name: "Mockup Generation", phase: 5, dependencies: ["agent-07-design", "agent-15-styleguide"], model: "google/gemini-2.5-pro", required: false, outputKey: "mockups", artifactType: "mockups" },
    38|      { agentId: "agent-17-flows", name: "UI Flows", phase: 5, dependencies: ["agent-07-design"], model: "google/gemini-2.5-pro", required: false, outputKey: "ui_flows", artifactType: "uiFlows" },
    39|      { agentId: "agent-18-roadmap", name: "Roadmap", phase: 7, dependencies: ["agent-09-implementation"], model: "google/gemini-2.5-pro", required: false, outputKey: "roadmap", artifactType: "roadmap" },
    40|      { agentId: "agent-19-gtm", name: "Go-to-Market", phase: 7, dependencies: ["agent-04-brd", "agent-03-personas"], model: "google/gemini-2.5-pro", required: false, outputKey: "gtm_strategy", artifactType: "gtm" },
    41|      { agentId: "agent-20-data", name: "Synthetic Data", phase: 6, dependencies: ["agent-13-database"], model: "google/gemini-2.5-pro", required: false, outputKey: "synthetic_data", artifactType: "syntheticData" },
    42|    ],
    43|    skills: [
    44|      "aicoe-vision-strategy",
    45|      "aicoe-use-case-generation",
    46|      "aicoe-user-personas",
    47|      "aicoe-business-requirements",
    48|      "aicoe-prd-generation",
    49|      "aicoe-architecture-diagram",
    50|      "aicoe-mockup-generation",
    51|      "aicoe-bom-generation",
    52|      "aicoe-implementation-plan",
    53|      "aicoe-test-case-generation",
    54|      "aicoe-security-spec",
    55|      "aicoe-devops-spec",
    56|      "aicoe-database-design",
    57|      "aicoe-api-design",
    58|      "aicoe-style-guide",
    59|      "aicoe-ui-flows",
    60|      "aicoe-roadmap-generation",
    61|      "aicoe-gtm-strategy",
    62|      "aicoe-synthetic-data-generation",
    63|      "aicoe-architecture-diagram",
    64|    ],
    65|    complianceStandards: [],
    66|    artifactTypes: [
    67|      "vision-statement",
    68|      "use-cases",
    69|      "user-personas",
    70|      "brd",
    71|      "prd",
    72|      "architecture",
    73|      "design",
    74|      "bom",
    75|      "implementation-plan",
    76|      "test-cases",
    77|      "security-spec",
    78|      "devops-spec",
    79|      "database-design",
    80|      "api-design",
    81|      "style-guide",
    82|      "mockups",
    83|      "ui-flows",
    84|      "roadmap",
    85|      "gtm-strategy",
    86|      "synthetic-data",
    87|    ],
    88|  },
    89|
    90|  healthcare: {
    91|    domain: "healthcare",
    92|    name: "Healthcare Product Development",
    93|    description: "HIPAA-compliant healthcare application development",
    94|    agents: [
    95|      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "vision_statement", artifactType: "vision" },
    96|      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "use_cases", artifactType: "useCases" },
    97|      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "user_personas", artifactType: "userPersonas" },
    98|      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "google/gemini-2.5-pro", required: true, outputKey: "business_requirements", artifactType: "brd" },
    99|      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "product_requirements", artifactType: "prd" },
   100|      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "system_architecture", artifactType: "techArchitecture" },
   101|      { agentId: "agent-07-hipaa", name: "HIPAA Compliance", phase: 4, dependencies: ["agent-04-brd"], model: "ollama/llama3.3:70b", required: true, outputKey: "hipaa_compliance", artifactType: "hipaaCompliance" },
   102|      { agentId: "agent-08-implementation", name: "Implementation Plan", phase: 5, dependencies: ["agent-06-architecture", "agent-07-hipaa"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "implementation_plan", artifactType: "implementationPlan" },
   103|      { agentId: "agent-09-testcases", name: "Test Cases", phase: 5, dependencies: ["agent-05-prd", "agent-07-hipaa"], model: "google/gemini-2.5-pro", required: true, outputKey: "test_cases", artifactType: "testCases" },
   104|      { agentId: "agent-10-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "security_spec", artifactType: "securitySpec" },
   105|    ],
   106|    skills: [
   107|      "aicoe-vision-strategy",
   108|      "aicoe-use-case-generation",
   109|      "aicoe-user-personas",
   110|      "aicoe-business-requirements",
   111|      "aicoe-prd-generation",
   112|      "aicoe-architecture-diagram",
   113|      "aicoe-hipaa-compliance",
   114|      "aicoe-implementation-plan",
   115|      "aicoe-test-case-generation",
   116|      "aicoe-security-spec",
   117|    ],
   118|    complianceStandards: ["HIPAA"],
   119|    artifactTypes: [
   120|      "vision-statement",
   121|      "use-cases",
   122|      "user-personas",
   123|      "brd",
   124|      "prd",
   125|      "architecture",
   126|      "hipaa-compliance",
   127|      "implementation-plan",
   128|      "test-cases",
   129|      "security-spec",
   130|    ],
   131|  },
   132|
   133|  fintech: {
   134|    domain: "fintech",
   135|    name: "Financial Technology Development",
   136|    description: "PCI-DSS compliant fintech application development",
   137|    agents: [
   138|      { agentId: "agent-01-vision", name: "Vision & Strategy", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "vision_statement", artifactType: "vision" },
   139|      { agentId: "agent-02-usecases", name: "Use Cases", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "use_cases", artifactType: "useCases" },
   140|      { agentId: "agent-03-personas", name: "User Personas", phase: 2, dependencies: ["agent-01-vision"], model: "google/gemini-2.5-pro", required: true, outputKey: "user_personas", artifactType: "userPersonas" },
   141|      { agentId: "agent-04-brd", name: "Business Requirements", phase: 3, dependencies: ["agent-02-usecases"], model: "google/gemini-2.5-pro", required: true, outputKey: "business_requirements", artifactType: "brd" },
   142|      { agentId: "agent-05-prd", name: "Product Requirements", phase: 3, dependencies: ["agent-02-usecases", "agent-03-personas"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "product_requirements", artifactType: "prd" },
   143|      { agentId: "agent-06-architecture", name: "Architecture", phase: 4, dependencies: ["agent-05-prd"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "system_architecture", artifactType: "techArchitecture" },
   144|      { agentId: "agent-07-pcidss", name: "PCI-DSS Compliance", phase: 4, dependencies: ["agent-04-brd"], model: "ollama/llama3.3:70b", required: true, outputKey: "pci_dss_compliance", artifactType: "pciDssCompliance" },
   145|      { agentId: "agent-08-implementation", name: "Implementation Plan", phase: 5, dependencies: ["agent-06-architecture", "agent-07-pcidss"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "implementation_plan", artifactType: "implementationPlan" },
   146|      { agentId: "agent-09-testcases", name: "Test Cases", phase: 5, dependencies: ["agent-05-prd", "agent-07-pcidss"], model: "google/gemini-2.5-pro", required: true, outputKey: "test_cases", artifactType: "testCases" },
   147|      { agentId: "agent-10-security", name: "Security Spec", phase: 5, dependencies: ["agent-06-architecture"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "security_spec", artifactType: "securitySpec" },
   148|    ],
   149|    skills: [
   150|      "aicoe-vision-strategy",
   151|      "aicoe-use-case-generation",
   152|      "aicoe-user-personas",
   153|      "aicoe-business-requirements",
   154|      "aicoe-prd-generation",
   155|      "aicoe-architecture-diagram",
   156|      "aicoe-pci-dss-compliance",
   157|      "aicoe-implementation-plan",
   158|      "aicoe-test-case-generation",
   159|      "aicoe-security-spec",
   160|    ],
   161|    complianceStandards: ["PCI-DSS"],
   162|    artifactTypes: [
   163|      "vision-statement",
   164|      "use-cases",
   165|      "user-personas",
   166|      "brd",
   167|      "prd",
   168|      "architecture",
   169|      "pcidss-compliance",
   170|      "implementation-plan",
   171|      "test-cases",
   172|      "security-spec",
   173|    ],
   174|  },
   175|
   176|  marketing: {
   177|    domain: "marketing",
   178|    name: "Marketing & Growth",
   179|    description: "Marketing strategy and campaign development",
   180|    agents: [
   181|      { agentId: "agent-01-market-research", name: "Market Research", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "market_research", artifactType: "marketResearch" },
   182|      { agentId: "agent-02-audience", name: "Audience Analysis", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "audience_analysis", artifactType: "audienceAnalysis" },
   183|      { agentId: "agent-03-brand", name: "Brand Strategy", phase: 2, dependencies: ["agent-01-market-research"], model: "google/gemini-2.5-pro", required: true, outputKey: "brand_strategy", artifactType: "brandStrategy" },
   184|      { agentId: "agent-04-content", name: "Content Strategy", phase: 3, dependencies: ["agent-03-brand"], model: "google/gemini-2.5-pro", required: true, outputKey: "content_strategy", artifactType: "contentStrategy" },
   185|      { agentId: "agent-05-campaign", name: "Campaign Planning", phase: 4, dependencies: ["agent-04-content"], model: "google/gemini-2.5-pro", required: true, outputKey: "campaign_plan", artifactType: "campaignPlan" },
   186|      { agentId: "agent-06-creative", name: "Creative Generation", phase: 4, dependencies: ["agent-05-campaign"], model: "google/gemini-2.5-pro", required: false, outputKey: "creative_brief", artifactType: "creativeBrief" },
   187|      { agentId: "agent-07-analytics", name: "Analytics Framework", phase: 5, dependencies: ["agent-05-campaign"], model: "google/gemini-2.5-pro", required: false, outputKey: "analytics_framework", artifactType: "analyticsFramework" },
   188|    ],
   189|    skills: [
   190|      "aicoe-market-research",
   191|      "aicoe-audience-analysis",
   192|      "aicoe-brand-strategy",
   193|      "aicoe-content-strategy",
   194|      "aicoe-campaign-planning",
   195|      "aicoe-creative-generation",
   196|      "aicoe-analytics-framework",
   197|    ],
   198|    complianceStandards: [],
   199|    artifactTypes: [
   200|      "market-research",
   201|      "audience-analysis",
   202|      "brand-strategy",
   203|      "content-strategy",
   204|      "campaign-plan",
   205|      "creative-brief",
   206|      "analytics-framework",
   207|    ],
   208|  },
   209|
   210|  legal: {
   211|    domain: "legal",
   212|    name: "Legal & Compliance",
   213|    description: "Legal document analysis and compliance review",
   214|    agents: [
   215|      { agentId: "agent-01-intake", name: "Intake & Analysis", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "legal_intake", artifactType: "legalIntake" },
   216|      { agentId: "agent-02-research", name: "Legal Research", phase: 2, dependencies: ["agent-01-intake"], model: "google/gemini-2.5-pro", required: true, outputKey: "legal_research", artifactType: "legalResearch" },
   217|      { agentId: "agent-03-document", name: "Document Analysis", phase: 2, dependencies: ["agent-01-intake"], model: "google/gemini-2.5-pro", required: true, outputKey: "document_analysis", artifactType: "documentAnalysis" },
   218|      { agentId: "agent-04-compliance", name: "Compliance Check", phase: 3, dependencies: ["agent-02-research"], model: "google/gemini-2.5-pro", required: true, outputKey: "compliance_check", artifactType: "complianceCheck" },
   219|      { agentId: "agent-05-contract", name: "Contract Drafting", phase: 4, dependencies: ["agent-04-compliance"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "contract_draft", artifactType: "contractDraft" },
   220|      { agentId: "agent-06-risk", name: "Risk Assessment", phase: 4, dependencies: ["agent-04-compliance"], model: "google/gemini-2.5-pro", required: false, outputKey: "risk_assessment", artifactType: "riskAssessment" },
   221|      { agentId: "agent-07-recommendation", name: "Recommendation", phase: 5, dependencies: ["agent-05-contract", "agent-06-risk"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "recommendation", artifactType: "recommendation" },
   222|    ],
   223|    skills: [
   224|      "aicoe-legal-intake",
   225|      "aicoe-legal-research",
   226|      "aicoe-document-analysis",
   227|      "aicoe-compliance-check",
   228|      "aicoe-contract-drafting",
   229|      "aicoe-risk-assessment",
   230|      "aicoe-legal-recommendation",
   231|    ],
   232|    complianceStandards: [],
   233|    artifactTypes: [
   234|      "legal-intake",
   235|      "legal-research",
   236|      "document-analysis",
   237|      "compliance-check",
   238|      "contract-draft",
   239|      "risk-assessment",
   240|      "recommendation",
   241|    ],
   242|  },
   243|
   244|  research: {
   245|    domain: "research",
   246|    name: "Research & Analysis",
   247|    description: "Academic and market research analysis",
   248|    agents: [
   249|      { agentId: "agent-01-query", name: "Query Planning", phase: 1, dependencies: [], model: "google/gemini-2.5-pro", required: true, outputKey: "query_plan", artifactType: "queryPlan" },
   250|      { agentId: "agent-02-search", name: "Search & Collection", phase: 2, dependencies: ["agent-01-query"], model: "google/gemini-2.5-pro", required: true, outputKey: "search_results", artifactType: "searchResults" },
   251|      { agentId: "agent-03-analysis", name: "Data Analysis", phase: 3, dependencies: ["agent-02-search"], model: "google/gemini-2.5-pro", required: true, outputKey: "data_analysis", artifactType: "dataAnalysis" },
   252|      { agentId: "agent-04-synthesis", name: "Synthesis", phase: 4, dependencies: ["agent-03-analysis"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "synthesis", artifactType: "synthesis" },
   253|      { agentId: "agent-05-report", name: "Report Writing", phase: 5, dependencies: ["agent-04-synthesis"], model: "anthropic/claude-sonnet-4", required: true, outputKey: "research_report", artifactType: "researchReport" },
   254|      { agentId: "agent-06-citation", name: "Citation Management", phase: 5, dependencies: ["agent-04-synthesis"], model: "google/gemini-2.5-pro", required: false, outputKey: "citations", artifactType: "citations" },
   255|    ],
   256|    skills: [
   257|      "aicoe-query-planning",
   258|      "aicoe-search-collection",
   259|      "aicoe-data-analysis",
   260|      "aicoe-research-synthesis",
   261|      "aicoe-report-writing",
   262|      "aicoe-citation-management",
   263|    ],
   264|    complianceStandards: [],
   265|    artifactTypes: [
   266|      "query-plan",
   267|      "search-results",
   268|      "data-analysis",
   269|      "synthesis",
   270|      "research-report",
   271|      "citations",
   272|    ],
   273|  },
   274|};
   275|
   276|// ============================================
   277|// DOMAIN DETECTION PATTERNS
   278|// ============================================
   279|
   280|export const DOMAIN_PATTERNS: DomainPatterns[] = [
   281|  {
   282|    domain: "healthcare",
   283|    keywords: [
   284|      "healthcare", "medical", "patient", "clinical", "hospital",
   285|      "health", "diagnosis", "treatment", "ehr", "emr", "pharma",
   286|      "telemedicine", "telehealth", "biotech", "life sciences",
   287|    ],
   288|    phrases: [
   289|      "hipaa compliant", "patient portal", "electronic health",
   290|      "medical records", "clinical trial", "health app",
   291|      "telemedicine platform", "healthcare application",
   292|    ],
   293|    complianceKeywords: ["hipaa", "hitech", "phi", "protected health"],
   294|    techKeywords: ["hl7", "fhir", "dicom", "epic", "cerner"],
   295|  },
   296|  {
   297|    domain: "fintech",
   298|    keywords: [
   299|      "fintech", "financial", "banking", "payment", "insurance",
   300|      "investment", "trading", "lending", "credit", "debit",
   301|      "wallet", "blockchain", "defi", "crypto", "neobank",
   302|    ],
   303|    phrases: [
   304|      "pci compliant", "payment processing", "digital wallet",
   305|      "money transfer", "loan application", "trading platform",
   306|      "banking app", "financial application",
   307|    ],
   308|    complianceKeywords: ["pci-dss", "sox", "gdpr", "aml", "kyc"],
   309|    techKeywords: ["stripe", "plaid", "dwolla", "mastercard", "visa"],
   310|  },
   311|  {
   312|    domain: "marketing",
   313|    keywords: [
   314|      "marketing", "brand", "campaign", "advertising", "content",
   315|      "social media", "seo", "sem", "ppc", "influencer",
   316|      "growth", "acquisition", "retention", "engagement", "funnel",
   317|    ],
   318|    phrases: [
   319|      "marketing strategy", "brand awareness", "lead generation",
   320|      "content marketing", "social media campaign", "growth hacking",
   321|      "customer acquisition", "go to market",
   322|    ],
   323|    complianceKeywords: [],
   324|    techKeywords: ["google analytics", "hubspot", "salesforce", "mailchimp"],
   325|  },
   326|  {
   327|    domain: "legal",
   328|    keywords: [
   329|      "legal", "law", "contract", "compliance", "regulation",
   330|      "litigation", "intellectual property", "patent", "trademark",
   331|      "copyright", "nda", "agreement", "statute", "jurisdiction",
   332|    ],
   333|    phrases: [
   334|      "legal review", "contract review", "compliance audit",
   335|      "regulatory compliance", "legal document", "due diligence",
   336|    ],
   337|    complianceKeywords: ["gdpr", "ccpa", "sox", "basel", "mifid"],
   338|    techKeywords: [],
   339|  },
   340|  {
   341|    domain: "research",
   342|    keywords: [
   343|      "research", "study", "analysis", "investigation", "survey",
   344|      "experiment", "hypothesis", "methodology", "literature",
   345|      "academic", "paper", "thesis", "journal", "peer review",
   346|    ],
   347|    phrases: [
   348|      "research paper", "literature review", "market analysis",
   349|      "competitive analysis", "case study", "white paper",
   350|    ],
   351|    complianceKeywords: [],
   352|    techKeywords: [],
   353|  },
   354|  {
   355|    domain: "software",
   356|    keywords: [
   357|      "software", "app", "application", "platform", "system",
   358|      "api", "database", "frontend", "backend", "mobile",
   359|      "web", "saas", "paas", "cloud", "microservices",
   360|      "deploy", "docker", "kubernetes", "ci/cd", "git",
   361|    ],
   362|    phrases: [
   363|      "build an app", "develop a platform", "software development",
   364|      "web application", "mobile app", "saas product",
   365|      "api development", "system architecture",
   366|    ],
   367|    complianceKeywords: [],
   368|    techKeywords: ["react", "node", "python", "typescript", "aws", "gcp", "azure"],
   369|  },
   370|];
   371|