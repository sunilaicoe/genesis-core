/**
 * @module tools/registry
 * @description Central registry of all available tools.
 * Tools are registered here and discovered by agents at runtime.
 */

import type { ToolDefinition, ToolCategory, ToolRiskLevel } from "./types";

// ============================================================
// TOOL DEFINITIONS
// ============================================================

const TOOL_DEFINITIONS: Record<string, ToolDefinition> = {

  // ──────────────────────────────────────────────────────────
  // WEB TOOLS
  // ──────────────────────────────────────────────────────────

  "web-search": {
    id: "web-search",
    name: "Web Search",
    category: "web",
    description: "Search the web using Tavily or Serper API. Returns top results with snippets.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      query: { type: "string", description: "Search query", required: true },
      maxResults: { type: "number", description: "Max results to return", required: false, default: 5 },
      searchDepth: { type: "string", description: "basic or advanced", required: false, default: "basic" },
    },
    outputSchema: {
      results: { type: "array", description: "Search results with title, url, snippet" },
      answer: { type: "string", description: "AI-generated answer (if advanced mode)" },
    },
    timeoutMs: 15000,
    rateLimit: 30,
    costPerCall: 0.005,
    enabled: true,
    provider: {
      type: "api",
      endpoint: "https://api.tavily.com/search",
      authType: "api_key",
    },
    tags: ["search", "web", "research"],
  },

  "browser-automation": {
    id: "browser-automation",
    name: "Browser Automation",
    category: "web",
    description: "Automate browser interactions — navigate pages, fill forms, extract data.",
    riskLevel: "dangerous",
    requiresApproval: true,
    inputSchema: {
      url: { type: "string", description: "URL to navigate to", required: true },
      actions: { type: "array", description: "Sequence of actions (click, type, extract)", required: true },
      waitFor: { type: "string", description: "Selector to wait for before actions", required: false },
    },
    outputSchema: {
      screenshots: { type: "array", description: "Screenshots taken during automation" },
      extractedData: { type: "object", description: "Data extracted from the page" },
      logs: { type: "array", description: "Action execution logs" },
    },
    timeoutMs: 60000,
    rateLimit: 5,
    costPerCall: 0.02,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["browser", "automation", "scraping"],
  },

  "web-scrape": {
    id: "web-scrape",
    name: "Web Data Extraction",
    category: "web",
    description: "Extract structured data from web pages using Firecrawl-style extraction.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      url: { type: "string", description: "URL to scrape", required: true },
      selector: { type: "string", description: "CSS selector for data extraction", required: false },
      format: { type: "string", description: "Output format: text, markdown, html", required: false, default: "markdown" },
    },
    outputSchema: {
      content: { type: "string", description: "Extracted content" },
      metadata: { type: "object", description: "Page metadata (title, description, etc.)" },
    },
    timeoutMs: 30000,
    rateLimit: 10,
    costPerCall: 0.01,
    enabled: true,
    provider: {
      type: "api",
      endpoint: "https://api.firecrawl.dev/v0/scrape",
      authType: "api_key",
    },
    tags: ["scrape", "extraction", "web"],
  },

  // ──────────────────────────────────────────────────────────
  // API TOOLS
  // ──────────────────────────────────────────────────────────

  "api-call": {
    id: "api-call",
    name: "External API Call",
    category: "api",
    description: "Make authenticated HTTP requests to external APIs.",
    riskLevel: "moderate",
    requiresApproval: false,
    inputSchema: {
      method: { type: "string", description: "HTTP method (GET, POST, PUT, DELETE)", required: true },
      url: { type: "string", description: "API endpoint URL", required: true },
      headers: { type: "object", description: "Request headers", required: false },
      body: { type: "object", description: "Request body (for POST/PUT)", required: false },
      auth: { type: "object", description: "Auth config {type, token, key}", required: false },
    },
    outputSchema: {
      status: { type: "number", description: "HTTP status code" },
      data: { type: "object", description: "Response data" },
      headers: { type: "object", description: "Response headers" },
    },
    timeoutMs: 30000,
    rateLimit: 60,
    costPerCall: 0.001,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["api", "http", "integration"],
  },

  // ──────────────────────────────────────────────────────────
  // CODE TOOLS
  // ──────────────────────────────────────────────────────────

  "code-generate": {
    id: "code-generate",
    name: "Code Generation",
    category: "code",
    description: "Generate code snippets, components, or full files using LLM.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      prompt: { type: "string", description: "Code generation prompt", required: true },
      language: { type: "string", description: "Target language (typescript, python, etc.)", required: true },
      framework: { type: "string", description: "Framework (react, nextjs, fastapi, etc.)", required: false },
      context: { type: "string", description: "Existing code context", required: false },
    },
    outputSchema: {
      code: { type: "string", description: "Generated code" },
      explanation: { type: "string", description: "Code explanation" },
      files: { type: "array", description: "Generated file list" },
    },
    timeoutMs: 60000,
    rateLimit: 20,
    costPerCall: 0.01,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["code", "generation", "development"],
  },

  "code-execute": {
    id: "code-execute",
    name: "Code Execution",
    category: "code",
    description: "Execute code in a sandboxed environment (almostnode or Docker).",
    riskLevel: "dangerous",
    requiresApproval: true,
    inputSchema: {
      code: { type: "string", description: "Code to execute", required: true },
      language: { type: "string", description: "Language (typescript, python)", required: true },
      timeout: { type: "number", description: "Execution timeout in seconds", required: false, default: 30 },
    },
    outputSchema: {
      stdout: { type: "string", description: "Standard output" },
      stderr: { type: "string", description: "Standard error" },
      exitCode: { type: "number", description: "Exit code" },
    },
    timeoutMs: 45000,
    rateLimit: 10,
    costPerCall: 0.005,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["code", "execution", "sandbox"],
  },

  // ──────────────────────────────────────────────────────────
  // DATA ANALYSIS TOOLS
  // ──────────────────────────────────────────────────────────

  "data-analysis": {
    id: "data-analysis",
    name: "Data Analysis",
    category: "data",
    description: "Analyze datasets — statistics, trends, correlations, outlier detection.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      data: { type: "array", description: "Dataset (array of objects or arrays)", required: true },
      analysisType: { type: "string", description: "Type: descriptive, correlation, trend, outlier", required: true },
      columns: { type: "array", description: "Columns to analyze", required: false },
    },
    outputSchema: {
      summary: { type: "object", description: "Statistical summary" },
      insights: { type: "array", description: "Key insights discovered" },
      visualizations: { type: "array", description: "Chart configurations" },
    },
    timeoutMs: 30000,
    rateLimit: 20,
    costPerCall: 0.003,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["data", "analysis", "statistics"],
  },

  "visualization": {
    id: "visualization",
    name: "Visualization Generator",
    category: "data",
    description: "Generate charts and visualizations from data.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      data: { type: "array", description: "Data to visualize", required: true },
      chartType: { type: "string", description: "Chart type: bar, line, pie, scatter, heatmap", required: true },
      title: { type: "string", description: "Chart title", required: false },
      options: { type: "object", description: "Chart options (colors, labels, etc.)", required: false },
    },
    outputSchema: {
      config: { type: "object", description: "Chart.js / Recharts config object" },
      svg: { type: "string", description: "SVG string (for static charts)" },
    },
    timeoutMs: 15000,
    rateLimit: 30,
    costPerCall: 0.002,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["visualization", "charts", "data"],
  },

  // ──────────────────────────────────────────────────────────
  // LEGAL TOOLS
  // ──────────────────────────────────────────────────────────

  "legal-database": {
    id: "legal-database",
    name: "Legal Database Search",
    category: "legal",
    description: "Search legal databases for case law, statutes, and regulations.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      query: { type: "string", description: "Legal search query", required: true },
      jurisdiction: { type: "string", description: "Jurisdiction filter", required: false },
      documentType: { type: "string", description: "Type: case, statute, regulation", required: false },
    },
    outputSchema: {
      results: { type: "array", description: "Legal documents found" },
      citations: { type: "array", description: "Formatted citations" },
    },
    timeoutMs: 20000,
    rateLimit: 15,
    costPerCall: 0.01,
    enabled: true,
    provider: { type: "api", authType: "api_key" },
    tags: ["legal", "research", "case-law"],
  },

  "clause-analysis": {
    id: "clause-analysis",
    name: "Clause Analysis",
    category: "legal",
    description: "Analyze contract clauses for risks, obligations, and compliance issues.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      document: { type: "string", description: "Contract text", required: true },
      focusAreas: { type: "array", description: "Areas to focus on (liability, IP, termination)", required: false },
    },
    outputSchema: {
      clauses: { type: "array", description: "Extracted clauses with analysis" },
      risks: { type: "array", description: "Identified risks" },
      recommendations: { type: "array", description: "Recommendations" },
    },
    timeoutMs: 30000,
    rateLimit: 10,
    costPerCall: 0.008,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["legal", "contracts", "analysis"],
  },

  "compliance-database": {
    id: "compliance-database",
    name: "Compliance Database",
    category: "legal",
    description: "Query compliance requirements for specific regulations (GDPR, HIPAA, SOX, etc.)",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      regulation: { type: "string", description: "Regulation name (GDPR, HIPAA, SOX, etc.)", required: true },
      domain: { type: "string", description: "Business domain", required: false },
      region: { type: "string", description: "Geographic region", required: false },
    },
    outputSchema: {
      requirements: { type: "array", description: "Compliance requirements" },
      checklist: { type: "array", description: "Compliance checklist items" },
    },
    timeoutMs: 15000,
    rateLimit: 20,
    costPerCall: 0.005,
    enabled: true,
    provider: { type: "builtin" },
    tags: ["compliance", "regulation", "legal"],
  },

  // ──────────────────────────────────────────────────────────
  // RESEARCH TOOLS
  // ──────────────────────────────────────────────────────────

  "academic-search": {
    id: "academic-search",
    name: "Academic Search",
    category: "research",
    description: "Search academic papers on arXiv, Google Scholar, Semantic Scholar.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      query: { type: "string", description: "Research query", required: true },
      source: { type: "string", description: "Source: arxiv, scholar, semantic", required: false, default: "arxiv" },
      maxResults: { type: "number", description: "Max results", required: false, default: 10 },
      yearFrom: { type: "number", description: "Filter papers from this year", required: false },
    },
    outputSchema: {
      papers: { type: "array", description: "Papers with title, authors, abstract, url, citations" },
      summary: { type: "string", description: "AI summary of findings" },
    },
    timeoutMs: 20000,
    rateLimit: 15,
    costPerCall: 0.005,
    enabled: true,
    provider: {
      type: "api",
      endpoint: "https://api.semanticscholar.org/graph/v1/paper/search",
      authType: "none",
    },
    tags: ["research", "academic", "papers"],
  },

  // ──────────────────────────────────────────────────────────
  // FINANCE TOOLS
  // ──────────────────────────────────────────────────────────

  "financial-data": {
    id: "financial-data",
    name: "Financial Data",
    category: "finance",
    description: "Fetch stock prices, financial statements, market data.",
    riskLevel: "safe",
    requiresApproval: false,
    inputSchema: {
      symbol: { type: "string", description: "Stock/crypto symbol", required: true },
      dataType: { type: "string", description: "Type: price, income, balance, cashflow, ratios", required: true },
      period: { type: "string", description: "Period: daily, weekly, quarterly, annual", required: false },
    },
    outputSchema: {
      data: { type: "object", description: "Financial data" },
      metadata: { type: "object", description: "Data metadata (source, timestamp, currency)" },
    },
    timeoutMs: 15000,
    rateLimit: 30,
    costPerCall: 0.003,
    enabled: true,
    provider: { type: "api", authType: "api_key" },
    tags: ["finance", "market-data", "stocks"],
  },
};

