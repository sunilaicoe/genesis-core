/**
 * @module tools/executor
 * @description Tool execution engine. Dispatches tool calls to the appropriate
 * provider (built-in, external API, or MCP) and returns structured results.
 */

import { action } from "../_generated/server";
import { v } from "convex/values";
import { getTool, checkRateLimit } from "./registry";
import type { ToolExecutionResult, ToolStatus } from "./types";

// ============================================================
// TOOL IMPLEMENTATIONS
// ============================================================

/**
 * Execute web search via Tavily API.
 * Falls back to Serper if Tavily key not set.
 */
async function executeWebSearch(input: Record<string, unknown>): Promise<ToolExecutionResult> {
  const startedAt = Date.now();
  const query = input.query as string;
  const maxResults = (input.maxResults as number) || 5;
  const searchDepth = (input.searchDepth as string) || "basic";

  try {
    // Try Tavily first
    const tavilyKey = process.env.TAVILY_API_KEY;
    const serperKey = process.env.SERPER_API_KEY;

    if (tavilyKey) {
      const resp = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: tavilyKey,
          query,
          max_results: maxResults,
          search_depth: searchDepth,
          include_answer: searchDepth === "advanced",
        }),
      });
      const data = await resp.json();
      return {
        requestId: crypto.randomUUID(),
        toolId: "web-search",
        status: "completed",
        output: {
          results: (data.results || []).map((r: any) => ({
            title: r.title,
            url: r.url,
            snippet: r.content?.substring(0, 200),
          })),
          answer: data.answer || null,
        },
        startedAt,
        completedAt: Date.now(),
        durationMs: Date.now() - startedAt,
        costIncurred: 0.005,
      };
    }

    if (serperKey) {
      const resp = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": serperKey,
        },
        body: JSON.stringify({ q: query, num: maxResults }),
      });
      const data = await resp.json();
      return {
        requestId: crypto.randomUUID(),
        toolId: "web-search",
        status: "completed",
        output: {
          results: (data.organic || []).map((r: any) => ({
            title: r.title,
            url: r.link,
            snippet: r.snippet,
          })),
        },
        startedAt,
        completedAt: Date.now(),
        durationMs: Date.now() - startedAt,
        costIncurred: 0.005,
      };
    }

    // No API key configured — return mock for development
    return {
      requestId: crypto.randomUUID(),
      toolId: "web-search",
      status: "completed",
      output: {
        results: [
          { title: `[DEV] Search results for: ${query}`, url: "https://example.com", snippet: "Configure TAVILY_API_KEY or SERPER_API_KEY for real results." },
        ],
        answer: null,
      },
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
      metadata: { devMode: true },
    };
  } catch (error: any) {
    return {
      requestId: crypto.randomUUID(),
      toolId: "web-search",
      status: "failed",
      error: error.message,
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
    };
  }
}

/**
 * Execute web scraping via Firecrawl or direct fetch.
 */
async function executeWebScrape(input: Record<string, unknown>): Promise<ToolExecutionResult> {
  const startedAt = Date.now();
  const url = input.url as string;
  const format = (input.format as string) || "markdown";

  try {
    const firecrawlKey = process.env.FIRECRAWL_API_KEY;

    if (firecrawlKey) {
      const resp = await fetch("https://api.firecrawl.dev/v0/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${firecrawlKey}`,
        },
        body: JSON.stringify({ url, pageOptions: { onlyMainContent: true, formats: [format] } }),
      });
      const data = await resp.json();
      return {
        requestId: crypto.randomUUID(),
        toolId: "web-scrape",
        status: "completed",
        output: {
          content: data.data?.markdown || data.data?.html || "",
          metadata: data.data?.metadata || {},
        },
        startedAt,
        completedAt: Date.now(),
        durationMs: Date.now() - startedAt,
        costIncurred: 0.01,
      };
    }

    // Fallback: direct fetch (basic, no JS rendering)
    const resp = await fetch(url, {
      headers: { "User-Agent": "GenesisBot/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    const html = await resp.text();

    // Basic HTML to text conversion
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 5000);

    return {
      requestId: crypto.randomUUID(),
      toolId: "web-scrape",
      status: "completed",
      output: {
        content: text,
        metadata: { url, method: "direct-fetch" },
      },
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
    };
  } catch (error: any) {
    return {
      requestId: crypto.randomUUID(),
      toolId: "web-scrape",
      status: "failed",
      error: error.message,
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
    };
  }
}

/**
 * Execute academic search via Semantic Scholar API.
 */
async function executeAcademicSearch(input: Record<string, unknown>): Promise<ToolExecutionResult> {
  const startedAt = Date.now();
  const query = input.query as string;
  const maxResults = (input.maxResults as number) || 10;

  try {
    const resp = await fetch(
      `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=${maxResults}&fields=title,authors,abstract,url,citationCount,year`,
      { signal: AbortSignal.timeout(15000) }
    );
    const data = await resp.json();

    return {
      requestId: crypto.randomUUID(),
      toolId: "academic-search",
      status: "completed",
      output: {
        papers: (data.data || []).map((p: any) => ({
          title: p.title,
          authors: (p.authors || []).map((a: any) => a.name).join(", "),
          abstract: p.abstract?.substring(0, 300),
          url: p.url,
          citations: p.citationCount,
          year: p.year,
        })),
        totalResults: data.total || 0,
      },
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
    };
  } catch (error: any) {
    return {
      requestId: crypto.randomUUID(),
      toolId: "academic-search",
      status: "failed",
      error: error.message,
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
    };
  }
}

/**
 * Execute external API call.
 */
async function executeApiCall(input: Record<string, unknown>): Promise<ToolExecutionResult> {
  const startedAt = Date.now();
  const method = (input.method as string) || "GET";
  const url = input.url as string;
  const headers = (input.headers as Record<string, string>) || {};
  const body = input.body;

  try {
    const fetchOptions: RequestInit = {
      method,
      headers: { "Content-Type": "application/json", ...headers },
      signal: AbortSignal.timeout(25000),
    };
    if (body && (method === "POST" || method === "PUT" || method === "PATCH")) {
      fetchOptions.body = JSON.stringify(body);
    }

    const resp = await fetch(url, fetchOptions);
    const contentType = resp.headers.get("content-type") || "";
    let data: any;
    if (contentType.includes("json")) {
      data = await resp.json();
    } else {
      data = await resp.text();
    }

    return {
      requestId: crypto.randomUUID(),
      toolId: "api-call",
      status: "completed",
      output: {
        status: resp.status,
        data,
        headers: Object.fromEntries(resp.headers.entries()),
      },
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0.001,
    };
  } catch (error: any) {
    return {
      requestId: crypto.randomUUID(),
      toolId: "api-call",
      status: "failed",
      error: error.message,
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
    };
  }
}

/**
 * Execute data analysis (pure computation, no external calls).
 */
async function executeDataAnalysis(input: Record<string, unknown>): Promise<ToolExecutionResult> {
  const startedAt = Date.now();
  const data = input.data as number[][];
  const analysisType = input.analysisType as string;

  try {
    let result: any = {};

    if (analysisType === "descriptive") {
      // Basic descriptive statistics
      const flat = data.flat();
      const n = flat.length;
      const mean = flat.reduce((a, b) => a + b, 0) / n;
      const sorted = [...flat].sort((a, b) => a - b);
      const median = n % 2 === 0
        ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
        : sorted[Math.floor(n / 2)];
      const variance = flat.reduce((sum, x) => sum + (x - mean) ** 2, 0) / n;
      const stdDev = Math.sqrt(variance);

      result = {
        summary: { count: n, mean: +mean.toFixed(4), median, stdDev: +stdDev.toFixed(4), min: sorted[0], max: sorted[n - 1] },
        insights: [`Dataset has ${n} values`, `Mean: ${mean.toFixed(2)}, Median: ${median}`, `Standard deviation: ${stdDev.toFixed(2)}`],
      };
    } else if (analysisType === "correlation" && data.length >= 2) {
      // Pearson correlation between two arrays
      const [x, y] = data;
      const n = Math.min(x.length, y.length);
      const mx = x.slice(0, n).reduce((a, b) => a + b, 0) / n;
      const my = y.slice(0, n).reduce((a, b) => a + b, 0) / n;
      let num = 0, dx = 0, dy = 0;
      for (let i = 0; i < n; i++) {
        num += (x[i] - mx) * (y[i] - my);
        dx += (x[i] - mx) ** 2;
        dy += (y[i] - my) ** 2;
      }
      const r = num / (Math.sqrt(dx) * Math.sqrt(dy));
      result = {
        summary: { correlation: +r.toFixed(4), n },
        insights: [r > 0.7 ? "Strong positive correlation" : r < -0.7 ? "Strong negative correlation" : "Weak or no correlation"],
      };
    } else {
      result = { summary: { type: analysisType }, insights: ["Analysis type not yet implemented"] };
    }

    return {
      requestId: crypto.randomUUID(),
      toolId: "data-analysis",
      status: "completed",
      output: result,
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0.003,
    };
  } catch (error: any) {
    return {
      requestId: crypto.randomUUID(),
      toolId: "data-analysis",
      status: "failed",
      error: error.message,
      startedAt,
      completedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      costIncurred: 0,
    };
  }
}