// ============================================================
// REGISTRY API
// ============================================================

/** Get tool definition by ID */
export function getTool(id: string): ToolDefinition | undefined {
  return TOOL_DEFINITIONS[id];
}

/** List all tools */
export function listTools(): ToolDefinition[] {
  return Object.values(TOOL_DEFINITIONS);
}

/** List tools by category */
export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return Object.values(TOOL_DEFINITIONS).filter(t => t.category === category);
}

/** List tools by risk level */
export function getToolsByRisk(level: ToolRiskLevel): ToolDefinition[] {
  return Object.values(TOOL_DEFINITIONS).filter(t => t.riskLevel === level);
}

/** List tools that require approval */
export function getApprovalRequiredTools(): ToolDefinition[] {
  return Object.values(TOOL_DEFINITIONS).filter(t => t.requiresApproval);
}

/** Get tools available to a specific agent (based on swarm definition) */
export function getToolsForAgent(toolIds: string[]): ToolDefinition[] {
  return toolIds
    .map(id => TOOL_DEFINITIONS[id])
    .filter((t): t is ToolDefinition => t !== undefined && t.enabled);
}

/** Check if a tool call is within rate limits (in-memory, per-session) */
const rateLimitCounters = new Map<string, { count: number; windowStart: number }>();

export function checkRateLimit(toolId: string): { allowed: boolean; retryAfterMs?: number } {
  const tool = TOOL_DEFINITIONS[toolId];
  if (!tool) return { allowed: false };

  const now = Date.now();
  const key = toolId;
  const counter = rateLimitCounters.get(key);

  if (!counter || now - counter.windowStart > 60000) {
    rateLimitCounters.set(key, { count: 1, windowStart: now });
    return { allowed: true };
  }

  if (counter.count >= tool.rateLimit) {
    return { allowed: false, retryAfterMs: 60000 - (now - counter.windowStart) };
  }

  counter.count++;
  return { allowed: true };
}