// ============================================================
// DISPATCH TABLE
// ============================================================

const TOOL_DISPATCH: Record<string, (input: Record<string, unknown>) => Promise<ToolExecutionResult>> = {
  "web-search": executeWebSearch,
  "web-scrape": executeWebScrape,
  "academic-search": executeAcademicSearch,
  "api-call": executeApiCall,
  "data-analysis": executeDataAnalysis,
  // Tools that delegate to LLM (code-generate, clause-analysis, etc.)
  // are handled by the agent itself — these are "agent-assisted tools"
};

/**
 * Check if a tool is agent-assisted (LLM-powered) vs standalone (API/computation).
 */
export function isAgentAssistedTool(toolId: string): boolean {
  const agentAssisted = [
    "code-generate", "clause-analysis", "compliance-database",
    "browser-automation", "code-execute", "visualization",
    "legal-database", "financial-data",
  ];
  return agentAssisted.includes(toolId);
}

/**
 * Execute a tool by ID.
 * Returns ToolExecutionResult with output, timing, and cost.
 */
export async function executeTool(
  toolId: string,
  input: Record<string, unknown>
): Promise<ToolExecutionResult> {
  const startedAt = Date.now();

  // Check tool exists and is enabled
  const tool = getTool(toolId);
  if (!tool) {
    return {
      requestId: crypto.randomUUID(),
      toolId,
      status: "failed",
      error: `Tool '${toolId}' not found in registry`,
      startedAt,
      completedAt: Date.now(),
      costIncurred: 0,
    };
  }

  if (!tool.enabled) {
    return {
      requestId: crypto.randomUUID(),
      toolId,
      status: "denied",
      error: `Tool '${toolId}' is disabled`,
      startedAt,
      completedAt: Date.now(),
      costIncurred: 0,
    };
  }

  // Check rate limit
  const rateCheck = checkRateLimit(toolId);
  if (!rateCheck.allowed) {
    return {
      requestId: crypto.randomUUID(),
      toolId,
      status: "failed",
      error: `Rate limit exceeded. Retry in ${rateCheck.retryAfterMs}ms`,
      startedAt,
      completedAt: Date.now(),
      costIncurred: 0,
    };
  }

  // Dispatch to implementation
  const handler = TOOL_DISPATCH[toolId];
  if (handler) {
    return handler(input);
  }

  // Agent-assisted tools return a marker — the agent handles them via LLM
  if (isAgentAssistedTool(toolId)) {
    return {
      requestId: crypto.randomUUID(),
      toolId,
      status: "completed",
      output: {
        _agentAssisted: true,
        toolId,
        input,
        message: `This tool requires agent assistance. Pass the input to the LLM agent for processing.`,
      },
      startedAt,
      completedAt: Date.now(),
      durationMs: 0,
      costIncurred: tool.costPerCall,
    };
  }

  return {
    requestId: crypto.randomUUID(),
    toolId,
    status: "failed",
    error: `No implementation for tool '${toolId}'`,
    startedAt,
    completedAt: Date.now(),
    costIncurred: 0,
  };
}

// ============================================================
// CONVEX ACTION — execute tool from client/workflow
// ============================================================

/** Execute a tool call from a workflow or agent */
export const runTool = action({
  args: {
    toolId: v.string(),
    input: v.any(),
  },
  handler: async (_, args) => {
    return executeTool(args.toolId, args.input);
  },
});
